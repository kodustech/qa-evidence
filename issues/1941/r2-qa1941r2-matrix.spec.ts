jest.mock('@libs/common/utils/thread-id', () => ({
    createThreadId: jest.fn(() => ({
        id: 'TR-vbl-test',
        metadata: {},
    })),
}));

// Pass-through by default; a spec makes the open's observation fail.
jest.mock('@libs/core/log/langfuse', () => ({
    ...jest.requireActual('@libs/core/log/langfuse'),
    withLangfuseObservation: jest.fn(
        (_name: string, fn: (traceId?: string) => Promise<unknown>) =>
            fn(undefined),
    ),
}));

import { withLangfuseObservation } from '@libs/core/log/langfuse';
import { PlatformType } from '@libs/core/domain/enums/platform-type.enum';

import { ChatWithKodyFromGitUseCase } from './chatWithKodyFromGit.use-case';

import {
    isKodyMentionNonReview,
    isReviewCommand,
    parseCustomAgentCommand,
} from '@libs/common/utils/codeManagement/codeCommentMarkers';
import { commandArgument } from '@libs/agents/business-validation/command';

const FOOTER =
    'Disagree with a line? Reply here and mention @kody. Fixed it? Comment `@kody -v business-logic` and this comment is updated.';

// [id, body]
const bodies: Array<[string, string]> = [
    ['S1 quote-first dispute', '> Only users with the teacher role can download the export\n\n@kody this is done in the guard, see qa1941/roles.guard.ts'],
    ['S2 mention only inside quote', '> @kody please check AC 3\n\nthanks, looks fine'],
    ['S3 quote then @kody review', '> Only users with the teacher role can download the export\n\n@kody review'],
    ['S4 quoted footer then command', `> ${FOOTER}\n\n@kody -v business-logic`],
    ['S5 quote then question', '> what does this change do to the export?\n\n@kody which files does this MR touch?'],
    ['S11 @kody first then quote', '@kody this is done in the guard, see qa1941/roles.guard.ts\n\n> Only users with the teacher role can download the export'],
    ['S12 plain mention', '@kody which files does this PR touch?'],
    ['S13 CRLF', '> quoted line\r\n\r\n@kody question?'],
    ['S13 nested >>', '>> older quote\n> newer quote\n\n@kody question?'],
    ['S13 indented   > x', '   > indented quote\n\n@kody question?'],
    ['S13 >x no space', '>no space quote\n\n@kody question?'],
    ['S13 > empty lines inside block', '> first\n>\n> second\n\n@kody question?'],
    ['S13 tab before >', '\t> tab quote\n\n@kody question?'],
    ['S13 whole body a quote', '> just a quote\n> @kody inside'],
    ['S13 quote, text, then @kody', '> quote\n\nsome text\n\n@kody question?'],
    ['S13 empty body', ''],
    ['S13 whitespace body', '   \n  \n'],
    ['S13 Azure &gt; escaped', '&gt; quote\n\n@kody question?'],
    ['S13 lazy continuation no blank', '> quote\n@kody question?'],
    ['S13 leading blank lines then @kody', '\n\n@kody question?'],
    ['S13 @kodus mention after quote', '> quote\n\n@kodus question?'],
    ['S13 quote then @kody start-review', '> quote\n\n@kody start-review'],
    ['S16 quote then @kody -v custom', '> quote\n\n@kody -v my-agent'],
    ['S16 plain @kody -v custom', '@kody -v my-agent'],
    ['S4b plain footer quote no blank', `> ${FOOTER}\n@kody -v business-logic`],
];

describe('qa1941r2 gate matrix', () => {
    for (const [id, body] of bodies) {
        it(id, () => {
            const row = {
                id,
                isKodyMentionNonReview: isKodyMentionNonReview(body),
                gitlabBot_mybot: isKodyMentionNonReview(body.replace(/@kody/g, '@mybot'), 'mybot'),
                isReviewCommand: isReviewCommand(body),
                parseCustomAgentCommand: parseCustomAgentCommand(body) ?? null,
                commandArgument: commandArgument(body) ?? null,
            };
            // eslint-disable-next-line no-console
            console.log('QA1941R2GATE ' + JSON.stringify(row));
        });
    }
});

describe('qa1941r2 detectCommandType + execute routing', () => {
    function makeUseCase() {
        const conversationAgentUseCase = { execute: jest.fn().mockResolvedValue('an answer') };
        const businessValidationService = {
            validate: jest.fn().mockResolvedValue({ outcome: { kind: 'skipped', reason: 'no_reference', message: 'x' }, references: [], attempts: [] }),
        };
        const codeManagementService: any = {
            findTeamAndOrganizationIdByConfigKey: jest.fn().mockResolvedValue({ integration: { organization: { uuid: 'org-1' } }, team: { uuid: 'team-1' } }),
            addReactionToComment: jest.fn().mockResolvedValue(undefined),
            getPullRequestReviewComment: jest.fn().mockResolvedValue([]),
            createResponseToComment: jest.fn().mockResolvedValue({ id: 999 }),
            createIssueComment: jest.fn().mockResolvedValue({ id: 998 }),
            updateIssueComment: jest.fn().mockResolvedValue(undefined),
            updateResponseToComment: jest.fn().mockResolvedValue(undefined),
            removeReactionsFromComment: jest.fn().mockResolvedValue(undefined),
            getCloneParams: jest.fn().mockResolvedValue(undefined),
        };
        const useCase = new ChatWithKodyFromGitUseCase(
            codeManagementService,
            conversationAgentUseCase as any,
            businessValidationService as any,
            { validateExecutionPermissions: jest.fn().mockResolvedValue({ allowed: true }) } as any,
            { acquire: jest.fn().mockResolvedValue({ sandbox: { type: 'null' }, leaseId: 'l', wasCreated: true, sandboxId: 's' }), release: jest.fn() } as any,
            { findByNumberAndRepositoryId: jest.fn().mockResolvedValue(null) } as any,
        );
        const blHandle = jest.fn().mockResolvedValue({ handled: false });
        (useCase as any).businessLogicReplies = { handle: blHandle };
        return { useCase, conversationAgentUseCase, businessValidationService, blHandle };
    }
    const payload = (body: string) => ({
        action: 'created',
        repository: { id: 'repo-1', name: 'claude-athena' },
        issue: { id: 456, body: 'Closes #43', pull_request: { url: 'https://api.github.com/repos/o/claude-athena/pulls/44' } },
        comment: { id: 123, body },
        sender: { id: 'user-1', login: 'alice' },
    });
    for (const [id, body] of bodies) {
        it(id, async () => {
            const { useCase, conversationAgentUseCase, businessValidationService, blHandle } = makeUseCase();
            await useCase.execute({ event: 'issue_comment', platformType: PlatformType.GITHUB, payload: payload(body) } as any);
            const commandType = (useCase as any).commandManager
                ? (useCase as any).detectCommandType({ platformType: PlatformType.GITHUB, event: 'issue_comment', payload: payload(body) })
                : 'n/a';
            const row = {
                id,
                commandType,
                blValidateCalled: businessValidationService.validate.mock.calls.length > 0,
                blTaskInput: businessValidationService.validate.mock.calls[0]?.[0]?.taskInput ?? null,
                blRepliesCalled: blHandle.mock.calls.length > 0,
                chatCalled: conversationAgentUseCase.execute.mock.calls.length > 0,
            };
            // eslint-disable-next-line no-console
            console.log('QA1941R2ROUTE ' + JSON.stringify(row));
        });
    }
});
