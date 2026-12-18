/* QA #3022 S11 baseline: a saved Fireworks Kodus slot through LLM.run, runnable at the merge and at the first parent. */
import { encrypt } from '@libs/common/utils/crypto';
import { BYOKProvider } from '../model-providers';
import { LLM } from '../llm';
import '../providers';
import { setLlmObservability } from '../llm-observability';
import { ObservabilityService } from '@libs/core/log/observability.service';
import { classifyLLMError } from '../error-classifier';

const MODEL = 'fireworks/accounts/fireworks/models/deepseek-v4p1-flash';
const original = process.env;
const realFetch = global.fetch;
const completion = (content = 'OK') => Response.json({
    id: 'x', created: 1, object: 'chat.completion', model: 'm',
    choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1200 },
});
async function settle<T>(p: Promise<T>) {
    let done = false;
    const w = p.then((value) => ({ ok: true, value }), (error) => ({ ok: false, error })).finally(() => (done = true));
    for (let i = 0; i < 2000 && !done; i++) await jest.advanceTimersByTimeAsync(500);
    return w as any;
}
beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
    process.env = { ...original, API_KODUS_PROVIDER_FIREWORKS_API_KEY: 'fake-fw' };
});
afterEach(() => { jest.useRealTimers(); process.env = original; global.fetch = realFetch; setLlmObservability(undefined); });

it.each([
    ['refused', true], ['429', true], ['503', true], ['ok', true],
    ['refused', false], ['429', false], ['503', false],
])('Fireworks Kodus slot, upstream %s, org fallback %s', async (mode, withFallback) => {
    const service = new ObservabilityService({ get: jest.fn() } as any);
    const span = { setAttributes: jest.fn() };
    (service as any).getObsInstance = () => ({ startSpan: () => span, withSpan: (_s: any, fn: any) => fn(), getContext: () => ({ correlationId: 'c' }) });
    setLlmObservability(service as any);
    const hosts: string[] = [];
    global.fetch = (async (url: any) => {
        const h = new URL(String(url)).hostname; hosts.push(h);
        if (h.includes('fireworks')) {
            if (mode === 'refused') throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
            if (mode === '429') return Response.json({ error: { message: 'rate' } }, { status: 429, headers: { 'retry-after': '5' } });
            if (mode === '503') return new Response('down', { status: 503 });
            return completion();
        }
        return completion('FALLBACK');
    }) as any;
    const r = await settle(LLM.run({
        byokConfig: {
            provider: BYOKProvider.KODUS, model: MODEL, apiKey: '',
            ...(withFallback && { fallback: { provider: BYOKProvider.OPENAI_COMPATIBLE, model: 'org-fallback-model', apiKey: encrypt('fake'), baseURL: 'https://org-fallback.example/v1' } }),
        } as any,
        user: 'review', runName: 'qa3022-fw', organizationId: 'org-qa', timeoutMs: 120000,
    } as any));
    const counts: Record<string, number> = {};
    for (const h of hosts) counts[h] = (counts[h] ?? 0) + 1;
    const spans = span.setAttributes.mock.calls.map(([a]) => a).filter((a) => 'gen_ai.usage.total_tokens' in a);
    console.log('QA3022 ' + JSON.stringify({ mode, withFallback, result: r.ok ? { ok: true, value: r.value } : { ok: false, name: r.error?.name, message: String(r.error?.message).slice(0, 120), category: classifyLLMError(r.error).category }, callsByHost: counts, spans: spans.map((a) => ({ model: a['gen_ai.response.model'], receipt: a.kodusReceipt, kodusAmountUsd: a.kodusAmountUsd })) }));
});
