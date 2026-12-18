/* QA #3022 S15: a Kodus route outage during risk assessment -> stored unavailable risk -> cron retry predicate and approval gate. */
import { execSync } from 'node:child_process';
import { gatewayFetch } from '../providers/kodus/gateway';
import { offerings } from '../providers/kodus/routes';
import { classifyLLMError } from '../error-classifier';
import { approvalRiskFromShared, evaluateApproval } from '@libs/code-review/domain/approval/approval-decision';

const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; });

// The cron's module-private predicate, taken verbatim from the source at a given commit.
function predicateAt(rev: string) {
    const src = execSync(`git show ${rev}:apps/api/src/cron/CheckIfPRCanBeApproved.cron.ts`, { encoding: 'utf8' });
    const m = src.match(/const isTransientModelFailure = \(risk: RiskAssessmentResult\) =>([\s\S]*?\);)\n/);
    if (!m) throw new Error('predicate not found at ' + rev);
    return new Function('risk', 'return (' + m[1].replace(/;$/, '') + ')') as (risk: any) => boolean;
}

it('GATEWAY_UNAVAILABLE risk failure: retried by the cron, never approves', async () => {
    const route = { ...offerings[0].routes[0] };
    global.fetch = (async (url: any) => String(url).endsWith('/models')
        ? Response.json({ data: [{ id: route.model, pricing: { prompt: '0.00000008', completion: '0.00000024', input_cache_read: '0.000000006' } }] })
        : new Response(null, { status: 503 })) as any;
    const error = await gatewayFetch({ ...offerings[0], routes: [route] }, () => 'fake')('', { body: JSON.stringify({ messages: [] }) }).catch((e) => e);
    const category = classifyLLMError(error).category;
    // Shape assess-change-risk.ts stores on failure.
    const stored = { status: 'unavailable', reason: 'Kody could not assess risk for this PR.', failure: { category, errorName: error.name } };
    const decision = evaluateApproval({
        approvalActive: true, policy: { assessRisk: true } as any, reviewClean: true,
        risk: approvalRiskFromShared(stored as any, 'abc'), currentHeadSha: 'abc',
    });
    const out = {
        errorName: error.name, category,
        retriedByCronAtMerge: predicateAt('a083f72099')(stored),
        retriedByCronAtFirstParent: predicateAt('a083f72099^1')(stored),
        transientStillRetriedAtMerge: predicateAt('a083f72099')({ status: 'unavailable', failure: { category: 'TRANSIENT' } }),
        decision,
    };
    console.log('QA3022 ' + JSON.stringify(out));
    expect(category).toBe('GATEWAY_UNAVAILABLE');
    expect(out.retriedByCronAtMerge).toBe(true);
    expect(decision.kind).toBe('hold');
});
