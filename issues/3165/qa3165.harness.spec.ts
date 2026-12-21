/**
 * QA harness for kodus-ai #3165 / PR #3166. Runs the REAL classes:
 * PermissionValidationService, KodyIssuesManagementService +
 * KodyIssuesAnalysisService, PullRequestClassifierService,
 * AnalyticsClassifierCron and ValidateConfigStage.resolveReviewRouting.
 * Stubbed boundaries only: billing (license service), the organization
 * parameters table read, Postgres/Mongo for the classifier, the issues
 * repository, and LLM.run (a spy that records `byokConfig`).
 *
 * The same file runs at the merge (ff10e161e7) and at the first parent
 * (6117b1d8f0); every record is written to $QA_OUT as JSON.
 */
import '@libs/llm/providers';
import { writeFileSync } from 'fs';
import { Logger } from '@nestjs/common';

jest.mock('@libs/ee/configs/environment', () => ({
    environment: { API_CLOUD_MODE: false, API_DEVELOPMENT_MODE: false },
}));

import { LLM } from '@libs/llm/llm';
import { PermissionValidationService } from '@libs/ee/shared/services/permissionValidation.service';
import { KodyIssuesManagementService } from '@libs/issues/infrastructure/adapters/service/kodyIssuesManagement.service';
import { KodyIssuesAnalysisService } from '@libs/ee/codeBase/kodyIssuesAnalysis.service';
import { PullRequestClassifierService } from '@libs/ee/analytics-warehouse/classification/pull-request-classifier.service';
import { AnalyticsClassifierCron } from '../apps/worker/src/cron/analytics-classifier.cron';
import { ValidateConfigStage } from '@libs/code-review/pipeline/stages/validate-config.stage';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mockEnv: any = require('@libs/ee/configs/environment').environment;

const SHA = process.env.QA_SHA || 'unknown';
const OUT = process.env.QA_OUT || '/tmp/qa3165.json';
const records: Record<string, any> = { sha: SHA };
afterAll(() => writeFileSync(OUT, JSON.stringify(records, null, 2)));

// ---------------------------------------------------------------- fixtures
// v2 BYOK config in the shape the producer writes on QA (key names read from
// QA's organization_parameters row: credentials[id, apiKey, provider,
// settings], models[id, model, credentialId, reasoningEffort], routing[mode,
// taskOverrides, defaultModelId]). apiKey is a fake ciphertext.
const ORG_A = '0a1b2c3d-0000-4000-8000-0000000000aa';
const ORG_B = '0a1b2c3d-0000-4000-8000-0000000000bb';
const ORG_NONE = '0a1b2c3d-0000-4000-8000-0000000000cc';
const DS = 'bc4d5d46-0000-4000-8000-0000000000d5';
const GLM = '4123eafc-0000-4000-8000-0000000000a1';
const byok = (over: any = {}) => ({
    version: 2,
    credentials: [
        {
            id: 'cred-litellm',
            provider: 'openai_compatible',
            apiKey: 'iv:FAKECIPHERTEXT',
            settings: { baseURL: 'https://litellm.example.invalid/v1' },
            ...(over.cred || {}),
        },
    ],
    models: [
        { id: DS, model: 'opencode_go/deepseek-v4.1-flash', credentialId: 'cred-litellm', reasoningEffort: 'low' },
        { id: GLM, model: 'opencode_go/glm-5.3-flash', credentialId: 'cred-litellm', reasoningEffort: 'low' },
    ],
    routing: { mode: 'manual', defaultModelId: DS, taskOverrides: {}, ...(over.routing || {}) },
});
const CANARY = 'sk-live-FAKE123';
const CANARY_URL = 'https://litellm.secret-host.invalid/v1';

const slotSummary = (s: any) =>
    s ? { provider: s.provider, model: s.model, byokModelId: s.byokModelId, route: s.route, credentialId: s.credentialId } : s === null ? null : 'undefined';

