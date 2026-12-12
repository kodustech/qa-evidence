# M14 reaction sync harness (real get-reactions.use-case.ts + countReactions at 35be54895)

Only imports and Nest decorators stripped (diff below); provider client stubbed with real GitHub payloads of kodus-olimpo/claude-athena#100 after adding 👍 to the Kody single-comment summary (issue comment 7655550186) and to inline comment 4899431245 (both removed after). Suggestions = the real findPullRequestsWithDeliveredSuggestions pipeline run on QA Mongo. Run: `node --experimental-transform-types run.ts real|mutant`.

## transform diff
```
1,3c1
< import { createLogger } from '@libs/core/log/logger';
< import { Inject, Injectable } from '@nestjs/common';
< import pLimit from 'p-limit';
---
> import { createLogger, pLimit, PlatformType, PullRequestState, ReactionSyncAbortedError, isRateLimitError } from './stubs.ts';
5,17d2
< import {
<     PULL_REQUESTS_SERVICE_TOKEN,
<     IPullRequestsService,
< } from '@libs/platformData/domain/pullRequests/contracts/pullRequests.service.contracts';
< import { IPullRequestWithDeliveredSuggestions } from '@libs/platformData/domain/pullRequests/interfaces/pullRequests.interface';
< import { ReactionSyncAbortedError } from '@libs/code-review/domain/codeReviewFeedback/errors/reaction-sync-aborted.error';
< import { ICollectedReaction } from '@libs/code-review/domain/codeReviewFeedback/interfaces/codeReviewFeedback.interface';
< import { PullRequestState } from '@libs/core/domain/enums/pullRequestState.enum';
< import { PlatformType } from '@libs/core/domain/enums/platform-type.enum';
< import { IUseCase } from '@libs/core/domain/interfaces/use-case.interface';
< import { OrganizationAndTeamData } from '@libs/core/infrastructure/config/types/general/organizationAndTeamData';
< import { isRateLimitError } from '@libs/core/workflow/domain/errors/rate-limit.error';
< import { CodeManagementService } from '@libs/platform/infrastructure/adapters/services/codeManagement.service';
53,54c38
< @Injectable()
< export class GetReactionsUseCase implements IUseCase {
---
> export class GetReactionsUseCase  {
58d41
<         @Inject(PULL_REQUESTS_SERVICE_TOKEN)
```
## real output
```json
{
 "mode": "real",
 "suggestionsTheQueryReturns": [
  "7b0b0740 comment 4899431079",
  "4ff0bfe1 comment 4899431245",
  "ef4f97d1 comment 4899431461",
  "75317d43 comment 4899629123"
 ],
 "summaryCommentReactions": {
  "url": "https://api.github.com/repos/kodus-olimpo/claude-athena/issues/comments/7655550186/reactions",
  "total_count": 1,
  "+1": 1,
  "-1": 0,
  "laugh": 0,
  "hooray": 0,
  "confused": 0,
  "heart": 0,
  "rocket": 0,
  "eyes": 0
 },
 "collected": [
  {
   "suggestionId": "4ff0bfe1",
   "commentId": 4899431245,
   "reactions": {
    "thumbsUp": 1,
    "thumbsDown": 0
   }
  }
 ],
 "reachesSingleCommentAgent": false
}```
## mutant (sync also reads issue comments and the PR-level carrier) output
```json
{
 "mode": "mutant",
 "suggestionsTheQueryReturns": [
  "7b0b0740 comment 4899431079",
  "4ff0bfe1 comment 4899431245",
  "ef4f97d1 comment 4899431461",
  "75317d43 comment 4899629123",
  "274bf843 comment 7655550186"
 ],
 "summaryCommentReactions": {
  "url": "https://api.github.com/repos/kodus-olimpo/claude-athena/issues/comments/7655550186/reactions",
  "total_count": 1,
  "+1": 1,
  "-1": 0,
  "laugh": 0,
  "hooray": 0,
  "confused": 0,
  "heart": 0,
  "rocket": 0,
  "eyes": 0
 },
 "collected": [
  {
   "suggestionId": "4ff0bfe1",
   "commentId": 4899431245,
   "reactions": {
    "thumbsUp": 1,
    "thumbsDown": 0
   }
  },
  {
   "suggestionId": "274bf843",
   "commentId": 7655550186,
   "reactions": {
    "thumbsUp": 1,
    "thumbsDown": 0
   }
  }
 ],
 "reachesSingleCommentAgent": true
}```
## pipeline result on QA
```json
[
 {
  "_id": "6b1d751584939df3bab30d63",
  "number": 100,
  "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
  "status": "closed",
  "provider": "GITHUB",
  "url": "https://github.com/kodus-olimpo/claude-athena/pull/100",
  "suggestions": [
   {
    "id": "7b0b0740-c757-4da9-9656-84e909eee1fd",
    "deliveryStatus": "sent",
    "comment": {
     "id": 4899431079,
     "pullRequestReviewId": "6314050663"
    }
   },
   {
    "id": "4ff0bfe1-ac59-485e-a476-2062324f21e1",
    "deliveryStatus": "sent",
    "comment": {
     "id": 4899431245,
     "pullRequestReviewId": "6314050868"
    }
   },
   {
    "id": "ef4f97d1-953e-4311-a208-04bff0a409af",
    "deliveryStatus": "sent",
    "comment": {
     "id": 4899431461,
     "pullRequestReviewId": "6314051086"
    }
   },
   {
    "id": "75317d43-e93a-4c07-ae21-e56aa4072fda",
    "deliveryStatus": "sent",
    "comment": {
     "id": 4899629123,
     "pullRequestReviewId": "6314276001"
    }
   }
  ],
  "repository": {
   "id": "1468014267",
   "name": "claude-athena"
  }
 }
]
```
## run.ts
```ts
import { readFileSync, writeFileSync } from 'node:fs';
import { GetReactionsUseCase } from './get-reactions.harness.ts';
import { countReactions } from './countReactions.ts';
const mode = process.argv[2] ?? 'real';
const reviewComments = JSON.parse(readFileSync('review_comments.json', 'utf8'));   // GET pulls/100/comments (what getPullRequestReviewComment returns: pulls.listReviewComments)
const issueComments = JSON.parse(readFileSync('issue_comments.json', 'utf8'));     // GET issues/100/comments (where the single-comment summary lives)
const queried = JSON.parse(readFileSync('pr_query_result.json', 'utf8'));          // real findPullRequestsWithDeliveredSuggestions pipeline on QA
// For the mutant: also hand the sync the single-comment carrier (prLevelSuggestions 274bf843 -> GitHub comment 7655550186) and the issue comments.
const carrier = { id: '274bf843-c0f7-456a-888c-099dc7823b33', deliveryStatus: 'sent', comment: { id: 7655550186 } };
const prs = mode === 'mutant' ? queried.map((p: any) => ({ ...p, suggestions: [...p.suggestions, carrier] })) : queried;
const cms = {
  getPullRequestReviewComment: async () => (mode === 'mutant' ? [...reviewComments, ...issueComments] : reviewComments),
  countReactions: (p: any) => countReactions.call({ getGithubAuthDetails: async () => ({ authMode: 'token' }) }, p),
};
const prService = { findPullRequestsWithDeliveredSuggestions: async () => prs };
const uc = new GetReactionsUseCase(cms as any, prService as any);
const out = await uc.execute({ organizationId: '1376936a-961c-4267-862b-cbc19d309ce4', teamId: '8aecb3fa-b4e5-46e4-99ea-cdcf7007363d' } as any, [100]);
const singleFindings = ['b6cfe0b1', '47937f6c', 'b6b41d04', '9fe16e73'];
const res = {
  mode,
  suggestionsTheQueryReturns: prs[0].suggestions.map((s: any) => `${s.id.slice(0, 8)} comment ${s.comment.id}`),
  summaryCommentReactions: issueComments.find((c: any) => c.id === 7655550186).reactions,
  collected: out.map((r: any) => ({ suggestionId: r.suggestionId.slice(0, 8), commentId: r.comment.id, reactions: r.reactions })),
  reachesSingleCommentAgent: out.some((r: any) => singleFindings.includes(r.suggestionId.slice(0, 8)) || r.suggestionId.startsWith('274bf843')),
};
writeFileSync(`out-${mode}.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
```
## stubs.ts
```ts
// Stubs for infrastructure only (logger, p-limit, enums, errors). Values copied from 35be54895.
export const createLogger = (_: string) => ({ log() {}, warn() {}, error() {}, debug() {} });
export const pLimit = (_n: number) => (fn: () => any) => fn();
export const PlatformType = { GITHUB: 'GITHUB', AZURE_REPOS: 'AZURE_REPOS' } as const;
export const PullRequestState = { MERGED: 'merged', CLOSED: 'closed' } as const;
export class ReactionSyncAbortedError extends Error {}
export const isRateLimitError = (_: unknown) => false;
export const GitHubReaction = { THUMBS_UP: '+1', THUMBS_DOWN: '-1' } as const;
```
