/* QA #2671 harness — not committed. Runs the real AgentReviewStage post-processing,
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
type Mode = { issue?: 'ok' | '503' | 'noid' | '403'; review?: 'ok' | '403' | 'reject-reversed' };
const makeGithub = (calls: any[], mode: Mode) => {
    const gh = new GithubService({} as any, {} as any, {} as any, { getFromCache: jest.fn(), addToCache: jest.fn() } as any, { get: jest.fn() } as any);
    jest.spyOn(gh as any, 'getGithubAuthDetails').mockResolvedValue({ org: 'kodus-olimpo', authMode: 'token' });
    let id = 1000;
    const octo: any = ({
        issues: {
            createComment: async (req: any) => {
                calls.push({ api: 'issues.createComment', req: { issue_number: req.issue_number, body: req.body } });
                if (mode.issue === '503') { const e: any = new Error('Service Unavailable'); e.status = 503; throw e; }
                if (mode.issue === '403') { const e: any = new Error('Forbidden'); e.status = 403; throw e; }
                if (mode.issue === 'noid') return { data: {} };
                return { data: { id: ++id } };
            },
        },
        pulls: {
            createReviewComment: async (req: any) => {
                const { body, ...rest } = req;
                calls.push({ api: 'pulls.createReviewComment', req: rest });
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


// ======================= RETEST (#2753) =======================
const show = (f: any) => ({ filename: f.filename, status: f.status, patch: f.patch === undefined ? '<absent>' : f.patch === null ? '<null>' : JSON.stringify(f.patch).slice(0, 70) });
const routeOf = (out: any, file: string) => {
    const pr = (out.validSuggestionsByPR ?? []).filter((s: any) => (s.suggestionContent ?? '').includes(file)).map((s: any) => `PR-level(${s.label})`);
    const inl = (out.validSuggestions ?? []).filter((s: any) => s.relevantFile === file).map((s: any) => `inline(${s.label} ${s.relevantLinesStart}-${s.relevantLinesEnd})`);
    const disc = (out.discardedSuggestions ?? []).filter((s: any) => s.relevantFile === file).map((s: any) => `discarded(${s.label}:${s.priorityStatus})`);
    const all = [...pr, ...inl, ...disc];
    return all.length ? all.join(' + ') : 'lost';
};
const advisoryOn = (path: string) => ({ tool: 'dependencies', ruleId: 'osv/GHSA-qa', path, startLine: 2, endLine: 2, severity: 'error', message: 'lodash 4.17.20 is vulnerable', subject: 'lodash@4.17.20' });

describe('QA2671 retest harness', () => {
    it('R-M19 reversed range on files with hunks, full stage path -> GitHub POST', async () => {
        const cases: Record<string, any> = {
            asc_19_30: f(H1930, 19, 30, { label: 'bug' }),
            rev_30_19: f(H1930, 30, 19, { label: 'bug' }),
            asc_120_180: f(WIDE, 120, 180, { label: 'bug' }),
            rev_180_120: f(WIDE, 180, 120, { label: 'bug' }),
            rev_kody_30_19: f(H1930, 30, 19, { label: 'kody_rules', brokenKodyRulesIds: ['rule-token'] }),
            rev_edited_12_11: f(EDITED, 12, 11, { label: 'security' }),
            rev_partial_35_25: f(H1930, 35, 25, { label: 'bug' }),
            rev_outside_60_50: f(H1930, 60, 50, { label: 'bug' }),
            start_only_25: f(H1930, 25, undefined, { label: 'bug' }),
            end_only_25: f(H1930, undefined, 25, { label: 'bug' }),
            same_line_22: f(H1930, 22, 22, { label: 'bug' }),
        };
        const res: Record<string, any> = {};
        for (const [name, s] of Object.entries(cases)) {
            n = 0;
            logs.length = 0;
            let out: any;
            try { out = (await runStage([s])).out; } catch (e: any) { res[name] = { error: String(e?.message ?? e).slice(0, 200) }; continue; }
            const inl = await postInline(out.validSuggestions, out.discardedSuggestions);
            res[name] = {
                route: routeOf(out, s.relevantFile),
                posts: inl.calls.map((c: any) => ({ path: c.req.path, start_line: c.req.start_line, line: c.req.line })),
                delivery: inl.lineComments.map((l: any) => l.deliveryStatus),
                logs: msgs(/AGENT\] (Snapped|Dropped)/), errs: logs.filter((l) => l.level === 'error').map((l) => l.message).slice(0, 3),
            };
        }
        rec('R-M19', res);
    });

    it('R-M27/X1 provider file shapes (real mappers) -> routing of a model finding and an analyzer advisory', async () => {
        const res: Record<string, any> = {};
        const routeFile = async (file: any) => {
            const { out } = await runStage(
                [f(file.filename, 2, 3, { label: 'bug' })],
                { changedFiles: [{ filename: CONTROL, status: 'modified', patch: PATCH_CONTROL }, file], analyzerFindings: [advisoryOn(file.filename)] },
            );
            return routeOf(out, file.filename);
        };
        // GitHub
        const gh = new GithubService({} as any, {} as any, {} as any, { getFromCache: jest.fn(), addToCache: jest.fn() } as any, { get: jest.fn() } as any);
        jest.spyOn(gh as any, 'getGithubAuthDetails').mockResolvedValue({ org: 'o', authMode: 'token' });
        const ghFiles = [
            { filename: 'qa2671/pure-rename.ts', status: 'renamed', previous_filename: 'qa2671/old.ts', additions: 0, deletions: 0, changes: 0 },
            { filename: 'qa2671/mode-only.sh', status: 'changed', additions: 0, deletions: 0, changes: 0 },
            { filename: 'qa2671/logo-renamed.png', status: 'renamed', previous_filename: 'qa2671/logo.png' },
            { filename: 'qa2671/huge.ts', status: 'modified', additions: 4000, deletions: 10, changes: 4010 },
            { filename: 'qa2671/edit.ts', status: 'modified', patch: '@@ -1,2 +1,3 @@\n a\n+b\n c' },
            { filename: 'qa2671/crlf.ts', status: 'modified', patch: '@@ -1,2 +1,3 @@\r\n a\r\n+b\r\n c' },
            { filename: 'qa2671/empty-added.ts', status: 'added', additions: 0, deletions: 0, changes: 0 },
        ];
        jest.spyOn(gh as any, 'instanceOctokit').mockResolvedValue({ paginate: async () => ghFiles, rest: { pulls: { listFiles: {} } } });
        let mapped: any[] = [];
        try {
            mapped = await gh.getFilesByPullRequestId({ organizationAndTeamData: { organizationId: 'org-A', teamId: 't' }, repository: { id: 'r', name: 'claude-ares' }, prNumber: 7 } as any);
        } catch (e: any) { res.GitHubError = String(e?.message ?? e); }
        res.GitHub = [];
        for (const m of mapped ?? []) res.GitHub.push({ ...show(m), routed: await routeFile(m) });
        // GitLab
        const gl = new GitlabService({} as any, {} as any, {} as any, { get: jest.fn() } as any, {} as any);
        jest.spyOn(gl as any, 'getAuthDetails').mockResolvedValue({});
        const diffs = [
            { old_path: 'qa2671/old.ts', new_path: 'qa2671/pure-rename.ts', renamed_file: true, new_file: false, deleted_file: false, diff: '' },
            { old_path: 'qa2671/mode-only.sh', new_path: 'qa2671/mode-only.sh', a_mode: '100644', b_mode: '100755', new_file: false, renamed_file: false, deleted_file: false, diff: '' },
            { old_path: 'qa2671/logo.png', new_path: 'qa2671/logo-renamed.png', renamed_file: true, new_file: false, deleted_file: false, diff: 'Binary files a/qa2671/logo.png and b/qa2671/logo-renamed.png differ\n' },
            { old_path: 'qa2671/big.ts', new_path: 'qa2671/big.ts', new_file: false, renamed_file: false, deleted_file: false, collapsed: true, too_large: true, diff: '' },
            { old_path: 'qa2671/edit.ts', new_path: 'qa2671/edit.ts', new_file: false, renamed_file: false, deleted_file: false, diff: '@@ -1,2 +1,3 @@\n a\n+b\n c\n' },
        ];
        jest.spyOn(gl as any, 'instanceGitlabApi').mockReturnValue({ MergeRequests: { allDiffs: async () => diffs } });
        let glMapped: any[] = [];
        try {
            glMapped = await gl.getFilesByPullRequestId({ organizationAndTeamData: { organizationId: 'org-A', teamId: 't' }, repository: { id: 'r' }, prNumber: 7 } as any);
        } catch (e: any) { res.GitLabError = String(e?.message ?? e); }
        res.GitLab = [];
        for (const m of glMapped ?? []) res.GitLab.push({ ...show(m), routed: await routeFile(m) });
        // Bitbucket Cloud / Forgejo whole-PR diff
        const raw = [
            'diff --git a/qa2671/old.ts b/qa2671/pure-rename.ts', 'similarity index 100%', 'rename from qa2671/old.ts', 'rename to qa2671/pure-rename.ts',
            'diff --git a/qa2671/mode-only.sh b/qa2671/mode-only.sh', 'old mode 100644', 'new mode 100755',
            'diff --git a/qa2671/edit.ts b/qa2671/edit.ts', 'index 1..2 100644', '--- a/qa2671/edit.ts', '+++ b/qa2671/edit.ts', '@@ -1,2 +1,3 @@', ' a', '+b', ' c',
            '',
        ].join('\n');
        res.splitUnifiedDiff = [];
        for (const m of splitUnifiedDiff(raw) as any[]) res.splitUnifiedDiff.push({ ...show(m), routed: await routeFile(m) });
        // Azure computed patches (real _generateFileDiffForAzure)
        const helper = new AzureReposRequestHelper();
        const content = Array.from({ length: 30 }, (_, i) => `const l${i + 1} = ${i};`).join('\n');
        jest.spyOn(helper, 'getFileContent').mockImplementation(async (p: any) => {
            if (p.filePath === '/qa2671/empty-added.ts') return { content: '' } as any;
            if (p.filePath === '/qa2671/edit.ts' && p.commitId === 'base') return { content: content.replace('const l5 = 4;', 'const l5 = 99;') } as any;
            return { content } as any;
        });
        const az = new AzureReposService({} as any, {} as any, {} as any, helper, { get: jest.fn() } as any);
        res.Azure = [];
        for (const [fp, ct] of [['/qa2671/edit.ts', 'edit'], ['/qa2671/same.ts', 'edit, rename'], ['/qa2671/empty-added.ts', 'add']] as const) {
            const m = await (az as any)._generateFileDiffForAzure({ orgName: 'o', token: 't', projectId: 'p', repositoryId: 'r', filePath: fp, baseCommitId: 'base', targetCommitId: 'head', changeType: ct });
            res.Azure.push({ ...show(m), routed: await routeFile(m) });
        }
        rec('R-M27', res);
    });

    it('R-M32 custom agent finding on a pure rename keeps its agent (record, posted body, persisted record)', async () => {
        const agentCfg = { id: 'agent-1', name: 'Token Guard', enabled: true, instructions: 'x', scope: { include: ['qa2671/**'] }, tools: {}, presentation: { tag: { color: 'red' } } };
        const { out } = await runStage(
            [f(RENAMED, 19, 30, { label: 'custom_agent', customAgent: { id: 'agent-1', name: 'Token Guard', color: 'red' } })],
            { codeReviewConfig: { ...baseCtx().codeReviewConfig, customAgents: [agentCfg] } },
        );
        const calls: any[] = [];
        const saved: any[] = [];
        const cm = makeCommentManager(calls, { issue: 'ok' });
        const stage = new CreatePrLevelCommentsStage(cm as any, suggestionSvc(), { addPrLevelSuggestions: async (...a: any[]) => { saved.push(a[3]); } } as any);
        await (stage as any).executeStage(out);
        rec('R-M32', {
            prLevelRecords: (out.validSuggestionsByPR ?? []).map((s: any) => ({ label: s.label, customAgent: s.customAgent ?? null })),
            inline: (out.validSuggestions ?? []).length,
            postedBodyHead: calls.filter((c) => c.api === 'issues.createComment').map((c) => c.req.body.split('\n').slice(0, 3).join(' | ')),
            persisted: saved.flat().map((s: any) => ({ label: s.label, deliveryStatus: s.deliveryStatus, customAgent: s.customAgent ?? null })),
        });
    });

    it('R-M11 end-of-review summary on a rename-only PR (AgentReview -> CreatePrLevelComments -> UpdateCommentsAndGenerateSummary, real CommentManager)', async () => {
        const res: Record<string, any> = {};
        const renameOnly = [{ filename: RENAMED, previous_filename: OLD, status: 'renamed' }];
        const START = { status: PullRequestMessageStatus.ACTIVE, content: 'Review started' };
        const END = { status: PullRequestMessageStatus.ACTIVE, content: 'QA2671 custom end template' };
        const variants: Record<string, { findings: any[]; issue?: Mode['issue']; msgs?: any; files?: any[] }> = {
            default_sent: { findings: [f(RENAMED, 19, 30, { label: 'bug' }), f(RENAMED, 19, 19, { label: 'kody_rules', brokenKodyRulesIds: ['rule-token'] })] },
            default_failed: { findings: [f(RENAMED, 19, 30, { label: 'bug' })], issue: '403' },
            default_clean_no_findings: { findings: [] },
            template_start_end_sent: { findings: [f(RENAMED, 19, 30, { label: 'bug' })], msgs: { startReviewMessage: START, endReviewMessage: END } },
            template_start_end_failed: { findings: [f(RENAMED, 19, 30, { label: 'bug' })], issue: '403', msgs: { startReviewMessage: START, endReviewMessage: END } },
            template_end_only_sent: { findings: [f(RENAMED, 19, 30, { label: 'bug' })], msgs: { endReviewMessage: END } },
        };
        for (const [name, v] of Object.entries(variants)) {
            n = 0; logs.length = 0;
            const { out } = await runStage(v.findings, { changedFiles: v.files ?? renameOnly });
            const calls: any[] = [];
            const gh = makeGithub(calls, { issue: v.issue ?? 'ok' });
            const octo = await (gh as any).instanceOctokit();
            octo.issues.updateComment = async (req: any) => { calls.push({ api: 'issues.updateComment', req: { comment_id: req.comment_id, body: req.body } }); return { data: {} }; };
            const cms = new CodeManagementService({ findOne: jest.fn().mockResolvedValue({ platform: 'GITHUB' }) } as any, { getCodeManagementService: () => gh } as any);
            (cms as any).getCommitsForPullRequestForCodeReview = async () => [{ sha: 'head-sha' }];
            const cm = new CommentManagerService({} as any, new MessageTemplateProcessor() as any, {} as any, {} as any, cms as any, {} as any);
            const prStage = new CreatePrLevelCommentsStage(cm as any, suggestionSvc(), { addPrLevelSuggestions: async () => {} } as any);
            const afterPr = await (prStage as any).executeStage(out);
            const ctx = frozenContext({
                ...afterPr,
                lineComments: [],
                initialCommentData: { commentId: 555, noteId: 0, threadId: 0 },
                pullRequestMessagesConfig: v.msgs ?? { startReviewMessage: START },
                lastExecution: undefined,
                codeReviewConfig: { ...afterPr.codeReviewConfig, languageResultPrompt: 'en-US' },
            }) as any;
            const sum = new UpdateCommentsAndGenerateSummaryStage(cm as any, {} as any, { execute: jest.fn().mockResolvedValue({ action: 'skipped' }) } as any, cms as any);
            let err: string | null = null;
            try { await (sum as any).executeStage(ctx); } catch (e: any) { err = String(e?.message ?? e).slice(0, 200); }
            const firstLine = (b: string) => b.split('\n').filter((l) => l.trim() && !l.startsWith('<!--')).slice(0, 3).join(' | ').slice(0, 260);
            res[name] = {
                prLevelResults: (afterPr.prLevelCommentResults ?? []).map((r: any) => r.deliveryStatus),
                prLevelPosts: calls.filter((c) => c.api === 'issues.createComment').length,
                summaryUpdates: calls.filter((c) => c.api === 'issues.updateComment').map((c) => firstLine(c.req.body)),
                summaryCreates: calls.filter((c) => c.api === 'issues.createComment' && !/qa2671\//.test(c.req.body)).map((c) => firstLine(c.req.body)),
                saysNoIssues: calls.some((c) => /No issues were found/.test(c.req.body ?? '')),
                error: err,
            };
        }
        rec('R-M11', res);
    });
});

describe('QA2671 replay of live GitHub PR files (claude-ares#12)', () => {
    it('R-M27-live GitHub mode-only file as GitHub returns it (status modified, no patch)', async () => {
        const live = JSON.parse(fs.readFileSync(process.env.QA_GH_FILES as string, 'utf8'));
        const gh = new GithubService({} as any, {} as any, {} as any, { getFromCache: jest.fn(), addToCache: jest.fn() } as any, { get: jest.fn() } as any);
        jest.spyOn(gh as any, 'getGithubAuthDetails').mockResolvedValue({ org: 'o', authMode: 'token' });
        jest.spyOn(gh as any, 'instanceOctokit').mockResolvedValue({ paginate: async () => live, rest: { pulls: { listFiles: {} } } });
        const mapped = await gh.getFilesByPullRequestId({ organizationAndTeamData: { organizationId: 'org-A', teamId: 't' }, repository: { id: 'r', name: 'claude-ares' }, prNumber: 12 } as any);
        const SH = 'qa2671/deploy-kiosk.sh';
        const CSF = 'qa2671/Telemetry/SessionTelemetryClient.cs';
        const { out } = await runStage([
            f(SH, 1, 1, { label: 'kody_rules', brokenKodyRulesIds: ['rule-strict'], oneSentenceSummary: 'Deploy script is missing set -euo pipefail' }),
            f(SH, 3, 4, { label: 'bug' }),
            f(CSF, 21, 21, { label: 'security' }),
        ], { changedFiles: mapped });
        const inl = await postInline(out.validSuggestions, out.discardedSuggestions, mapped as any);
        rec('R-M27-live', {
            mapped: mapped.map((m: any) => show(m)),
            routes: { [SH]: routeOf(out, SH), [CSF]: routeOf(out, CSF) },
            inlinePosts: inl.calls.map((c: any) => ({ path: c.req.path, line: c.req.line, start_line: c.req.start_line })),
        });
    });
});