// Capture every log line written anywhere (stdout/stderr + logger spies).
const captured: string[] = [];
const origOut = process.stdout.write.bind(process.stdout);
const origErr = process.stderr.write.bind(process.stderr);
beforeAll(() => {
    (process.stdout as any).write = (c: any, ...a: any[]) => { captured.push(String(c)); return origOut(c, ...a); };
    (process.stderr as any).write = (c: any, ...a: any[]) => { captured.push(String(c)); return origErr(c, ...a); };
});
afterAll(() => {
    (process.stdout as any).write = origOut;
    (process.stderr as any).write = origErr;
});
const spyLogger = (logger: any, sink: any[]) => {
    for (const m of ['log', 'info', 'warn', 'error', 'debug', 'verbose']) {
        if (typeof logger?.[m] === 'function') {
            jest.spyOn(logger, m).mockImplementation((...args: any[]) => { sink.push({ level: m, args }); });
        }
    }
};
const nestSink: any[] = [];
beforeAll(() => {
    for (const m of ['log', 'warn', 'error', 'debug', 'verbose']) {
        jest.spyOn(Logger.prototype as any, m).mockImplementation(function (this: any, ...args: any[]) {
            nestSink.push({ level: m, ctx: this?.context, args });
        });
    }
});

// ------------------------------------------------------------ gate factory
type GateOpts = { license?: any; seats?: any[]; read?: (key: any, ot: any) => any };
const makeGate = (o: GateOpts = {}) => {
    const reads: any[] = [];
    const license = {
        validateOrganizationLicense: jest.fn().mockResolvedValue(o.license ?? { valid: false }),
        getAllUsersWithLicense: jest.fn().mockResolvedValue(o.seats ?? []),
    };
    const orgParams = {
        findByKey: jest.fn(async (key: any, ot: any) => {
            reads.push({ key, organizationId: ot?.organizationId });
            return o.read ? o.read(key, ot) : { configValue: byok() };
        }),
    };
    const svc = new PermissionValidationService(license as any, orgParams as any);
    const logs: any[] = [];
    spyLogger((svc as any).logger, logs);
    return { svc, reads, logs, license, orgParams };
};
const orgTeamA = { organizationId: ORG_A, teamId: 'team-a' } as any;

