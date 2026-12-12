// QA #2734 harness at main: the REAL formatter, LLM.run, resolver and AI SDK,
// against a local stub. Only the logger is replaced (to capture lines).
const logLines: { level: string; context?: string; message: string; metadata?: unknown }[] = [];
jest.mock('@libs/core/log/logger', () => ({
    createLogger: (ctx: string) => {
        const mk = (level: string) => (arg: any) =>
            logLines.push({
                level,
                context: arg?.context ?? ctx,
                message: typeof arg === 'string' ? arg : arg?.message,
                metadata: arg?.metadata,
            });
        return { log: mk('log'), info: mk('info'), warn: mk('warn'), error: mk('error'), debug: mk('debug') };
    },
    describeBoundValues: () => undefined,
}));

import { z } from 'zod';
import { startStub, installEgressGuard, egress, save, clearLlmEnv, type Stub } from './stub';
import { formatAndShapeSuggestions } from '@libs/code-review/infrastructure/agents/engine/format-and-shape-suggestions';
import { routeCodeReviewModel } from '@libs/code-review/pipeline/stages/route-code-review-model';
import { classifySeverity } from '@libs/code-review/infrastructure/agents/engine/classify-severity';
import { enrichOneShot } from '@libs/code-review/infrastructure/agents/engine/enrich-content';
import { ANALYZER_SOURCE } from '@libs/code-review/infrastructure/analyzers/analyzer-findings-to-suggestions';
import { LLM } from '@libs/llm/llm';
import { getModelName, hasManagedModelKey, resolveEnvProvider } from '@libs/llm/managed-slot';
import { KODUS_TRIAL_MODEL, trialDefaultModel } from '@libs/llm/byok-defaults';
import { setLlmObservability } from '@libs/llm/llm-observability';
import { encrypt } from '@libs/common/utils/crypto';

const CONFIGURED = 'qa-local-coder-7b';
const ORG = 'qa-2734-org';
const SCAFFOLD = (n: string) =>
    `WHAT: Loop ${n} reads past the end of the list. WHY: The last read throws on an empty list. HOW: Stop at length minus one.`;

let stub: Stub;
let stub2: Stub;

const findings = () => [
    {
        oneSentenceSummary: 'QA-FINDING-A loop reads past the end',
        suggestionContent: SCAFFOLD('A'),
        existingCode: 'for (let i = 0; i <= xs.length; i++)',
        improvedCode: 'for (let i = 0; i < xs.length; i++)',
        relevantFile: 'src/a.ts',
        language: 'typescript',
    },
    {
        oneSentenceSummary: 'QA-FINDING-B loop reads past the end',
        suggestionContent: SCAFFOLD('B'),
        existingCode: 'for (let j = 0; j <= ys.length; j++)',
        improvedCode: 'for (let j = 0; j < ys.length; j++)',
        relevantFile: 'src/b.ts',
        language: 'typescript',
    },
    {
        // control: deterministic analyzer finding, must not be sent
        oneSentenceSummary: 'QA-ANALYZER-CONTROL dependency advisory',
        suggestionContent: '- pkg@1.0.0: CVE-0000-0000',
        relevantFile: 'package.json',
        evidence: { source: ANALYZER_SOURCE },
    } as any,
];

const formatReply = (body: any): string => {
    const text = JSON.stringify(body?.messages ?? body?.input ?? '');
    const n = (text.match(/QA-FINDING-/g) || []).length || 1;
    return JSON.stringify(
        Array.from({ length: n }, (_, i) => ({
            index: i,
            suggestionContent: `QA-PROSE-${i}: the loop reads one item past the end.`,
            improvedCode: '',
        })),
    );
};

async function runFormatter(byokConfig?: any, extra: Record<string, unknown> = {}) {
    const s = findings();
    const result = await formatAndShapeSuggestions(s as any, {
        writingGuidelines: { text: '', isCustom: false },
        byokConfig,
        organizationId: ORG,
        ...extra,
    });
    return {
        result: { ...result, formatError: result.formatError ? String(result.formatError) : undefined },
        bodies: s.map((x) => x.suggestionContent),
    };
}

