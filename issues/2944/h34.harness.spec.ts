// QA #2944 harness: H3 (stored statuses) and H4 (plain cron mixes). Real code, only the host and DB stubbed.
import { PlatformType } from '@libs/core/domain/enums/platform-type.enum';
import { deliveredReviewFindingsHoldReason } from '@libs/code-review/domain/approval/verify-delivered-review-findings';
import { CheckIfPRCanBeApprovedCronProvider } from './CheckIfPRCanBeApproved.cron';
const logs: any[] = [];
jest.mock('@libs/core/log/logger', () => ({ createLogger: () => ({ log: (x: any) => logs.push(x), warn: (x: any) => logs.push(x), error: (x: any) => logs.push(x) }) }));
const out: string[] = [];
afterAll(() => { console.log('RESULT\n' + out.join('\n')); });
const openThread = [{ fullDatabaseId: 100, isResolved: false }];
describe('H3 stored implementationStatus vs an open thread on GitHub', () => {
    const cases: [string, any][] = [['implemented', 'implemented'], ['Implemented', 'Implemented'], ['IMPLEMENTED', 'IMPLEMENTED'], ['partially_implemented', 'partially_implemented'], ['not_implemented', 'not_implemented'], ['missing', undefined], ['unknown "done"', 'done']];
    it.each(cases)('%s', async (name, status) => {
        for (const id of [100, '100']) {
            let reads = 0;
            const r = await deliveredReviewFindingsHoldReason([{ comment: { id }, implementationStatus: status }], { lineFindings: 0, lineCommentIds: [] }, PlatformType.GITHUB, async () => { reads++; return openThread as any; });
            out.push(`H3 ${name} id=${typeof id}: ${r ?? 'no hold'} (host reads ${reads})`);
        }
    });
    it('one implemented plus one open', async () => {
        const r = await deliveredReviewFindingsHoldReason([{ comment: { id: 100 }, implementationStatus: 'implemented' }, { comment: { id: 200 }, implementationStatus: 'not_implemented' }], { lineFindings: 0, lineCommentIds: [] }, PlatformType.GITHUB, async () => [{ fullDatabaseId: 100, isResolved: false }, { fullDatabaseId: 200, isResolved: false }] as any);
        out.push(`H3 implemented + open: ${r ?? 'no hold'}`);
    });
});
function deps(threads: any) {
    return {
        codeManagementService: { getPullRequest: jest.fn(), getPullRequestReviewThreads: jest.fn().mockResolvedValue(threads), getPullRequestReviewComments: jest.fn().mockResolvedValue(threads), checkIfPullRequestShouldBeApproved: jest.fn().mockResolvedValue(undefined), getReviewStatusByPullRequest: jest.fn().mockResolvedValue('NONE'), approvePullRequest: jest.fn(), getAllCommentsInPullRequest: jest.fn().mockResolvedValue([]) },
        automationExecutionService: { findLatestExecutionByFilters: jest.fn().mockResolvedValue(null), find: jest.fn().mockResolvedValue([]), update: jest.fn() },
        pullRequestMessagesService: { findOne: jest.fn().mockResolvedValue(null) },
    };
}
function provider(d: any) { return new CheckIfPRCanBeApprovedCronProvider({} as any, {} as any, {} as any, {} as any, d.codeManagementService, d.automationExecutionService, {} as any, {} as any, d.pullRequestMessagesService, {} as any, { isEnabled: jest.fn().mockResolvedValue(true) } as any, undefined, undefined); }
describe('H4 plain cron shouldApprovePR (GitHub threads)', () => {
    const cases: [string, any[], any][] = [
        ['one resolved + one unlisted', [{ comment: { id: 100 } }, { comment: { id: 200 } }], [{ fullDatabaseId: 100, isResolved: true }]],
        ['all implemented + empty host list', [{ comment: { id: 100 }, implementationStatus: 'implemented' }, { comment: { id: 200 }, implementationStatus: 'implemented' }], []],
        ['all implemented + null host list', [{ comment: { id: 100 }, implementationStatus: 'implemented' }], null],
        ['one implemented + one open', [{ comment: { id: 100 }, implementationStatus: 'implemented' }, { comment: { id: 200 } }], [{ fullDatabaseId: 100, isResolved: false }, { fullDatabaseId: 200, isResolved: false }]],
    ];
    it.each(cases)('%s', async (name, suggestions, threads) => {
        const d = deps(threads); logs.length = 0;
        let r: any;
        try { r = await (provider(d) as any).shouldApprovePR({ organizationAndTeamData: { organizationId: 'o', teamId: 't' }, pr: { number: 7, provider: PlatformType.GITHUB, repository: { id: 'r', name: 'r' }, suggestions }, codeReviewConfig: { pullRequestApprovalActive: true }, teamAutomationId: 'ta' }); } catch (e: any) { r = 'threw ' + e.message; }
        out.push(`H4 ${name}: approve=${r} approveCalls=${d.codeManagementService.checkIfPullRequestShouldBeApproved.mock.calls.length} logs=${JSON.stringify(logs.map((l) => String(l.message).replace(/ for PR#7.*/, '')))}`);
    });
});