// =================================================================== GATE
describe('gate (self-hosted: cloud=false, dev=false)', () => {
    beforeEach(() => { mockEnv.API_CLOUD_MODE = false; mockEnv.API_DEVELOPMENT_MODE = false; });

    it('S1 CE (no license) → Kody Issues gate', async () => {
        const g = makeGate({ license: { valid: false } });
        const res = await g.svc.validateExecutionPermissions(orgTeamA, '123', 'KodyIssuesManagementService');
        records.S1 = { allowed: res.allowed, errorType: res.errorType, byokConfig: slotSummary(res.byokConfig), byokReads: g.reads.length };
    });

    it('S2 licensed paths', async () => {
        const out: any = {};
        const cases: Array<[string, any, string | undefined, any[]]> = [
            ['licensed_no_user', { valid: true }, undefined, []],
            ['licensed_user_has_seat', { valid: true }, 'u1', [{ git_id: 'u1' }]],
            ['licensed_user_no_seat', { valid: true }, 'u1', [{ git_id: 'someone-else' }]],
            ['licensed_user_no_seat_empty_list', { valid: true }, 'u1', []],
        ];
        for (const [name, lic, user, seats] of cases) {
            const g = makeGate({ license: lic, seats });
            const res = await g.svc.validateExecutionPermissions(orgTeamA, user, 'KodyIssuesManagementService');
            out[name] = { allowed: res.allowed, errorType: res.errorType ?? null, byokConfig: slotSummary(res.byokConfig), metadata: res.metadata ?? null, byokReads: g.reads.length };
        }
        // Same seat-denied case through the review stage's context (the stage
        // then tries auto-assign on USER_NOT_LICENSED): the verdict it gets.
        const g = makeGate({ license: { valid: true }, seats: [{ git_id: 'x' }] });
        const res = await g.svc.validateExecutionPermissions(orgTeamA, 'u1', 'ValidatePrerequisitesStage', { consumeTrialReviewCredit: false });
        out.review_stage_no_seat = { allowed: res.allowed, errorType: res.errorType ?? null, byokConfig: slotSummary(res.byokConfig), byokReads: g.reads.length };
        records.S2 = out;
    });

    it('S4 no BYOK / blocked routing / incomplete credential', async () => {
        const out: any = {};
        const variants: Array<[string, any]> = [
            ['no_byok_row', () => null],
            ['empty_entity', () => ({})],
            ['routing_no_default', () => ({ configValue: byok({ routing: { defaultModelId: undefined } }) })],
            ['incomplete_credential', () => ({ configValue: byok({ cred: { apiKey: '' } }) })],
        ];
        for (const [name, read] of variants) {
            const g = makeGate({ license: { valid: false }, read });
            const res = await g.svc.validateExecutionPermissions(orgTeamA, '123', 'KodyIssuesManagementService');
            out[name] = {
                allowed: res.allowed,
                errorType: res.errorType ?? null,
                byokConfig: slotSummary(res.byokConfig),
                warns: g.logs.filter((l) => l.level === 'warn').map((l) => l.args?.[0]?.message ?? String(l.args?.[0])),
            };
        }
        records.S4 = out;
    });

    it('S5 failed BYOK read: allowed, one warn, no key material', async () => {
        const before = captured.length;
        const nestBefore = nestSink.length;
        const g = makeGate({
            license: { valid: false },
            read: () => { throw new Error(`decrypt failed for ${CANARY} at ${CANARY_URL}`); },
        });
        const res = await g.svc.validateExecutionPermissions(orgTeamA, '123', 'KodyIssuesManagementService');
        const allLog = JSON.stringify(g.logs) + captured.slice(before).join('') + JSON.stringify(nestSink.slice(nestBefore));
        records.S5 = {
            allowed: res.allowed,
            byokConfig: slotSummary(res.byokConfig),
            logs: g.logs.map((l) => ({ level: l.level, entry: l.args?.[0] })),
            canaryInAnyLog: allLog.includes(CANARY),
            urlInAnyLog: allLog.includes('secret-host'),
        };
        // Same through the review stage context (its integrity probe reads first).
        const g2 = makeGate({
            license: { valid: false },
            read: () => { throw new Error(`decrypt failed for ${CANARY} at ${CANARY_URL}`); },
        });
        const res2 = await g2.svc.validateExecutionPermissions(orgTeamA, '123', 'ValidatePrerequisitesStage', { consumeTrialReviewCredit: false });
        const allLog2 = JSON.stringify(g2.logs);
        records.S5.reviewStage = {
            allowed: res2.allowed,
            byokConfig: slotSummary(res2.byokConfig),
            logs: g2.logs.map((l) => ({ level: l.level, message: l.args?.[0]?.message, errorName: l.args?.[0]?.metadata?.errorName, hasErrorObj: !!l.args?.[0]?.error })),
            canaryInSvcLogs: allLog2.includes(CANARY),
        };
    });

    it('S11 BYOK reads per gate call, other callers', async () => {
        const out: any = {};
        const calls: Array<[string, any[]]> = [
            ['kody_issues', [orgTeamA, '123', 'KodyIssuesManagementService']],
            ['review_stage', [orgTeamA, '123', 'ValidatePrerequisitesStage', { consumeTrialReviewCredit: false }]],
            ['risk_assessment', [orgTeamA, '123', 'PrRiskAssessmentService', { task: 'riskAssessment' }]],
            ['business_validation', [orgTeamA, '123', 'BusinessValidationService']],
            ['chat', [orgTeamA, '123', 'ChatWithKodyFromGitUseCase']],
            ['runtime', [orgTeamA, undefined, 'KodyRuntimeLlm', { task: 'runtime', requireUserSeat: false }]],
        ];
        for (const [name, args] of calls) {
            const g = makeGate({ license: { valid: false } });
            const res = await (g.svc.validateExecutionPermissions as any)(...args);
            out[name] = { allowed: res.allowed, byokConfig: slotSummary(res.byokConfig), byokReads: g.reads.length };
            // failing read
            const gf = makeGate({ license: { valid: false }, read: () => { throw new Error('boom'); } });
            const rf = await (gf.svc.validateExecutionPermissions as any)(...args);
            out[name].allowedWhenReadFails = rf.allowed;
        }
        records.S11 = out;
    });

    it('S12 dev mode on', async () => {
        mockEnv.API_DEVELOPMENT_MODE = true;
        const g = makeGate({ license: { valid: false } });
        const res = await g.svc.validateExecutionPermissions(orgTeamA, '123', 'KodyIssuesManagementService');
        records.S12 = { allowed: res.allowed, byokConfig: slotSummary(res.byokConfig), byokReads: g.reads.length };
        mockEnv.API_DEVELOPMENT_MODE = false;
    });

    it('X-cloud: cloud gate for the same org (reference)', async () => {
        mockEnv.API_CLOUD_MODE = true;
        const g = makeGate({ license: { valid: true, subscriptionStatus: 'trial', planType: 'teams_managed' } });
        const res = await g.svc.validateExecutionPermissions(orgTeamA, '123', 'KodyIssuesManagementService');
        records.cloudReference = { allowed: res.allowed, byokConfig: slotSummary(res.byokConfig) };
        mockEnv.API_CLOUD_MODE = false;
    });
});

