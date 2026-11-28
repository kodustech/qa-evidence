/* QA #2205 audit C1: custom agent with its own tools (astGrep, MCP read tools, skills) on the
 * 40-file fixture at 128K. Real CustomAgentProvider.execute, real buildCustomAgentTools /
 * buildCustomAgentMcpTools / buildKnowledgeTools, planner, batch runner, prompt builders.
 * Stubbed: model resolution, the agent loop (records each batch's first-call prompts AND the
 * tool list the loop would send: finder registry + secrets.extraTools + submitResult), the
 * trace wrapper, the MCP server (fake adapter listing read-only tools). Not committed. */
jest.mock('@libs/code-review/infrastructure/agents/collaborators/model-factory', () => ({ resolveReviewAgentModel: jest.fn() }));
jest.mock('@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter', () => ({ runAgentLoopViaCore: jest.fn() }));
jest.mock('@libs/code-review/infrastructure/agents/collaborators/review-observability', () => ({ runAgentWithTrace: jest.fn() }));
jest.mock('@libs/code-review/infrastructure/agents/collaborators/context-fit-planner', () => {
    const actual = jest.requireActual('@libs/code-review/infrastructure/agents/collaborators/context-fit-planner');
    return { ...actual, estimatePromptTokens: jest.fn(actual.estimatePromptTokens) };
});

import * as fs from 'fs';
import { CustomAgentProvider } from '@libs/code-review/infrastructure/agents/providers/custom-agent.provider';
import { GeneralistAgentProvider } from '@libs/code-review/infrastructure/agents/providers/generalist-agent.provider';
import { resolveReviewAgentModel } from '@libs/code-review/infrastructure/agents/collaborators/model-factory';
import { runAgentLoopViaCore } from '@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter';
import { runAgentWithTrace } from '@libs/code-review/infrastructure/agents/collaborators/review-observability';
import { resolveAdaptiveProfile } from '@libs/code-review/infrastructure/agents/engine/adaptive-fit';
import * as planner from '@libs/code-review/infrastructure/agents/collaborators/context-fit-planner';
import { handlePatchDeletions, convertToUnifiedDiffWithLineNumbers } from '@libs/common/utils/patch';
import { buildFinderToolRegistry } from '@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter';
import { submitResultTool } from '@libs/code-review/infrastructure/agents/core/finder.agent';

const OUT: any = {};
const OD = process.env.QA2205_PROMPTS!;
const FX = process.env.QA2205_FX!;
fs.mkdirSync(OD, { recursive: true });
afterAll(() => fs.writeFileSync(process.env.QA2205_OUT!, JSON.stringify(OUT, null, 1)));

function toFileChanges(files: Record<string, string>): any[] {
    return Object.keys(files).sort().map((filename) => {
        const content = files[filename];
        const lines = content.endsWith('\n') ? content.slice(0, -1).split('\n') : content.split('\n');
        const patch = `@@ -0,0 +1,${lines.length} @@\n` + lines.map((l) => '+' + l).join('\n');
        const formatted = handlePatchDeletions(patch, filename, 'added') as string;
        return { filename, status: 'added', additions: lines.length, deletions: 0, changes: lines.length, patch: formatted, patchWithLinesStr: convertToUnifiedDiffWithLineNumbers(formatted, { filename }) };
    });
}
function model(window: number) {
    return {
        byokConfig: { provider: 'openai_compatible', model: 'opencode_go/deepseek-v4.1-flash', apiKey: 'x' },
        main: { role: 'main', modelName: 'openai_compatible:opencode_go/deepseek-v4.1-flash', modelId: 'opencode_go/deepseek-v4.1-flash', maxInputTokens: window, byokProvider: 'openai_compatible' },
    };
}
function result() {
    return { findings: { reasoning: 'ok', suggestions: [] }, text: 'ok', steps: 3, toolCalls: [], finishReason: 'stop', source: 'json-parse', submittedResult: true,
        usage: { inputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 1, reasoningTokens: 0, totalTokens: 2 },
        discardedBySeverity: [], droppedByVerify: [], coverage: { covered: 1, total: 1 }, verification: null,
        anomalies: { stepsLe2: false, zeroToolCalls: false, zeroStrongEvidenceFiles: false, zeroCoverage: false, lowCoverage: false, lowStrongEvidenceFiles: false }, warnings: [] };
}