function snapshot(id: string, extra: Record<string, unknown>) {
    const data = {
        id,
        env: Object.fromEntries(
            Object.entries(process.env)
                .filter(([k]) => /^API_(LLM|OPEN|FIREWORKS|ALLOWED)/.test(k))
                .map(([k, v]) => [k, /KEY/.test(k) ? (v ? '<fake key set>' : v) : v?.replace(/127\.0\.0\.1:\d+/, '127.0.0.1:<port>')]),
        ),
        stub: [...stub.log, ...stub2.log].map((r) => ({ ...r })),
        egress: [...egress],
        logs: logLines.filter((l) => /FORMATTER|SEVERITY|ENRICH/.test(l.message || '')),
        ...extra,
    };
    save(`${id}.json`, data);
    return data;
}

const allModels = () => [...stub.log, ...stub2.log].filter((r) => r.method === 'POST').map((r) => r.model);

function selfHostedEnv(over: Record<string, string> = {}) {
    clearLlmEnv();
    Object.assign(process.env, {
        API_LLM_PROVIDER_MODEL: CONFIGURED,
        API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
        API_OPEN_AI_API_KEY: 'sk-qa-fake',
        ...over,
    });
}

beforeAll(async () => {
    installEgressGuard();
    stub = await startStub('env', [CONFIGURED]);
    stub2 = await startStub('byok', ['qa-byok-model']);
});
afterAll(async () => {
    setLlmObservability(undefined);
    await stub.close();
    await stub2.close();
});
beforeEach(() => {
    stub.reset();
    stub2.reset();
    stub.served = new Set([CONFIGURED]);
    stub.reply = formatReply;
    stub2.reply = formatReply;
    egress.length = 0;
    logLines.length = 0;
    clearLlmEnv();
});

