
// ---- QA #2948 retest harness (appended to a scratch copy of the cron spec) ----
import * as qaFs from 'node:fs';
import { evaluateApprovalPolicies as qaEvaluate } from '@libs/code-review/domain/approval/approval-policies';

describe('qa2948 replay', () => {
    const row = JSON.parse(qaFs.readFileSync(process.env.QA_ROW as string, 'utf8'));
    const TEXTS = [
        'The PR evidence does not identify a linked Jira ticket or provide its status, so the requirement that the linked ticket be Done cannot be verified.',
        'The PR contains no linked Jira ticket or status evidence, so the requirement that the linked ticket be Done cannot be verified.',
        'The supplied evidence does not identify a linked Jira ticket or provide its status, so the Done-status requirement cannot be verified.',
        'The PR evidence does not identify a linked Jira ticket or provide its status, so the requirement that the ticket be Done cannot be verified.',
        'The PR evidence contains no linked Jira ticket or its status, so the requirement that the linked ticket be Done cannot be verified.',
    ];
    const keys = Object.keys(row.approvalPolicyEligibility);
    const p6Key = keys.find((k) => row.approvalPolicyEligibility[k].status === 'unavailable')!;
    const p3Key = keys.find((k) => k !== p6Key)!;
    const { decidedAt: _d, ...storedRecheck } = row.approvalRecheck;
    const decisionWithText = (text: string | undefined, withNewFields = true) => {
        const d = JSON.parse(JSON.stringify(storedRecheck));
        for (const p of d.policies) {
            if (p.policyId === 'p6') {
                if (text === undefined) delete p.rationale; else p.rationale = text;
                if (withNewFields) p.evidenceKey = p6Key;
            }
            if (p.policyId === 'p3' && withNewFields) p.evidenceKey = p3Key;
        }
        if (withNewFields) Object.assign(d, { reviewedHeadSha: 'head-real', reviewedBaseSha: 'base-real', reviewedMetadataKey: 'meta-real' });
        return d;
    };
    const log: string[] = [];
    afterAll(() => {
        qaFs.writeFileSync(process.env.QA_OUT as string, log.join('\n') + '\n');
    });

    it('R1 recordRecheck: real PR-A #3 decision, P6 reworded with the 12-12 texts', async () => {
        const deps = buildDeps();
        const provider = buildProvider(deps);
        const execution = { uuid: row.uuid ?? '39898e3e', dataExecution: { approvalRecheck: undefined } as any };
        await (provider as any).recordRecheck(execution, decisionWithText(TEXTS[0]));
        deps.automationExecutionService.update.mockClear();
        const per: number[] = [];
        for (const t of [TEXTS[1], TEXTS[2], TEXTS[3], TEXTS[4], TEXTS[0]]) {
            const before = deps.automationExecutionService.update.mock.calls.length;
            await new Promise((r) => setTimeout(r, 3));
            await (provider as any).recordRecheck(execution, decisionWithText(t));
            per.push(deps.automationExecutionService.update.mock.calls.length - before);
        }
        const storedP6 = execution.dataExecution.approvalRecheck.policies.find((p: any) => p.policyId === 'p6').rationale;
        log.push(`R1 writes per reworded pass: ${JSON.stringify(per)} total=${per.reduce((a, b) => a + b, 0)} storedP6IsFirstText=${storedP6 === TEXTS[0]}`);
        expect(per.reduce((a, b) => a + b, 0)).toBe(0);
    });

    it('R2 recordRecheck: the stored pre-deploy row as found (no reviewed*/evidenceKey), then rewords', async () => {
        const deps = buildDeps();
        const provider = buildProvider(deps);
        const execution = { uuid: '39898e3e', dataExecution: { approvalRecheck: JSON.parse(JSON.stringify(row.approvalRecheck)) } as any };
        const per: number[] = [];
        for (const t of [TEXTS[1], TEXTS[2], TEXTS[3]]) {
            const before = deps.automationExecutionService.update.mock.calls.length;
            await (provider as any).recordRecheck(execution, decisionWithText(t));
            per.push(deps.automationExecutionService.update.mock.calls.length - before);
        }
        log.push(`R2 old-shape row then 3 reworded passes, writes: ${JSON.stringify(per)}`);
        expect(per).toEqual([1, 0, 0]);
    });

    it('R3 pass-level eligibility write + recheck over 5 cron passes with real map and texts', async () => {
        const deps = buildDeps();
        const finalPr = { number: 3, title: 'Add release notes', body: '', user: { login: 'sartorijr92' }, labels: [], head: { sha: 'sha-1' }, base: { sha: 'base-1' } };
        const held = (text: string) => {
            const decision = decisionWithText(text, true);
            delete decision.reviewedHeadSha; delete decision.reviewedBaseSha; delete decision.reviewedMetadataKey;
            const elig = JSON.parse(JSON.stringify(row.approvalPolicyEligibility));
            elig[p6Key].rationale = text;
            return { decision, eligibility: elig };
        };
        const evaluate = jest.fn().mockResolvedValue(held(TEXTS[0]));
        const provider = buildProvider(deps, true, { evaluate });
        const execution: any = {
            uuid: 'exec-1', status: AutomationStatus.PARTIAL_ERROR,
            dataExecution: {
                reviewApprovalBlocked: false, lastAnalyzedCommit: 'sha-1',
                approvalReviewSummary: { complete: true, lineFindings: 0, prFindings: 0 },
                approvalDecision: { reviewedHeadSha: 'sha-1', reviewedBaseSha: 'base-1', reviewedMetadataKey: approvalPrMetadataKey(finalPr) },
                approvalPolicyEligibility: JSON.parse(JSON.stringify(row.approvalPolicyEligibility)),
            },
        };
        deps.automationExecutionService.findLatestExecutionByFilters.mockResolvedValue(execution);
        deps.codeManagementService.getPullRequest.mockResolvedValue(finalPr);
        deps.codeManagementService.getReviewStatusByPullRequest.mockResolvedValue('PENDING');
        const pass = () => (provider as any).approveByNamedPolicy({ organizationAndTeamData: ORG_DATA, pr: { ...basePr(), suggestions: [] }, codeReviewConfig: { pullRequestApprovalActive: true }, teamAutomationId: 'ta-1' });
        const per: number[] = [];
        for (const t of TEXTS) {
            evaluate.mockResolvedValue(held(t));
            const before = deps.automationExecutionService.update.mock.calls.length;
            await pass();
            per.push(deps.automationExecutionService.update.mock.calls.length - before);
        }
        log.push(`R3 writes per cron pass (eligibility+recheck), first pass on the stored map: ${JSON.stringify(per)}`);
        expect(per.slice(1).reduce((a, b) => a + b, 0)).toBe(0);
    });

    const C1 = [
        { id: 'p1', name: 'Team Alpha only', enabled: true, authors: ['qa-nobody-alpha'] },
        { id: 'p2', name: 'Team Beta only', enabled: true, authors: ['qa-nobody-beta'], maxChangedLines: 0 },
        { id: 'p3', name: 'Docs title rule', enabled: true, includedFiles: ['qa2948/**'], instruction: 'Eligible only when the PR title starts with the exact prefix [docs].' },
        { id: 'p4', name: 'Tiny changes', enabled: true, maxChangedLines: 2 },
        { id: 'p5', name: 'No notes', enabled: true, excludedFiles: ['qa2948/notes-*.md'] },
        { id: 'p6', name: 'Ticket gate', enabled: true, instruction: 'Eligible only when the Jira ticket linked to this PR is in status Done.' },
        { id: 'p7', name: 'Old team (off)', enabled: false, authors: ['qa-nobody-gamma'] },
    ];
    const files = Array.from({ length: 7 }, (_, i) => ({ filename: `qa2948/notes-${i + 1}.md`, status: 'added', additions: 3, deletions: 0, patch: `@@ -0,0 +1,3 @@\n+# Release note item ${i + 1}\n+\n+This release improves the student roster page (item ${i + 1}).` }));
    type Step = 'throw' | 'placeholder' | string;
    const evalPass = (p6: Step) => qaEvaluate({
        approvalActive: true, policies: C1 as any, reviewClean: true, riskEnabled: false,
        currentHeadSha: 'h', currentBaseSha: 'b', currentDescription: { title: 'Add release notes', body: '' } as any,
        platformType: 'GITHUB' as any, author: 'sartorijr92', labels: [], files: files as any,
        judgeEligibility: async (policy: any) => {
            if (policy.id === 'p3') return { status: 'ineligible', key: 'k3', rationale: 'Title lacks [docs].' } as any;
            if (p6 === 'throw') throw new Error('model down');
            return { status: 'unavailable', key: 'k6', rationale: p6 === 'placeholder' ? NO_RATIONALE_FROM_MODEL : p6 } as any;
        },
    } as any);
    const chain = async (steps: Step[]) => {
        const deps = buildDeps();
        const provider = buildProvider(deps);
        const execution = { uuid: 'x', dataExecution: {} as any };
        const out: { step: string; wrote: number; stored: string | undefined }[] = [];
        for (const s of steps) {
            const before = deps.automationExecutionService.update.mock.calls.length;
            await (provider as any).recordRecheck(execution, await evalPass(s));
            out.push({ step: s.length > 12 ? s.slice(0, 12) + '…' : s, wrote: deps.automationExecutionService.update.mock.calls.length - before, stored: execution.dataExecution.approvalRecheck.policies.find((p: any) => p.policyId === 'p6').rationale?.slice(0, 20) });
        }
        return out;
    };

    it('M1 mixed chain A: throw, reword A, reword B, placeholder, reword C', async () => {
        const r = await chain(['throw', TEXTS[0], TEXTS[1], 'placeholder', TEXTS[2]]);
        log.push(`chainA ${JSON.stringify(r)}`);
        expect(r.map((x) => x.wrote)).toEqual([1, 1, 0, 1, 1]);
    });
    it('M1 mixed chain B: reword A, throw, reword B', async () => {
        const r = await chain([TEXTS[0], 'throw', TEXTS[1]]);
        log.push(`chainB ${JSON.stringify(r)}`);
        expect(r.map((x) => x.wrote)).toEqual([1, 1, 1]);
    });
    it('M1 mixed chain C: 6 rewords in a row, all five real texts', async () => {
        const r = await chain([...TEXTS, TEXTS[0]]);
        log.push(`chainC ${JSON.stringify(r)}`);
        expect(r.map((x) => x.wrote)).toEqual([1, 0, 0, 0, 0, 0]);
    });
});