// Sandbox: ast-grep installed, files writable, so the real astGrep tool is offered.
const fakeRemote: any = new Proxy({}, { get: (_t, k) => k === 'exec' ? async () => ({ exitCode: 0, stdout: 'ast-grep 0.30.0', stderr: '' }) : async () => '' });
const sandbox: any = { repoDir: '/repo', writeFile: async () => undefined, run: async () => ({ exitCode: 0, stdout: '', stderr: '' }) };

// A Jira-like MCP server: read-only tools with realistic schemas.
const prop = (d: string) => ({ type: 'string', description: d });
const mcpTools = [
    ['get_issue', 'Get a Jira issue by key with its summary, description, status, assignee, labels, components, fix versions, linked issues and the latest comments. Use it to read the acceptance criteria of the ticket the pull request implements.', { issueKey: prop('Issue key such as ABC-123.'), fields: prop('Comma-separated field names to return; all when omitted.'), expand: prop('Extra sections: renderedFields, changelog, transitions.') }],
    ['search_issues', 'Search Jira issues with JQL and return key, summary, status and assignee for each match, paginated. Use it to find related tickets, epics or previous bugs on the same component.', { jql: prop('JQL query, for example project = ABC AND status != Done.'), maxResults: { type: 'number', description: 'Page size, at most 50.' }, startAt: { type: 'number', description: 'Offset of the first result.' }, fields: prop('Fields to return.') }],
    ['get_issue_comments', 'List the comments of a Jira issue, newest first, with author and creation date.', { issueKey: prop('Issue key.'), maxResults: { type: 'number', description: 'Page size.' } }],
    ['get_project', 'Get a Jira project with its components, issue types, versions and lead.', { projectKey: prop('Project key.') }],
    ['list_sprints', 'List the sprints of a board with their state, goal, start and end dates.', { boardId: { type: 'number', description: 'Board id.' }, state: prop('active, future or closed.') }],
    ['get_epic', 'Get an epic with its child issues and their status, to understand the scope the pull request belongs to.', { epicKey: prop('Epic key.'), includeChildren: { type: 'boolean', description: 'Include child issues.' } }],
].map(([name, description, properties]: any) => ({ name, description, inputSchema: { type: 'object', properties, required: [Object.keys(properties)[0]] }, annotations: { readOnlyHint: true } }));
const mcpManager: any = {
    getConnections: async (_o: any, format?: boolean) => format
        ? [{ integrationId: 'jira-1', name: 'jira', url: 'https://mcp.example/jira', type: 'http' }]
        : [{ organizationId: 'o', integrationId: 'jira-1', appName: 'jira' }],
};
const createMcpAdapter: any = () => ({ connect: async () => undefined, getTools: async () => mcpTools, disconnect: async () => undefined, executeTool: async () => ({}) });

const skills = ['nestjs-services', 'school-domain-rules', 'tuition-billing'].map((name, i) => ({
    name, description: `How the team writes ${name.replace(/-/g, ' ')} code.`, path: `.kody/skills/${name}/SKILL.md`, folder: `.kody/skills/${name}`,
    body: `# ${name}\n` + 'Rule: keep services free of transport concerns; validate inputs at the edge.\n'.repeat(12 + i), bodyTruncated: false, files: ['examples.md'],
}));
const knowledge: any = { ref: 'main', skills, docs: [{ path: 'docs/architecture.md', content: '# Architecture\n' + 'Modules own their data; cross-module reads go through services.\n'.repeat(40), truncated: false }], warnings: [] };
const knowledgeReader: any = { ref: 'main', readFile: async () => ({ status: 'ok', content: 'x' }), listFiles: async () => [], matchFiles: async () => [] };

const agentCfg: any = {
    id: 'qa2205-agent', name: 'qa2205 school conventions', instructions: 'Review against the school domain conventions and the linked Jira ticket.',
    tools: { astGrepConfig: 'id: no-console\nlanguage: typescript\nrule:\n  pattern: console.log($$$)\nmessage: no console.log in services\n', mcp: [{ integrationId: 'jira-1', tools: mcpTools.map((t) => t.name) }] },
    models: {},
};

