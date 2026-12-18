/* QA #3022 S11 harness: failover/receipt behavior through the production entry LLM.run.
 * Only fetch is stubbed (fake keys). Prints a JSON line per case: QA3022 {...}. */
import { encrypt } from '@libs/common/utils/crypto';
import { BYOKProvider } from '../model-providers';
import { LLM } from '../llm';
import '../providers';
import { setLlmObservability } from '../llm-observability';
import { ObservabilityService } from '@libs/core/log/observability.service';
import { classifyLLMError } from '../error-classifier';
import { offerings } from '../providers/kodus/routes';

const OFFER = offerings[0]; // deepseek-v4.1-flash-1214: silk primary, refuseless secondary
const original = process.env;
const realFetch = global.fetch;
let offset = 0;

const completion = (content = 'OK') =>
    Response.json({
        id: 'x', created: 1, object: 'chat.completion', model: 'm',
        choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
        usage: { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1200 },
    });

// Directory shapes exactly as gateway.ts prices() parses them per vendor.
function directory(vendor: 'silk' | 'refuseless', factor = 1) {
    const r = OFFER.routes.find((x) => x.upstream === vendor)!;
    const p = r.pricing;
    return Response.json({
        data: [
            vendor === 'silk'
                ? { id: r.model, pricing: { prompt: String((p.inputPerMillion * factor) / 1e6), completion: String(p.outputPerMillion / 1e6), input_cache_read: String(p.cacheReadPerMillion / 1e6) } }
                : { id: r.model, pricing: { currency: 'USD', input_per_m: p.inputPerMillion * factor, output_per_m: p.outputPerMillion, cached_input_per_m: p.cacheReadPerMillion } },
        ],
    });
}

type Chat = (host: string, n: number) => Promise<Response> | Response;
function stub(chat: Chat, opts: { silkFactor?: number; refFactor?: number } = {}) {
    const log: string[] = [];
    const counts: Record<string, number> = {};
    global.fetch = (async (url: any, _init: any) => {
        const u = new URL(String(url));
        const kind = u.pathname.endsWith('/models') ? 'models' : 'chat';
        log.push(`${u.hostname} ${kind}`);
        if (kind === 'models') {
            if (u.hostname.includes('silk')) return directory('silk', opts.silkFactor ?? 1);
            if (u.hostname.includes('refuseless')) return directory('refuseless', opts.refFactor ?? 1);
        }
        counts[u.hostname] = (counts[u.hostname] ?? 0) + 1;
        return chat(u.hostname, counts[u.hostname]);
    }) as typeof fetch;
    return { log, counts, chats: () => log.filter((l) => l.endsWith('chat')) };
}

function observability() {
    const service = new ObservabilityService({ get: jest.fn() } as any);
    const span = { setAttributes: jest.fn() };
    (service as any).getObsInstance = () => ({
        startSpan: () => span,
        withSpan: (_s: any, fn: () => any) => fn(),
        getContext: () => ({ correlationId: 'corr_qa3022' }),
    });
    setLlmObservability(service as any);
    return () =>
        span.setAttributes.mock.calls.map(([a]) => a).filter((a) => 'gen_ai.usage.total_tokens' in a);
}

async function settle<T>(p: Promise<T>): Promise<{ ok: boolean; value?: any; error?: any }> {
    let done = false;
    const wrapped = p.then((value) => ({ ok: true, value }), (error) => ({ ok: false, error })).finally(() => (done = true));
    for (let i = 0; i < 2000 && !done; i++) await jest.advanceTimersByTimeAsync(500);
    return wrapped;
}

const slot = (withFallback: boolean) => ({
    provider: BYOKProvider.KODUS,
    model: OFFER.id,
    apiKey: '',
    ...(withFallback && {
        fallback: { provider: BYOKProvider.OPENAI_COMPATIBLE, model: 'org-fallback-model', apiKey: encrypt('fake-fallback'), baseURL: 'https://org-fallback.example/v1' },
    }),
}) as any;

function report(name: string, r: any, s: ReturnType<typeof stub>, spans: any[]) {
    const out = {
        case: name,
        result: r.ok ? { ok: true, value: r.value } : { ok: false, name: r.error?.name, message: String(r.error?.message).slice(0, 160), category: classifyLLMError(r.error).category },
        chatCallsByHost: s.counts,
        sequence: s.chats(),
        spans: spans.map((a) => ({ model: a['gen_ai.response.model'] ?? a['gen_ai.request.model'], receipt: a.kodusReceipt, kodusAmountUsd: a.kodusAmountUsd, kodusRequests: a.kodusRequests, total: a['gen_ai.usage.total_tokens'] })),
    };
    // eslint-disable-next-line no-console
    console.log('QA3022 ' + JSON.stringify(out));
    return out;
}

beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
    offset += 3_600_000;
    jest.setSystemTime(Date.now() + offset);
    jest.replaceProperty(OFFER, 'routes', structuredClone(OFFER.routes));
    process.env = {
        ...original,
        API_KODUS_PROVIDER_MODELS: OFFER.id,
        API_KODUS_PROVIDER_SILK_API_KEY: 'fake-silk',
        API_KODUS_PROVIDER_REFUSELESS_API_KEY: 'fake-refuseless',
    };
});
afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
    process.env = original;
    global.fetch = realFetch;
    setLlmObservability(undefined);
});

const run = (withFallback = true) =>
    LLM.run({ byokConfig: slot(withFallback), user: 'review this diff', runName: 'qa3022', organizationId: 'org-qa', timeoutMs: 120000 } as any);

it('a: Silk connection refused before dispatch -> Refuseless serves', async () => {
    const spans = observability();
    const s = stub((host) => {
        if (host.includes('silk')) throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
        return completion();
    });
    const out = report('a', await settle(run()), s, spans());
    expect(out.result.ok).toBe(true);
    expect(out.chatCallsByHost['api.refuseless.com']).toBe(1);
    expect(out.chatCallsByHost['org-fallback.example']).toBeUndefined();
    expect(out.spans).toHaveLength(1);
    expect(out.spans[0].receipt).toMatchObject({ upstream: 'refuseless', fallback: true, selection: OFFER.id, pricing: OFFER.routes[1].pricing });
    expect(out.spans[0].kodusAmountUsd).toBeCloseTo((1000 * 0.04 + 200 * 0.12) / 1e6, 9);
});

it('b: Silk 429 with retry-after -> Refuseless serves', async () => {
    const spans = observability();
    const s = stub((host) => host.includes('silk')
        ? Response.json({ error: { message: 'rate limited' } }, { status: 429, headers: { 'retry-after': '30' } })
        : completion());
    const out = report('b', await settle(run()), s, spans());
    expect(out.result.ok).toBe(true);
    expect(out.chatCallsByHost['api.silkcompute.com']).toBe(1);
    expect(out.chatCallsByHost['api.refuseless.com']).toBe(1);
    expect(out.spans).toHaveLength(1);
    expect(out.spans[0].receipt).toMatchObject({ upstream: 'refuseless', fallback: true });
});

it('c: Silk 503 after dispatch -> no Refuseless replay, org fallback once', async () => {
    const spans = observability();
    const s = stub((host) => host.includes('silk') ? new Response('upstream down', { status: 503 }) : completion('FALLBACK'));
    const out = report('c', await settle(run()), s, spans());
    expect(out.chatCallsByHost['api.silkcompute.com']).toBe(1);
    expect(out.chatCallsByHost['api.refuseless.com']).toBeUndefined();
    expect(out.chatCallsByHost['org-fallback.example']).toBe(1);
    expect(out.result).toMatchObject({ ok: true, value: 'FALLBACK' });
});

it('c2: Silk 503 with no org fallback -> GATEWAY_UNAVAILABLE, one dispatch', async () => {
    const spans = observability();
    const s = stub((host) => host.includes('silk') ? new Response('upstream down', { status: 503 }) : completion());
    const out = report('c2', await settle(run(false)), s, spans());
    expect(out.result.ok).toBe(false);
    expect(out.result.category).toBe('GATEWAY_UNAVAILABLE');
    expect(out.chatCallsByHost['api.silkcompute.com']).toBe(1);
    expect(out.chatCallsByHost['api.refuseless.com']).toBeUndefined();
});

it('d1: Silk directory price 25% above routes.ts -> no Silk completion, Refuseless serves', async () => {
    const spans = observability();
    const s = stub(() => completion(), { silkFactor: 1.25 });
    const out = report('d1', await settle(run()), s, spans());
    expect(out.chatCallsByHost['api.silkcompute.com']).toBeUndefined();
    expect(out.chatCallsByHost['api.refuseless.com']).toBe(1);
    expect(out.spans[0].receipt).toMatchObject({ upstream: 'refuseless', fallback: true });
});

