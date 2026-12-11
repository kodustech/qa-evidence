// S11: the real self-hosted doctor broker check (brokerCheck(amqpBrokerProbe)) against the L1 broker after the app setup.
import * as amqplib from 'amqplib';
import * as fs from 'fs';
import { brokerCheck, amqpBrokerProbe, REVIEW_QUEUES } from '@apps/api/src/doctor/checks/broker.checks';
import { WORKFLOW_JOB_QUEUE_ARGUMENTS } from '@libs/core/workflow/infrastructure/workflow-queue-arguments';
import { makeOut } from './common';

jest.mock('@libs/core/log/logger', () => ({ createLogger: () => ({ warn: () => 0, error: () => 0, log: () => 0, debug: () => 0 }) }));
const URI = process.env.TEST_RABBITMQ_URI!;
const OUT = process.env.QA_OUT!;
const { out, say } = makeOut();
afterAll(() => fs.writeFileSync(OUT + '.log.txt', out.join('\n') + '\n'));

it('S11: doctor broker check on 4.3.8 + khepri', async () => {
    const conn = await amqplib.connect(URI);
    const ch = await conn.createChannel();
    // review queues as the worker declares them, with one consumer each (as a running worker would have)
    for (const { queue } of REVIEW_QUEUES) {
        await ch.assertQueue(queue, { durable: true, arguments: { ...(WORKFLOW_JOB_QUEUE_ARGUMENTS as any)[queue] } });
        await ch.consume(queue, () => undefined, { noAck: false });
    }
    const before = (await ch.checkQueue('kodus.retry.wait.1000')).messageCount;
    const t0 = Date.now();
    const results = await brokerCheck(amqpBrokerProbe).run({ env: { API_RABBITMQ_URI: URI } } as any);
    say(`S11 doctor broker check took ${Date.now() - t0} ms; results=${JSON.stringify(results)}`);
    await new Promise((r) => setTimeout(r, 1500));
    const after = (await ch.checkQueue('kodus.retry.wait.1000')).messageCount;
    say(`S11 kodus.retry.wait.1000 messages before=${before} after=${after}`);
    const byId = Object.fromEntries(results.map((r: any) => [r.check, r.status]));
    expect(byId['broker.retry_delivery']).toBe('ok');
    expect(byId['broker.retry_path']).toBeUndefined();
    expect(after).toBe(0);
    await conn.close();
}, 40000);
