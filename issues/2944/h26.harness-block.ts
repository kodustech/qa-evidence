        // ---- QA #2944 harness H2 / H6 ----
        const QA_MODES = () => {
            const modes: Array<[string, () => void]> = [
                ['mongo throws', () => pullRequests.findPullRequestsWithDeliveredSuggestions.mockRejectedValue(new Error('mongo down'))],
                ['mongo returns a non-list', () => pullRequests.findPullRequestsWithDeliveredSuggestions.mockResolvedValue({ not: 'a list' } as any)],
                ['host returns null', () => { delivered({ comment: { id: 100 } }); codeManagement.getPullRequestReviewThreads.mockResolvedValue(null as any); }],
                ['host throws', () => { delivered({ comment: { id: 100 } }); codeManagement.getPullRequestReviewThreads.mockRejectedValue(new Error('github 502')); }],
            ];
            return modes; };
        for (const idx of [0, 1, 2, 3]) for (const kind of ['named', 'plain'])
            it(`QA H2 ${idx} ${kind}`, async () => {
                    const [name, arrange] = QA_MODES()[idx]; const rows: string[] = []; arrange();
                    let r: any; try { r = await (stage as any).executeStage(kind === 'named' ? namedContext({ platformType: PlatformType.GITHUB }) : plainContext()); } catch (e: any) { r = { threw: e.message }; }
                    rows.push(`H2 ${name} / ${kind}: approveCalls=${codeManagement.approvePullRequest.mock.calls.length} decision=${JSON.stringify(r?.approvalDecision ? { kind: r.approvalDecision.kind, reason: r.approvalDecision.reason } : r?.threw ?? null)} posted=${JSON.stringify(commentManager.postApprovalReason.mock.calls.map((c: any[]) => [c[3], c[4]]))}`);
            console.log('RESULT\n' + rows.join('\n'));
        });
        const QA_H6 = () => {
            const cases: Array<[string, () => any]> = [
                ['nothing stored', () => namedContext({ platformType: PlatformType.GITHUB })],
                ['all implemented', () => { delivered({ comment: { id: 100 }, implementationStatus: 'implemented' }); threads({ fullDatabaseId: '100', isResolved: false }); return namedContext({ platformType: PlatformType.GITHUB }); }],
                ['one open', () => { delivered({ comment: { id: 100 } }); threads({ fullDatabaseId: '100', isResolved: false }); return namedContext({ platformType: PlatformType.GITHUB }); }],
                ['this run has new findings', () => { delivered({ comment: { id: 100 } }); threads({ fullDatabaseId: '100', isResolved: false }); const c = namedContext({ platformType: PlatformType.GITHUB }); return { ...c, lineComments: [{ id: 1 }] }; }],
            ];
            return cases; };
        for (const idx of [0, 1, 2, 3])
            it(`QA H6 ${idx}`, async () => {
                const rows: string[] = []; const [name, arrange] = QA_H6()[idx];
                const ctx = arrange();
                await (stage as any).executeStage(ctx);
                rows.push(`H6 ${name}: mongoReads=${pullRequests.findPullRequestsWithDeliveredSuggestions.mock.calls.length} hostThreadReads=${codeManagement.getPullRequestReviewThreads.mock.calls.length + codeManagement.getPullRequestReviewComments.mock.calls.length} approveCalls=${codeManagement.approvePullRequest.mock.calls.length}`);
            console.log('RESULT\n' + rows.join('\n'));
        });
