/* S4/S12: per env config -> resolveEnvProvider kind/name, env descriptor model, and the spec flags a slotless run gets
 * (buildVerifierAgentSpec / buildFinderAgentSpec with modelId 'resolved', exactly what the adapter passes). Works at merge and parent. */
import { randomBytes } from 'crypto';
process.env.API_CRYPTO_KEY = randomBytes(32).toString('hex');
const KEYS = ['API_LLM_PROVIDER', 'API_LLM_PROVIDER_MODEL', 'API_LLM_API_KEY', 'API_LLM_BASE_URL', 'API_LLM_REASONING_EFFORT', 'API_OPEN_AI_API_KEY', 'API_OPENAI_FORCE_BASE_URL', 'API_VERTEX_AI_API_KEY', 'GOOGLE_CLOUD_PROJECT', 'API_GOOGLE_AI_API_KEY'];
async function main() {
    const cases = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
    const ms = require('@libs/llm/managed-slot');
    const { buildVerifierAgentSpec } = require('@libs/code-review/infrastructure/agents/core/verifier.agent');
    const { buildFinderAgentSpec } = require('@libs/code-review/infrastructure/agents/core/finder.agent');
    const strict = require('@libs/code-review/infrastructure/agents/core/model-strictness');
    const { InMemoryToolRegistry } = require('@libs/agent-harness/infrastructure/tools/in-memory-tool-registry');
    const tools = new InMemoryToolRegistry([]);
    const out: any[] = [];
    for (const c of cases) {
        for (const k of KEYS) delete process.env[k];
        Object.assign(process.env, c.env);
        const env = ms.resolveEnvProvider() as any;
        const desc = ms.envManagedReasoningDescriptor();
        const v = buildVerifierAgentSpec({ modelId: 'resolved', tools } as any);
        const f = buildFinderAgentSpec({ systemPrompt: 'x', modelId: 'resolved', tools, maxSteps: 3 } as any);
        out.push({ id: c.id, group: c.group, envKind: env ? `${env.kind}/${env.name}` : null, descModel: desc?.model ?? null,
            finderAppendOnly: f.appendOnlyHistory ?? false, verifierAppendOnly: v.appendOnlyHistory ?? false,
            strictForRun: strict.supportsStrictToolsForRun('resolved', undefined), finderStrictTool: JSON.stringify((f.tools as any).list().map((t: any) => t.strict ?? null)) });
    }
    console.log('RES ' + JSON.stringify(out));
}
main().catch((e) => { console.error('FATAL', e); process.exit(1); });
