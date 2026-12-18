import '../providers';
import { gatewayFetch } from '../providers/kodus/gateway';
import { offerings } from '../providers/kodus/routes';
const OFFER = offerings[0];
const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; jest.useRealTimers(); });
it.each([503, 429, 'refused'])('direct gatewayFetch: five %s then sixth within 60s', async (status) => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
    const route = { ...OFFER.routes[0] };
    const sent: number[] = [];
    global.fetch = (async (url: any) => {
        if (String(url).endsWith('/models')) return Response.json({ data: [{ id: route.model, pricing: { prompt: '0.00000008', completion: '0.00000024', input_cache_read: '0.000000006' } }] });
        sent.push(Date.now());
        if (status === 'refused') throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
        return new Response(null, { status: status as number });
    }) as any;
    const request = gatewayFetch({ ...OFFER, routes: [route] }, () => 'k');
    const results: string[] = [];
    for (let i = 0; i < 6; i++) {
        const p = request('', { body: JSON.stringify({ messages: [] }) }).then((r) => 'status ' + r.status, (e) => e.constructor.name + ': ' + e.message);
        for (let k = 0; k < 20; k++) await jest.advanceTimersByTimeAsync(100);
        results.push(await p);
    }
    console.log('QA3022 ' + JSON.stringify({ case: 'f-direct-' + status, dispatches: sent.length, results }));
});
