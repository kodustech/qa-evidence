import * as fs from 'fs';
import { CodeReviewConfigLogHandler } from '@libs/ee/codeReviewSettingsLog/infrastructure/adapters/services/codeReviewConfigLog.handler';
import { ActionType, ConfigLevel } from '@libs/core/infrastructure/config/types/general/codeReviewSettingsLog.type';

// Real handler and real shipped defaults; only the log store is a stub.
const saved: any[] = [];
const unified = { saveLogEntry: async (e: any) => { saved.push(e); }, logAction: async () => undefined };
const handler = new CodeReviewConfigLogHandler(unified as any);
const base = { organizationAndTeamData: { organizationId: 'org-1', teamId: 'team-1' }, userInfo: { userId: 'u', userEmail: 'user@test.com' }, actionType: ActionType.EDIT };
const repo = { id: 'repo-1', name: 'athena' };
const dir = { id: 'dir-1', name: 'src', folders: [{ path: '/src' }] };

type Step = [string, any, any, any, ConfigLevel]; // label, old, new, parent, level
const scenarios: Record<string, Step[]> = {
    T7_repo_toggles_global_off: [
        ['repo true', {}, { conversation: { implicitReplies: true } }, { conversation: { implicitReplies: false } }, ConfigLevel.REPOSITORY],
        ['repo false (inherit)', { conversation: { implicitReplies: true } }, {}, { conversation: { implicitReplies: false } }, ConfigLevel.REPOSITORY],
        ['repo true', {}, { conversation: { implicitReplies: true } }, { conversation: { implicitReplies: false } }, ConfigLevel.REPOSITORY],
        ['repo false (inherit)', { conversation: { implicitReplies: true } }, {}, { conversation: { implicitReplies: false } }, ConfigLevel.REPOSITORY],
    ],
    T8_runOnDraft_global_nondefault: [
        ['global runOnDraft false', {}, { runOnDraft: false }, undefined, ConfigLevel.GLOBAL],
        ['repo true', {}, { runOnDraft: true }, { runOnDraft: false }, ConfigLevel.REPOSITORY],
        ['repo false (inherit)', { runOnDraft: true }, {}, { runOnDraft: false }, ConfigLevel.REPOSITORY],
        ['repo true', {}, { runOnDraft: true }, { runOnDraft: false }, ConfigLevel.REPOSITORY],
        ['repo implicitReplies false no-op (global false)', {}, {}, { conversation: { implicitReplies: false } }, ConfigLevel.REPOSITORY],
        ['global implicit true', { conversation: { implicitReplies: false } }, {}, undefined, ConfigLevel.GLOBAL],
        ['global implicit false', {}, { conversation: { implicitReplies: false } }, undefined, ConfigLevel.GLOBAL],
    ],
    T9_directory_vs_repo: [
        ['dir false (repo true, global false)', {}, { conversation: { implicitReplies: false } }, { conversation: { implicitReplies: true } }, ConfigLevel.DIRECTORY],
        ['dir true (inherit)', { conversation: { implicitReplies: false } }, {}, { conversation: { implicitReplies: true } }, ConfigLevel.DIRECTORY],
        ['dir false', {}, { conversation: { implicitReplies: false } }, { conversation: { implicitReplies: true } }, ConfigLevel.DIRECTORY],
    ],
    custom_messages_only_repo_delta: [
        ['repo customMessages only', {}, { customMessages: { globalSettings: { hideComments: true } } }, { conversation: { implicitReplies: false } }, ConfigLevel.REPOSITORY],
    ],
    array_ignorePaths_inherit: [
        ['repo ignorePaths [b] -> inherit [a]', { ignorePaths: ['b'] }, {}, { ignorePaths: ['a'] }, ConfigLevel.REPOSITORY],
        ['repo inherit [a] -> [b]', {}, { ignorePaths: ['b'] }, { ignorePaths: ['a'] }, ConfigLevel.REPOSITORY],
        ['repo [a] equal to parent (no-op)', {}, { ignorePaths: ['a'] }, { ignorePaths: ['a'] }, ConfigLevel.REPOSITORY],
    ],
};

it('qa2576 retest-2 settings-log harness', async () => {
    const out: any = {};
    for (const [name, steps] of Object.entries(scenarios)) {
        out[name] = [];
        for (const [label, oldConfig, newConfig, parentConfig, level] of steps) {
            const before = saved.length;
            await handler.logCodeReviewConfig({ ...base, oldConfig, newConfig, parentConfig, configLevel: level,
                repository: level === ConfigLevel.GLOBAL ? undefined : repo, directory: level === ConfigLevel.DIRECTORY ? dir : undefined } as any);
            const entries = saved.slice(before).map((e) => (e.changedData || []).map((c: any) => ({ description: c.description, previousValue: c.previousValue, currentValue: c.currentValue })));
            out[name].push({ label, level, entries: entries.flat() });
        }
    }
    fs.writeFileSync(process.env.QA_OUT!, JSON.stringify(out, null, 1));
});
