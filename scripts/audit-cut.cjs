/* Names cut short (programme step 12, 26 Dec 2026: "long names never cut off"). Opens every page (DQ.ui.V) and each of its
   tabs with a late-game hero, who has the longest names in the game, and reports text the stylesheet has shortened with
   "..." or stopped after so many lines. scripts/audit-overflow.cjs looks for text that spills; it can't see these, because
   shortening is what the stylesheet asked for.
   Usage: node scripts/audit-cut.cjs [SIZES=1920x1080,1440x900,1280x800,1216x740] [UISCALE=1.3] [PAGES=shop,combat] [EVIDENCE=out.json]
   Exits 1 when anything is cut. */
const { chromium } = require('playwright');
const fs = require('fs');
const SIZES = (process.env.SIZES || '1920x1080,1440x900,1280x800,1216x740').split(',').map(s => s.split('x').map(Number));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), found = [], errors = [];
  await Promise.all(SIZES.slice(0, 4).map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(60000);
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(require('./late-hero.cjs')); const pages = await p.evaluate(() => [...Object.keys(DQ.ui.V), ...DQ.data.TOWNS.map(t => 'combat@' + t.id), ...DQ.data.TOWNS.map(t => 'combat-fight@' + t.id)]);
    if (+process.env.UISCALE) await p.evaluate(u => { DQ.S.settings.uiScale = u; DQ.applyScale(); DQ.ui.fitDock && DQ.ui.fitDock(); DQ.ui.render(true); }, +process.env.UISCALE);
    const only = process.env.PAGES ? process.env.PAGES.split(',') : null;
    for (const page of pages) { if (only && !only.includes(page)) continue;
      const tabs = await p.evaluate(v => { for (let i = 0; i < 6; i++) DQ.closeModal(); const Q = DQ, at = v.split('@')[1]; if (at) { if (Q.act) Q.stopAct(true); Q.S.town = at; v = v.split('@')[0]; }
        if (v === 'combat-fight') { Q.openingCombatNeed = () => null; Q.fightSupplyNeed = () => null; Q.go('combat'); try { Q.startAct('fight', Q.data.AREAS.filter(a => a.town === Q.S.town)[1].id); } catch (e) {} Q.ui.render(true); return 0; }
        try { Q.go(v); Q.ui.render(true); } catch (e) { return 0; } return document.querySelectorAll('#pagebar [role=tab], #view [role=tab]').length; }, page);
      for (let ti = -1; ti < Math.min(tabs, 14); ti++) {
        const r = await p.evaluate(async ([v, ti]) => { for (let i = 0; i < 6; i++) DQ.closeModal(); let tab = '';
          if (ti >= 0) { if (DQ.ui.view !== v.split('@')[0]) { DQ.go(v.split('@')[0]); DQ.ui.render(true); } const t = [...document.querySelectorAll('#pagebar [role=tab], #view [role=tab]')][ti]; if (!t) return []; tab = t.textContent.trim().slice(0, 20); t.click(); }
          await new Promise(res => setTimeout(res, 90));
          const nm = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
          const out = [];
          for (const e of document.querySelectorAll('#view *, #hud *, #pagebar *, #nowcard *, #skilldock *, #quest-strip *, #rw-strip *')) {
            if (!e.clientWidth || !e.textContent.trim()) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || !/hidden|clip/.test(cs.overflowX + cs.overflowY)) continue;
            const wide = cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1, tall = cs.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 3;
            if (wide || tall) out.push({ tab, el: nm(e.parentElement) + '>' + nm(e), text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60), by: wide ? e.scrollWidth - e.clientWidth : -(e.scrollHeight - e.clientHeight) }); }
          return out; }, [page, ti]);
        for (const x of r) found.push({ size: w + 'x' + h, page, ...x }); } }
    await p.close(); }));
  await b.close();
  const uniq = new Map(); for (const f of found) { const k = f.el + '|' + f.text; if (!uniq.has(k)) uniq.set(k, { ...f, sizes: new Set(), pages: new Set() }); uniq.get(k).sizes.add(f.size); uniq.get(k).pages.add(f.page + (f.tab ? '/' + f.tab : '')); }
  const list = [...uniq.values()].map(f => ({ el: f.el, text: f.text, by: f.by, sizes: [...f.sizes], pages: [...f.pages].slice(0, 3) }));
  console.log(`${list.length} pieces of text cut short` + (errors.length ? `; page errors: ${[...new Set(errors)].slice(0, 3).join(' | ')}` : ''));
  for (const f of list) console.log(`  ${f.pages[0]} ${f.el} "${f.text}" by ${f.by} (${f.sizes.join(' ')})`);
  if (process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE, JSON.stringify(list, null, 1));
  process.exit(list.length || errors.length ? 1 : 0);
})();
