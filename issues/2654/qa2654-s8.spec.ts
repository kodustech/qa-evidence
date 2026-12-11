// S8: retries on workflow.events (topic, `stage.completed.*` wildcard and `ast.task.completed`) through the real
// RabbitMQDLQInitializer setup and the real error handler via createRabbitMQErrorHandlerWithFallback('workflow.events.dlq').
import * as amqplib from 'amqplib';
import * as fs from 'fs';
import { RABBITMQ_TOPOLOGY_CONFIG } from '@libs/core/infrastructure/queue/config/rabbitmq-topology.config';
import { RETRY_BUCKETS_MS, retryWaitQueueName } from '@libs/core/infrastructure/queue/config/rabbitmq-retry-topology';
import { RabbitMQErrorHandler, createRabbitMQErrorHandlerWithFallback } from '@libs/core/infrastructure/queue/rabbitmq-error.handler';
import { RabbitMQDLQInitializer } from '@libs/core/infrastructure/queue/rabbitmq-dlq.initializer';
import { ClaimConflictError } from '@libs/core/workflow/domain/errors/claim-conflict.error';
import { sleep, describeMsg, makeOut, confirmPublisher, config, inboxFor } from './common';

const LOGS: any[] = [];
jest.mock('@libs/core/log/logger', () => ({
    createLogger: (name: string) => {
        const rec = (level: string) => (e: any) => (globalThis as any).__QA_LOGS.push({ t: new Date().toISOString(), level, name, message: e?.message, metadata: e?.metadata, error: e?.error?.message ?? e?.error });
        return { warn: rec('warn'), error: rec('error'), log: rec('log'), debug: rec('debug') };
    },
}));
(globalThis as any).__QA_LOGS = LOGS;

const URI = process.env.TEST_RABBITMQ_URI!;
const OUT = process.env.QA_OUT!;
const { out, say } = makeOut();
let conn: amqplib.ChannelModel, ch: amqplib.Channel, pubCh: amqplib.ConfirmChannel, admin: amqplib.Channel;
let errorHandler: (channel: any, msg: amqplib.ConsumeMessage, err: any) => any;

// Queues exactly as the two @RabbitSubscribe consumers declare them.
const EVENT_QUEUE_ARGS = { 'x-queue-type': 'quorum', 'x-dead-letter-exchange': 'workflow.events.dlx', 'x-dead-letter-routing-key': 'workflow.events.dlq' };
const STAGE_Q = 'workflow.events.stage.completed';
const AST_Q = 'workflow.events.ast';
const DECOY_Q = 'qa2654.decoy.workflow.exchange.all';

const occupied = async () => {
    await sleep(300);
    const o: string[] = [];
    for (const b of RETRY_BUCKETS_MS) { const { messageCount } = await admin.checkQueue(retryWaitQueueName(b)); if (messageCount) o.push(`${retryWaitQueueName(b)}=${messageCount}`); }
    return o;
};
const count = async (q: string) => (await admin.checkQueue(q)).messageCount;

beforeAll(async () => {
    conn = await amqplib.connect(URI, { timeout: 3000 });
    ch = await conn.createChannel();
    pubCh = await conn.createConfirmChannel();
    admin = await conn.createChannel();
    for (const ex of RABBITMQ_TOPOLOGY_CONFIG.exchanges as any[]) await admin.assertExchange(ex.name, ex.type, { durable: ex.durable, ...(ex.options ?? {}) });
    const setupCh = await conn.createChannel();
    const fakeAmqp: any = { get channel() { return setupCh; }, managedChannel: { addSetup: async (fn: any) => fn(setupCh), on: () => undefined } };
    await new RabbitMQDLQInitializer(fakeAmqp).onApplicationBootstrap();
    say(`initializer logs: ${JSON.stringify(LOGS.filter((l) => l.name === 'RabbitMQDLQInitializer').map((l) => `${l.level}: ${l.message}${l.error ? ' ' + l.error : ''}`))}`);
    await admin.assertQueue(STAGE_Q, { durable: true, arguments: EVENT_QUEUE_ARGS });
    await admin.bindQueue(STAGE_Q, 'workflow.events', 'stage.completed.*');
    await admin.assertQueue(AST_Q, { durable: true, arguments: EVENT_QUEUE_ARGS });
    await admin.bindQueue(AST_Q, 'workflow.events', 'ast.task.completed');
    // Decoy: anything that leaks to workflow.exchange with any key lands here.
    await admin.assertQueue(DECOY_Q, { durable: true, arguments: { 'x-queue-type': 'quorum' } });
    await admin.bindQueue(DECOY_Q, 'workflow.exchange', '#');
    await admin.purgeQueue(STAGE_Q); await admin.purgeQueue(AST_Q); await admin.purgeQueue(DECOY_Q); await admin.purgeQueue('workflow.events.dlq');
    // Real handler instance, reached the way the consumers reach it (static instance + fallback factory).
    const handler = new RabbitMQErrorHandler(confirmPublisher(pubCh) as any, config);
    handler.onModuleInit();
    errorHandler = createRabbitMQErrorHandlerWithFallback('workflow.events.dlq');
});
afterAll(async () => {
    say(`decoy ${DECOY_Q} messages at end: ${await count(DECOY_Q).catch(() => 'n/a')}`);
    fs.writeFileSync(OUT + '.log.txt', out.join('\n') + '\n');
    fs.writeFileSync(OUT + '.handler-logs.json', JSON.stringify(LOGS, null, 2));
    await conn.close().catch(() => undefined);
});

