import { PlatformType } from '@libs/core/domain/enums/platform-type.enum';
import { DEFAULT_BUSINESS_LOGIC_SETTINGS } from '@libs/agents/business-validation/settings';

import { BusinessLogicReplies } from './business-logic-replies.service';

const run = {
    id: 'run-1',
    organizationId: 'org-1',
    repositoryId: 'repo-1',
    pullRequestNumber: 47,
    outcome: 'validated',
    headSha: 'abc1234',
    comment: { id: 501 },
    trackers: ['Linear'],
    unseenFiles: [],
    references: [
        {
            kind: 'key',
            id: 'SAA-96',
            raw: 'SAA-96',
            source: 'title',
            intent: 'closes',
        },
    ],
    attempts: [{ reference: 'SAA-96', tracker: 'Linear', status: 'found' }],
    door: 'auto',
    createdAt: new Date(),
    tasks: [
        {
            tracker: 'Linear',
            id: 'SAA-96',
            url: 'https://linear.app/acme/issue/SAA-96',
            readAt: '2026-10-05T12:00:00Z',
            passed: false,
            requirements: [
                {
                    requirement: 'Order persists after reload',
                    state: 'met',
                    evidence: [],
                    confidence: 'high',
                },
                {
                    requirement: 'Keyboard reordering',
                    state: 'missing',
                    evidence: [],
                    confidence: 'high',
                },
            ],
            outOfScope: [],
        },
    ],
};

const request = {
    organizationAndTeamData: { organizationId: 'org-1', teamId: 'team-1' },
    repository: { id: 'repo-1', name: 'notes' },
    pullRequest: { number: 47 },
    platformType: PlatformType.GITHUB,
    diff: '',
};

function build(intent: any, revalidated?: any, latest: any = run) {
    const service = {
        classifyReply: jest.fn(async () => intent),
        inTeamLanguage: jest.fn(async (_org: unknown, text: string) => text),
        tryRead: jest.fn(async (_org: unknown, id: string) => ({
            status: id === 'SAA-102' ? 'found' : 'not_found',
        })),
        validate: jest.fn(async () => revalidated),
    };
    const publisher = {
        configFor: jest.fn(async () => ({
            settings: DEFAULT_BUSINESS_LOGIC_SETTINGS,
            enabled: true,
        })),
        withRepository: jest.fn((r: unknown) => r),
        headShaOf: jest.fn(async () => 'def5678'),
        publish: jest.fn(async (input: any) => ({
            outcome: input.result.outcome,
            comment: 'updated',
        })),
    };
    const runs = { latestForPullRequest: jest.fn(async () => latest) };
    return {
        replies: new BusinessLogicReplies(
            service as any,
            publisher as any,
            runs as any,
        ),
        service,
        publisher,
    };
}

const task = {
    tracker: 'Git Issues',
    id: '#31',
    url: 'https://github.com/o/r/issues/31',
    readAt: '2026-11-27T12:00:00Z',
    passed: false,
    requirements: [
        { requirement: 'GET /attendance/export returns a CSV file with one row per student', state: 'met', evidence: [], confidence: 'high' },
        { requirement: 'Each row includes the student name, the class code and the attendance date', state: 'partial', evidence: [], confidence: 'high' },
        { requirement: 'Only users with the teacher role can download the export', state: 'missing', evidence: [], confidence: 'high' },
    ],
    outOfScope: [{ change: 'Adds a /health/version endpoint returning the app version', files: [] }],
};
const fixture = { ...run, tasks: [task] } as any;
const noPartial = { ...run, tasks: [{ ...task, requirements: task.requirements.filter((r) => r.state !== 'partial') }] } as any;
const allMet = { ...run, tasks: [{ ...task, requirements: task.requirements.map((r) => ({ ...r, state: 'met' })), outOfScope: [] }] } as any;

const cases: Array<[string, string, any, boolean | null]> = [
    ['MISSING label', '@kody AC 3 MISSING is wrong: the role guard is in qa1941/attendance.controller.ts', fixture, true],
    ['PARTIAL label', '@kody PARTIAL is wrong: the class code is the third column', fixture, true],
    ['NOT IN TASK label', '@kody the NOT IN TASK row is fine: requested by ops, keep it', fixture, true],
    ['NOT  IN TASK (two spaces)', '@kody the NOT  IN TASK row is fine', fixture, null],
    ['lower-case missing (R5)', '@kody why is the export missing a header row?', fixture, false],
    ['"is missing"', '@kody the header is missing here, why?', fixture, false],
    ['MISSING_FIELD (R6)', '@kody where does MISSING_FIELD come from in the export service?', fixture, false],
    ['PARTIAL with no open partial', '@kody PARTIAL is wrong here', noPartial, false],
    ['quote 4 requirement words, no "business logic" (R7)', '> Only users with the teacher role can download the export\n\n@kody this is done in the guard, see qa1941/roles.guard.ts', fixture, true],
    ['quote 3 requirement words', '> teacher role can\n\n@kody done in the guard', fixture, null],
    ['quote of comment heading (R8)', '> Kody · Business Logic\n\n@kody the third requirement is covered in the controller guard', fixture, true],
    ['quote of task title only, no id (R9)', '> Attendance CSV export\n\n@kody the third requirement is covered', fixture, null],
    ['task id #31 alone', '@kody #31 is covered now', fixture, true],
    ['MISSING with every finding met', '@kody AC 3 MISSING is wrong', allMet, false],
];

