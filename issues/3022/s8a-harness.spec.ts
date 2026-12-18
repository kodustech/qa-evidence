/* QA #3022 S8(a): a span carries a receipt at rate A; the rate changes to B before metering; the real sweep debits at A. */
jest.mock('@libs/core/log/logger', () => ({
    createLogger: () => ({ log: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), info: jest.fn() }),
    deepSanitize: jest.requireActual('@libs/core/log/logger').deepSanitize,
}));
import { BYOKProvider } from '../model-providers';
import { LLM } from '../llm';
import '../providers';
import { setLlmObservability } from '../llm-observability';
import { ObservabilityService } from '@libs/core/log/observability.service';
import { offerings } from '../providers/kodus/routes';
import { kodusModelPricing } from '../providers/kodus/catalog';
import { KodusCreditsMeteringService } from '@libs/analytics/application/credits/kodus-credits-metering.service';

const OFFER = offerings[0];
const FW = 'fireworks/accounts/fireworks/models/deepseek-v4p1-flash';
const original = process.env;
const realFetch = global.fetch;
const completion = () => Response.json({ id: 'x', created: 1, object: 'chat.completion', model: 'm', choices: [{ index: 0, message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }], usage: { prompt_tokens: 100000, completion_tokens: 20000, total_tokens: 120000 } });

function captureSpans() {
    const service = new ObservabilityService({ get: jest.fn() } as any);
    const span = { setAttributes: jest.fn() };
    (service as any).getObsInstance = () => ({ startSpan: () => span, withSpan: (_s: any, fn: any) => fn(), getContext: () => ({ correlationId: 'corr_qa3022_s8' }) });
    setLlmObservability(service as any);
    return () => Object.assign({}, ...span.setAttributes.mock.calls.map(([a]) => a));
}

it('debit uses the rate recorded at call time, not the rate in force at sweep time', async () => {
    process.env = { ...original, API_KODUS_PROVIDER_MODELS: OFFER.id, API_KODUS_PROVIDER_SILK_API_KEY: 'fake-silk', API_KODUS_PROVIDER_REFUSELESS_API_KEY: 'fake-ref', API_KODUS_PROVIDER_FIREWORKS_API_KEY: 'fake-fw' };
    global.fetch = (async (url: any) => {
        const u = String(url);
        if (u.endsWith('/models')) {
            const r = OFFER.routes[0];
            return Response.json({ data: [{ id: r.model, pricing: { prompt: String(r.pricing.inputPerMillion / 1e6), completion: String(r.pricing.outputPerMillion / 1e6), input_cache_read: String(r.pricing.cacheReadPerMillion / 1e6) } }] });
        }
        return completion();
    }) as any;
    const spans: any[] = [];
    for (const model of [OFFER.id, FW]) {
        const attrs = captureSpans();
        await LLM.run({ byokConfig: { provider: BYOKProvider.KODUS, model, apiKey: '' } as any, user: 'review', runName: 'qa3022-s8', organizationId: 'org-s8', attrs: { organizationId: 'org-s8', teamId: 'team-s8', prNumber: 7 } } as any);
        // The exporter serializes the span into Mongo when it ends (before any later deploy changes a rate).
        spans.push(JSON.parse(JSON.stringify(attrs())));
    }
    const rateA = { silk: { ...OFFER.routes[0].pricing }, fireworks: { ...kodusModelPricing(FW)! } };
    // Rate change before metering: routes.ts primary and the Fireworks catalog row both double.
    const silkPricing = OFFER.routes[0].pricing as any; const fwPricing = kodusModelPricing(FW) as any;
    const savedSilk = { ...silkPricing }, savedFw = { ...fwPricing };
    for (const p of [silkPricing, fwPricing]) { p.inputPerMillion *= 2; p.outputPerMillion *= 2; }
    const rateB = { silk: { ...silkPricing }, fireworks: { ...fwPricing } };

    // Mongo documents as findKodusRoutedSpans returns them (fields the sweep reads).
    const now = new Date();
    const docs = spans.map((a, i) => ({ _id: 'span' + i, timestamp: new Date(now.getTime() - 10 * 60000), correlationId: 'corr_qa3022_s8', attributes: { organizationId: 'org-s8', teamId: 'team-s8', prNumber: 7, tu: a.tu, kodusReceipt: a.kodusReceipt } }));
    // A historic legacy span from before receipts existed (same tokens, no receipt).
    docs.push({ _id: 'span-historic', timestamp: new Date(now.getTime() - 10 * 60000), correlationId: 'corr_old', attributes: { organizationId: 'org-s8', teamId: 'team-s8', prNumber: 7, tu: { ...spans[1].tu }, kodusReceipt: undefined } });
    const journal: any[] = []; const debits: any[] = [];
    const ledger: any = {
        getSweepCursor: async () => undefined, saveSweepCursor: async () => undefined,
        findKodusRoutedSpans: async () => docs,
        journalCharges: async (entries: any[]) => { journal.push(...entries); return { upsertedCount: entries.length, upsertedIds: Object.fromEntries(entries.map((_, i) => [i, i])) }; },
        findPendingCharges: async () => journal.filter((c) => c.status === 'pending'),
        markChargesDebited: async (_o: string, ids: string[]) => { for (const c of journal) if (ids.includes(c.spanId)) c.status = 'debited'; },
        recordChargeError: async () => undefined,
    };
    const license: any = { debitCredits: async (_t: any, entries: any[]) => { debits.push(...entries); return { balanceUsd: 10 }; } };
    const summary = await new KodusCreditsMeteringService(ledger, {} as any, license).sweepOrganization('org-s8', now);
    Object.assign(silkPricing, savedSilk); Object.assign(fwPricing, savedFw);
    const cost = (t: any, p: any) => Math.round(((t.input - (t.cacheRead ?? 0)) * p.inputPerMillion + (t.cacheRead ?? 0) * p.cacheReadPerMillion + t.output * p.outputPerMillion)) / 1e6;
    const out = {
        rateA, rateB,
        spans: spans.map((a) => ({ tuModel: a.tu?.model, tu: { input: a.tu?.input, output: a.tu?.output, cacheRead: a.tu?.cacheRead }, receipt: a.kodusReceipt, kodusAmountUsd: a.kodusAmountUsd })),
        journal: journal.map((c) => ({ spanId: c.spanId, modelId: c.modelId, amountUsd: c.amountUsd, receiptPricing: c.receipt?.pricing, pricingAsOf: c.pricingAsOf, status: c.status })),
        debits: debits.map((d) => ({ usageKey: d.usageKey, amountUsd: d.amountUsd })),
        expectedAtA: { newId: cost(spans[0].tu, rateA.silk), fireworks: cost(spans[1].tu, rateA.fireworks) },
        expectedAtB: { newId: cost(spans[0].tu, rateB.silk), fireworks: cost(spans[1].tu, rateB.fireworks) },
        summary,
    };
    console.log('QA3022 ' + JSON.stringify(out));
    process.env = original; global.fetch = realFetch; setLlmObservability(undefined);
    expect(out.journal[0].amountUsd).toBeCloseTo(out.expectedAtA.newId, 6);
    expect(out.journal[1].amountUsd).toBeCloseTo(out.expectedAtA.fireworks, 6);
    expect(out.journal[0].amountUsd).toBe(out.spans[0].kodusAmountUsd);
    expect(out.journal[1].amountUsd).toBe(out.spans[1].kodusAmountUsd);
    expect(out.debits.map((d) => d.amountUsd)).toEqual(out.journal.map((c) => c.amountUsd));
});
