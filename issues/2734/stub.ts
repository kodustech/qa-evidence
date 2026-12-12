// QA #2734 harness: a local OpenAI-compatible stub that records the model each
// request asks for. Binds 127.0.0.1 only. Never records the auth header value.
import * as http from 'node:http';
import * as fs from 'node:fs';
import type { AddressInfo } from 'node:net';

export type StubRecord = {
    stub: string;
    method: string;
    path: string;
    model?: string;
    stream?: boolean;
    hasAuth: boolean;
    bodyKeys: string[];
    reasoning_effort?: unknown;
    max_tokens?: unknown;
    response_format?: string;
    tools?: number;
    status: number;
    promptHead?: string;
};

export type Stub = {
    name: string;
    port: number;
    url: string;
    log: StubRecord[];
    served: Set<string>;
    mode: 'ok' | '404' | '500';
    reply: (body: any) => string;
    reset: () => void;
    close: () => Promise<void>;
};

function promptHead(body: any): string | undefined {
    const msgs = Array.isArray(body?.messages) ? body.messages : [];
    const user = msgs.filter((m: any) => m?.role === 'user').pop();
    const c = user?.content;
    const text = typeof c === 'string' ? c : Array.isArray(c) ? c.map((p: any) => p?.text ?? '').join('') : '';
    return text ? text.replace(/\s+/g, ' ').slice(0, 60) : undefined;
}

export async function startStub(name: string, served: string[]): Promise<Stub> {
    const stub: Stub = {
        name,
        port: 0,
        url: '',
        log: [],
        served: new Set(served),
        mode: 'ok',
        reply: () => '[]',
        reset() {
            this.log.length = 0;
            this.mode = 'ok';
        },
        close: () => Promise.resolve(),
    };
    const server = http.createServer((req, res) => {
        let raw = '';
        req.on('data', (c) => (raw += c));
        req.on('end', () => {
            let body: any = {};
            try {
                body = raw ? JSON.parse(raw) : {};
            } catch {
                body = {};
            }
            const path = (req.url || '').split('?')[0];
            const send = (status: number, payload: unknown) => {
                stub.log.push({
                    stub: name,
                    method: req.method || '',
                    path,
                    model: body?.model,
                    stream: body?.stream,
                    hasAuth: !!req.headers['authorization'],
                    bodyKeys: Object.keys(body || {}).sort(),
                    reasoning_effort: body?.reasoning_effort,
                    max_tokens: body?.max_tokens ?? body?.max_completion_tokens,
                    response_format: body?.response_format?.type,
                    tools: Array.isArray(body?.tools) ? body.tools.length : undefined,
                    status,
                    promptHead: promptHead(body),
                });
                res.writeHead(status, { 'content-type': 'application/json' });
                res.end(JSON.stringify(payload));
            };
            if (req.method === 'GET' && path.endsWith('/models')) {
                return send(200, { object: 'list', data: [...stub.served].map((id) => ({ id, object: 'model' })) });
            }
            const isChat = path.endsWith('/chat/completions');
            const isResponses = path.endsWith('/responses');
            if (req.method !== 'POST' || (!isChat && !isResponses)) {
                return send(404, { error: { message: `no route ${path}` } });
            }
            if (!stub.served.has(body?.model) || stub.mode === '404') {
                return send(404, {
                    error: {
                        message: `The model \`${body?.model}\` does not exist`,
                        type: 'invalid_request_error',
                        code: 'model_not_found',
                    },
                });
            }
            if (stub.mode === '500') {
                return send(500, { error: { message: 'internal error', type: 'server_error' } });
            }
            const content = stub.reply(body);
            if (isResponses) {
                return send(200, {
                    id: 'resp_qa',
                    object: 'response',
                    created_at: Math.floor(Date.now() / 1000),
                    status: 'completed',
                    model: body.model,
                    output: [
                        {
                            type: 'message',
                            id: 'msg_qa',
                            role: 'assistant',
                            status: 'completed',
                            content: [{ type: 'output_text', text: content, annotations: [] }],
                        },
                    ],
                    usage: { input_tokens: 10, output_tokens: 10, total_tokens: 20 },
                });
            }
            return send(200, {
                id: 'chatcmpl-qa',
                object: 'chat.completion',
                created: Math.floor(Date.now() / 1000),
                model: body.model,
                choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
                usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 },
            });
        });
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
    stub.port = (server.address() as AddressInfo).port;
    stub.url = `http://127.0.0.1:${stub.port}`;
    stub.close = () => new Promise<void>((r) => server.close(() => r()));
    return stub;
}

// Egress guard: any fetch to a host other than 127.0.0.1 is recorded and
// refused before a socket opens.
export type EgressRecord = { host: string; path: string; model?: string };
export const egress: EgressRecord[] = [];
let installed = false;
export function installEgressGuard(): void {
    if (installed) return;
    installed = true;
    const real = globalThis.fetch;
    globalThis.fetch = (async (input: any, init?: any) => {
        const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
        if (url.hostname !== '127.0.0.1') {
            let model: string | undefined;
            try {
                model = JSON.parse(String(init?.body ?? '{}')).model;
            } catch {
                /* not json */
            }
            egress.push({ host: url.host, path: url.pathname, model });
            throw new Error(`QA egress guard: refused ${url.host}`);
        }
        return real(input, init);
    }) as typeof fetch;
}

export function save(file: string, data: unknown): void {
    const dir = process.env.QA_OUT;
    if (!dir) return;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/${file}`, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n');
}

export const LLM_ENV_KEYS = [
    'API_LLM_PROVIDER',
    'API_LLM_PROVIDER_MODEL',
    'API_LLM_BASE_URL',
    'API_LLM_API_KEY',
    'API_LLM_REASONING_EFFORT',
    'API_OPEN_AI_API_KEY',
    'API_OPENAI_FORCE_BASE_URL',
    'API_GOOGLE_AI_API_KEY',
    'GOOGLE_GENERATIVE_AI_API_KEY',
    'API_VERTEX_AI_API_KEY',
    'API_VERTEX_AI_LOCATION',
    'GOOGLE_CLOUD_PROJECT',
    'GCLOUD_PROJECT',
    'API_FIREWORKS_API_KEY',
    'FIREWORKS_API_KEY',
    'API_FIREWORKS_BASE_URL',
    'API_DEEPSEEK_API_KEY',
    'DEEPSEEK_API_KEY',
    'API_DEEPSEEK_BASE_URL',
    'API_MOONSHOT_API_KEY',
    'MOONSHOT_API_KEY',
    'API_ALLOWED_PRIVATE_HOSTS',
    'ANTHROPIC_API_KEY',
    'OPENAI_API_KEY',
];

export function clearLlmEnv(): void {
    for (const k of LLM_ENV_KEYS) delete process.env[k];
}