describe('qa1941 reply routing matrix @ 144030af1', () => {
    for (const [name, message, latest, expected] of cases) {
        it(`${name} -> ${expected === null ? 'record' : expected ? 'classifier called' : 'chat'}`, async () => {
            const { replies, service } = build({ intent: 'other' }, undefined, latest);
            await replies.handle({ request, message, sender: { login: 'nina' } });
            const called = service.classifyReply.mock.calls.length > 0;
            // eslint-disable-next-line no-console
            console.log(`QA1941 | ${name} | classifyReply called: ${called}`);
            if (expected !== null) expect(called).toBe(expected);
        });
    }
});

const liveTask = {
    ...task,
    requirements: [
        { requirement: 'AC 1: GET /attendance/export returns a CSV file with one row per student', state: 'met', evidence: [], confidence: 'high' },
        { requirement: 'AC 2: Each row includes the student name, the class code and the attendance date', state: 'partial', evidence: [], confidence: 'high' },
        { requirement: 'AC 3: Only users with the teacher role can download the export', state: 'missing', evidence: [], confidence: 'high' },
    ],
    outOfScope: [
        { change: 'Adds an unrelated GET /health/version endpoint and registers it in the attendance module', files: [] },
        { change: "Adds a 'present' (yes/no) column to the export, which the task does not request", files: [] },
    ],
};
const live = { ...run, tasks: [liveTask] } as any;
const liveMessages: Array<[string, string]> = [
    ['R2', '@kody AC 3 MISSING is wrong: the role guard is in qa1941/attendance.controller.ts'],
    ['R3', '@kody the NOT IN TASK row is fine: /health/version was requested by ops, keep it'],
    ['R7', '> Only users with the teacher role can download the export\n\n@kody this is done in the guard, see qa1941/roles.guard.ts'],
];
describe('qa1941 live messages against the live PR #32 findings', () => {
    for (const [id, message] of liveMessages) {
        it(id, async () => {
            const { replies, service } = build({ intent: 'other' }, undefined, live);
            await replies.handle({ request, message, sender: { login: 'nina' } });
            // eslint-disable-next-line no-console
            console.log(`QA1941LIVE | ${id} | classifyReply called: ${service.classifyReply.mock.calls.length > 0}`);
        });
    }
});

describe('qa1941 X2 task id after a dispute re-check', () => {
    it('#31 named in a reply when the stored task id is kodus-olimpo/claude-athena#31', async () => {
        const after = { ...run, tasks: [{ ...liveTask, id: 'kodus-olimpo/claude-athena#31' }] } as any;
        const before = { ...run, tasks: [{ ...liveTask, id: '#31' }] } as any;
        for (const [label, latest] of [['stored #31', before], ['stored kodus-olimpo/claude-athena#31', after]] as const) {
            const { replies, service } = build({ intent: 'other' }, undefined, latest);
            await replies.handle({ request, message: '@kody #31 is covered now', sender: { login: 'nina' } });
            // eslint-disable-next-line no-console
            console.log(`QA1941X2 | ${label} | reply "#31 is covered now" -> classifyReply called: ${service.classifyReply.mock.calls.length > 0}`);
        }
    });
});

const r2Messages: Array<[string, string]> = [
    ['S1', '> Only users with the teacher role can download the export\n\n@kody this is done in the guard, see qa1941/roles.guard.ts'],
    ['S10', '@kody AC 3 MISSING is wrong: the role guard is in qa1941/attendance.controller.ts'],
    ['S11', '@kody this is done in the guard, see qa1941/roles.guard.ts\n\n> Only users with the teacher role can download the export'],
    ['S12', '@kody which files does this PR touch?'],
];
describe('qa1941r2 live messages against PR #44 findings', () => {
    for (const [id, message] of r2Messages) {
        it(id, async () => {
            const { replies, service } = build({ intent: 'other' }, undefined, live);
            await replies.handle({ request, message, sender: { login: 'nina' } });
            // eslint-disable-next-line no-console
            console.log(`QA1941R2LIVE | ${id} | classifyReply called: ${service.classifyReply.mock.calls.length > 0}`);
        });
    }
});
