/* QA #3022 S14: WAL recovery of critical (billing) spans with the real MongoDBExporter against a throwaway local mongod. */
jest.mock('@libs/core/log/logger', () => {
    const warns: any[] = [];
    (globalThis as any).__qaWarns = warns;
    return {
        createLogger: () => ({ log: jest.fn(), error: (m: any) => warns.push({ level: 'error', ...m }), warn: (m: any) => warns.push({ level: 'warn', ...m }), debug: jest.fn(), info: jest.fn() }),
        deepSanitize: jest.requireActual('@libs/core/log/logger').deepSanitize,
    };
});
import { MongoClient } from 'mongodb';
import { mkdtemp, readFile, writeFile, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { MongoDBExporter } from '@libs/core/observability/exporters/mongodb-exporter';

const URI = 'mongodb://127.0.0.1:27099/qa3022';
const VERSION = process.env.QA3022_VERSION ?? 'unknown';
const OUT = '/tmp/qa3022-wal';

function exporterOn(dir: string, coll: any, db: any) {
    const e = new MongoDBExporter({ batchSize: 1000, flushIntervalMs: 600000 });
    Object.assign(e, {
        walPath: join(dir, 'wal.jsonl'), walProcessingPath: join(dir, 'wal.jsonl.processing'), dlqPath: join(dir, 'dlq.jsonl'),
        collections: { telemetry: coll, logs: db.collection('logs_' + randomUUID()) },
        handleConnectionError: jest.fn(), scheduleReconnect: jest.fn(),
    });
    return e as any;
}
const span = (n: number, startTime: number) => ({
    name: 'code-review-generalist', context: { traceId: randomUUID(), spanId: randomUUID(), traceFlags: 1 },
    duration: 2000, startTime, endTime: startTime + 2000,
    attributes: {
        'organizationId': 'org-qa3022', 'gen_ai.response.model': 'kodus:fireworks/accounts/fireworks/models/deepseek-v4p1-flash',
        'gen_ai.usage.total_tokens': 1100 + n, 'gen_ai.usage.input_tokens': 1000, 'gen_ai.usage.output_tokens': 100 + n,
        'tu': { model: 'fireworks/accounts/fireworks/models/deepseek-v4p1-flash', input: 1000, output: 100 + n, total: 1100 + n, isByok: true },
    },
    status: { code: 'ok' },
});
const settle = () => new Promise((r) => setTimeout(r, 300));
let client: MongoClient;
beforeAll(async () => { client = await MongoClient.connect(URI); });
afterAll(async () => { await client.close(); });

it('produce: WAL lines written by this version (2 Kodus spans, never flushed)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'qa3022-'));
    const db = client.db();
    const e = exporterOn(dir, db.collection('unused_' + randomUUID()), db);
    const t = Date.parse('2026-12-18T10:00:00.000Z');
    e.exportTelemetry(span(1, t)); e.exportTelemetry(span(2, t + 1000));
    await settle();
    await copyFile(join(dir, 'wal.jsonl'), `${OUT}-${VERSION}.jsonl`);
    const lines = (await readFile(join(dir, 'wal.jsonl'), 'utf8')).trim().split('\n').map((l) => JSON.parse(l));
    console.log('QA3022 ' + JSON.stringify({ case: 'produce', version: VERSION, lines: lines.length, hasId: lines.map((l) => '_id' in l), timestampType: lines.map((l) => typeof l.timestamp) }));
});

