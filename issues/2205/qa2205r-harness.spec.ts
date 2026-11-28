/* QA #2205 refix harness: real GeneralistAgentProvider.execute, real planner, batch
 * runner and prompt builder. Stubbed: model resolution, the agent loop (model boundary),
 * the Langfuse wrapper. Dumps every first-call prompt plus the finder's tool schemas so
 * a script can count them with DeepSeek's tokenizer. Not committed. */
jest.mock('@libs/code-review/infrastructure/agents/collaborators/model-factory', () => ({ resolveReviewAgentModel: jest.fn() }));
jest.mock('@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter', () => ({ runAgentLoopViaCore: jest.fn() }));
jest.mock('@libs/code-review/infrastructure/agents/collaborators/review-observability', () => ({ runAgentWithTrace: jest.fn() }));
jest.mock('@libs/code-review/infrastructure/agents/collaborators/context-fit-planner', () => {
    const actual = jest.requireActual('@libs/code-review/infrastructure/agents/collaborators/context-fit-planner');
    return { ...actual, estimatePromptTokens: jest.fn(actual.estimatePromptTokens) };
});

import * as fs from 'fs';
import { GeneralistAgentProvider } from '@libs/code-review/infrastructure/agents/providers/generalist-agent.provider';
import { resolveReviewAgentModel } from '@libs/code-review/infrastructure/agents/collaborators/model-factory';
import { runAgentLoopViaCore } from '@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter';
import { runAgentWithTrace } from '@libs/code-review/infrastructure/agents/collaborators/review-observability';
import { resolveAdaptiveProfile } from '@libs/code-review/infrastructure/agents/engine/adaptive-fit';
import * as planner from '@libs/code-review/infrastructure/agents/collaborators/context-fit-planner';
import { handlePatchDeletions, convertToUnifiedDiffWithLineNumbers } from '@libs/common/utils/patch';
import { buildFinderToolRegistry } from '@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter';
import { submitResultTool } from '@libs/code-review/infrastructure/agents/core/finder.agent';

const P: any = planner;
const OUT: any = {};
const OD = process.env.QA2205_PROMPTS!;
const SHA = process.env.QA2205_SHA!;
const FX = process.env.QA2205_FX!;
fs.mkdirSync(OD, { recursive: true });
afterAll(() => fs.writeFileSync(process.env.QA2205_OUT!, JSON.stringify(OUT, null, 1)));
const fx = (p: string) => JSON.parse(fs.readFileSync(FX + '/' + p, 'utf8'));

function toFileChanges(files: Record<string, string>): any[] {
    return Object.keys(files).sort().map((filename) => {
        const content = files[filename];
        const lines = content.endsWith('\n') ? content.slice(0, -1).split('\n') : content.split('\n');
        const patch = `@@ -0,0 +1,${lines.length} @@\n` + lines.map((l) => '+' + l).join('\n');
        const formatted = handlePatchDeletions(patch, filename, 'added') as string;
        return { filename, status: 'added', additions: lines.length, deletions: 0, changes: lines.length, patch: formatted, patchWithLinesStr: convertToUnifiedDiffWithLineNumbers(formatted, { filename }) };
    });
}
const prep = (files: any[]) => files.map((f: any) => { const formatted = handlePatchDeletions(f.patch, f.filename, f.status) as string; return { ...f, patch: formatted, patchWithLinesStr: convertToUnifiedDiffWithLineNumbers(formatted, { filename: f.filename }) }; });

function model(window: number) {
    return {
        byokConfig: { provider: 'openai_compatible', model: 'accounts/fireworks/models/deepseek-v4p1-flash', apiKey: 'x' },
        main: { role: 'main', modelName: 'openai_compatible:accounts/fireworks/models/deepseek-v4p1-flash', modelId: 'accounts/fireworks/models/deepseek-v4p1-flash', maxInputTokens: window, byokProvider: 'openai_compatible' },
    };
}
function result() {
    return { findings: { reasoning: 'ok', suggestions: [] }, text: 'ok', steps: 3, toolCalls: [], finishReason: 'stop', source: 'json-parse', submittedResult: true,
        usage: { inputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 1, reasoningTokens: 0, totalTokens: 2 },
        discardedBySeverity: [], droppedByVerify: [], coverage: { covered: 1, total: 1 }, verification: null,
        anomalies: { stepsLe2: false, zeroToolCalls: false, zeroStrongEvidenceFiles: false, zeroCoverage: false, lowCoverage: false, lowStrongEvidenceFiles: false }, warnings: [] };
}

// The finder's tool set with a sandbox: what the model receives besides the prompts.
const fakeRemote: any = new Proxy({}, { get: () => async () => '' });
const toolDefs = [...buildFinderToolRegistry({ remoteCommands: fakeRemote, repositoryFullName: 'acme/repo' } as any).registry.list(), submitResultTool]
    .map((t: any) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.inputSchema } }));
