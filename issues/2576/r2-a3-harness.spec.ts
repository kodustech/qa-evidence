import * as fs from 'fs';
import { CodeReviewConfigLogHandler } from '@libs/ee/codeReviewSettingsLog/infrastructure/adapters/services/codeReviewConfigLog.handler';
import { ActionType, ConfigLevel } from '@libs/core/infrastructure/config/types/general/codeReviewSettingsLog.type';

// Real handler and shipped defaults; only the log store is a stub. First selection of a repository (isCreation).
it('qa2576 retest-2 isCreation harness', async () => {
    const saved: any[] = [];
    const handler = new CodeReviewConfigLogHandler({ saveLogEntry: async (e: any) => { saved.push(e); }, logAction: async () => undefined } as any);
    await handler.logCodeReviewConfig({
        organizationAndTeamData: { organizationId: 'org-1', teamId: 'team-1' }, userInfo: { userId: 'u', userEmail: 'user@test.com' }, actionType: ActionType.EDIT,
        oldConfig: {}, newConfig: { conversation: { implicitReplies: true } }, parentConfig: { conversation: { implicitReplies: false } },
        isCreation: true, configLevel: ConfigLevel.REPOSITORY, repository: { id: 'repo-2', name: 'ares' },
    } as any);
    fs.writeFileSync(process.env.QA_OUT!, JSON.stringify(saved.map((e) => ({ actionType: e.actionType, configLevel: e.configLevel, changedData: e.changedData.map((c: any) => c.description) })), null, 1));
});
