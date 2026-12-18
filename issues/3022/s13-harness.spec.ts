/* QA #3022 S13: org BYOK limiter, concurrency 1, 4 calls from separate async contexts. */
import { AsyncLocalStorage } from 'node:async_hooks';
import { runWithBYOKLimiter } from '../byok-limiter';

const org = new AsyncLocalStorage<string>();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

it('concurrency 1: cap, aborted-in-queue, context per call, drain', async () => {
    const slot = { provider: 'openai_compatible', model: 'qa3022-limiter', apiKey: 'enc-fake-' + Date.now(), baseURL: 'https://x.example/v1', maxConcurrentRequests: 1 } as any;
    let inflight = 0, maxInflight = 0;
    const timeline: string[] = [];
    const seen: Record<string, string | undefined> = {};
    const dispatched: string[] = [];
    const release = { a: () => {} } as Record<string, () => void>;
    const call = (name: string, opts: { signal?: AbortSignal; holdMs?: number; waitFor?: Promise<void> }) =>
        org.run('review-' + name, () => runWithBYOKLimiter({ slot, organizationId: 'org-shared', abortSignal: opts.signal }, async () => {
            inflight++; maxInflight = Math.max(maxInflight, inflight);
            dispatched.push(name);
            seen[name] = org.getStore();
            timeline.push(`${name}:start inflight=${inflight}`);
            if (opts.waitFor) await opts.waitFor; else await wait(opts.holdMs ?? 10);
            inflight--;
            timeline.push(`${name}:end`);
            return name;
        }, 'qa3022-' + name));
    const holdA = Promise.withResolvers<void>();
    const ac = new AbortController();
    const pA = call('A', { waitFor: holdA.promise });
    const pB = call('B', { signal: ac.signal });
    const pC = call('C', { holdMs: 30 }); // a slow call (e.g. waiting out a 429 inside its slot)
    const pD = call('D', { holdMs: 5 });
    await wait(5);
    ac.abort(new Error('caller cancelled B'));
    await wait(5);
    holdA.resolve();
    const results = await Promise.allSettled([pA, pB, pC, pD]);
    const out = { maxInflight, dispatched, contextSeenInsideEachCall: seen, results: results.map((r) => r.status === 'fulfilled' ? r.value : 'rejected: ' + (r.reason as Error).message), timeline };
    console.log('QA3022 ' + JSON.stringify(out));
    expect(maxInflight).toBe(1);
    expect(dispatched).not.toContain('B');
    for (const n of dispatched) expect(seen[n]).toBe('review-' + n);
});
