/* The whole game in Node: every script in index.html run in a vm with a stand-in page (13 Dec 2026). Every DOM call
   returns one harmless stub; the title screen never draws (document.readyState stays 'loading', so boot.js waits) and
   the chunky-art debug switch (localStorage 'idlewick.fine' = '0') keeps the drawing done at load cheap. Math.random
   is seeded. Used by tests/script-removal.cjs and scripts/document-depth.cjs. Not a test of its own (the runner skips
   files named *harness*).
     const { compilePage, loadPage } = require('./page-harness.cjs');
     const { ctx, loadErrors } = loadPage(compilePage());   // ctx.DQ is the game; loadPage(compiled, 'js/x.js') leaves one out */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const FILES = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script[^>]*\ssrc="(js\/[^"?]+)/g)].map(m => m[1]);

/* a stand-in for anything the page would give: callable, indexable, never throwing */
const STUB = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : STUB,
  apply: () => STUB, construct: () => STUB, set: () => true, has: () => true });
const stub = () => STUB;
const observer = function () { return { observe() {}, unobserve() {}, disconnect() {} }; };

/* opts.store: a Map standing in for the browser's storage (kept between loads, as a reopened game would find it);
   opts.desktop: the desktop bridge's storage, { getItem, setItem, removeItem } (desktop/save-store.cjs) */
function loadPage(compiled, skip, opts = {}) {
  let seed = 7; const math = Object.create(Math); math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const store = opts.store || new Map(); store.set('idlewick.fine', '0'); const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
  const ctx = { console: quiet, Math: math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {}, getComputedStyle: () => stub(), addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    navigator: { userAgent: 'node', webdriver: true }, location: { search: '', hash: '', href: '' },
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), escape, unescape,
    Image: function () { return stub(); }, HTMLElement: function () {}, Element: function () {}, Node: function () {}, CustomEvent: function () {}, Event: function () {},
    MutationObserver: observer, IntersectionObserver: observer, ResizeObserver: observer, URLSearchParams, TextEncoder, TextDecoder, structuredClone, queueMicrotask };
  ctx.document = new Proxy(stub(), { get: (t, k) => k === 'fonts' ? { ready: Promise.resolve(), load: () => Promise.resolve() } : k === 'readyState' ? 'loading' : t[k] });
  if (opts.desktop) ctx.idlewickDesktop = { storage: opts.desktop };
  ctx.window = ctx.self = ctx.globalThis = ctx; vm.createContext(ctx);
  /* as in a browser, a script that throws stops itself and the page carries on with the next */
  const loadErrors = [];
  for (const [file, script] of compiled) if (file !== skip) { try { script.runInContext(ctx); } catch (e) { loadErrors.push(`${file}: ${e.message}`); } }
  return { ctx, loadErrors };
}
const compilePage = () => FILES.map(f => [f, new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f })]);
module.exports = { FILES, compilePage, loadPage };