fs.writeFileSync(`${OD}/tools.json`, JSON.stringify(toolDefs));

const estSpy = (planner as any).estimatePromptTokens as jest.Mock;
async function run(name: string, files: any[], window: number, prBody = 'body') {
    estSpy.mockClear();
    (resolveReviewAgentModel as jest.Mock).mockReset().mockResolvedValue(model(window));
    (runAgentWithTrace as jest.Mock).mockImplementation((_m: any, _i: any, fn: () => any) => fn());
    const loops: any[] = [];
    (runAgentLoopViaCore as jest.Mock).mockReset().mockImplementation(async (p: any) => {
        const i = loops.length + 1;
        const est = estSpy.mock.results[estSpy.mock.results.length - 1]?.value;
        const diff = p.changedFiles.map((f: any) => f.patchWithLinesStr ?? f.patch ?? '').join('\n');
        fs.writeFileSync(`${OD}/${SHA}-${name}-b${i}.json`, JSON.stringify({ system: p.systemPrompt, user: p.userPrompt, diff, files: p.changedFiles.length, window, estimate: est, budget: Math.floor(window * 0.55) }));
        loops.push({ files: p.changedFiles.length, estimate: est, sys: p.systemPrompt.length, user: p.userPrompt.length });
        return result();
    });
    const agent: any = new GeneralistAgentProvider({} as any, {} as any);
    const input: any = { organizationAndTeamData: { organizationId: 'o', teamId: 't' }, changedFiles: files, prNumber: 2205, repositoryId: 'r', repositoryFullName: 'acme/repo',
        prTitle: 'qa', prBody, baseBranch: 'main', remoteCommands: fakeRemote, languageResultPrompt: 'en-US', reviewMode: 'balanced', adaptiveProfile: resolveAdaptiveProfile(window) };
    let error: any;
    const t0 = Date.now();
    try { await agent.execute(input); } catch (e: any) { error = { name: e?.constructor?.name, message: String(e?.message).slice(0, 300) }; }
    OUT[name] = { window, budget: Math.floor(window * 0.55), loops, error, ms: Date.now() - t0 };
}

const small = () => { const s = fx('small20-GH.json'); return toFileChanges({ 'qa2205small20/fees/late-fee.ts': s['qa2205small20/fees/late-fee.ts'] }); };
const many = (n: number) => { const o: any = {}; for (let i = 0; i < n; i++) o[`qa2205many/rooms/room-${String(i).padStart(3, '0')}.ts`] = `export const ROOM_${i} = { id: 'R${i}', seats: ${20 + (i % 15)} };\n`; return toFileChanges(o); };

it('A1 one-file PR across small windows', async () => {
    for (const w of [8000, 12288, 16000, 20000, 22000, 24000, 32000]) await run(`A1_${w}`, small(), w);
    await run('CAL_M24', toFileChanges(fx('c24-GH.json')), 24000, 'Small school helpers with two specs.');
    await run('MANY110_32000', many(110), 32000);
});

it('A2 batches at 64K, 128K, 200K', async () => {
    await run('A2_gh5_64000', prep(fx('real-gh5.json')), 64000, 'b'.repeat(500));
    for (const w of [128000, 200000]) await run(`A2_xl_${w}`, toFileChanges(fx('xl-GH.json')), w);
});

it('R1 window too small: refusal text and log level', async () => {
    const { llmErrorLogLevel, classifyLLMError } = require('@libs/llm/error-classifier');
    for (const w of [2000, 3000, 3400, 4000]) {
        (resolveReviewAgentModel as jest.Mock).mockReset().mockResolvedValue(model(w));
        (runAgentWithTrace as jest.Mock).mockImplementation((_m: any, _i: any, fn: () => any) => fn());
        (runAgentLoopViaCore as jest.Mock).mockReset().mockResolvedValue(result());
        const agent: any = new GeneralistAgentProvider({} as any, {} as any);
        const input: any = { organizationAndTeamData: { organizationId: 'o', teamId: 't' }, changedFiles: small(), prNumber: 2205, repositoryId: 'r', repositoryFullName: 'acme/repo',
            prTitle: 'qa', prBody: 'body', baseBranch: 'main', remoteCommands: fakeRemote, languageResultPrompt: 'en-US', reviewMode: 'balanced', adaptiveProfile: resolveAdaptiveProfile(w) };
        let err: any;
        try { await agent.execute(input); } catch (e) { err = e; }
        const c = err ? classifyLLMError(err, 'openai_compatible') : undefined;
        OUT[`R1_${w}`] = { window: w, budget: Math.floor(w * 0.55), loops: (runAgentLoopViaCore as jest.Mock).mock.calls.length, ms: 0,
            refused: !!err, name: err?.name, message: err?.message, logLevel: err ? llmErrorLogLevel(err) : null, category: c?.category, friendly: c?.friendlyMessage };
    }
});