// ============================================================ KODY ISSUES
describe('S3 Kody Issues processClosedPr (self-hosted CE, org on DeepSeek)', () => {
    const runIssues = async (gate: ReturnType<typeof makeGate>) => {
        const llmCalls: any[] = [];
        const spy = jest.spyOn(LLM, 'run').mockImplementation(async (req: any) => {
            llmCalls.push({ runName: req.runName, byokConfig: slotSummary(req.byokConfig) });
            if (String(req.runName).includes('mergeSuggestionsIntoIssues')) {
                return { matches: [{ suggestionId: 's-1', existingIssueId: 'issue-1' }] } as any;
            }
            return { issueVerificationResults: [{ issueId: 'issue-1', isIssuePresentInCode: true }] } as any;
        });
        const created: any[] = [];
        const issuesService = {
            findByFileAndStatus: jest.fn(async (_o: string, _r: string, file: string) =>
                file === 'src/guardians/guardian-contact.service.ts'
                    ? [{ uuid: 'issue-1', title: 'Unchecked primary guardian', description: 'find() may return undefined', filePath: file, language: 'typescript', source: 'code_review', contributingSuggestions: [] }]
                    : [],
            ),
            create: jest.fn(async (i: any) => { created.push(i); return i; }),
            addContributingSuggestions: jest.fn(async () => undefined),
            updateStatusByIds: jest.fn(), updateStatus: jest.fn(),
        };
        const prs = {
            findByNumberAndRepositoryName: jest.fn(async () => ({ number: 11, user: { id: '123', name: 'dev' }, files: [] })),
            updateSyncedWithIssuesFlag: jest.fn(async () => undefined),
        };
        const prManager = { getChangedFiles: jest.fn(async () => [{ filename: 'src/guardians/guardian-contact.service.ts', fileContent: 'export class X {}' }, { filename: 'src/billing/price.ts', fileContent: 'export const p = 1;' }]) };
        const params = { findByKey: jest.fn(async () => null) };
        const analysis = new KodyIssuesAnalysisService({} as any);
        const svc = new KodyIssuesManagementService(issuesService as any, prs as any, analysis as any, prManager as any, params as any, {} as any, gate.svc);
        const issueLogs: any[] = [];
        spyLogger((svc as any).logger, issueLogs);
        const sug = (id: string, file: string) => ({ id, relevantFile: file, language: 'typescript', suggestionContent: 'primary may be undefined', existingCode: 'primary.email', improvedCode: 'primary?.email', oneSentenceSummary: 'Unchecked find()', severity: 'high', label: 'potential_issues', implementationStatus: 'not_implemented', priorityStatus: 'prioritized' });
        await svc.processClosedPr({
            organizationAndTeamData: orgTeamA,
            pullRequest: { number: 11, user: { id: 123 } },
            repository: { id: 'repo-1', name: 'claude-2889-a', platform: 'GITHUB', host: 'github.com' },
            prFiles: [
                { path: 'src/guardians/guardian-contact.service.ts', status: 'added', suggestions: [sug('s-1', 'src/guardians/guardian-contact.service.ts')] },
                { path: 'src/billing/price.ts', status: 'modified', suggestions: [sug('s-2', 'src/billing/price.ts')] },
            ],
        } as any);
        spy.mockRestore();
        return { llmCalls, issuesCreated: created.length, addContributing: issuesService.addContributingSuggestions.mock.calls.length, synced: prs.updateSyncedWithIssuesFlag.mock.calls.length, errors: issueLogs.filter((l) => l.level === 'error').map((l) => l.args?.[0]?.message) };
    };

    it('S3 every issue LLM call receives the org slot', async () => {
        mockEnv.API_CLOUD_MODE = false; mockEnv.API_DEVELOPMENT_MODE = false;
        const r = await runIssues(makeGate({ license: { valid: false } }));
        records.S3 = r;
        // no BYOK org → env model
        records.S3_noByok = await runIssues(makeGate({ license: { valid: false }, read: () => null }));
        // licensed, author without a seat → no processing at all
        records.S3_noSeat = await runIssues(makeGate({ license: { valid: true }, seats: [{ git_id: 'other' }] }));
    });
});

