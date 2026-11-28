import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { monitorEventLoopDelay, PerformanceObserver } from 'perf_hooks';
// @ts-ignore
import { GlobalCacheModule, GLOBAL_CACHE_BOUNDS } from '@side/libs/core/cache/cache.module';
// @ts-ignore
import { CacheService } from '@side/libs/core/cache/cache.service';
// @ts-ignore
import { BoundedMemoryStore } from '@side/libs/core/cache/bounded-memory-store';

@Module({ imports: [GlobalCacheModule] })
class AppModule {}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tick = () => new Promise((r) => setImmediate(r));
const PAD = 'abcdefghijklmnopqrstuvwxyz0123456789 ;\n'.repeat(500);
const DAY = 24 * 3600_000;
const gcs: { kind: number; ms: number }[] = [];
new PerformanceObserver((l) => { for (const e of l.getEntries()) gcs.push({ kind: (e as any).detail?.kind ?? (e as any).kind, ms: e.duration }); }).observe({ entryTypes: ['gc'] });
function gcSummary(from = 0) { const g = gcs.slice(from); const major = g.filter((x) => x.kind === 4); return { count: g.length, totalMs: +g.reduce((a, b) => a + b.ms, 0).toFixed(1), maxMs: +Math.max(0, ...g.map((x) => x.ms)).toFixed(1), majorCount: major.length, majorMaxMs: +Math.max(0, ...major.map((x) => x.ms)).toFixed(1) }; }
function wrapSweep(store: any) {
  const rec: any[] = []; const orig = store.dropExpired?.bind(store);
  if (!orig) return rec;
  store.dropExpired = () => { const before = store.size; const g0 = gcs.length; const a = performance.now(); orig(); const ms = performance.now() - a; if (before !== store.size || ms > 1) rec.push({ ms: +ms.toFixed(2), entriesBefore: before, dropped: before - store.size, gcDuring: gcs.length - g0 }); };
  return rec;
}
const SC: Record<string, () => Promise<any>> = {
  // sweep alone on a real store with the global bounds
  async sweep() {
    const out: any = {};
    for (const [label, n, expiredN, valLen] of [['200k entries, 1 expired (scan only)', 200000, 1, 50], ['200k entries, all expired, small values', 200000, 200000, 50], ['120k entries, all expired, 16 KB values (~1.9 GB held, near budget)', 120000, 120000, 16000]] as any) {
      const s: any = new BoundedMemoryStore({ ...GLOBAL_CACHE_BOUNDS });
      const big = PAD.slice(0, valLen);
      for (let i = 0; i < n; i++) s.set(`k${i}`, big + i, i < expiredN ? 50 : DAY);
      await sleep(1200);
      const held = s.heldBytes; const rec = wrapSweep(s);
      // force over the bound so set() calls dropExpired: shrink maxEntries to current size
      s.opts.maxEntries = s.size; const g0 = gcs.length; const a = performance.now();
      s.set('trigger', 'x', DAY);
      const setMs = performance.now() - a;
      out[label] = { heldMb: Math.round(held / 1048576), sweep: rec[0], wholeSetMs: +setMs.toFixed(2), entriesAfter: s.size, gc: gcSummary(g0) };
      s.clear(); (global as any).gc?.(); await sleep(200);
    }
    return out;
  },
  // full path, yielding so the event-loop histogram can sample
  async perfYield() {
    const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
    const cache: CacheService = app.get(CacheService); const store: any = (app.get(CACHE_MANAGER) as any).stores[0].store;
    const rec = wrapSweep(store); const eld = monitorEventLoopDelay({ resolution: 5 }); eld.enable(); const g0 = gcs.length;
    const N = Number(process.env.N || 400000); const t0 = performance.now();
    for (let i = 0; i < N; i++) { await cache.addToCache(`k:${i}`, { v: i }, 1500); if (i % 500 === 0) await tick(); }
    const ms = performance.now() - t0; eld.disable();
    const r = { scenario: `${N} small writes TTL 1.5 s, setImmediate every 500 writes`, totalMs: Math.round(ms), eventLoopMaxMs: +(eld.max / 1e6).toFixed(1), eventLoopP99Ms: +(eld.percentile(99) / 1e6).toFixed(1), sweeps: rec.length, sweepMaxMs: Math.max(0, ...rec.map((x) => x.ms)), sweepMaxDropped: Math.max(0, ...rec.map((x) => x.dropped)), worstSweep: rec.sort((a, b) => b.ms - a.ms)[0], gc: gcSummary(g0) };
    await app.close(); return r;
  },
  // C3: 2 GB byte budget filled through the real cache, GC and event loop
  async bytesGc() {
    const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
    const cache: CacheService = app.get(CacheService); const store: any = (app.get(CACHE_MANAGER) as any).stores[0].store;
    const eld = monitorEventLoopDelay({ resolution: 5 }); eld.enable(); const g0 = gcs.length;
    const N = Number(process.env.N || 200000); const BIG = PAD.slice(0, 16000); const t0 = performance.now();
    for (let i = 0; i < N; i++) { await cache.addToCache(`gh:contents:o/r:${i}:f${i}`, { content: BIG + i }, DAY); if (i % 200 === 0) await tick(); }
    const ms = performance.now() - t0; const eldFill = { max: +(eld.max / 1e6).toFixed(1), p99: +(eld.percentile(99) / 1e6).toFixed(1) }; const gFill = gcSummary(g0);
    // steady state at the full budget: 60 s of reads + rewrites
    eld.reset(); const g1 = gcs.length; const t1 = Date.now(); let ops = 0;
    while (Date.now() - t1 < 60000) { const k = Math.floor(Math.random() * N); await cache.getFromCache(`gh:contents:o/r:${k}:f${k}`); await cache.addToCache(`gh:contents:o/r:${N + ops}:f`, { content: BIG + ops }, DAY); ops++; if (ops % 200 === 0) await tick(); }
    const r = { scenario: `${N} x 16 KB values (2 GB budget), then 60 s steady churn at the full budget`, heapLimitMb: Math.round(require('v8').getHeapStatistics().heap_size_limit / 1048576), maxBytesMb: Math.round(GLOBAL_CACHE_BOUNDS.maxBytes / 1048576), heldMb: Math.round(store.heldBytes / 1048576), entries: store.size, fillMs: Math.round(ms), fill: { eventLoop: eldFill, gc: gFill }, steady: { ops, eventLoopMaxMs: +(eld.max / 1e6).toFixed(1), eventLoopP99Ms: +(eld.percentile(99) / 1e6).toFixed(1), gc: gcSummary(g1) }, heapUsedMb: Math.round(process.memoryUsage().heapUsed / 1048576), rssMb: Math.round(process.memoryUsage().rss / 1048576) };
    eld.disable(); await app.close(); return r;
  },
};
(async () => { const sc = process.env.SCEN!; const res = await SC[sc](); const out = { side: process.env.SIDE, scen: sc, node: process.version, res }; require('fs').writeFileSync(process.env.OUT!, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out)); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