async function recover(file: string, label: string, flushes = 1) {
    const dir = await mkdtemp(join(tmpdir(), 'qa3022-'));
    await copyFile(file, join(dir, 'wal.jsonl'));
    const db = client.db();
    const coll = db.collection('rec_' + randomUUID());
    (globalThis as any).__qaWarns.length = 0;
    const e = exporterOn(dir, coll, db);
    let recoverError: string | undefined;
    await e.recoverFromWal().catch((err: Error) => (recoverError = err.message));
    const buffered = e.criticalTelemetryBuffer.length;
    for (let i = 0; i < flushes; i++) await e.flush().catch(() => undefined);
    const docs = await coll.find({}).toArray();
    const out = {
        case: label, version: VERSION, recoverError, buffered, docs: docs.length,
        distinctIds: new Set(docs.map((d) => String(d._id))).size,
        timestampTypes: docs.map((d) => (d.timestamp instanceof Date ? 'Date' : typeof d.timestamp)),
        remainingCriticalBuffer: e.criticalTelemetryBuffer.length,
        warns: (globalThis as any).__qaWarns.map((w: any) => ({ level: w.level, message: String(w.message).slice(0, 140) })),
    };
    console.log('QA3022 ' + JSON.stringify(out));
    return { out, coll };
}

it('a: recover a WAL file written by the first parent', async () => {
    const f = `${OUT}-first-parent.jsonl`;
    if (!require('fs').existsSync(f)) return console.log('QA3022 skip a (no first-parent WAL)');
    const { out } = await recover(f, 'a-first-parent-wal');
    if (VERSION === 'merge') { expect(out.docs).toBe(2); expect(out.distinctIds).toBe(2); expect(out.timestampTypes).toEqual(['Date', 'Date']); }
});

it('b: span already committed, then the same WAL line is replayed', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'qa3022-'));
    const db = client.db();
    const coll = db.collection('replay_' + randomUUID());
    const e = exporterOn(dir, coll, db);
    e.exportTelemetry(span(7, Date.parse('2026-12-18T11:00:00.000Z')));
    await settle();
    const walCopy = join(dir, 'wal-copy.jsonl');
    await copyFile(join(dir, 'wal.jsonl'), walCopy);
    await e.flush();
    const afterFirst = await coll.countDocuments();
    // Crash after commit but before the WAL was cleared: a new process recovers the same line into the same collection.
    const dir2 = await mkdtemp(join(tmpdir(), 'qa3022-'));
    await copyFile(walCopy, join(dir2, 'wal.jsonl'));
    (globalThis as any).__qaWarns.length = 0;
    const e2 = exporterOn(dir2, coll, db);
    await e2.recoverFromWal();
    let flushError: string | undefined;
    await e2.flush().catch((err: Error) => (flushError = err.message));
    await e2.flush().catch(() => undefined);
    const docs = await coll.find({}).toArray();
    let dlq = '';
    try { dlq = await readFile(join(dir2, 'dlq.jsonl'), 'utf8'); } catch { /* none */ }
    console.log('QA3022 ' + JSON.stringify({ case: 'b-replay-committed', version: VERSION, afterFirst, afterReplay: docs.length, distinctTokens: docs.map((d) => d.attributes?.['gen_ai.usage.total_tokens']), flushError, remainingCriticalBuffer: e2.criticalTelemetryBuffer.length, dlqLines: dlq ? dlq.trim().split('\n').length : 0, warns: (globalThis as any).__qaWarns.map((w: any) => String(w.message).slice(0, 140)) }));
    if (VERSION === 'merge') { expect(afterFirst).toBe(1); expect(docs.length).toBe(1); expect(e2.criticalTelemetryBuffer.length).toBe(0); }
});

it('c: one WAL line with a non-ISO timestamp among good lines', async () => {
    const f = `${OUT}-${VERSION}.jsonl`;
    const lines = (await readFile(f, 'utf8')).trim().split('\n');
    const bad = JSON.parse(lines[0]);
    bad.timestamp = '2026-12-18 10:00:00'; // a non-ISO string Date() still parses
    delete bad._id;
    const mixed = `${OUT}-${VERSION}-mixed.jsonl`;
    await writeFile(mixed, [lines[0], JSON.stringify(bad), lines[1]].join('\n') + '\n');
    const { out } = await recover(mixed, 'c-non-iso-line');
    if (VERSION === 'merge') { expect(out.docs).toBe(2); expect(out.warns.length).toBe(1); }
});
