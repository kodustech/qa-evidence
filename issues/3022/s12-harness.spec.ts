/* QA #3022 S12: timeout reasons, their classification and failover, at merge and first parent. */
import { timeoutSignal } from '../llm-call';
import { createAgentRunContext } from '../agent-run-context';
import { classifyLLMError, isAbortOrHardTimeout } from '../error-classifier';
import { runWithModelFailover, shouldFailoverToNextModel } from '../model-failover';
import { RateLimitPausedClock } from '../rate-limit-window';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
function describeReason(label: string, reason: any) {
    const out = {
        label,
        name: reason?.name,
        message: reason?.message,
        isDOMException: reason instanceof DOMException,
        category: classifyLLMError(reason).category,
        isAbortOrHardTimeout: isAbortOrHardTimeout(reason),
        shouldFailover: shouldFailoverToNextModel(reason),
    };
    console.log('QA3022 ' + JSON.stringify(out));
    if (process.env.QA3022_VERSION === 'merge') { expect(out.name).toBe('TimeoutError'); expect(out.category).toBe('TRANSIENT'); expect(out.isAbortOrHardTimeout).toBe(true); }
    return out;
}
const slots = [
    { provider: 'openai_compatible', model: 'primary', byokModelId: 'p' },
    { provider: 'openai_compatible', model: 'fallback', byokModelId: 'f' },
] as any[];

it('reasons produced by each deadline source', async () => {
    const s = timeoutSignal(5); await wait(20);
    describeReason('timeoutSignal', s.reason);
    const run = createAgentRunContext({ runId: 'r', timeoutMs: 5 } as any); await wait(20);
    describeReason('createAgentRunContext', run.ctx.signal.reason);
    (run as any).dispose?.();
    const clock = new RateLimitPausedClock();
    const c = clock.timeoutSignal(5); await wait(20);
    describeReason('RateLimitPausedClock.timeoutSignal', c.reason);
    // What the AI SDK surfaces when fetch is aborted by such a signal: fetch rejects with signal.reason.
    const aborted = await fetch('http://127.0.0.1:9', { signal: AbortSignal.abort(s.reason) }).catch((e) => e);
    describeReason('fetch aborted by timeoutSignal', aborted);
});

it('(i) primary times out on its own deadline, caller not aborted', async () => {
    const seen: string[] = [];
    const caller = new AbortController();
    const result = await runWithModelFailover(slots, async (slot: any) => {
        seen.push(slot.model);
        if (slot.model === 'primary') {
            const own = timeoutSignal(5);
            await wait(20);
            throw own.reason;
        }
        return 'fallback-ok';
    }, { runName: 'qa3022-s12', signal: caller.signal } as any).catch((e) => 'threw ' + e?.name);
    console.log('QA3022 ' + JSON.stringify({ case: 'i-own-timeout', attempts: seen, result }));
});

it('(ii) caller signal aborted', async () => {
    const seen: string[] = [];
    const caller = new AbortController();
    const result = await runWithModelFailover(slots, async (slot: any) => {
        seen.push(slot.model);
        if (slot.model === 'primary') {
            caller.abort(new DOMException('The operation was aborted due to timeout', 'TimeoutError'));
            throw caller.signal.reason;
        }
        return 'fallback-ok';
    }, { runName: 'qa3022-s12', signal: caller.signal } as any).catch((e) => 'threw ' + e?.name);
    console.log('QA3022 ' + JSON.stringify({ case: 'ii-caller-aborted', attempts: seen, result }));
    expect(seen).toEqual(['primary']);
});

it('(iii) caller aborted, primary fails with a distinct transient error', async () => {
    const seen: string[] = [];
    const caller = new AbortController();
    const result = await runWithModelFailover(slots, async (slot: any) => {
        seen.push(slot.model);
        if (slot.model === 'primary') {
            caller.abort();
            throw Object.assign(new Error('Service Unavailable'), { statusCode: 503 });
        }
        return 'fallback-ok';
    }, { runName: 'qa3022-s12', signal: caller.signal } as any).catch((e) => 'threw ' + (e?.message ?? e?.name));
    console.log('QA3022 ' + JSON.stringify({ case: 'iii-caller-aborted-distinct-error', attempts: seen, result }));
    if (process.env.QA3022_VERSION === 'merge') expect(seen).toEqual(['primary']);
});