it('S8a: stage.completed.<x> generic Error -> 3 retries back to workflow.events.stage.completed only, then workflow.events.dlq', async () => {
    const rk = 'stage.completed.qa2654-heavy';
    const inbox = await inboxFor(ch, STAGE_Q);
    await confirmPublisher(pubCh).publish('workflow.events', rk, Buffer.from('{"stageName":"qa2654","workflowJobId":"s8a"}'), { messageId: 's8a-1', persistent: true, contentType: 'application/json' });
    let m = await inbox.next(3000);
    expect(m).not.toBeNull();
    say(`S8a delivery 0: ${describeMsg(m!)}`);
    for (let attempt = 1; attempt <= 3; attempt++) {
        const t0 = Date.now();
        await errorHandler(ch, m!, new Error(`s8a boom ${attempt}`));
        const occ = await occupied();
        const log = LOGS.filter((l) => l.message?.startsWith('Message processing failed')).at(-1);
        say(`S8a attempt ${attempt}: log="${log.message}" delayMs=${log.metadata.delayMs} bucketMs=${log.metadata.bucketMs} baseExchange=${log.metadata.baseExchange}; occupied=${JSON.stringify(occ)}; decoy=${await count(DECOY_Q)} astQ=${await count(AST_Q)}`);
        m = await inbox.next(40000);
        expect(m).not.toBeNull();
        say(`S8a attempt ${attempt}: returned after ${Date.now() - t0} ms: ${describeMsg(m!)}`);
        expect(m!.fields.routingKey).toBe(rk);
        expect(m!.properties.headers?.['x-retry-count']).toBe(attempt);
        expect(await count(DECOY_Q)).toBe(0);
    }
    await errorHandler(ch, m!, new Error('s8a boom final'));
    await sleep(700);
    const dlqLog = LOGS.filter((l) => l.message === 'Max retries exceeded, sending to DLQ').at(-1);
    say(`S8a final: log="${dlqLog.message}" ${JSON.stringify(dlqLog.metadata)}`);
    say(`S8a final: occupied=${JSON.stringify(await occupied())}; ${STAGE_Q}=${await count(STAGE_Q)} decoy=${await count(DECOY_Q)}`);
    const dl: any = await admin.get('workflow.events.dlq', { noAck: false });
    expect(dl).not.toBe(false);
    say(`S8a workflow.events.dlq got: exchange=${dl.fields.exchange} rk=${dl.fields.routingKey} messageId=${dl.properties.messageId} headers=${JSON.stringify(dl.properties.headers)}`);
    expect(dl.fields.exchange).toBe('workflow.events.dlx');
    admin.nack(dl, false, true);
    expect(await inbox.next(3000)).toBeNull();
    await inbox.cancel();
}, 120000);

it('S8b: ast.task.completed ClaimConflictError twice -> ~20 s each via kodus.retry.wait.20000, x-retry-count unchanged, only workflow.events.ast', async () => {
    const rk = 'ast.task.completed';
    const inbox = await inboxFor(ch, AST_Q);
    await confirmPublisher(pubCh).publish('workflow.events', rk, Buffer.from('{"taskId":"s8b"}'), { messageId: 's8b-1', persistent: true, contentType: 'application/json', headers: { 'x-retry-count': 1 } });
    let m = await inbox.next(3000);
    expect(m).not.toBeNull();
    say(`S8b delivery 0: ${describeMsg(m!)}`);
    for (let round = 1; round <= 2; round++) {
        const t0 = Date.now();
        await errorHandler(ch, m!, new ClaimConflictError());
        const occ = await occupied();
        const log = LOGS.filter((l) => l.message?.startsWith('Inbox claim held')).at(-1);
        say(`S8b round ${round}: log="${log.message}" ${JSON.stringify(log.metadata)}; occupied=${JSON.stringify(occ)}`);
        expect(occ).toEqual(['kodus.retry.wait.20000=1']);
        const early = await inbox.next(15000);
        say(`S8b round ${round}: delivery within 15 s: ${early ? 'YES (too early)' : 'none'}`);
        expect(early).toBeNull();
        m = await inbox.next(15000);
        expect(m).not.toBeNull();
        const dt = Date.now() - t0;
        say(`S8b round ${round}: returned after ${dt} ms: ${describeMsg(m!)}; decoy=${await count(DECOY_Q)} stageQ=${await count(STAGE_Q)}`);
        expect(dt).toBeGreaterThanOrEqual(20000);
        expect(m!.properties.headers?.['x-retry-count']).toBe(1);
        expect(await count(DECOY_Q)).toBe(0);
    }
    ch.ack(m!);
    await inbox.cancel();
}, 90000);
