// QA #2734 audit rerun of M10 (dedup): the REAL deduplicateFindings
// (finding-dedup.ts; AgentReviewStage.deduplicateSuggestions delegates to it)
// with the REAL createFindingDedupDeps (platform embedder + LLM tiebreak),
// under the S1 env, against the local stub. Only the logger is replaced.
const logLines: { level: string; message: string }[] = [];
function capture() {
    const mk = (level: string) => (arg: any) => logLines.push({ level, message: typeof arg === 'string' ? arg : arg?.message });
    return { log: mk('log'), info: mk('info'), warn: mk('warn'), error: mk('error'), debug: mk('debug') };
}
jest.mock('@libs/core/log/logger', () => ({ createLogger: () => capture(), describeBoundValues: () => undefined }));

import { startStub, installEgressGuard, egress, save, clearLlmEnv, type Stub } from './stub';
import { deduplicateFindings, createFindingDedupDeps } from '@libs/code-review/infrastructure/agents/engine/finding-dedup';
import { routeCodeReviewModel } from '@libs/code-review/pipeline/stages/route-code-review-model';
import { hasManagedModelKey } from '@libs/llm/managed-slot';

const CONFIGURED = 'qa-local-coder-7b';
let stub: Stub;

// Two findings the model calls duplicates but whose text differs enough that
// the lexical shortcut (DEDUP_CONTENT_THRESHOLD 0.3) does not decide alone, so
// the embedding and then the tiebreak run.
const suggestions = () => [
    {
        id: 's0',
        relevantFile: 'src/a.ts',
        relevantLinesStart: 10,
        relevantLinesEnd: 10,
        label: 'bug',
        oneSentenceSummary: 'Off-by-one in the loop bound',
        suggestionContent: 'The loop condition uses <= so the final iteration indexes past the array end.',
        existingCode: 'for (let i = 0; i <= xs.length; i++)',
    },
    {
        id: 's1',
        relevantFile: 'src/a.ts',
        relevantLinesStart: 12,
        relevantLinesEnd: 12,
        label: 'bug',
        oneSentenceSummary: 'Undefined element read on last pass',
        suggestionContent: 'Accessing xs[i] when i equals length returns undefined and crashes the mapper downstream.',
        existingCode: 'const v = xs[i].value;',
    },
];

beforeAll(async () => {
    installEgressGuard();
    stub = await startStub('env', [CONFIGURED]);
    // The tiebreak request names `sameBug` (schema or prompt); the batch dedup does not.
    stub.reply = (body: any) =>
        JSON.stringify(body).includes('sameBug')
            ? JSON.stringify({ rootCauseA: 'loop bound', rootCauseB: 'loop bound', sameBug: true })
            : JSON.stringify({ groups: [{ keep: 0, duplicates: [1] }], unique: [] });
});
afterAll(() => stub.close());

describe('QA #2734 M10 rerun: real dedup', () => {
    it('M10-dedup S1 env, no BYOK: dedup and its tiebreak ask only for the configured model', async () => {
        clearLlmEnv();
        Object.assign(process.env, {
            API_LLM_PROVIDER_MODEL: CONFIGURED,
            API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
            API_OPEN_AI_API_KEY: 'sk-qa-fake',
        });
        const slot = routeCodeReviewModel(undefined, {}, false).resolvedModelSlot;
        expect(slot).toBeUndefined();
        const deps = createFindingDedupDeps({ logger: capture() as any, context: 'AgentReviewStage' });
        const out = await deduplicateFindings(deps, suggestions() as any, 2734, slot, { organizationId: 'qa-2734-org' } as any);
        save(`M10-dedup.json`, {
            id: 'M10-dedup',
            entry: 'finding-dedup.ts deduplicateFindings + createFindingDedupDeps (real)',
            hasManagedModelKey: hasManagedModelKey(),
            stub: stub.log,
            egress,
            trace: { status: out.trace.status, uniqueCount: out.trace.uniqueCount, removedCount: out.trace.removedCount, groupsCount: out.trace.groupsCount },
            kept: out.suggestions.map((s: any) => s.id),
            logs: logLines.filter((l) => /DEDUP|EMBED|embed/i.test(l.message || '')),
        });
        const posts = stub.log.filter((r) => r.method === 'POST');
        expect(posts.length).toBeGreaterThanOrEqual(1);
        expect(new Set(posts.map((r) => r.model))).toEqual(new Set([CONFIGURED]));
        expect(posts.map((r) => r.model)).not.toContain('gpt-5.4-mini');
        expect(egress.filter((e) => e.path.includes('chat/completions') || e.path.includes('responses'))).toHaveLength(0);
    });
});