// ============================================================= CLASSIFIER
describe('classifier + cron', () => {
    type Row = { id: string; organizationId: string };
    const makeClassifier = (rows: Row[]) => {
        const inserted: any[] = [];
        const ds = {
            query: jest.fn(async (sql: string, p: any[]) => {
                if (/^\s*SELECT/i.test(sql)) return rows.slice(0, p[p.length - 1]);
                inserted.push(p);
                return [];
            }),
        };
        const model = { find: () => ({ lean: () => ({ exec: async () => rows.map((r) => ({ _id: r.id, title: `PR title ${r.id}` })) }) }) };
        const svc = new PullRequestClassifierService(ds as any, model as any, {} as any);
        return { svc, inserted };
    };
    const llmSpy = () => {
        const calls: any[] = [];
        const spy = jest.spyOn(LLM, 'run').mockImplementation(async (req: any) => {
            const ids = Array.from(String(req.user).matchAll(/"pullRequestId":\s*"([^"]+)"/g)).map((m) => m[1]);
            calls.push({ runName: req.runName, byokConfig: slotSummary(req.byokConfig), ids: ids.length });
            return { classifications: ids.map((id) => ({ pullRequestId: id, type: 'Bug Fix' })) } as any;
        });
        return { calls, spy };
    };
    const lock = { acquire: jest.fn(async () => ({ release: async () => undefined })) };
    const perOrgRead = (key: any, ot: any) =>
        ot.organizationId === ORG_A ? { configValue: byok() } : ot.organizationId === ORG_B ? { configValue: byok({ routing: { defaultModelId: GLM } }) } : null;
    const runCron = async (rows: Row[], gateOpts: GateOpts = { read: perOrgRead }) => {
        const { svc, inserted } = makeClassifier(rows);
        const g = makeGate(gateOpts);
        const resolveSpy = jest.spyOn(g.svc, 'resolveTaskSlot');
        const runSpy = jest.spyOn(svc, 'run');
        const { calls, spy } = llmSpy();
        const nestBefore = nestSink.length;
        const capBefore = captured.length;
        const cron = new (AnalyticsClassifierCron as any)(svc, lock, g.svc);
        await cron.handle();
        spy.mockRestore();
        const nestLogs = nestSink.slice(nestBefore);
        return {
            runOptionResolveModel: typeof runSpy.mock.calls[0]?.[0]?.resolveModel,
            resolveTaskSlotCalls: resolveSpy.mock.calls.map((c) => ({ org: c[0]?.organizationId, task: c[1] })),
            byokReads: g.reads.length,
            llmCalls: calls,
            insertedRows: inserted.reduce((n, p) => n + p.length / 3, 0),
            nestLogs: nestLogs.map((l) => `${l.level} ${l.ctx}: ${String(l.args[0]).slice(0, 240)}`),
            allLogText: JSON.stringify(nestLogs) + JSON.stringify(g.logs) + captured.slice(capBefore).join(''),
        };
    };
    const rowsOf = (org: string, n: number, p = 'a') => Array.from({ length: n }, (_, i) => ({ id: `${p}${i}`, organizationId: org }));

    beforeEach(() => { mockEnv.API_CLOUD_MODE = false; mockEnv.API_DEVELOPMENT_MODE = false; });

    it('S6 single org, 3 rows (self-hosted)', async () => {
        const r = await runCron(rowsOf(ORG_A, 3));
        delete (r as any).allLogText;
        records.S6 = r;
        const none = await runCron(rowsOf(ORG_NONE, 3));
        delete (none as any).allLogText;
        records.S6_orgWithoutByok = none;
        const sixty = await runCron(rowsOf(ORG_A, 60));
        delete (sixty as any).allLogText;
        records.S6_sixtyRowsOneOrg = sixty;
    });

    it('S7 mixed orgs', async () => {
        const mixed = await runCron([...rowsOf(ORG_A, 2, 'a'), ...rowsOf(ORG_B, 1, 'b')]);
        delete (mixed as any).allLogText;
        records.S7_mixedBatch = mixed;
        // 60 rows, two orgs, interleaved as ORDER BY parsed_created_at DESC
        // returns them when both orgs are active (deterministic pseudo-random).
        let seed = 7;
        const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
        const inter: Row[] = Array.from({ length: 60 }, (_, i) => ({ id: `m${i}`, organizationId: rnd() < 0.5 ? ORG_A : ORG_B }));
        const r = await runCron(inter);
        delete (r as any).allLogText;
        records.S7_interleaved60 = r;
        // two orgs, one active burst each (A's 30 newest, then B's 30)
        const burst = await runCron([...rowsOf(ORG_A, 30, 'x'), ...rowsOf(ORG_B, 30, 'y')]);
        delete (burst as any).allLogText;
        records.S7_twoBursts = burst;
    });

    it('S8 resolver read throws key material', async () => {
        const r = await runCron(rowsOf(ORG_A, 3), { read: () => { throw new Error(`decrypt failed for ${CANARY} at ${CANARY_URL}`); } });
        records.S8 = { ...r, canaryInAnyLog: r.allLogText.includes(CANARY), urlInAnyLog: r.allLogText.includes('secret-host') };
        delete records.S8.allLogText;
    });

    it('S9 cloud mode', async () => {
        mockEnv.API_CLOUD_MODE = true;
        const r = await runCron([...rowsOf(ORG_A, 3)]);
        delete (r as any).allLogText;
        records.S9 = r;
        mockEnv.API_CLOUD_MODE = false;
    });
});

