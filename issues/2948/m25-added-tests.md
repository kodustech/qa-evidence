# M25 added tests at main (scratch copy only)

1. finish-process-review.stage.spec.ts: 'QA M25: a swallowed null approval is confirmed by the retried read'
2. CheckIfPRCanBeApproved.cron.spec.ts: S26 residual (approve throws, two status reads fail, next pass host APPROVED)

```ts

// QA harness (#2948-#2950, M25/S26): thrown approve + two failed status reads, then the host shows APPROVED.
describe('QA residual S26: unknown hold after a thrown approve', () => {
    it('pass 1 holds unknown; pass 2 sees APPROVED and does not rewrite the hold', async () => {
        const deps = buildDeps();
        const finalPr = { number: 7, title: 'A change', body: '', user: { login: 'ana' }, labels: [], head: { sha: 'sha-1' }, base: { sha: 'base-1' } };
        const execution: any = {
            uuid: 'exec-1',
            status: AutomationStatus.PARTIAL_ERROR,
            dataExecution: {
                reviewApprovalBlocked: false,
                lastAnalyzedCommit: 'sha-1',
                approvalReviewSummary: { complete: true, lineFindings: 0, prFindings: 0 },
                approvalDecision: { reviewedHeadSha: 'sha-1', reviewedBaseSha: 'base-1', reviewedMetadataKey: approvalPrMetadataKey(finalPr) },
            },
        };
        deps.automationExecutionService.findLatestExecutionByFilters.mockResolvedValue(execution);
        deps.codeManagementService.getPullRequest.mockResolvedValue(finalPr);
        deps.codeManagementService.getReviewStatusByPullRequest
            .mockResolvedValueOnce('PENDING')
            .mockRejectedValueOnce(new Error('429'))
            .mockRejectedValueOnce(new Error('429'))
            .mockResolvedValue('APPROVED');
        deps.codeManagementService.approvePullRequest.mockRejectedValue(new Error('socket hang up'));
        const approvalPolicies = {
            evaluate: jest.fn().mockResolvedValue({
                decision: { kind: 'approve', reviewedHeadSha: 'sha-1', reviewedBaseSha: 'base-1', reviewedMetadataKey: approvalPrMetadataKey(finalPr) },
                eligibility: {},
            }),
        };
        const provider = buildProvider(deps, true, approvalPolicies);
        const input = { organizationAndTeamData: ORG_DATA, pr: { ...basePr(), suggestions: [] }, codeReviewConfig: { pullRequestApprovalActive: true }, teamAutomationId: 'ta-1' };
        const first = await (provider as any).approveByNamedPolicy(input);
        const [, written] = deps.automationExecutionService.update.mock.calls.at(-1);
        // eslint-disable-next-line no-console
        console.log('S26 pass1', JSON.stringify({ returned: first, recheck: written.dataExecution.approvalRecheck }));
        const updatesAfterPass1 = deps.automationExecutionService.update.mock.calls.length;
        execution.dataExecution = written.dataExecution;
        const second = await (provider as any).approveByNamedPolicy(input);
        // eslint-disable-next-line no-console
        console.log('S26 pass2', JSON.stringify({ returned: second, newUpdates: deps.automationExecutionService.update.mock.calls.length - updatesAfterPass1, recheck: execution.dataExecution.approvalRecheck }));
        expect(written.dataExecution.approvalRecheck).toMatchObject({ kind: 'hold', reason: 'Automatic approval could not be confirmed. Run a new review if the PR changed.' });
    });
});
```

Output:
```
    S26 pass1 {"returned":false,"recheck":{"kind":"hold","reason":"Automatic approval could not be confirmed. Run a new review if the PR changed.","decidedAt":"2026-12-12T14:48:30.280Z"}}
    S26 pass2 {"returned":false,"newUpdates":0,"recheck":{"kind":"hold","reason":"Automatic approval could not be confirmed. Run a new review if the PR changed.","decidedAt":"2026-12-12T14:48:30.280Z"}}
Tests:       100 skipped, 2 passed, 102 total
```
