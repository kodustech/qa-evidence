/* QA #2671 round-3 harness — not committed. Runs the real AgentReviewStage post-processing,
 * CreatePrLevelCommentsStage, CreateFileCommentsStage, CommentManagerService,
 * CodeManagementService and GithubService; stubs only the orchestrator output
 * (scripted model findings), LLM side calls, octokit transport and persistence. */
import * as fs from 'fs';
import { frozenContext } from '../../../../test/fixtures/frozen-pipeline-context';
import { AgentReviewStage } from './agent-review.stage';
import { CreatePrLevelCommentsStage } from './create-pr-level-comments.stage';
import { CreateFileCommentsStage } from './create-file-comments.stage';
import { CommentManagerService } from '@libs/code-review/infrastructure/adapters/services/commentManager.service';
import { SuggestionService } from '@libs/code-review/infrastructure/adapters/services/suggestion.service';
import { CodeManagementService } from '@libs/platform/infrastructure/adapters/services/codeManagement.service';
import { GithubService } from '@libs/platform/infrastructure/adapters/services/github/github.service';
import { LLM } from '@libs/llm/llm';
import { UpdateCommentsAndGenerateSummaryStage } from './finish-comments.stage';
import { MessageTemplateProcessor } from '@libs/code-review/infrastructure/adapters/services/messageTemplateProcessor.service';
import { GitlabService } from '@libs/platform/infrastructure/adapters/services/gitlab.service';
import { AzureReposService } from '@libs/platform/infrastructure/adapters/services/azureRepos/azureRepos.service';
import { AzureReposRequestHelper } from '@libs/platform/infrastructure/adapters/services/azureRepos/azure-repos-request-helper';
import { splitUnifiedDiff } from '@libs/common/utils/split-unified-diff';
import { PullRequestMessageStatus } from '@libs/core/infrastructure/config/types/general/pullRequestMessages.type';
import { resolveAgentPrompt } from '@libs/common/utils/codeManagement/suggestion-comment-blocks';

jest.mock('@libs/core/log/logger', () => {
    const mk = (component: string) => {
        const push = (level: string) => (args: any) => {
            ((globalThis as any).__qaLogs ??= []).push({ level, component, message: String(args?.message ?? '') + (args?.error ? ' :: ' + String(args.error?.stack ?? args.error).slice(0, 400) : '') });
        };
        return { log: push('log'), error: push('error'), warn: push('warn'), debug: push('debug'), info: push('info') };
    };
    return { createLogger: mk };
});
jest.mock('@libs/mcp-server/services/mcp-manager.service', () => ({
    MCPManagerService: jest.fn(),
}));
jest.mock(
    '@libs/code-review/infrastructure/agents/engine/classify-severity',
    () => ({ classifySeverity: jest.fn().mockResolvedValue(new Map()) }),
);
jest.mock(
    '@libs/code-review/infrastructure/agents/engine/format-suggestion-content',
    () => ({ formatSuggestionContent: jest.fn().mockResolvedValue(new Map()) }),
);
jest.mock('@libs/llm/managed-slot', () => {
    const actual = jest.requireActual('@libs/llm/managed-slot');
    return { ...actual, hasManagedModelKey: jest.fn(() => false) };
});

const OUT = process.env.QA_OUT as string;
const results: Record<string, any> = {};
const logs: Array<{ level: string; message: string }> = ((globalThis as any).__qaLogs ??= []);

const rec = (k: string, v: any) => {
    results[k] = v;
};

// ---------- fixture ----------
const RENAMED = 'qa2671/instrumentation-client.ts';
const OLD = 'qa2671/instrumentation.ts';
const EDITED = 'qa2671/renamed-and-edited.ts';
const CONTROL = 'qa2671/user.ts';
const H1930 = 'qa2671/attendance.ts';
const WIDE = 'qa2671/report.ts';

const addLines = (start: number, n: number) =>
    [`@@ -${start - 1},0 +${start},${n} @@`]
        .concat(Array.from({ length: n }, (_, i) => `+const l${start + i} = ${i};`))
        .join('\n');

const PATCH_CONTROL = ['@@ -10,2 +10,3 @@', ' const a = 1;', '+const b = 2;'].join('\n');
const PATCH_EDITED = ['@@ -10,1 +10,4 @@', ' const x = 1;', '+log(student.sessionToken);', '+const y = 2;', '+const z = 3;'].join('\n');

