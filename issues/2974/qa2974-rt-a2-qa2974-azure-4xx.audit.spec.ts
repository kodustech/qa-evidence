import { AutomationStatus } from '@libs/automation/domain/automation/enum/automation-status';
import { PipelineExecutor } from '@libs/core/infrastructure/pipeline/services/pipeline-executor.service';
import { AzureLabelReadError } from '@libs/core/infrastructure/http/azure-label-read.error';
import {
    customAgentPrConditionSkipReason,
    selectCustomAgents,
} from '@libs/code-review/infrastructure/agents/custom-agents/custom-agent-scope';
import { PlatformType } from '@libs/core/domain/enums';
import { Test, TestingModule } from '@nestjs/testing';
import { ValidateConfigStage } from './validate-config.stage';
import { prRiskDescriptionKey } from '@libs/code-review/domain/risk/risk-configuration';
import { AUTOMATION_EXECUTION_SERVICE_TOKEN } from '@libs/automation/domain/automationExecution/contracts/automation-execution.service';
import { ORGANIZATION_PARAMETERS_SERVICE_TOKEN } from '@libs/organization/domain/organizationParameters/contracts/organizationParameters.service.contract';
import { CodeManagementService } from '@libs/platform/infrastructure/adapters/services/codeManagement.service';
import { CodeReviewPipelineContext } from '../context/code-review-pipeline.context';
import { ignoredFilesForCustomAgents } from '@libs/code-review/infrastructure/agents/custom-agents/custom-agent-scope';
import {
    CUSTOM_AGENTS_BETA_REQUIRED,
    CUSTOM_AGENTS_PLAN_REQUIRED,
} from '@libs/code-review/infrastructure/agents/custom-agents/custom-agents-plan';
import { environment } from '@libs/ee/configs/environment';
import { LICENSE_SERVICE_TOKEN } from '@libs/ee/license/interfaces/license.interface';
import { UltraReviewGate } from '@libs/ee/ultra-review/ultra-review-gate';
import { PermissionValidationService } from '@libs/ee/shared/services/permissionValidation.service';
import { KODUS_CREDITS_EXHAUSTED_COMMENT } from '@libs/core/infrastructure/pipeline/constants/pipeline-comments.const';

// Custom agents read the install's mode. Pinned to Cloud here, as CI runs;
// the self-hosted cases below switch it.
jest.mock('@libs/ee/configs/environment', () => {
    const actual = jest.requireActual('@libs/ee/configs/environment');
    return {
        ...actual,
        environment: { ...actual.environment, API_CLOUD_MODE: true },
    };
});

