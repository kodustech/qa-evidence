// QA #2734 harness, BEFORE: the 2.1.33 formatter + secondary-pass-model +
// severity classifier (extracted with git show into ./old), on main's AI SDK.
// The pin branch and the native createOpenAI call stay real. Only the modules
// 2.1.33 needed that main no longer has the same way are replaced.
const logLines: { level: string; message: string }[] = [];
jest.mock('@libs/core/log/logger', () => ({
    createLogger: () => {
        const mk = (level: string) => (arg: any) => logLines.push({ level, message: typeof arg === 'string' ? arg : arg?.message });
        return { log: mk('log'), info: mk('info'), warn: mk('warn'), error: mk('error'), debug: mk('debug') };
    },
    describeBoundValues: () => undefined,
}));
jest.mock('@kodus/kodus-common/llm', () => ({}), { virtual: true });
jest.mock('@libs/llm/llm-call', () => ({ tracedGenerateText: (args: any) => require('ai').generateText(args) }));
jest.mock('@libs/core/log/langfuse', () => ({ buildLangfuseTelemetry: () => ({}), toAiSdkTelemetryArgs: () => ({}) }));
const internalCalls: string[] = [];
jest.mock('@libs/llm/byok-to-vercel', () => ({
    byokToVercelModel: () => {
        throw new Error('BYOK path not expected');
    },
    getInternalModel: () => {
        // 2.1.33 getInternalModel (byok-to-vercel.ts:540-607 at tag 2.1.33),
        // self-hosted non-Gemini/non-Claude branch: OpenAI-compatible with the
        // OpenAI key, else null.
        internalCalls.push(String(process.env.API_LLM_PROVIDER_MODEL));
        const openaiKey = process.env.API_OPEN_AI_API_KEY;
        if (!openaiKey) return null;
        const { createOpenAICompatible } = require('@ai-sdk/openai-compatible');
        return createOpenAICompatible({
            name: 'self-hosted',
            apiKey: openaiKey,
            baseURL: process.env.API_OPENAI_FORCE_BASE_URL || 'https://api.openai.com/v1',
        })(process.env.API_LLM_PROVIDER_MODEL);
    },
}));

import { startStub, installEgressGuard, egress, save, clearLlmEnv, type Stub } from './stub';
import { formatSuggestionContent } from './old/format-suggestion-content';
import { classifySeverity } from './old/classify-severity';
import { resolveSecondaryPassModel, SECONDARY_PASS_MODEL_ID } from './old/secondary-pass-model';

const CONFIGURED = 'qa-local-coder-7b';
const SCAFFOLD = (n: string) =>
    `WHAT: Loop ${n} reads past the end of the list. WHY: The last read throws on an empty list. HOW: Stop at length minus one.`;
const toFormat = () =>
    ['A', 'B'].map((n) => ({
        title: `QA-FINDING-${n} loop reads past the end`,
        suggestionContent: SCAFFOLD(n),
        existingCode: 'for (let i = 0; i <= xs.length; i++)',
        improvedCode: 'for (let i = 0; i < xs.length; i++)',
        relevantFile: `src/${n}.ts`,
        language: 'typescript',
    }));

let stub: Stub;
beforeAll(async () => {
    installEgressGuard();
    stub = await startStub('env', [CONFIGURED]);
    stub.reply = () =>
        JSON.stringify([0, 1].map((i) => ({ index: i, suggestionContent: `QA-PROSE-${i}`, improvedCode: '' })));
});
afterAll(() => stub.close());
beforeEach(() => {
    stub.reset();
    egress.length = 0;
    logLines.length = 0;
    internalCalls.length = 0;
    clearLlmEnv();
});

const snap = (id: string, extra: Record<string, unknown>) =>
    save(`${id}.json`, { id, code: 'tag 2.1.33 (bad9ce2e9) extracted files', stub: [...stub.log], egress: [...egress], getInternalModelCalls: [...internalCalls], logs: logLines, ...extra });

describe('QA #2734 before (2.1.33)', () => {
    it('M2 configured model + force base URL + key: the only request asks for gpt-5.4-mini and the raw text ships', async () => {
        Object.assign(process.env, {
            API_LLM_PROVIDER_MODEL: CONFIGURED,
            API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
            API_OPEN_AI_API_KEY: 'sk-qa-fake',
        });
        const map = await formatSuggestionContent(toFormat(), {});
        snap('M2', { pin: SECONDARY_PASS_MODEL_ID, returnedMapSize: map.size });
        expect(SECONDARY_PASS_MODEL_ID).toBe('gpt-5.4-mini');
        expect(stub.log).toHaveLength(1);
        expect(stub.log[0].model).toBe('gpt-5.4-mini');
        expect(stub.log[0].status).toBe(404);
        expect(stub.log.map((r) => r.model)).not.toContain(CONFIGURED);
        expect(internalCalls).toHaveLength(0);
        expect(map.size).toBe(0); // caller loop leaves WHAT/WHY/HOW in place
        expect(logLines.some((l) => /Formatting failed: .*gpt-5\.4-mini/.test(l.message))).toBe(true);
    });

    it('M6-old keyless (only model + base URL): no pin, getInternalModel returns null, formatter skipped', async () => {
        Object.assign(process.env, {
            API_LLM_PROVIDER_MODEL: CONFIGURED,
            API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
        });
        const model = resolveSecondaryPassModel(undefined);
        const map = await formatSuggestionContent(toFormat(), {});
        snap('M6-old', { returnedMapSize: map.size, resolvedModel: model === null ? null : (model as any)?.modelId });
        expect(model).toBeNull();
        expect(internalCalls.length).toBeGreaterThanOrEqual(1);
        expect(stub.log).toHaveLength(0);
        expect(egress).toHaveLength(0);
        expect(map.size).toBe(0);
        expect(logLines.some((l) => /No model available for suggestion formatting/.test(l.message))).toBe(true);
    });

    it('M10-old severity classifier shared the pin', async () => {
        Object.assign(process.env, {
            API_LLM_PROVIDER_MODEL: CONFIGURED,
            API_OPENAI_FORCE_BASE_URL: `${stub.url}/v1`,
            API_OPEN_AI_API_KEY: 'sk-qa-fake',
        });
        const res = await classifySeverity(
            toFormat().map((f) => ({ relevantFile: f.relevantFile, suggestionContent: f.suggestionContent })),
            undefined,
            undefined,
        );
        snap('M10-old', { severity: Object.fromEntries(res) });
        expect(stub.log.map((r) => r.model)).toEqual(['gpt-5.4-mini']);
        expect(internalCalls).toHaveLength(0);
    });
});