const estSpy = (planner as any).estimatePromptTokens as jest.Mock;
async function run(name: string, agent: any, files: any[], window: number, extraInput: any = {}) {
    estSpy.mockClear();
    (resolveReviewAgentModel as jest.Mock).mockReset().mockResolvedValue(model(window));
    (runAgentWithTrace as jest.Mock).mockImplementation((_m: any, _i: any, fn: () => any) => fn());
    const loops: any[] = [];
    (runAgentLoopViaCore as jest.Mock).mockReset().mockImplementation(async (p: any, secrets: any) => {
        const i = loops.length + 1;
        const est = estSpy.mock.results[estSpy.mock.results.length - 1]?.value;
        const { registry } = buildFinderToolRegistry({ remoteCommands: secrets.remoteCommands, gitHubToken: secrets.gitHubToken, repositoryFullName: p.repositoryFullName, callGraph: p.callGraph,
            linkedRepoAccess: secrets.linkedRepoAccess, referenceRepositories: secrets.referenceRepositories, extraTools: secrets.extraTools } as any);
        const tools = [...registry.list(), submitResultTool].map((t: any) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.inputSchema } }));
        const diff = p.changedFiles.map((f: any) => f.patchWithLinesStr ?? f.patch ?? '').join('\n');
        fs.writeFileSync(`${OD}/${name}-b${i}.json`, JSON.stringify({ system: p.systemPrompt, user: p.userPrompt, diff, tools, files: p.changedFiles.length, window, estimate: est, budget: Math.floor(window * 0.55) }));
        loops.push({ files: p.changedFiles.length, estimate: est, toolNames: tools.map((t: any) => t.function.name), extraTools: (secrets.extraTools || []).map((t: any) => t.name) });
        return result();
    });
    const input: any = { organizationAndTeamData: { organizationId: 'o', teamId: 't' }, changedFiles: files, prNumber: 2205, repositoryId: 'r', repositoryFullName: 'acme/repo',
        prTitle: 'Add school services and reference tables', prBody: 'Attendance, enrollment, grading and tuition services with their reference tables.', baseBranch: 'main',
        remoteCommands: fakeRemote, languageResultPrompt: 'en-US', reviewMode: 'balanced', adaptiveProfile: resolveAdaptiveProfile(window), ...extraInput };
    let error: any;
    try { await agent.execute(input); } catch (e: any) { error = { name: e?.constructor?.name, message: String(e?.message).slice(0, 300) }; }
    OUT[name] = { window, budget: Math.floor(window * 0.55), loops, error };
}

it('C1 custom agent with own tools on the 40-file fixture', async () => {
    const xl = JSON.parse(fs.readFileSync(FX + '/xl-GH.json', 'utf8'));
    for (const w of [128000, 200000]) {
        await run(`C1_generalist_${w}`, new GeneralistAgentProvider({} as any, {} as any), toFileChanges(xl), w);
        await run(`C1_custom_${w}`, new CustomAgentProvider(agentCfg, {} as any, {} as any, undefined, undefined, { mcpManager, createMcpAdapter }), toFileChanges(xl), w,
            { knowledge, knowledgeReader, customAgentTooling: { sandbox } });
    }
    // Stress: the same agent with 30 read-only MCP tools selected (a large server, "all read tools").
    const many = Array.from({ length: 30 }, (_, i) => ({ ...mcpTools[i % mcpTools.length], name: `${mcpTools[i % mcpTools.length].name}_${i}` }));
    const bigAdapter: any = () => ({ connect: async () => undefined, getTools: async () => many, disconnect: async () => undefined, executeTool: async () => ({}) });
    const bigCfg = { ...agentCfg, tools: { ...agentCfg.tools, mcp: [{ integrationId: 'jira-1', tools: many.map((t) => t.name) }] } };
    await run('C1_custom30mcp_128000', new CustomAgentProvider(bigCfg, {} as any, {} as any, undefined, undefined, { mcpManager, createMcpAdapter: bigAdapter }), toFileChanges(xl), 128000,
        { knowledge, knowledgeReader, customAgentTooling: { sandbox } });
}, 600000);
