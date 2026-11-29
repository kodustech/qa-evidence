/** QA #2628 retest 3, S5/S8: real measureToolSchemaTokens (provider private method) and the
 *  real core-loop overheadTokens (finderRunEnvironment), held vs not, at base/ctrl/cand. */
import * as fs from 'fs';
jest.mock('@libs/core/log/logger', () => ({ createLogger: () => ({ log() {}, info() {}, warn() {}, error() {}, debug() {}, verbose() {} }) }));
import { BaseCodeReviewAgentProvider } from '@libs/code-review/infrastructure/agents/providers/base-code-review-agent.provider';
import { finderRunEnvironment } from '@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter';
import { buildCustomAgentTools } from '@libs/code-review/infrastructure/agents/adapters/custom-agent-tools';

const REV = process.env.H_REV || 'unknown';
const OUT = process.env.H_OUT!;
const rc = () => ({
    read: async () => '', grep: async () => '', listDir: async () => '',
    exec: async (c: string) => ({ stdout: /--version/.test(c) ? 'ast-grep 0.39.0' : '', stderr: '', exitCode: 0 }),
});
const held = (r: any) => ({ ...r, hold: (w: any) => w() });
const linked = { list: () => [{ repository: 'o/linked', description: 'lib' }], ensureCloned: async () => null } as any;
const docs = { search: async () => [] } as any;
const variants: Record<string, any> = {
    minimal: {},
    github: { gitHubToken: 't', repositoryFullName: 'o/r' },
    githubCallgraphDocs: { gitHubToken: 't', repositoryFullName: 'o/r', callGraph: 'a -> b\nb -> c', docs: true },
    githubCallgraphDocsOutline: { gitHubToken: 't', repositoryFullName: 'o/r', callGraph: 'a -> b\nb -> c', docs: true, outlineFirst: true },
    linkedReference: { gitHubToken: 't', repositoryFullName: 'o/r', linkedRepoAccess: linked, knowledge: { skills: [{ path: 'o/kb:skills/a.md' }], docs: [{ path: 'o/kb2:docs/b.md' }] }, knowledgeReader: { isOtherRepository: (p: string) => p.includes(':'), readFile: async () => ({ status: 'ok', content: '' }) } },
    customAgent: { gitHubToken: 't', repositoryFullName: 'o/r', custom: true, conventionGuides: [] },
};

async function measure(v: any, withHold: boolean) {
    const remoteCommands = withHold ? held(rc()) : rc();
    const provider: any = Object.create(BaseCodeReviewAgentProvider.prototype);
    provider.documentationSearchService = v.docs ? docs : undefined;
    const input: any = { remoteCommands, gitHubToken: v.gitHubToken, repositoryFullName: v.repositoryFullName, callGraph: v.callGraph, linkedRepoAccess: v.linkedRepoAccess, knowledge: v.knowledge, knowledgeReader: v.knowledgeReader, changedFiles: [] };
    const toolSchemaTokens = provider.measureToolSchemaTokens(input);
    let extraTools: any[] | undefined;
    if (v.custom) {
        const toolset = await buildCustomAgentTools({ name: 'qa-2628', tools: { astGrepConfig: '.kody/ast-grep.yml' } } as any, {
            logContext: {}, remoteCommands, writeFile: async () => undefined, removeDir: async () => undefined, changedFiles: ['a.ts'], readTargetFile: async () => 'id: r\n',
        } as any);
        const mcp = (n: number) => ({ name: `mcp_qa_tool_${n}`, description: `MCP-like tool ${n} that queries an external tracker for issue ${n}`, inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'issue id' } }, required: ['id'] }, execute: async () => ({ output: '' }) });
        extraTools = [...toolset.tools, mcp(1), mcp(2)];
    }
    const env: any = finderRunEnvironment(
        { agentName: 'qa', systemPrompt: 'You are a reviewer.', userPrompt: 'u', changedFiles: [{ filename: 'a.ts' }], baseBranch: 'main', repositoryFullName: v.repositoryFullName, callGraph: v.callGraph, outlineFirst: v.outlineFirst, conventionGuides: v.conventionGuides, contextWindowTokens: 128_000, telemetryMetadata: {} } as any,
        { remoteCommands, gitHubToken: v.gitHubToken, documentationSearchService: v.docs ? docs : undefined, linkedRepoAccess: v.linkedRepoAccess, referenceRepositories: v.knowledge ? ['o/kb', 'o/kb2'] : undefined, extraTools } as any,
    );
    return { toolSchemaTokens, overheadTokens: env.overheadTokens, tools: env.tools.list().map((t: any) => t.name), astGrepLog: !!env.astGrepLog, coreToolsJson: JSON.stringify(env.tools.list()) };
}

it('S5 token estimates', async () => {
    const lines: string[] = [];
    for (const [k, v] of Object.entries(variants)) {
        const a = await measure(v, false);
        const b = await measure(v, true);
        lines.push(JSON.stringify({ rev: REV, variant: k, noHold: { toolSchemaTokens: a.toolSchemaTokens, overheadTokens: a.overheadTokens }, held: { toolSchemaTokens: b.toolSchemaTokens, overheadTokens: b.overheadTokens }, tools: b.tools, astGrepLog: b.astGrepLog, coreJsonHeldEqualsNoHold: a.coreToolsJson === b.coreToolsJson, coreJsonLen: [a.coreToolsJson.length, b.coreToolsJson.length] }));
    }
    fs.writeFileSync(OUT, lines.join('\n') + '\n');
});