describe('ValidateConfigStage — v2 routing', () => {
    let stage: ValidateConfigStage;
    let mockAutomationExecutionService: any;
    let mockOrganizationParametersService: any;
    let mockCodeManagementService: any;
    let validateOrganizationLicense: jest.Mock;
    let ultraEnabled: jest.Mock;

    const TEAMS = {
        valid: true,
        subscriptionStatus: 'active',
        planType: 'teams_byok_monthly',
    };
    const FREE_BYOK = {
        valid: true,
        subscriptionStatus: 'active',
        planType: 'free_byok',
    };

    const buildContext = (
        byokModel: string | undefined,
        byokModelId?: string | undefined,
    ): CodeReviewPipelineContext =>
        ({
            origin: 'command',
            platformType: 'github',
            teamAutomationId: 'team-automation-id',
            // Whoever asks by command here can write; the refusals set it.
            requestedReviewModeAccess: 'write',
            organizationAndTeamData: {
                organizationId: 'org-1',
                teamId: 'team-1',
            },
            repository: { id: 'repo-1', name: 'repo' },
            pullRequest: {
                number: 1,
                title: 'feat: something',
                isDraft: false,
                base: { ref: 'main' },
                head: { ref: 'feature' },
            },
            codeReviewConfig: {
                automatedReviewActive: true,
                ignoredTitleKeywords: [],
                baseBranches: [],
                runOnDraft: true,
                byokModel,
                byokModelId,
            },
        }) as unknown as CodeReviewPipelineContext;

    // openai gpt-* → structuredOutput json_schema (eligible for codeReview);
    // anthropic claude-* → structuredOutput none (NOT eligible).
    const v2 = (routing: any, models?: any[], credentials?: any[]) => ({
        version: 2,
        credentials: credentials ?? [
            { id: 'c-oa', provider: 'openai', apiKey: 'enc-oa' },
        ],
        models: models ?? [
            { id: 'm-A', credentialId: 'c-oa', model: 'gpt-4o' },
            { id: 'm-B', credentialId: 'c-oa', model: 'gpt-5-mini' },
        ],
        routing,
    });

    beforeEach(async () => {
        mockAutomationExecutionService = {
            findLatestExecutionByFilters: jest.fn().mockResolvedValue(null),
        };
        mockOrganizationParametersService = { findByKey: jest.fn() };
        mockCodeManagementService = {
            // The platform returns the comment it posted.
            createSingleIssueComment: jest
                .fn()
                .mockResolvedValue({ id: 'comment-1' }),
            createIssueComment: jest.fn().mockResolvedValue({}),
        };
        validateOrganizationLicense = jest.fn().mockResolvedValue(TEAMS);
        ultraEnabled = jest.fn().mockResolvedValue(true);

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ValidateConfigStage,
                {
                    provide: LICENSE_SERVICE_TOKEN,
                    useValue: { validateOrganizationLicense },
                },
                {
                    provide: UltraReviewGate,
                    useValue: { isEnabledFor: ultraEnabled },
                },
                {
                    provide: AUTOMATION_EXECUTION_SERVICE_TOKEN,
                    useValue: mockAutomationExecutionService,
                },
                {
                    provide: ORGANIZATION_PARAMETERS_SERVICE_TOKEN,
                    useValue: mockOrganizationParametersService,
                },
                {
                    provide: PermissionValidationService,
                    useValue: {
                        gateKodusCreditsForSlot: jest
                            .fn()
                            .mockResolvedValue(null),
                    },
                },
                {
                    provide: CodeManagementService,
                    useValue: mockCodeManagementService,
                },
            ],
        }).compile();

        stage = module.get<ValidateConfigStage>(ValidateConfigStage);
    });


    for (const status of [403, 404]) {
        it(`QA2974 audit: Azure labels endpoint ${status} -> labelsUnavailable, "label lookup unavailable", one retry and the warn`, async () => {
            const axios = require('axios');
            const { AzureReposRequestHelper } = require('@libs/platform/infrastructure/adapters/services/azureRepos/azure-repos-request-helper');
            mockOrganizationParametersService.findByKey.mockResolvedValue({
                configValue: v2({ defaultModelId: 'm-A' }),
            });
            const helper = new AzureReposRequestHelper();
            const httpErr = new axios.AxiosError(
                `Request failed with status code ${status}`,
                'ERR_BAD_REQUEST',
                { headers: { authorization: 'Basic canary-qa2974' } },
                {},
                { status, data: {}, headers: {}, statusText: '', config: {} },
            );
            const get = jest.fn(async (url: string) => {
                if (url.includes('/labels')) throw httpErr;
                return { data: { pullRequestId: 250, title: 'x' } };
            });
            jest.spyOn(helper as any, 'azureRequest').mockResolvedValue({ get });
            const helperResults: any[] = [];
            // Same mapping as azureRepos.service.ts getPullRequest (includeAgentLabels -> pr.labels = agentLabels)
            mockCodeManagementService.getPullRequest = jest.fn(async (p: any) => {
                const d = await helper.getPullRequestDetails({
                    orgName: 'o', token: 't', projectId: 'p', repositoryId: 'r', prId: 250,
                    ...(p.includeAgentLabels && { includeAgentLabels: true }),
                });
                helperResults.push(d);
                const pr: any = { number: 250 };
                if (p.includeAgentLabels) pr.labels = d.agentLabels;
                return pr;
            });
            const warn = jest.spyOn((stage as any).logger, 'warn');
            const context = buildContext(undefined);
            context.statusInfo = { status: AutomationStatus.IN_PROGRESS };
            context.platformType = PlatformType.AZURE_REPOS;
            context.codeReviewConfig.customAgents = [
                { id: 'lbl', name: 'Label agent', enabled: true,
                  prConditions: [{ field: 'label', operator: 'is-one-of', values: ['bug'] }] },
                { id: 'ttl', name: 'Title agent', enabled: true,
                  prConditions: [{ field: 'title', operator: 'contains', values: ['feat'] }] },
            ] as any;
            const next = jest.fn(async (ctx: CodeReviewPipelineContext) => ctx);
            const result = await new PipelineExecutor<CodeReviewPipelineContext>().execute(
                context,
                [stage, { stageName: 'Next', visibility: stage.visibility, execute: next }],
            );
            const [received] = next.mock.calls[0];
            const out = {
                status,
                helperAgentLabels: helperResults.map((d) => ('agentLabels' in d ? d.agentLabels : '<absent>')),
                labelGets: get.mock.calls.filter(([u]) => String(u).includes('/labels')).length,
                getPullRequestCalls: mockCodeManagementService.getPullRequest.mock.calls.length,
                labelsUnavailable: received.pullRequest.labelsUnavailable,
                tags: received.pullRequest.tags,
                labelAgentSkip: customAgentPrConditionSkipReason(received.codeReviewConfig.customAgents[0], received.pullRequest),
                titleAgentSkip: customAgentPrConditionSkipReason(received.codeReviewConfig.customAgents[1], received.pullRequest) ?? null,
                warn: warn.mock.calls.map(([w]: any) => ({ message: w.message, metadata: w.metadata })),
                errors: result.errors ?? [],
            };
            console.log('QA2974-AUDIT ' + JSON.stringify(out));
            expect(out.helperAgentLabels).toEqual([undefined, undefined]);
            expect(out.getPullRequestCalls).toBe(2);
            expect(out.labelsUnavailable).toBe(true);
            expect(out.labelAgentSkip).toBe('condition 1: label lookup unavailable');
            expect(out.titleAgentSkip).toBeNull();
            expect(out.warn.map((w: any) => w.message)).toContain('Azure labels unavailable after retry. Skipping label-dependent agents.');
            expect(JSON.stringify(out)).not.toContain('canary-qa2974');
        });
    }
});
