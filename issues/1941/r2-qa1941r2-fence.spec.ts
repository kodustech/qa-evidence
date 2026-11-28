import { isKodyMentionNonReview } from '@libs/common/utils/codeManagement/codeCommentMarkers';
const bodies: Array<[string, string]> = [
    ['fence, mention inside', '>>>\n@kody please check AC 3\n>>>\n\nthanks'],
    ['fence quote first, mention after', '>>>\nOnly users with the teacher role\n>>>\n\n@kody done'],
    ['GitLab botUsername mybot, mention inside fence', '>>>\n@mybot please check AC 3\n>>>\n\nthanks'],
];
describe('qa1941r2 GitLab >>> fence', () => {
    for (const [id, body] of bodies) {
        it(id, () => {
            // eslint-disable-next-line no-console
            console.log('QA1941R2FENCE ' + JSON.stringify({ id, gate: id.includes('mybot') ? isKodyMentionNonReview(body, 'mybot') : isKodyMentionNonReview(body) }));
        });
    }
});