// ======================================================== REVIEW ROUTING
describe('S10 review model: prerequisites slot vs ValidateConfigStage routing', () => {
    const route = async (stored: any, codeReviewConfig: any, incomingSlot: any) => {
        const orgParams = { findByKey: jest.fn(async () => ({ configValue: stored })) };
        const stage = new ValidateConfigStage({} as any, orgParams as any, {} as any, makeGate().svc, { validateOrganizationLicense: async () => ({ valid: true, subscriptionStatus: 'active', planType: 'teams_managed' }) } as any);
        (stage as any).heavyModeAllowed = async () => true;
        const ctx: any = {
            organizationAndTeamData: orgTeamA,
            pullRequest: { number: 11, head: { sha: 'h' }, base: { sha: 'b' } },
            repository: { id: 'r', name: 'repo' },
            codeReviewConfig: { ...codeReviewConfig, ...(incomingSlot ? { byokConfig: incomingSlot, resolvedModelSlot: incomingSlot } : {}) },
        };
        const out = await stage.resolveReviewRouting(ctx);
        return { byokConfig: slotSummary(out.codeReviewConfig.byokConfig), resolvedModelSlot: slotSummary(out.codeReviewConfig.resolvedModelSlot), heavy: out.heavy };
    };

    it('S10 a/b/c', async () => {
        mockEnv.API_CLOUD_MODE = false; mockEnv.API_DEVELOPMENT_MODE = false;
        // What the prerequisites stage gets from the gate at this SHA.
        const g = makeGate({ license: { valid: false } });
        const gate = await g.svc.validateExecutionPermissions(orgTeamA, '123', 'ValidatePrerequisitesStage', { consumeTrialReviewCredit: false });
        const prereqSlot = gate.byokConfig; // validate-prerequisites.stage.ts writes it into codeReviewConfig
        const heavyCfg = byok({ routing: { taskOverrides: { codeReviewHeavy: GLM } } });
        records.S10 = {
            prerequisitesSlot: slotSummary(prereqSlot),
            a_default: await route(byok(), {}, prereqSlot),
            b_repoOverrideGLM: await route(byok(), { byokModelId: GLM }, prereqSlot),
            c_heavy: await route(heavyCfg, { reviewMode: 'heavy' }, prereqSlot),
            d_noByokStored: await route(null, {}, prereqSlot),
        };
    });
});