const F1 = () => [
    { filename: CONTROL, status: 'modified', patch: PATCH_CONTROL },
    { filename: RENAMED, previous_filename: OLD, status: 'renamed' },
    { filename: EDITED, previous_filename: 'qa2671/edited.ts', status: 'renamed', patch: PATCH_EDITED },
    { filename: H1930, status: 'modified', patch: addLines(19, 12) },
    { filename: WIDE, status: 'modified', patch: addLines(120, 61) },
];

let n = 0;
const f = (file: string | undefined, s: number | undefined, e: number | undefined, over: Record<string, unknown> = {}) => ({
    relevantFile: file,
    relevantLinesStart: s,
    relevantLinesEnd: e,
    label: 'security',
    severity: 'high',
    oneSentenceSummary: `QA2671-${++n} session token written to telemetry`,
    suggestionContent: `QA2671-${n} The student session token is logged; remove it.`,
    fullExplanation: `QA2671-${n} FULL explanation: the token reaches telemetry.`,
    improvedCode: '',
    ...over,
});

// ---------- stage ----------
const makeStage = () => {
    const reviewOrchestrator = { execute: jest.fn() };
    const stage = new AgentReviewStage(
        { findLatestStageLog: jest.fn(), updateCodeReview: jest.fn(), updateStageLog: jest.fn() } as any,
        { findByExternalId: jest.fn().mockResolvedValue(null) } as any,
        reviewOrchestrator as any,
        { runLLMInSpan: jest.fn(async ({ runFn }: any) => runFn?.()) } as any,
        { generateContext: jest.fn(), generateContextLegacy: jest.fn() } as any,
        { isEnabled: jest.fn().mockResolvedValue(false) } as any,
        { getReleaseTrack: jest.fn().mockResolvedValue('stable') } as any,
        { getRepositories: jest.fn().mockResolvedValue([]), getCloneParams: jest.fn().mockResolvedValue(null) } as any,
    );
    return { stage, reviewOrchestrator };
};

const baseCtx = (over: Record<string, any> = {}) =>
    frozenContext({
        organizationAndTeamData: { organizationId: 'org-A', teamId: 'team-A' },
        repository: { id: 'repo-A', name: 'claude-athena', language: 'typescript' },
        pullRequest: { number: 7, head: { sha: 'head-sha' } },
        platformType: 'GITHUB',
        changedFiles: F1(),
        codeReviewConfig: {
            reviewOptions: { bug: true, security: true, performance: true },
            resolvedModelSlot: { provider: 'openai', model: 'gpt-4o-mini' },
            kodyRules: [
                { uuid: 'rule-token', title: 'no session tokens in logs', rule: 'Never log student session tokens.', severity: 'high' },
            ],
        },
        validSuggestions: [],
        discardedSuggestions: [],
        errors: [],
        prAllCommits: [{ sha: 'head-sha' }],
        fileMetadata: new Map(),
        ...over,
    }) as any;

const runStage = async (suggestions: any[], over: Record<string, any> = {}) => {
    const { stage, reviewOrchestrator } = makeStage();
    reviewOrchestrator.execute.mockResolvedValue({ suggestions, agentResults: [], failures: [], incomplete: [], warnings: [] });
    const ctx = baseCtx(over);
    const out = await (stage as any).executeStage(ctx);
    return { ctx, out };
};

const summarize = (out: any) => ({
    prLevel: (out.validSuggestionsByPR ?? []).map((s: any) => ({
        label: s.label,
        severity: s.severity,
        suggestionContent: s.suggestionContent,
        fullExplanation: s.fullExplanation,
        agentPrompt: (() => { try { return resolveAgentPrompt(s); } catch { return null; } })(),
        customAgent: s.customAgent ?? null,
        brokenKodyRulesIds: s.brokenKodyRulesIds ?? null,
    })),
    validSuggestions: (out.validSuggestions ?? []).map((s: any) => ({ file: s.relevantFile, start: s.relevantLinesStart, end: s.relevantLinesEnd, label: s.label, tag: s.oneSentenceSummary?.slice(0, 10), customAgent: s.customAgent?.id ?? null })),
    inlineByFile: (out.fileAnalysisResults ?? []).map((r: any) => ({ file: r.file?.filename, n: (r.validSuggestionsToAnalyze ?? []).length })),
    discarded: (out.discardedSuggestions ?? []).map((s: any) => ({ file: s.relevantFile, start: s.relevantLinesStart, end: s.relevantLinesEnd, status: s.priorityStatus, tag: s.oneSentenceSummary?.slice(0, 10) })),
});

