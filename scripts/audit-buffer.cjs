/* Button buffer sweep (owner, 11 Dec 2026: "buttons should never touch other text or interactive element - apply a
   sensible buffer around said buttons"). Opens every page (DQ.ui.V) and the Combat page's pop-ups with a mid-game
   fixture and reports each control (button, link, input, tab, [data-do]) that sits closer than MIN design px to another
   control, to text outside it, or to the inside edge of the framed box around it. A joined segmented control counts as
   one control; pictures in a scene (hotspots, the map) are not controls here.
   Usage: node scripts/audit-buffer.cjs [SIZES=1440x900,1920x1080] [MIN=6] [EVIDENCE=out.json] [SHOT_DIR=dir]; exits 1 when anything is found. */
const { chromium } = require('playwright');
const fs = require('fs');
const SIZES = (process.env.SIZES || '1440x900,1920x1080').split(',').map(s => s.split('x').map(Number));
const MIN = +process.env.MIN || 6;
const scan = (min) => {
  const z = +DQ.zoom || 1;
  const CTL = 'button, a[href], input, textarea, [role="button"], [role="tab"], [role="option"], [data-do]';
  /* a picture in a scene glows instead of keeping a frame (AGENTS: pixel-scene hotspots) */
  const SCENE = '.lw-poke, .hearth-spot, .ys-hit, .yard-slip, .site-spot, .site-sign, .stand-spot, .farm-an, svg, .map-wrap, .tc-room, .town-scene, .hearth, .cm-stage, .encounter-arena, .tw-folk, [data-noaudit]';
  /* joined controls: their segments touch by design and act as one control */
  /* a drawer or pop-up slid over the page is its own layer: what lies under its edge is covered, not crowded */
  const RAIL = 4;
  const LAYER = '.cwj-open, .modal, .lw-tip', layer = e => e.closest(LAYER);
  const JOINED = '.seg, .top-sign, #topnav, .shell-top-nav, .segmented, .lw-dropdown-list';
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const root = document.querySelector('.modal:last-of-type .m-body') ? [...document.querySelectorAll('.modal')].pop() : document;
  const scope = root === document ? document.querySelectorAll('#view, #pagebar, #nowcard, #skilldock, #hud, header') : [root];
  let ctls = [];
  for (const s of scope) for (const e of s.querySelectorAll(CTL)) {
    if (!vis(e) || e.closest(SCENE)) continue;
    const up = e.parentElement && e.parentElement.closest(CTL); if (up && s.contains(up)) continue; /* nested in a control */
    const j = e.closest(JOINED); ctls.push(j && s.contains(j) ? j : e);
  }
  ctls = [...new Set(ctls)];
  /* within a scrolling list a control below the fold is not touching anything */
  const shown = e => { const r = e.getBoundingClientRect(); for (let a = e.parentElement; a; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll|hidden)/.test(c.overflowY + c.overflowX)) { const b = a.getBoundingClientRect(); if (r.top < b.top - 1 || r.bottom > b.bottom + 1 || r.left < b.left - 1 || r.right > b.right + 1) return false; } } return true; };
  /* only what is on top where it stands (a drawer slid behind the page is not touching anything) */
  const onTop = e => { const r = e.getBoundingClientRect(), x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)); if (r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return false; const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || !!t.closest('.tip, #tip, .lw-tip')); };
  ctls = ctls.filter(e => shown(e) && onTop(e));
  /* a control with no fill, line or shadow has no visible edge of its own: its frame distance is its text's */
  const drawn = e => { const c = getComputedStyle(e); return !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.backgroundImage !== 'none' || c.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some(n => parseFloat(c['border' + n + 'Width']) >= 1); };
  const gap = (a, b) => ({ dx: Math.max(b.left - a.right, a.left - b.right), dy: Math.max(b.top - a.bottom, a.top - b.bottom) });
  const out = [], seen = new Set();
  const add = (kind, e, other, d) => { const k = kind + name(e) + other; if (seen.has(k)) return; seen.add(k); out.push({ kind, el: name(e), parent: e.parentElement ? name(e.parentElement) : '', text: (e.innerText || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30), other, gap: Math.round(d / z * 10) / 10 }); };
  const rects = ctls.map(e => e.getBoundingClientRect());
  /* 1. control beside control */
  for (let i = 0; i < ctls.length; i++) for (let j = i + 1; j < ctls.length; j++) {
    const a = ctls[i], b = ctls[j]; if (a.contains(b) || b.contains(a)) continue;
    const { dx, dy } = gap(rects[i], rects[j]), d = Math.max(dx, dy);
    if (layer(a) !== layer(b)) continue;
    const need = a.closest('#skilldock') && b.closest('#skilldock') ? RAIL : min; /* the rail's rows share the window's height */
    if (dx < (need - .5) * z && dy < (need - .5) * z) add('control', a, name(b) + ' "' + (b.innerText || '').trim().slice(0, 20) + '"', Math.max(0, d));
  }
  /* 2. control beside text that is not part of a control */
  const texts = []; const tw = document.createTreeWalker(root === document ? document.body : root, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { if (!n.textContent.trim()) continue; const p = n.parentElement; if (!p || p.closest(CTL) || p.closest(SCENE) || p.closest('label') || !vis(p) || p.closest('[aria-hidden="true"], .sr-only, .visually-hidden')) continue;
    if (root === document && !p.closest('#view, #pagebar, #nowcard, #skilldock, #hud, header')) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width > 1 && r.height > 1) texts.push({ r, p }); }
  for (let i = 0; i < ctls.length; i++) for (const t of texts) {
    if (ctls[i].contains(t.p)) continue; const { dx, dy } = gap(rects[i], t.r);
    if (dx < (min - .5) * z && dy < (min - .5) * z) { if (!shown(t.p) || !onTop(t.p)) continue; add('text', ctls[i], '"' + t.p.textContent.trim().slice(0, 24) + '" in ' + name(t.p), Math.max(0, Math.max(dx, dy))); }
  }
  /* 3. control against the inside edge of the framed box it sits in */
  const framed = a => { const c = getComputedStyle(a); const line = ['Top', 'Right', 'Bottom', 'Left'].some(s => parseFloat(c['border' + s + 'Width']) >= 1 && !/rgba\(.*, 0\)|transparent/.test(c['border' + s + 'Color'])); const fill = !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.backgroundImage !== 'none'; return line || (fill && c.boxShadow !== 'none') || line; };
  for (let i = 0; i < ctls.length; i++) {
    const e = ctls[i]; let box = null; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { if (a.matches(CTL)) break; if (framed(a)) { box = a; break; } }
    if (!box || box.closest(SCENE) || !drawn(e)) continue; const c = getComputedStyle(box), b = box.getBoundingClientRect(), r = rects[i];
    const fill = !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.backgroundImage !== 'none' || c.boxShadow !== 'none';
    const side = n => fill || (parseFloat(c['border' + n + 'Width']) >= 1 && !/rgba\(.*, 0\)|transparent/.test(c['border' + n + 'Color']));
    const inner = { top: b.top + parseFloat(c.borderTopWidth), bottom: b.bottom - parseFloat(c.borderBottomWidth), left: b.left + parseFloat(c.borderLeftWidth), right: b.right - parseFloat(c.borderRightWidth) };
    /* a list that scrolls has no fixed top or bottom for its items: a card part-way under the fold is scrolling, not touching */
    const scrollsY = /(auto|scroll)/.test(c.overflowY) && box.scrollHeight > box.clientHeight + 1;
    const ds = [side('Top') && !scrollsY ? r.top - inner.top : 1e9, side('Bottom') && !scrollsY ? inner.bottom - r.bottom : 1e9, side('Left') ? r.left - inner.left : 1e9, side('Right') ? inner.right - r.right : 1e9];
    const d = Math.min(...ds);
    /* a control that fills its box edge to edge is the box's face (a card that is a button), not touching it */
    if (d >= -.5 && d < (min - .5) * z && !(r.width >= (inner.right - inner.left) - 2 && r.height >= (inner.bottom - inner.top) - 2)) add('edge', e, name(box), d);
  }
  /* 4. control against the outside of another framed box (a button sitting on the next card's line) */
  const lined = []; for (const sc of scope) for (const a of sc.querySelectorAll('*')) { if (a.matches(CTL) || a.closest(SCENE) || !vis(a)) continue; const c = getComputedStyle(a);
    if (['Top', 'Right', 'Bottom', 'Left'].some(n => parseFloat(c['border' + n + 'Width']) >= 1 && !/rgba\(.*, 0\)|transparent/.test(c['border' + n + 'Color'])) || (c.boxShadow !== 'none' && !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor))) lined.push(a); }
  for (let i = 0; i < ctls.length; i++) for (const a of lined) {
    if (!a._seen) a._seen = onTop(a) && shown(a) ? 1 : -1; if (a._seen < 0) continue; /* a box slid away under another layer is not beside anything */
    if (layer(a) !== layer(ctls[i])) continue;
    if (a.contains(ctls[i]) || ctls[i].contains(a) || a.querySelector(CTL) && [...a.querySelectorAll(CTL)].includes(ctls[i])) continue;
    const { dx, dy } = gap(rects[i], a.getBoundingClientRect());
    if (dx < (min - .5) * z && dy < (min - .5) * z && (dx > -1 || dy > -1)) add('line', ctls[i], name(a), Math.max(0, Math.max(dx, dy)));
  }
  return out;
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const found = []; const errors = [];
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const pages = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; Q.paused = true; S.settings.notify = false; S.tut.hidden = true;
      for (const sk of Object.keys(S.xp)) { S.xp[sk] = D.XPF[30]; S.unlocked[sk] = true; }
      for (const t of ['willowbrook', 'mossbarrow', 'saltmere']) S.towns[t] = { visited: true, boss: t !== 'saltmere' };
      for (const id of ['arrow_bronze', 'bronze_sword', 'iron_sword', 'bow_oak', 'staff_oak', 'bronze_helm', 'iron_body', 'bread', 'raw_shrimp', 'log_normal', 'ore_copper', 'bar_bronze', 'rune', 'seed_potato', 'string'])
        if (D.ITEMS[id]) Q.give(id, 12);
      S.coins = 25000; Q.fxDirty && Q.fxDirty(); Q.ui.renderDock && Q.ui.renderDock(); for (let i = 0; i < 12; i++) Q.closeModal();
      return [...new Set([...Object.keys(Q.ui.V),...Object.values(D.SK).map(s=>s.page)])].filter(Boolean); });
    const run = async (label, prep) => { const r = await p.evaluate(async ([prep, min, src]) => { for (let i = 0; i < 6; i++) DQ.closeModal(); try { eval(prep); } catch (e) { return { err: String(e) }; }
      await new Promise(res => setTimeout(res, 450));
      // A slow paint can start the laptop drawer's slide after the settle delay.
      const drawer = document.querySelector('#view .cwj-slide > .combat-targets');
      if (drawer) await Promise.allSettled(drawer.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
      return { out: eval('(' + src + ')')(min) }; }, [prep, MIN, scan.toString()]);
      if (r.err) { found.push({ size: `${w}x${h}`, page: label, kind: 'error', el: '', other: r.err, gap: 0 }); return; }
      for (const x of r.out) found.push({ size: `${w}x${h}`, page: label, ...x });
      if (r.out.length && process.env.SHOT_DIR) await p.screenshot({ path: `${process.env.SHOT_DIR}/buffer-${label.replace(/\W/g, '_')}-${w}x${h}.png` }); };
    for (const page of pages.filter(v=>!process.env.PAGES||process.env.PAGES.split(',').includes(v))) await run(page, `DQ.go(${JSON.stringify(page)}); DQ.ui.render(true)`);
    for (const key of (process.env.PAGES ? [] : ['boss', 'prep', 'loot'])) await run('combat:' + key, `DQ.go('combat'); DQ.ui.render(true); DQ.ui.DO.combatmore(${JSON.stringify(key)})`);
    await p.close();
  }
  await b.close();
  const key = f => `${f.page}|${f.kind}|${f.el}|${f.other}`; const uniq = new Map(); for (const f of found) { const k = key(f); if (!uniq.has(k)) uniq.set(k, { ...f, sizes: [] }); uniq.get(k).sizes.push(f.size); }
  const list = [...uniq.values()];
  console.log(`${list.length} controls closer than ${MIN}px to something` + (errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''));
  for (const f of list.slice(0, +process.env.SHOW || 300)) console.log(`${f.page.padEnd(16)} ${f.kind.padEnd(7)} ${String(f.gap).padStart(4)}px  ${f.el} "${f.text}" · ${f.other} · ${f.sizes.join(',')}`);
  if (process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE, JSON.stringify(list, null, 1));
  process.exitCode = list.length || errors.length ? 1 : 0;
})();