describe('QA #2734 at main', () => {
    it('M1 configured model + force base URL + key, no BYOK: formatter asks only for the configured model', async () => {
        selfHostedEnv();
        const routed = routeCodeReviewModel(undefined, {}, false);
        expect(routed.resolvedModelSlot).toBeUndefined();
        const out = await runFormatter(routed.resolvedModelSlot);
        const d = snapshot('M1', { routedSlot: routed.resolvedModelSlot ?? 'undefined', ...out, mainReviewModel: getModelName(undefined) });
        expect(d.stub).toHaveLength(1);
        expect(d.stub[0]).toMatchObject({ method: 'POST', path: '/v1/chat/completions', model: CONFIGURED, hasAuth: true, status: 200 });
        expect(allModels()).not.toContain('gpt-5.4-mini');
        expect(egress).toHaveLength(0);
        expect(out.result.formatted).toBe(2);
        expect(out.result.formatTargets).toBe(2);
        expect(out.result.formatError).toBeUndefined();
        expect(out.bodies[0]).toMatch(/^QA-PROSE-0/);
        expect(out.bodies[1]).toMatch(/^QA-PROSE-1/);
        expect(out.bodies[2]).toBe('- pkg@1.0.0: CVE-0000-0000');
        expect(d.stub[0].promptHead).not.toContain('QA-ANALYZER-CONTROL');
        expect(out.bodies.join(' ')).not.toMatch(/WHAT:|WHY:|HOW:/);
        expect(getModelName(undefined)).toBe(`openai_compatible:${CONFIGURED}`);
        // M11/M13 log-level expectations
        expect(logLines.some((l) => l.level === 'log' && /\[FORMATTER\] Formatted 2\/2/.test(l.message))).toBe(true);
        expect(logLines.some((l) => l.level === 'warn' || l.level === 'error')).toBe(false);
    });

    it.each(['404', '500'] as const)('M4 endpoint %s on the configured model: one model, no second id, warn not error, labels stripped', async (mode) => {
        selfHostedEnv();
        stub.mode = mode;
        const out = await runFormatter(undefined);
        const d = snapshot(`M4-${mode}`, out);
        expect(d.stub.length).toBeGreaterThanOrEqual(1);
        expect(new Set(allModels())).toEqual(new Set([CONFIGURED]));
        expect(egress).toHaveLength(0);
        expect(out.result.formatError).toBeUndefined();
        expect(out.bodies.slice(0, 2).join(' ')).not.toMatch(/WHAT:|WHY:|HOW:/);
        expect(logLines.some((l) => l.level === 'warn' && /\[FORMATTER\] Formatting failed/.test(l.message))).toBe(true);
        expect(logLines.some((l) => l.level === 'warn' && /stripped WHAT\/WHY\/HOW locally for 2\/2/.test(l.message))).toBe(true);
        expect(logLines.some((l) => l.level === 'error')).toBe(false);
    });

    it('M5 declared path API_LLM_PROVIDER=openai_compatible + API_LLM_BASE_URL + API_LLM_API_KEY', async () => {
        clearLlmEnv();
        Object.assign(process.env, {
            API_LLM_PROVIDER: 'openai_compatible',
            API_LLM_PROVIDER_MODEL: CONFIGURED,
            API_LLM_BASE_URL: `${stub.url}/v1`,
            API_LLM_API_KEY: 'sk-qa-fake',
        });
        const out = await runFormatter(undefined);
        const d = snapshot('M5', { ...out, mainReviewModel: getModelName(undefined) });
        expect(d.stub).toHaveLength(1);
        expect(d.stub[0]).toMatchObject({ path: '/v1/chat/completions', model: CONFIGURED, status: 200 });
        expect(egress).toHaveLength(0);
        expect(out.result.formatted).toBe(2);
    });

    it('M6 owner literal two vars, no key: record where the formatter and the main review go', async () => {
        clearLlmEnv();
        Object.assign(process.env, {
            API_LLM_PROVIDER_MODEL: CONFIGURED,
            API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
        });
        const env = resolveEnvProvider();
        const out = await runFormatter(undefined);
        const d = snapshot('M6', {
            ...out,
            resolveEnvProvider: env,
            mainReviewModel: getModelName(undefined),
            hasManagedModelKey: hasManagedModelKey(),
        });
        // Observation, not a #2734 assertion: record and check formatter == main review.
        expect(env).toBeNull();
        expect(d.stub).toHaveLength(0);
        expect(egress.map((e) => e.model)).toEqual([KODUS_TRIAL_MODEL]);
        expect(getModelName(undefined)).toBe(KODUS_TRIAL_MODEL);
        expect(hasManagedModelKey()).toBe(false);
        expect(out.bodies.slice(0, 2).join(' ')).not.toMatch(/WHAT:|WHY:|HOW:/);
    });

    it.each([
        ['auto', { API_LLM_PROVIDER_MODEL: 'auto' }],
        ['unset', {}],
    ])('M7 model %s with key: formatter and main review on the Fireworks default', async (label, over) => {
        clearLlmEnv();
        Object.assign(process.env, {
            API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
            API_OPEN_AI_API_KEY: 'sk-qa-fake',
            API_FIREWORKS_BASE_URL: `${stub.url}/fw/v1`,
            ...over,
        });
        stub.served = new Set([KODUS_TRIAL_MODEL]);
        const out = await runFormatter(undefined);
        const d = snapshot(`M7-${label}`, { ...out, mainReviewModel: getModelName(undefined) });
        expect(allModels()).toEqual([KODUS_TRIAL_MODEL]);
        expect(d.stub[0].path).toBe('/fw/v1/chat/completions');
        expect(getModelName(undefined)).toBe(KODUS_TRIAL_MODEL);
        expect(allModels()).not.toContain('gpt-5.4-mini');
        expect(egress).toHaveLength(0);
    });

    describe('M8 stored BYOK wins over env', () => {
        const stored = () => ({
            version: 2,
            credentials: [
                {
                    id: 'c1',
                    provider: 'openai_compatible',
                    apiKey: encrypt('sk-qa-fake-byok'),
                    settings: { baseURL: `${stub2.url}/v1` },
                },
            ],
            models: [{ id: 'm1', credentialId: 'c1', model: 'qa-byok-model' }],
            routing: { defaultModelId: 'm1' },
        });
        it('with API_ALLOWED_PRIVATE_HOSTS: only the BYOK model, on the BYOK stub', async () => {
            selfHostedEnv({ API_ALLOWED_PRIVATE_HOSTS: '127.0.0.1' });
            const routed = routeCodeReviewModel(stored(), {}, false);
            expect(routed.resolvedModelSlot?.model).toBe('qa-byok-model');
            const out = await runFormatter(routed.resolvedModelSlot);
            const d = snapshot('M8-allowed', { ...out, routedModel: routed.resolvedModelSlot?.model });
            expect(stub.log).toHaveLength(0);
            expect(stub2.log.map((r) => r.model)).toEqual(['qa-byok-model']);
            expect(egress).toHaveLength(0);
            expect(out.result.formatted).toBe(2);
            expect(d.stub.every((r) => r.model === 'qa-byok-model')).toBe(true);
        });
        it('without the allowance: guard refuses loopback, env model never used', async () => {
            selfHostedEnv();
            const routed = routeCodeReviewModel(stored(), {}, false);
            const out = await runFormatter(routed.resolvedModelSlot);
            const chain: unknown[] = [];
            try {
                await LLM.run({ byokConfig: routed.resolvedModelSlot, user: 'ping', runName: 'qa-guard-probe' });
            } catch (e: any) {
                for (let c = e, n = 0; c && n < 6; c = c.cause, n++) chain.push({ name: c?.name, code: c?.code, message: String(c?.message).slice(0, 200) });
            }
            snapshot('M8-refused', { ...out, guardErrorChain: chain });
            expect(JSON.stringify(chain)).toContain('GatewayAddressRefusedError');
            expect(stub.log).toHaveLength(0);
            expect(allModels()).not.toContain(CONFIGURED);
            expect(allModels()).not.toContain('gpt-5.4-mini');
            expect(egress).toHaveLength(0);
            expect(out.bodies.slice(0, 2).join(' ')).not.toMatch(/WHAT:|WHY:|HOW:/);
        });
    });

    it.each(['gpt-5.4', 'gpt-6.1-sol', 'claude-sonnet-5-5', 'gemini-3-flash'])(
        'M9 vendor-looking id %s behind the forced base URL stays on the stub',
        async (id) => {
            selfHostedEnv({ API_LLM_PROVIDER_MODEL: id });
            stub.served = new Set([id]);
            const out = await runFormatter(undefined);
            const d = snapshot(`M9-${id}`, { ...out, env: resolveEnvProvider()?.kind, mainReviewModel: getModelName(undefined) });
            expect(egress).toHaveLength(0);
            expect(d.stub).toHaveLength(1);
            expect(d.stub[0]).toMatchObject({ path: '/v1/chat/completions', model: id, status: 200 });
            expect(out.result.formatted).toBe(2);
        },
    );

    it('M10 sibling secondary calls use the configured model', async () => {
        selfHostedEnv();
        const calls: Record<string, unknown> = {};
        // severity (real)
        stub.reply = () => JSON.stringify({ classifications: [{ index: 0, severity: 'high' }, { index: 1, severity: 'low' }] });
        calls.severity = Object.fromEntries(
            await classifySeverity(
                findings().slice(0, 2).map((f) => ({ relevantFile: f.relevantFile, suggestionContent: f.suggestionContent, oneSentenceSummary: f.oneSentenceSummary })),
                undefined,
                undefined,
                ORG,
            ),
        );
        // enrichment (real, structured)
        stub.reply = () => JSON.stringify({ title: 'Loop reads past the end', fixStatus: 'local', improvedCode: 'for (let i = 0; i < xs.length; i++)' });
        calls.enrich = await enrichOneShot(
            {
                finding: { label: 'bug', relevantFile: 'src/a.ts', relevantLinesStart: 1, relevantLinesEnd: 1, suggestionContent: SCAFFOLD('A') },
                existingCode: 'for (let i = 0; i <= xs.length; i++)',
                language: 'typescript',
                fileWindow: '    1 | for (let i = 0; i <= xs.length; i++)',
                filePatch: '@@ -0,0 +1 @@\n+for (let i = 0; i <= xs.length; i++)',
            },
            { organizationId: ORG },
        );
        // dedup-like plain text call
        stub.reply = () => 'pong';
        calls.plain = await LLM.run({ user: 'ping', runName: 'qa-dedup', organizationId: ORG });
        // PR summary passes KODUS_TRIAL_MODEL as defaultModelOverride
        calls.prSummaryOverride = await LLM.run({ user: 'ping', runName: 'qa-summary', defaultModelOverride: KODUS_TRIAL_MODEL });
        calls.trialOverride = await LLM.run({ user: 'ping', runName: 'qa-trial', defaultModelOverride: trialDefaultModel({ subscriptionStatus: 'trial' }) });
        stub.reply = () => JSON.stringify({ ok: true });
        calls.structured = await LLM.run({ schema: z.object({ ok: z.boolean() }), user: 'ping', runName: 'qa-structured' });
        calls.hasManagedModelKey = hasManagedModelKey();
        const d = snapshot('M10', { calls });
        expect(d.stub.length).toBeGreaterThanOrEqual(6);
        expect(new Set(allModels())).toEqual(new Set([CONFIGURED]));
        expect(egress).toHaveLength(0);
        expect(calls.severity).toEqual({ 0: 'high', 1: 'low' });
        expect(calls.enrich).toMatchObject({ fixStatus: 'local' });
        expect(calls.structured).toEqual({ ok: true });
        expect(calls.hasManagedModelKey).toBe(true);
    });

    it.each([
        ['trailing-slash', (u: string) => `${u}/v1/`],
        ['full-suffix', (u: string) => `${u}/v1/chat/completions`],
    ])('M11 base URL %s', async (label, mk) => {
        selfHostedEnv({ API_OPENAI_FORCE_BASE_URL: mk(stub.url) });
        const out = await runFormatter(undefined);
        const d = snapshot(`M11-${label}`, out);
        expect(d.stub).toHaveLength(1);
        expect(d.stub[0]).toMatchObject({ path: '/v1/chat/completions', model: CONFIGURED, status: 200 });
        expect(out.result.formatted).toBe(2);
    });

    it('M12 custom agent writing voice: a second formatter call, same model', async () => {
        selfHostedEnv();
        const s = findings();
        (s[1] as any).customAgent = { id: 'agent-1' };
        const agents = new Map([['agent-1', { id: 'agent-1', presentation: { writing: 'Write like a pirate.' } } as any]]);
        const result = await formatAndShapeSuggestions(s as any, {
            writingGuidelines: { text: '', isCustom: false },
            organizationId: ORG,
            customAgentsById: agents,
        });
        const d = snapshot('M12', { result: { ...result, formatError: result.formatError ? String(result.formatError) : undefined }, bodies: s.map((x) => x.suggestionContent) });
        expect(d.stub).toHaveLength(2);
        expect(allModels()).toEqual([CONFIGURED, CONFIGURED]);
        expect(result.formatted).toBe(2);
    });

    it('M13 usage span names the model actually called; M14 request params', async () => {
        selfHostedEnv();
        const spans: any[] = [];
        setLlmObservability({
            runAiSdkLLMInSpan: async (p: any) => {
                spans.push({ spanName: p.spanName, runName: p.runName, model: p.model, attrs: p.attrs });
                return p.exec();
            },
        } as any);
        try {
            const out = await runFormatter(undefined);
            const d = snapshot('M13-M14', { ...out, spans, mainReviewModel: getModelName(undefined) });
            expect(spans).toHaveLength(1);
            expect(spans[0].model).toBe(`openai_compatible:${CONFIGURED}`);
            expect(spans[0].model.endsWith(d.stub[0].model as string)).toBe(true);
            // M14: a text call a generic server accepts
            expect(d.stub[0].response_format).toBeUndefined();
            expect(d.stub[0].tools).toBeUndefined();
            expect([undefined, 'none']).toContain(d.stub[0].reasoning_effort);
            expect(d.stub[0].stream).not.toBe(true);
        } finally {
            setLlmObservability(undefined);
        }
    });
});
