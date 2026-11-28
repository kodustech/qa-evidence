import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { monitorEventLoopDelay } from 'perf_hooks';
// @ts-ignore
import { GlobalCacheModule, GLOBAL_CACHE_BOUNDS } from '@side/libs/core/cache/cache.module';
// @ts-ignore
import { CacheService } from '@side/libs/core/cache/cache.service';
// @ts-ignore
import { NotificationRateLimiter } from '@side/libs/notifications/application/notification-rate-limiter.service';
// @ts-ignore
import { BoundedMemoryStore } from '@side/libs/core/cache/bounded-memory-store';

@Module({ imports: [GlobalCacheModule] })
class AppModule {}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let seed = 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
function hex(n: number) { let s = ''; while (s.length < n) s += Math.floor(rnd() * 16).toString(16); return s; }
const PAD = 'abcdefghijklmnopqrstuvwxyz0123456789 ;\n'.repeat(400);
const DAY = 24 * 3600_000;
const FLAG = 'notif-rate:review_skipped_no_license:user-42:org-qa2744';
const has = (store: any, k: string) => Map.prototype.has.call(store, k);

async function ctx() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  const cache: CacheService = app.get(CacheService);
  const rl = new NotificationRateLimiter(cache);
  const cm: any = app.get(CACHE_MANAGER);
  const store: any = cm?.stores?.[0]?.store;
  return { app, cache, rl, store };
}
// realistic writers: gh:contents file bodies (mostly >= 1 KB, 24 h), plus small keys
function mixedKey(i: number) {
  const k = i % 10; const sha = hex(40);
  if (k < 6) { const len = 600 + Math.floor(rnd() * 6000); return { key: `gh:contents:org/repo:${sha}:src/f${i}.ts`, val: { content: PAD.slice(0, len), encoding: 'utf-8', sha }, ttl: DAY }; }
  if (k === 6) return { key: `gh:user:org-${i % 50}:user${i}`, val: { login: `user${i}`, id: i }, ttl: DAY };
  if (k === 7) return { key: `etag:org-${i % 50}:GET /repos/o/r/pulls/${i}`, val: { etag: `W/"${sha}"` }, ttl: DAY };
  if (k === 8) return { key: `azure_webhook:${i}:${sha}`, val: true, ttl: 60_000 };
  return { key: `gh:default-branch:org-${i}:repo-${i}`, val: 'main', ttl: DAY };
}
async function flagStart(cache: CacheService, rl: any, store: any) {
  const first = await rl.shouldEmit(FLAG, 24 * 3600);
  const sk = [...Map.prototype.keys.call(store)].find((k: string) => k.includes('notif-rate'));
  return { first, sk };
}
async function flagEnd(rl: any) { return rl.shouldEmit(FLAG, 24 * 3600); }