// ---------- delivery (real CommentManager -> CodeManagement -> GithubService) ----------
type Mode = { issue?: 'ok' | '503' | 'noid' | '403' | 'prfail'; review?: 'ok' | '403' | 'reject-reversed' | '422' };
const makeGithub = (calls: any[], mode: Mode) => {
    const gh = new GithubService({} as any, {} as any, {} as any, { getFromCache: jest.fn(), addToCache: jest.fn() } as any, { get: jest.fn() } as any);
    jest.spyOn(gh as any, 'getGithubAuthDetails').mockResolvedValue({ org: 'kodus-olimpo', authMode: 'token' });
    let id = 1000;
    const octo: any = ({
        issues: {
            createComment: async (req: any) => {
                calls.push({ api: 'issues.createComment', req: { issue_number: req.issue_number, body: req.body } });
                if (mode.issue === '503') { const e: any = new Error('Service Unavailable'); e.status = 503; throw e; }
                if (mode.issue === 'prfail' && /qa2671\//.test(String(req.body))) { const e: any = new Error('Forbidden'); e.status = 403; throw e; }
                if (mode.issue === '403') { const e: any = new Error('Forbidden'); e.status = 403; throw e; }
                if (mode.issue === 'noid') return { data: {} };
                return { data: { id: ++id } };
            },
        },
        pulls: {
            createReviewComment: async (req: any) => {
                const { body, ...rest } = req;
                calls.push({ api: 'pulls.createReviewComment', req: rest });
                if (mode.review === '422') {
                    const e: any = new Error('Validation Failed: {"resource":"PullRequestReviewComment","code":"custom","field":"pull_request_review_thread.line","message":"could not be resolved"}'); e.status = 422; throw e;
                }
                if (mode.review === '403' && calls.filter((c) => c.api === 'pulls.createReviewComment').length === 1) {
                    const e: any = new Error('Forbidden'); e.status = 403; throw e;
                }
                if (req.start_line !== undefined && req.start_line > req.line) {
                    throw new Error('Validation Failed: {"resource":"PullRequestReviewComment","code":"custom","field":"pull_request_review_thread.start_line","message":"start_line must precede line"}');
                }
                return { data: { id: ++id, pull_request_review_id: 77 } };
            },
        },
    });
    jest.spyOn(gh as any, 'instanceOctokit').mockResolvedValue(octo);
    return gh;
};

const makeCommentManager = (calls: any[], mode: Mode) => {
    const gh = makeGithub(calls, mode);
    const cms = new CodeManagementService(
        { findOne: jest.fn().mockResolvedValue({ platform: 'GITHUB' }) } as any,
        { getCodeManagementService: () => gh } as any,
    );
    (cms as any).getCommitsForPullRequestForCodeReview = async () => [{ sha: 'head-sha' }];
    return new CommentManagerService({} as any, {} as any, {} as any, {} as any, cms as any, {} as any);
};

const suggestionSvc = () => {
    const s: any = Object.create(SuggestionService.prototype);
    s.logger = { log: () => {}, error: () => {}, warn: () => {}, debug: () => {} };
    return s;
};

const postPrLevel = async (stageOut: any, mode: Mode = { issue: 'ok' }, persist: 'ok' | 'throw' = 'ok') => {
    const calls: any[] = [];
    const saved: any[] = [];
    const cm = makeCommentManager(calls, mode);
    const stage = new CreatePrLevelCommentsStage(cm as any, suggestionSvc(), {
        addPrLevelSuggestions: async (...args: any[]) => {
            if (persist === 'throw') throw new Error('mongo down');
            saved.push(args[3]);
        },
    } as any);
    const out = await (stage as any).executeStage(stageOut);
    return {
        calls,
        saved: saved.flat().map((s: any) => ({ id: s.id, deliveryStatus: s.deliveryStatus, commentId: s.comment?.id ?? null, label: s.label })),
        results: (out.prLevelCommentResults ?? []).map((r: any) => ({ deliveryStatus: r.deliveryStatus, commentId: r.codeReviewFeedbackData?.commentId ?? null })),
    };
};

const postInline = async (validSuggestions: any[], discarded: any[] = [], changedFiles = F1(), mode: Mode = { review: 'ok' }) => {
    const calls: any[] = [];
    const cm = makeCommentManager(calls, mode);
    const saved: any[] = [];
    const stage = new CreateFileCommentsStage(cm as any, { aggregateAndSaveDataStructure: async (...a: any[]) => saved.push(a), newSuggestionId: () => require('crypto').randomUUID() } as any, {
        resolveImplementedSuggestionsOnPlatform: jest.fn().mockResolvedValue(undefined),
        verifyIfSuggestionsWereSent: jest.fn().mockResolvedValue([]),
        extractRepriorizedSuggestions: jest.fn().mockReturnValue({ repriorizedSuggestions: [], filteredDiscardedSuggestions: [] }),
    } as any);
    const ctx = baseCtx({ changedFiles, validSuggestions, discardedSuggestions: discarded });
    const out = await (stage as any).executeStage(ctx);
    return {
        calls,
        lineComments: (out.lineComments ?? []).map((r: any) => ({ path: r.comment?.path, start_line: r.comment?.start_line, line: r.comment?.line, deliveryStatus: r.deliveryStatus, tag: r.comment?.suggestion?.oneSentenceSummary?.slice(0, 10) })),
    };
};

const msgs = (re: RegExp) => logs.filter((l) => re.test(l.message)).map((l) => `${l.level}: ${l.message}`);

beforeAll(() => {
    jest.spyOn(LLM, 'run').mockRejectedValue(new Error('no model in harness'));
});
afterAll(() => {
    fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
});
beforeEach(() => { logs.length = 0; n = 0; });

// ======================= ROUND 3 (#2810) =======================
import { CodeManagementTools } from '@libs/mcp-server/tools/codeManagement.tools';
import { FetchChangedFilesStage } from './fetch-changed-files.stage';
import { evaluateApprovalFileConditions } from '@libs/code-review/domain/approval/approval-file-conditions';
import { assessPolicyEligibility } from '@libs/code-review/domain/approval/assess-policy-eligibility';
import { unshownCodePath, buildChangeRiskDiff } from '@libs/code-review/domain/risk/assess-change-risk';
import { formatPullRequestDiff } from '@libs/agents/business-validation/pull-request-diff';

const FX = process.env.QA_FIXTURES as string;
const load = (name: string) => JSON.parse(fs.readFileSync(`${FX}/${name}`, 'utf8'));
const filesOf = (o: any) => (Array.isArray(o) ? o : o.files);

const show = (f: any) => ({ filename: f.filename, status: f.status, changes: f.changes, patch: f.patch === undefined ? '<absent>' : f.patch === null ? '<null>' : JSON.stringify(f.patch).slice(0, 50) });
const routeOf = (out: any, file: string) => {
    const pr = (out.validSuggestionsByPR ?? []).filter((s: any) => (s.suggestionContent ?? '').includes(file)).map((s: any) => `PR-level(${s.label})`);
    const inl = (out.validSuggestions ?? []).filter((s: any) => s.relevantFile === file).map((s: any) => `inline(${s.label} ${s.relevantLinesStart}-${s.relevantLinesEnd})`);
    const disc = (out.discardedSuggestions ?? []).filter((s: any) => s.relevantFile === file).map((s: any) => `discarded(${s.label}:${s.priorityStatus})`);
    const all = [...pr, ...inl, ...disc];
    return all.length ? all.join(' + ') : 'lost';
};
const advisoryOn = (path: string) => ({ tool: 'dependencies', ruleId: 'osv/GHSA-qa', path, startLine: 1, endLine: 1, severity: 'error', message: 'lodash 4.17.20 is vulnerable', subject: 'lodash@4.17.20' });

const LIST_FILES = function listFiles() {};
const LIST_COMMITS = function listCommits() {};
const ghWith = (raw: any[]) => {
    const gh = new GithubService({} as any, {} as any, {} as any, { getFromCache: jest.fn(), addToCache: jest.fn() } as any, { get: jest.fn() } as any);
    jest.spyOn(gh as any, 'getGithubAuthDetails').mockResolvedValue({ org: 'kodus-olimpo', authMode: 'token' });
    const octo: any = {
        pulls: { listFiles: LIST_FILES, listCommits: LIST_COMMITS },
        rest: { pulls: { listFiles: LIST_FILES } },
        paginate: async (fn: any) => {
            if (fn === LIST_COMMITS) return [{ sha: 'base-sha', commit: { author: { date: '2026-11-29T10:00:00Z' } } }, { sha: 'head-sha', commit: { author: { date: '2026-11-29T11:00:00Z' } } }];
            return raw;
        },
        repos: { compareCommitsWithBasehead: async () => ({ data: { files: raw } }) },
    };
    jest.spyOn(gh as any, 'instanceOctokit').mockResolvedValue(octo);
    return gh;
};
const P = { organizationAndTeamData: { organizationId: 'org-A', teamId: 't' }, repository: { id: 'r', name: 'claude-ares' }, prNumber: 12 } as any;
const mapAll = async (raw: any[]) => {
    const gh = ghWith(raw);
    const prFiles = await gh.getFilesByPullRequestId(P);
    const since = await gh.getChangedFilesSinceLastCommit({ ...P, lastCommit: { sha: 'base-sha' } });
    const atCommit = await gh.getPullRequestFilesAtCommit({ ...P, baseBranch: 'main', headSha: 'head-sha' } as any);
    return { prFiles, since, atCommit };
};

const SYNTH: Record<string, any> = {
    c_size_withheld: { filename: 'qa2671/huge.cs', status: 'modified', additions: 4000, deletions: 200, changes: 4200 },
    d_modified_with_patch: { filename: 'qa2671/edit.cs', status: 'modified', additions: 1, deletions: 0, changes: 1, patch: '@@ -1,2 +1,3 @@\n a\n+b\n c' },
    e_png_modified: { filename: 'qa2671/logo.png', status: 'modified', additions: 0, deletions: 0, changes: 0 },
    f_empty_added: { filename: 'qa2671/empty.cs', status: 'added', additions: 0, deletions: 0, changes: 0 },
    g_renamed_with_patch: { filename: 'qa2671/new-name.cs', previous_filename: 'qa2671/old-name.cs', status: 'renamed', additions: 1, deletions: 0, changes: 1, patch: '@@ -1,2 +1,3 @@\n a\n+b\n c' },
};

describe('QA2671 r3 S3 GitHub mappers x shapes -> routing -> inline POSTs', () => {
    it('S3', async () => {
        const sets: Record<string, any[]> = {
            a_pr_fixture: load('pr-fixture-rename-and-mode-only.json'),
            b_live_gh12_files: filesOf(load('gh12-files.json')),
            b_live_gh13_files: filesOf(load('gh13-files.json')),
            b_live_gh12_compare_base_c1: filesOf(load('gh12-compare-base-c1.json')),
            b_live_gh13_compare: filesOf(load('gh13-compare-base-head.json')),
            ...Object.fromEntries(Object.entries(SYNTH).map(([k, v]) => [k, [v]])),
        };
        for (const live of ['s1-files.json', 's2-compare.json']) {
            if (fs.existsSync(`${FX}/${live}`)) sets[`live_${live}`] = filesOf(load(live));
        }
        const res: Record<string, any> = {};
        for (const [name, raw] of Object.entries(sets)) {
            const m = await mapAll(raw);
            const entry: any = {
                mapped: {
                    prFiles: (m.prFiles ?? []).map(show),
                    since: (m.since ?? []).map(show),
                    atCommit: (m.atCommit ?? []).map(show),
                },
                routes: {},
                inlinePosts: [],
            };
            for (const file of m.prFiles) {
                n = 0; logs.length = 0;
                const { out } = await runStage(
                    [
                        f(file.filename, 1, 1, { label: 'kody_rules', brokenKodyRulesIds: ['rule-token'], oneSentenceSummary: 'QA2671 strict mode missing' }),
                        f(file.filename, 2, 3, { label: 'bug' }),
                    ],
                    { changedFiles: m.prFiles, analyzerFindings: [advisoryOn(file.filename)] },
                );
                entry.routes[file.filename] = routeOf(out, file.filename);
                const inl = await postInline(out.validSuggestions, out.discardedSuggestions, m.prFiles as any);
                entry.inlinePosts.push(...inl.calls.map((c: any) => `${c.req.path} ${c.req.start_line ?? ''}-${c.req.line}`));
            }
            res[name] = entry;
        }
        rec('S3', res);
    });
});

describe('QA2671 r3 S7 citation of a PR-level finding', () => {
    it('S7', async () => {
        const raw = load('pr-fixture-rename-and-mode-only.json');
        const { prFiles } = await mapAll(raw);
        const RN = 'qa2671/Telemetry/SessionTelemetryClient.cs';
        const res: Record<string, any> = {};
        for (const [k, s] of [['minus3', -3], ['minus1', -1], ['zero', 0], ['undef', undefined], ['n19', 19], ['str19', '19']] as Array<[string, any]>) {
            n = 0;
            const { out } = await runStage([f(RN, s, s === undefined ? undefined : 21, { label: 'security' })], { changedFiles: prFiles });
            res[k] = (out.validSuggestionsByPR ?? []).map((x: any) => String(x.suggestionContent).split('\n')[0].slice(0, 90));
            if (!res[k].length) res[k] = routeOf(out, RN);
        }
        // analyzer finding (separate cite branch)
        const { out } = await runStage([], { changedFiles: prFiles, analyzerFindings: [{ ...advisoryOn(RN), startLine: -2, endLine: -2 }] });
        res.analyzer_minus2 = (out.validSuggestionsByPR ?? []).map((x: any) => String(x.suggestionContent).split('\n')[0].slice(0, 90));
        rec('S7', res);
    });
});

describe('QA2671 r3 S10 MCP get-diff-for-file', () => {
    it('S10', async () => {
        const raw = [
            ...load('pr-fixture-rename-and-mode-only.json'),
            SYNTH.d_modified_with_patch,
            SYNTH.c_size_withheld,
        ];
        const gh = ghWith(raw);
        const tool: any = new CodeManagementTools({ getFilesByPullRequestId: (p: any) => gh.getFilesByPullRequestId(p) } as any).getDiffForFile();
        const res: Record<string, any> = {};
        for (const r of raw) {
            const out: any = await tool.execute({ organizationId: 'o', teamId: 't', repository: { id: 'r', name: 'claude-ares' }, prNumber: 12, filePath: r.filename });
            res[r.filename] = out.structuredContent;
        }
        const tool2: any = new CodeManagementTools({ getFilesByPullRequestId: async () => [{ filename: 'x.ts' }, { filename: 'y.ts', patch: '' }] } as any).getDiffForFile();
        res.stub_undefined = (await tool2.execute({ organizationId: 'o', teamId: 't', repository: { id: 'r', name: 'r' }, prNumber: 1, filePath: 'x.ts' })).structuredContent;
        res.stub_empty = (await tool2.execute({ organizationId: 'o', teamId: 't', repository: { id: 'r', name: 'r' }, prNumber: 1, filePath: 'y.ts' })).structuredContent;
        rec('S10', res);
    });
});

describe('QA2671 r3 S4 other readers of GitHub files', () => {
    it('S4', async () => {
        const raw = [...load('pr-fixture-rename-and-mode-only.json'), SYNTH.e_png_modified, SYNTH.f_empty_added, SYNTH.d_modified_with_patch];
        const { prFiles } = await mapAll(raw);
        const absent = prFiles.map((x: any) => { const { patch, ...rest } = x; return x.patch === '' ? rest : x; });
        const fetchStage: any = Object.create(FetchChangedFilesStage.prototype);
        fetchStage.logger = { error: () => {}, log: () => {}, warn: () => {} };
        const readers = async (files: any[]) => {
            const lines = fetchStage.prepareFilesWithLineNumbers(files, []).map((x: any) => ({ f: x.filename, withLines: x.patchWithLinesStr === undefined ? '<absent>' : x.patchWithLinesStr.length }));
            const approval = {
                maxLines: evaluateApprovalFileConditions({ maxChangedLines: 100 } as any, files),
                included: evaluateApprovalFileConditions({ includedFiles: ['qa2671/**'] } as any, files),
            };
            const eligibility = await assessPolicyEligibility({ organizationId: 'o', repositoryId: 'r', prNumber: 1, headSha: 'h', baseSha: 'b', title: 't', author: 'a', labels: [], files, policy: { id: 'p', instruction: 'only docs' }, modelSlot: { provider: 'openai', model: 'x' } } as any).then((r: any) => r.status).catch((e: any) => 'threw: ' + String(e?.message).slice(0, 80));
            return {
                prepareFilesWithLineNumbers: lines,
                approval,
                policyEligibility: eligibility,
                unshownCodePath: unshownCodePath(files) ?? null,
                changeRiskDiff: buildChangeRiskDiff(files),
                businessValidationDiff: formatPullRequestDiff(files as any),
            };
        };
        const withEmpty = await readers(prFiles);
        const withAbsent = await readers(absent);
        rec('S4', { mapped: prFiles.map(show), withEmptyPatch: withEmpty, withAbsentPatch: withAbsent, identical: JSON.stringify(withEmpty) === JSON.stringify(withAbsent) });
    });
});

// ---------- S5 summary ----------
const runSummary3 = async (findings: any[], opts: { issue?: Mode['issue']; review?: Mode['review']; msgs?: any; files?: any[]; lastExecution?: any; errors?: any[]; lang?: string; hide?: boolean }) => {
    n = 0; logs.length = 0;
    const renameOnly = [{ filename: RENAMED, previous_filename: OLD, status: 'renamed', patch: '' }];
    const { out } = await runStage(findings, { changedFiles: opts.files ?? renameOnly });
    const calls: any[] = [];
    const gh = makeGithub(calls, { issue: opts.issue ?? 'ok', review: opts.review ?? 'ok' });
    const octo = await (gh as any).instanceOctokit();
    octo.issues.updateComment = async (req: any) => { calls.push({ api: 'issues.updateComment', req: { comment_id: req.comment_id, body: req.body } }); return { data: {} }; };
    const minimized: any[] = [];
    jest.spyOn(gh as any, 'instanceGraphQL').mockResolvedValue(async (_q: string, vars: any) => { minimized.push(vars); return { minimizeComment: { minimizedComment: { isMinimized: true } } }; });
    const cms = new CodeManagementService({ findOne: jest.fn().mockResolvedValue({ platform: 'GITHUB' }) } as any, { getCodeManagementService: () => gh } as any);
    (cms as any).getCommitsForPullRequestForCodeReview = async () => [{ sha: 'head-sha' }];
    const cm = new CommentManagerService({} as any, new MessageTemplateProcessor() as any, {} as any, {} as any, cms as any, {} as any);
    const prStage = new CreatePrLevelCommentsStage(cm as any, suggestionSvc(), { addPrLevelSuggestions: async () => {} } as any);
    const afterPr = await (prStage as any).executeStage(out);
    const fileStage = new CreateFileCommentsStage(cm as any, { aggregateAndSaveDataStructure: async () => {}, newSuggestionId: () => require('crypto').randomUUID() } as any, {
        resolveImplementedSuggestionsOnPlatform: jest.fn().mockResolvedValue(undefined),
        verifyIfSuggestionsWereSent: jest.fn().mockResolvedValue([]),
        extractRepriorizedSuggestions: jest.fn().mockReturnValue({ repriorizedSuggestions: [], filteredDiscardedSuggestions: [] }),
    } as any);
    const afterFile = await (fileStage as any).executeStage(afterPr);
    const ctx = frozenContext({
        ...afterFile,
        initialCommentData: { commentId: 555, noteId: 0, threadId: 0 },
        pullRequestMessagesConfig: { ...(opts.msgs ?? {}), ...(opts.hide ? { globalSettings: { hideComments: true } } : {}) },
        lastExecution: opts.lastExecution,
        errors: opts.errors ?? [],
        codeReviewConfig: { ...afterFile.codeReviewConfig, languageResultPrompt: opts.lang ?? 'en-US' },
    }) as any;
    const sum = new UpdateCommentsAndGenerateSummaryStage(cm as any, {} as any, { execute: jest.fn().mockResolvedValue({ action: 'skipped' }) } as any, cms as any);
    let err: string | null = null;
    try { await (sum as any).executeStage(ctx); } catch (e: any) { err = String(e?.message ?? e).slice(0, 200); }
    const firstLines = (b: string) => b.split('\n').filter((l) => l.trim() && !l.startsWith('<!--')).slice(0, 2).join(' | ').slice(0, 220);
    const summaryCalls = calls.filter((c) => c.api === 'issues.updateComment' || (c.api === 'issues.createComment' && !/qa2671\//.test(c.req.body)));
    return {
        prLevel: (afterPr.prLevelCommentResults ?? []).map((r: any) => r.deliveryStatus),
        inline: (afterFile.lineComments ?? []).map((r: any) => r.deliveryStatus),
        summary: summaryCalls.map((c) => `${c.api}: ${firstLines(c.req.body)}`),
        template: summaryCalls.some((c) => /QA2671 r3 end template/.test(c.req.body ?? '')),
        couldNotBePosted: summaryCalls.some((c) => /could not be posted|não puderam ser publicados|não puderam ser postados/i.test(c.req.body ?? '')),
        minimized: minimized.length,
        full: summaryCalls.map((c) => c.req.body),
        error: err,
    };
};

describe('QA2671 r3 S5 end-only template when nothing was delivered', () => {
    it('S5', async () => {
        const END = (status = PullRequestMessageStatus.ACTIVE) => ({ status, content: 'QA2671 r3 end template - {{reviewedFilesCount}}' });
        const OFF = { status: PullRequestMessageStatus.OFF, content: 'start' };
        const START = { status: PullRequestMessageStatus.ACTIVE, content: 'Review started' };
        const CTRL = [{ filename: CONTROL, status: 'modified', patch: PATCH_CONTROL }];
        const mixed = [{ filename: RENAMED, previous_filename: OLD, status: 'renamed', patch: '' }, ...CTRL];
        const res: Record<string, any> = {};
        const rn = () => [f(RENAMED, 19, 30, { label: 'bug' })];
        const ctl = () => [f(CONTROL, 11, 11, { label: 'bug' })];
        res.a_startOFF_endACTIVE_prlevel_refused = await runSummary3(rn(), { issue: 'prfail', msgs: { startReviewMessage: OFF, endReviewMessage: END() } });
        res.b_startOWO_endEVERYPUSH_incremental_refused = await runSummary3(rn(), { issue: 'prfail', msgs: { startReviewMessage: { status: PullRequestMessageStatus.ONLY_WHEN_OPENED, content: 's' }, endReviewMessage: END(PullRequestMessageStatus.EVERY_PUSH) }, lastExecution: { lastAnalyzedCommit: { sha: 'prev' }, commentId: 1 } });
        res.c_inline_only_422 = await runSummary3(ctl(), { review: '422', files: CTRL, msgs: { endReviewMessage: END() } });
        res.d_mixed_prlevel_sent_inline_refused = await runSummary3([...rn(), ...ctl()], { review: '422', files: mixed, msgs: { endReviewMessage: END() } });
        res.e_zero_findings = await runSummary3([], { msgs: { endReviewMessage: END() } });
        res.f_reviewFailed = await runSummary3(rn(), { issue: 'prfail', msgs: { endReviewMessage: END() }, errors: [{ severity: 'critical', message: 'boom', stage: 'x' }] });
        res.g_refused_partial_errors = await runSummary3(rn(), { issue: 'prfail', msgs: { endReviewMessage: END() }, errors: [{ severity: 'partial', message: 'one agent failed', stage: 'x' }] });
        res.h_refused_hideComments = await runSummary3(rn(), { issue: 'prfail', msgs: { endReviewMessage: END() }, hide: true });
        res.h2_sent_hideComments = await runSummary3(rn(), { msgs: { endReviewMessage: END() }, hide: true });
        res.i_refused_ptBR = await runSummary3(rn(), { issue: 'prfail', msgs: { endReviewMessage: END() }, lang: 'pt-BR' });
        res.i_refused_frFR = await runSummary3(rn(), { issue: 'prfail', msgs: { endReviewMessage: END() }, lang: 'fr-FR' });
        res.j_end_only_sent_control = await runSummary3(rn(), { msgs: { endReviewMessage: END() } });
        res.k_no_template_refused_control = await runSummary3(rn(), { issue: 'prfail' });
        res.l_start_end_refused_control = await runSummary3(rn(), { issue: 'prfail', msgs: { startReviewMessage: START, endReviewMessage: END() } });
        res.m_start_end_sent_control = await runSummary3(rn(), { msgs: { startReviewMessage: START, endReviewMessage: END() } });
        rec('S5', res);
    });
});
