import * as amqplib from 'amqplib';
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const describeMsg = (m: amqplib.ConsumeMessage) =>
    `exchange=${m.fields.exchange} rk=${m.fields.routingKey} redelivered=${m.fields.redelivered} messageId=${m.properties.messageId} headers=${JSON.stringify(m.properties.headers)}`;
export function makeOut() {
    const out: string[] = [];
    const say = (s: string) => { const l = `${new Date().toISOString()} ${s}`; out.push(l); console.log(l); };
    return { out, say };
}
export function confirmPublisher(pubCh: amqplib.ConfirmChannel) {
    return {
        publish: (exchange: string, rk: string, content: Buffer, options: any) =>
            new Promise<void>((resolve, reject) => pubCh.publish(exchange, rk, content, options, (err) => (err ? reject(err) : resolve()))),
    };
}
export const config: any = {
    get: (k: string) => k === 'workflowQueue.WORKFLOW_QUEUE_WORKER_MAX_RETRIES' ? 3
        : k === 'workflowQueue.WORKFLOW_QUEUE_WORKER_RETRY_DELAY_MS' ? 1000 : undefined,
};
/** A consumer that buffers real deliveries (manual ack). */
export async function inboxFor(ch: amqplib.Channel, q: string) {
    const box: amqplib.ConsumeMessage[] = [];
    const { consumerTag } = await ch.consume(q, (m) => m && box.push(m), { noAck: false });
    const next = async (withinMs: number) => {
        const end = Date.now() + withinMs;
        while (Date.now() < end) { const m = box.shift(); if (m) return m; await sleep(25); }
        return null;
    };
    return { box, next, cancel: () => ch.cancel(consumerTag) };
}