const SC: Record<string, () => Promise<any>> = {
  // S9a: realistic mix, 250k writes
  async mixed() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const N = Number(process.env.N || 250000); let lostAt = -1; let large = 0;
    for (let i = 0; i < N; i++) { const s = mixedKey(i); if (i % 10 < 6) large++; await cache.addToCache(s.key, s.val, s.ttl); if (lostAt < 0 && !has(store, sk)) lostAt = i; }
    const second = await flagEnd(rl);
    const r = { scenario: `S9a flag + ${N} realistic writes (60% gh:contents 0.6-6.6 KB)`, first, flagLostAtWrite: lostAt, secondShouldEmit: second, duplicateNotice: second === true, entriesAtEnd: store.size, heldMb: Math.round((store.heldBytes ?? 0) / 1048576), largeWrites: large };
    await app.close(); return r;
  },
  async bytes() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const N = Number(process.env.N || 160000); let lostAt = -1; const BIG = PAD.repeat(2).slice(0, 16000);
    for (let i = 0; i < N; i++) { await cache.addToCache(`gh:contents:org/repo:${i}:f${i}`, { content: BIG + i }, DAY); if (lostAt < 0 && !has(store, sk)) lostAt = i; }
    const second = await flagEnd(rl);
    const r = { scenario: `flag + ${N} live 16 KB values (past the byte budget)`, first, flagLostAtWrite: lostAt, secondShouldEmit: second, entriesAtEnd: store.size, heldMb: Math.round(store.heldBytes / 1048576), maxBytesMb: Math.round(GLOBAL_CACHE_BOUNDS.maxBytes / 1048576) };
    await app.close(); return r;
  },
  // S9b (fixed design): expired keys under the cap, then live writes push the count past it
  async expired2() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const E = Number(process.env.E || 150000); const L = Number(process.env.L || 100000); let lostAt = -1;
    for (let i = 0; i < E; i++) { await cache.addToCache(`azure_webhook:${i}:${hex(40)}`, true, 1000); if (lostAt < 0 && !has(store, sk)) lostAt = i; }
    const afterBurst = store.size; await sleep(2000);
    for (let i = 0; i < L; i++) { await cache.addToCache(`gh:user:org-1:late${i}`, { login: `late${i}` }, DAY); if (lostAt < 0 && !has(store, sk)) lostAt = E + i; }
    const second = await flagEnd(rl);
    const r = { scenario: `S9b flag + ${E} keys TTL 1 s (all expired after 2 s), then ${L} live writes (live total ${L + 1} < cap, stored total ${E + L + 1} > cap)`, first, flagLostAtWrite: lostAt, secondShouldEmit: second, duplicateNotice: second === true, entriesAfterBurst: afterBurst, entriesAtEnd: store.size };
    await app.close(); return r;
  },
  // S9b: expired churn then live writes
  async expired() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const N = Number(process.env.N || 250000); let lostAt = -1;
    for (let i = 0; i < N; i++) { await cache.addToCache(`azure_webhook:${i}:${hex(40)}`, true, 1000); if (lostAt < 0 && !has(store, sk)) lostAt = i; }
    const afterBurst = store.size; await sleep(2000);
    for (let i = 0; i < 1000; i++) { await cache.addToCache(`gh:user:org-1:late${i}`, { login: `late${i}` }, DAY); if (lostAt < 0 && !has(store, sk)) lostAt = N + i; }
    const second = await flagEnd(rl);
    const r = { scenario: `S9b flag + ${N} keys TTL 1 s, wait 2 s, 1,000 live writes`, first, flagLostAtWrite: lostAt, secondShouldEmit: second, duplicateNotice: second === true, entriesAfterBurst: afterBurst, entriesAtEnd: store.size };
    await app.close(); return r;
  },
  // S9c: all large live keys
  async large() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const N = Number(process.env.N || 250000); let lostAt = -1;
    for (let i = 0; i < N; i++) { await cache.addToCache(`gh:contents:org/repo:${hex(40)}:f${i}`, { content: PAD.slice(0, 2048) }, DAY); if (lostAt < 0 && !has(store, sk)) lostAt = i; }
    const second = await flagEnd(rl);
    const r = { scenario: `S9c flag + ${N} live 2 KB keys (24 h)`, first, flagLostAtWrite: lostAt, secondShouldEmit: second, duplicateNotice: second === true, entriesAtEnd: store.size };
    await app.close(); return r;
  },
  // S9e: all small live keys
  async small() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const N = Number(process.env.N || 250000); let lostAt = -1;
    for (let i = 0; i < N; i++) { await cache.addToCache(`gh:user:org-${i % 50}:user${i}`, { login: `user${i}` }, DAY); if (lostAt < 0 && !has(store, sk)) lostAt = i; }
    const second = await flagEnd(rl);
    const r = { scenario: `S9e flag + ${N} live small keys (24 h)`, first, flagLostAtWrite: lostAt, secondShouldEmit: second, entriesAtEnd: store.size, cap: GLOBAL_CACHE_BOUNDS.maxEntries };
    await app.close(); return r;
  },
  // S9d: sweep throttle while keys expire progressively
  async throttle() {
    const { app, cache, rl, store } = await ctx(); const { first, sk } = await flagStart(cache, rl, store);
    const cap = GLOBAL_CACHE_BOUNDS.maxEntries; const t0 = Date.now();
    // fill to the cap with small keys whose expiry is spread over ~10 s, starting 3 s from now
    for (let i = 0; i < cap - 1; i++) { const at = t0 + 3000 + Math.floor((i / cap) * 10000); await cache.addToCache(`azure_webhook:${i}:x`, true, Math.max(1, at - Date.now())); }
    const filledMs = Date.now() - t0; const now1 = Date.now(); if (now1 < t0 + 3500) await sleep(t0 + 3500 - now1);
    let lostAt = -1; let expiredPresentAtLoss = null; let i = 0; const tW = Date.now();
    while (Date.now() - tW < 6000 && lostAt < 0) {
      await cache.addToCache(`gh:user:live:${i}`, { login: `u${i}` }, DAY);
      if (!has(store, sk)) { lostAt = i; const n = Date.now(); let ex = 0; for (const [, at] of (store.expiresAt ?? new Map())) if (at < n) ex++; expiredPresentAtLoss = store.expiresAt ? ex : 'n/a (parent has no expiresAt)'; }
      i++;
    }
    const second = await flagEnd(rl);
    const r = { scenario: 'S9d flag + cap filled with keys expiring over 10 s, then live writes as fast as possible for up to 6 s', first, fillMs: filledMs, liveWrites: i, liveWritesPerSec: Math.round(i / ((Date.now() - tW) / 1000)), flagLostAtLiveWrite: lostAt, expiredEntriesPresentWhenFlagLost: expiredPresentAtLoss, secondShouldEmit: second, entriesAtEnd: store.size };
    await app.close(); return r;
  },
  // S9f: perf
  async perf() {
    const { app, cache, store } = await ctx();
    const origSet = store.set.bind(store); let maxSet = 0; let slow = 0; const durs: number[] = [];
    store.set = (k: any, v: any, t: any) => { const a = performance.now(); const r = origSet(k, v, t); const d = performance.now() - a; if (d > maxSet) maxSet = d; if (d > 5) slow++; return r; };
    const eld = monitorEventLoopDelay({ resolution: 5 }); eld.enable();
    const N = Number(process.env.N || 400000); const t0 = performance.now();
    for (let i = 0; i < N; i++) await cache.addToCache(`k:${i}`, { v: i }, 1500);
    const ms = performance.now() - t0; eld.disable();
    const r = { scenario: `S9f ${N} small writes with TTL 1.5 s (cap 200k, sweeps every >=1 s once full)`, totalMs: Math.round(ms), writesPerSec: Math.round(N / (ms / 1000)), maxStoreSetMs: +maxSet.toFixed(2), storeSetsOver5ms: slow, eventLoopMaxMs: +(eld.max / 1e6).toFixed(1), eventLoopP99Ms: +(eld.percentile(99) / 1e6).toFixed(1), entriesAtEnd: store.size };
    await app.close(); return r;
  },
  // S9g: TTL bookkeeping at the store level + through Keyv
  async ttl() {
    const out: any = {};
    const s = new BoundedMemoryStore({ maxEntries: 3, maxBytes: 1e9, maxEntryBytes: 1e6 });
    s.set('a', 'x', 50); s.set('a', 'x'); s.set('b', 'y', 50); await sleep(100); s.set('c', 'z'); s.set('d', 'w');
    out.overwriteWithoutTtlNotSwept = { keys: [...Map.prototype.keys.call(s)], aKept: Map.prototype.has.call(s, 'a'), bDropped: !Map.prototype.has.call(s, 'b') };
    s.clear(); out.afterClear = { size: s.size, held: s.heldBytes };
    const { app, cache } = await ctx();
    await cache.addToCache('t:1', { a: 1 }, 300); await sleep(200); const at200 = await cache.getFromCache('t:1'); await sleep(200); const at400 = await cache.getFromCache('t:1');
    out.keyvTtl = { at200: !!at200, at400: !!at400 };
    await cache.addToCache('t:2', { b: 'x'.repeat(5000) }, DAY); out.largeRoundTrip = ((await cache.getFromCache<any>('t:2'))?.b?.length) === 5000;
    await app.close(); return out;
  },
};
(async () => {
  const sc = process.env.SCEN!; const t0 = Date.now();
  const res = await SC[sc]();
  const out = { side: process.env.SIDE, scen: sc, ms: Date.now() - t0, res };
  require('fs').writeFileSync(process.env.OUT!, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