it('d2: both directories drifted -> 0 Kodus completions, org fallback serves', async () => {
    const spans = observability();
    const s = stub(() => completion('FALLBACK'), { silkFactor: 1.25, refFactor: 1.25 });
    const out = report('d2', await settle(run()), s, spans());
    expect(out.chatCallsByHost['api.silkcompute.com']).toBeUndefined();
    expect(out.chatCallsByHost['api.refuseless.com']).toBeUndefined();
    expect(out.result).toMatchObject({ ok: true, value: 'FALLBACK' });
});

it('d3: both drifted, no org fallback -> clear GATEWAY_UNAVAILABLE, 0 completions', async () => {
    const spans = observability();
    const s = stub(() => completion(), { silkFactor: 1.25, refFactor: 1.25 });
    const out = report('d3', await settle(run(false)), s, spans());
    expect(out.result.ok).toBe(false);
    expect(out.result.category).toBe('GATEWAY_UNAVAILABLE');
    expect(s.chats()).toHaveLength(0);
});

it('e: Silk body cut mid-response -> no restart on any route', async () => {
    const spans = observability();
    const s = stub((host) => {
        if (!host.includes('silk')) return completion();
        const enc = new TextEncoder();
        return new Response(new ReadableStream({
            start(c) { c.enqueue(enc.encode('{"id":"x","choices":[{"index":0,"message":{"role":"assistant","content":"partial')); setTimeout(() => c.error(Object.assign(new TypeError('terminated'), { cause: { code: 'UND_ERR_SOCKET' } })), 10); },
        }), { status: 200, headers: { 'content-type': 'application/json' } });
    });
    const out = report('e', await settle(run(false)), s, spans());
    expect(out.result.ok).toBe(false);
    expect(out.chatCallsByHost['api.silkcompute.com']).toBe(1);
    expect(out.chatCallsByHost['api.refuseless.com']).toBeUndefined();
});

it('f: five Silk 503s, then a call within 60 s -> no Silk dispatch while cooling', async () => {
    delete process.env.API_KODUS_PROVIDER_REFUSELESS_API_KEY;
    const spans = observability();
    const at: number[] = [];
    const s = stub((host) => { at.push(Date.now()); return host.includes('silk') ? new Response(null, { status: 503 }) : completion(); });
    for (let i = 0; i < 5; i++) await settle(run(false));
    const fifth = at[4];
    const sixthStarted = Date.now();
    const out = report('f', await settle(run(false)), s, spans());
    const info = { case: 'f-timing', sixthCallStartedMsAfterFifthFailure: sixthStarted - fifth, sixthDispatchMsAfterFifthFailure: at[5] - fifth, dispatches: at.length };
    console.log('QA3022 ' + JSON.stringify(info));
    // The sixth call starts within 60 s; it must not reach Silk until the 60 s cooldown has passed.
    expect(info.sixthCallStartedMsAfterFifthFailure).toBeLessThan(60000);
    expect(info.sixthDispatchMsAfterFifthFailure).toBeGreaterThanOrEqual(60000);
});

it('g: agent loop, 2 steps, step 2 primary 429 -> pinned route, one span, one receipt', async () => {
    const spans = observability();
    const tool = { lookup: { description: 'lookup', inputSchema: (require('zod') as typeof import('zod')).z.object({}), execute: async () => 'found' } };
    const s = stub((host, n) => {
        if (host.includes('silk')) {
            if (n === 1) return Response.json({
                id: 'x', created: 1, object: 'chat.completion', model: 'm',
                choices: [{ index: 0, message: { role: 'assistant', content: null, tool_calls: [{ id: 't1', type: 'function', function: { name: 'lookup', arguments: '{}' } }] }, finish_reason: 'tool_calls' }],
                usage: { prompt_tokens: 500, completion_tokens: 50, total_tokens: 550 },
            });
            if (n === 2) return Response.json({ error: { message: 'slow down' } }, { status: 429, headers: { 'retry-after': '2' } });
            return completion('DONE');
        }
        return completion('FROM-REFUSELESS');
    });
    const r = await settle(LLM.run({
        byokConfig: slot(false), provider: BYOKProvider.KODUS, runName: 'qa3022-loop', organizationId: 'org-qa',
        messages: [{ role: 'user', content: 'ping' }], loop: { tools: tool as any, maxSteps: 3 },
    } as any));
    const out = report('g', r.ok ? { ok: true, value: r.value?.text } : r, s, spans());
    expect(out.chatCallsByHost['api.refuseless.com']).toBeUndefined();
    expect(out.spans).toHaveLength(1);
    expect(out.spans[0].receipt).toMatchObject({ upstream: 'silk', fallback: false });
});
