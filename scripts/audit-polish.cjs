/* Polish audit (owner, 30 Nov 2026: "a huge audit of every page, interaction, click and piece of text"): opens every page
   and its tabs at one window size on a mid-game fixture and reports horizontal page scroll, text that spills out of or is
   clipped inside its box, labels cut with an ellipsis, labels whose words break onto a second line, text off the right
   edge, icons escaping their box and pixel art drawn at a fractional scale. Evidence, not a gate: sentences may wrap.
   Start a preview, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node scripts/audit-polish.cjs 1280 720
   (writes audit-WxH.json to SHOT_DIR or the system temp folder and prints the count). */
const { chromium } = require('playwright'); const fs = require('fs');
const path = require('path'), os = require('os');
const [W, H] = [+process.argv[2] || 1280, +process.argv[3] || 720];
const OUT = (process.env.SHOT_DIR || os.tmpdir()) + path.sep; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}); const p = await b.newPage({ viewport: { width: W, height: H } }); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  const pages = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; Q.paused = true; S.settings.notify = false; S.tut.hidden = true;
    for (const sk of Object.keys(S.xp)) { S.xp[sk] = D.XPF[45]; S.unlocked[sk] = true; }
    for (const t of ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak']) S.towns[t] = { visited: true, boss: t !== 'ironpeak' };
    for (const id of ['arrow_bronze', 'arrow_iron', 'bronze_sword', 'iron_sword', 'bow_oak', 'staff_oak', 'bronze_helm', 'iron_body', 'iron_legs', 'iron_shield', 'bread', 'raw_shrimp', 'log_normal', 'log_oak', 'ore_copper', 'bar_bronze', 'rune', 'seed_potato', 'cowhide', 'string', 'treasure_chest', 'coin_pouch'])
      if (D.ITEMS[id]) Q.give(id, id.startsWith('arrow') || id === 'rune' ? 250 : 12);
    Q.give('feather', 15265); for (const c of D.CROPS.slice(0, 3)) Q.give('seed_' + c.id, 3153);
    S.coins = 1234567; Q.fxDirty && Q.fxDirty(); Q.ui.renderDock && Q.ui.renderDock(); for (let i = 0; i < 12; i++) Q.closeModal();
    return Object.keys(Q.ui.V); });
  const found = [];
  const check = async where => { const r = await p.evaluate(() => {
      const out = [], vw = innerWidth, vh = innerHeight;
      const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && !/rect\(0px, 0px, 0px, 0px\)/.test(cs.clip) && r.width > 2; };
      const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      const scroller = (e, stop) => { for (let a = e.parentElement; a && a !== stop; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll)/.test(c.overflowY + c.overflowX)) return a; } return null; };
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push({ kind: 'page-hscroll', el: 'html', text: `${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth}` });
      const BOX = 'button, .btn, .slot, .illustrated-card, .chip, [class*="chip"], .card, .tile, .panel, li, .stock-item, .pill, .badge, .tag, .stab, .tab, .tnav';
      const LABEL = 'button, .btn, .chip, .tag, .stab, .tab, .tnav, .badge, .pill, .lvchip, .state, .dk-n';
      const root = document.querySelectorAll('#app *, .modal *, #modal *, .lw-modal *');
      for (const e of root) {
        if (!vis(e)) continue;
        const r = e.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) continue;
        const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        /* off the right edge (not inside something that scrolls sideways) */
        if (r.right > vw + 1 && r.left < vw && !scroller(e) && hasText) out.push({ kind: 'off-right', el: name(e), text: e.textContent.trim().slice(0, 30), by: Math.round(r.right - vw) });
        if (hasText) {
          const box = e.parentElement && e.parentElement.closest(BOX);
          const ce = getComputedStyle(e);
          if (ce.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.push({ kind: 'cut…', el: name(e), text: e.textContent.trim().slice(0, 40) });
          else if ((ce.overflow === 'hidden' || ce.overflowX === 'hidden') && e.scrollWidth > e.clientWidth + 1) out.push({ kind: 'clipped', el: name(e), text: e.textContent.trim().slice(0, 40), by: e.scrollWidth - e.clientWidth });
          if (box && vis(box) && !box.classList.contains('site-spot') && !scroller(e, box)) {
            const rg = document.createRange(); rg.selectNodeContents(e); const tr = rg.getBoundingClientRect(), bb = box.getBoundingClientRect(), cs = getComputedStyle(box);
            const spill = tr.right > bb.right + 2 || tr.left < bb.left - 2 || (tr.bottom > bb.bottom + 2 && cs.overflowY === 'visible');
            if (spill && !/(auto|scroll)/.test(cs.overflowX + cs.overflowY)) out.push({ kind: 'spills', el: name(e), box: name(box), text: e.textContent.trim().slice(0, 40), by: Math.round(Math.max(tr.right - bb.right, bb.left - tr.left, tr.bottom - bb.bottom)) });
          }
          /* a label whose words break onto a second line (one run of text over two lines) */
          if (e.closest(LABEL)) { const fs = parseFloat(ce.fontSize);
            for (const n of e.childNodes) { if (n.nodeType !== 3 || !n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n);
              const rs = [...rg.getClientRects()].filter(x => x.width > 1); if (rs.length > 1 && rs.some(x => Math.abs(x.top - rs[0].top) > fs * .6)) { out.push({ kind: 'wraps', el: name(e), in: name(e.closest(LABEL)), text: e.textContent.trim().slice(0, 40) }); break; } } }
        }
        /* pictures: escaping their box, or pixel art at a fractional scale */
        if (e.tagName === 'IMG' || e.tagName === 'CANVAS' || e.classList.contains('ic') || e.classList.contains('pxi')) {
          const box = e.parentElement && e.parentElement.closest(BOX);
          if (box && vis(box) && !scroller(e, box)) { const bb = box.getBoundingClientRect(), cs = getComputedStyle(box);
            if ((r.right > bb.right + 3 || r.left < bb.left - 3 || r.bottom > bb.bottom + 3 || r.top < bb.top - 3) && cs.overflow === 'visible' && !box.classList.contains('site-spot')) out.push({ kind: 'icon-escapes', el: name(e), box: name(box), by: Math.round(Math.max(r.right - bb.right, bb.left - r.left, r.bottom - bb.bottom, bb.top - r.top)) }); }
          if (e.tagName === 'IMG' && !e.classList.contains('pxscene') && e.naturalWidth && getComputedStyle(e).imageRendering === 'pixelated') { const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, ics = getComputedStyle(e), cw = parseFloat(ics.width), bw = cw + ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((t, q) => t + (parseFloat(ics[q]) || 0), 0), lg = window.DQ && DQ.pixelArt && DQ.pixelArt.logicalOf && DQ.pixelArt.logicalOf(e.src), nat = (lg && lg[0]) || e.naturalWidth, k = cw * (e.getBoundingClientRect().width / z / bw) / nat; /* the content box, not the padding the picture-buffer rule adds; the logical size, not the fine pixels */
            if (Math.abs(k - Math.round(k)) > .02 && k > .9) out.push({ kind: 'px-fraction', el: name(e), text: `${nat}px drawn at ×${k.toFixed(2)}` }); }
        }
      }
      return out; });
    for (const x of r) found.push({ where, ...x }); };
  for (const pg of pages) {
    try { await p.evaluate(v => { for (let i = 0; i < 6; i++) DQ.closeModal(); DQ.go(v); DQ.ui.render(true); }, pg); } catch (e) { found.push({ where: pg, kind: 'render-error', text: String(e) }); continue; }
    await p.waitForTimeout(140); await check(pg);
    const tabs = await p.evaluate(() => document.querySelectorAll('#pagebar .stab, #view .tabs > button').length);
    for (let i = 0; i < Math.min(tabs, 10); i++) { await p.evaluate(i => { const t = document.querySelectorAll('#pagebar .stab, #view .tabs > button')[i]; t && t.click(); }, i); await p.waitForTimeout(100); await check(pg + '#' + i); }
  }
  /* pop-ups */
  for (const [nm, fn] of [['perks', () => DQ.ui.DO.perktrack('fishing')], ['settings', () => DQ.go('settings')]]) { try { await p.evaluate(fn); await p.waitForTimeout(150); await check('popup:' + nm); await p.evaluate(() => DQ.closeModal()); } catch (e) {} }
  const uniq = new Map(); for (const f of found) { const k = [f.kind, f.el, f.box || f.in || '', f.text || ''].join('|'); if (!uniq.has(k)) uniq.set(k, { ...f, n: 0 }); uniq.get(k).n++; }
  fs.writeFileSync(OUT + `audit-${W}x${H}.json`, JSON.stringify({ errors, list: [...uniq.values()] }, null, 1));
  console.log(`${W}x${H}: ${uniq.size} findings, ${errors.length} page errors`); await b.close();
})();
