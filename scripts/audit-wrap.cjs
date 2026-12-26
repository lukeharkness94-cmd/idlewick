/* Wrap sweep (owner, 29 Nov 2026: "Check everywhere where text might drop onto two lines and either make it smaller or
   readjust the whole area to fit better"). Opens every page (DQ.ui.V) and each of its tabs at 1920 x 1080 and 1440 x 900
   with the overflow sweep's granted mid-game fixture, and reports short label text (a button,
   chip, tag, name, heading, count or caption of up to 48 characters) that breaks onto a second line. Sentences (text ending in a full stop) may wrap.
   Usage: node scripts/audit-wrap.cjs [SIZES=1920x1080,2560x1440] [UISCALE=1.3] [LATE=1] [PAGES=shop,combat] [EVIDENCE=out.json]; exits 1 when
   anything is found. */
const { chromium } = require('playwright');
const fs = require('fs');
const SIZES = (process.env.SIZES || '1920x1080,1440x900').split(',').map(s => s.split('x').map(Number));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const found = []; const errors = [];
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const pages = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; Q.paused = true; S.settings.notify = false; S.tut.hidden = true;
      for (const sk of Object.keys(S.xp)) { S.xp[sk] = D.XPF[30]; S.unlocked[sk] = true; }
      for (const t of ['willowbrook', 'mossbarrow', 'saltmere']) S.towns[t] = { visited: true, boss: t !== 'saltmere' };
      for (const id of ['arrow_bronze', 'arrow_iron', 'bronze_sword', 'iron_sword', 'bow_oak', 'staff_oak', 'bronze_helm', 'iron_body', 'iron_legs', 'iron_shield', 'bread', 'raw_shrimp', 'log_normal', 'log_oak', 'ore_copper', 'bar_bronze', 'rune', 'seed_potato', 'cowhide', 'string'])
        if (D.ITEMS[id]) Q.give(id, id.startsWith('arrow') || id === 'rune' ? 250 : 12);
      /* a five-figure stack, livestock in pens and seed stacks (owner, 28 Nov 2026: tile counts, Collect and seed chips) */
      Q.give('feather', 15265); if (S.farm) { S.farm.pensBought = 2; S.farm.animals = [{ id: 'hen', name: 'Henrietta', stored: 5, fed: Date.now(), t: Date.now() }]; }
      for (const c of D.CROPS.slice(0, 3)) Q.give('seed_' + c.id, 3153);
      S.coins = 25000; Q.fxDirty && Q.fxDirty(); Q.ui.renderDock && Q.ui.renderDock(); for (let i = 0; i < 12; i++) Q.closeModal();
      return [...Object.keys(Q.ui.V), 'combat-fight']; });
    if (+process.env.LATE) await p.evaluate(require('./late-hero.cjs')); /* the longest names in the game */
    /* UISCALE=1.3: the same sweep at a Settings → Interface size step (desktop) */
    if (+process.env.UISCALE) await p.evaluate(u => { DQ.S.settings.uiScale = u; DQ.applyScale(); DQ.ui.fitDock && DQ.ui.fitDock(); DQ.ui.render(true); }, +process.env.UISCALE);
    const only = process.env.PAGES ? process.env.PAGES.split(',') : null;
    for (const page of pages) { if (only && !only.includes(page)) continue;
      const tabs = await p.evaluate(v => { for (let i = 0; i < 6; i++) DQ.closeModal();
        /* a fight under way (the combat page's own pseudo-page): a boss, so the longest names and plates show */
        if (v === 'combat-fight') { const Q = DQ; Q.openingCombatNeed = () => null; Q.fightSupplyNeed = () => null; Q.give('shark', 50); Q.S.towns.ironpeak = Q.S.towns.ironpeak || { visited: true }; Q.S.town = 'ironpeak'; Q.go('combat'); Q.startAct('fight', 'frostmaw', { quiet: true }); Q.ui.render(true); return []; }
        try { DQ.go(v); DQ.ui.render(true); } catch (e) { return []; }
        return [...document.querySelectorAll('#pagebar [role=tab], #view [role=tablist] [role=tab]')].map((b, i) => i); }, page);
      for (const ti of [-1, ...tabs.slice(0, 8)]) {
      const r = await p.evaluate(async ([v, ti]) => { for (let i = 0; i < 6; i++) DQ.closeModal();
        if (ti >= 0) { const t = [...document.querySelectorAll('#pagebar [role=tab], #view [role=tablist] [role=tab]')][ti]; if (!t) return { out: [] }; t.click(); }
        await new Promise(res => setTimeout(res, 150));
        const tabName = ti >= 0 ? ((document.querySelector('#pagebar [role=tab][aria-selected=true], #view [role=tablist] [role=tab][aria-selected=true]') || {}).textContent || '').trim().slice(0, 18) : '';
        const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
        const name = e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        const SENT = 'p, .es-line, li.log-line, .log li, blockquote, .story-line, .lead, .tip, .note, .q-story, .quest-story, .desc, .lore, .blurb';
        const out = [], seen = new Set();
        for (const e of document.querySelectorAll('#view *, #nowcard *, #skilldock *, #hud *, #pagebar *, #bottombar *')) {
          const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!own.length || !vis(e)) continue;
          const text = e.textContent.replace(/\s+/g, ' ').trim(); if (text.length > 48 || text.length < 2 || /[.!?]$/.test(text)) continue; /* a sentence (it ends with a full stop) may wrap */
          if (e.closest(SENT) || e.closest('svg, canvas, .sr-only, .visually-hidden, [aria-hidden="true"]')) continue;
          const cs = getComputedStyle(e); if (cs.position === 'absolute' && cs.clip !== 'auto') continue;
          /* lines: the distinct line boxes of the element's own text */
          const tops = new Set(); for (const n of own) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 1) tops.add(Math.round(q.top / 4)); }
          if (tops.size < 2) continue;
          /* the label's box: the nearest control or card */
          const box = e.closest('button, a, .chip, [class*="chip"], .tag, .badge, .pill, .card, .tile, .slot, th, td, label, h1, h2, h3, h4, .panel') || e;
          const k = name(e) + '|' + text; if (seen.has(k)) continue; seen.add(k);
          out.push({ text, el: name(e), box: name(box), lines: tops.size, font: Math.round(parseFloat(cs.fontSize)), w: Math.round(e.getBoundingClientRect().width) });
        }
        return { out, tab: tabName }; }, [page, ti]);
      for (const x of r.out) found.push({ size: `${w}x${h}`, page: page + (r.tab ? ':' + r.tab : ''), ...x });
      }
    }
    /* pop-ups: a representative set, each opened the way the game opens it */
    const POPS = [
      ['welcome', "DQ.emit('welcome', { items: { log_normal: 40, raw_shrimp: 12 }, xp: { woodcutting: 1200, fishing: 300 }, coins: 120, kills: {}, levels: [] }, 3 * 3600e3)"],
      ['world event', "DQ.makeAwayEvents({ items: {} }, 8 * 3600e3); DQ.closeModal(); DQ.go('activity'); DQ.ui.render(true); const ev = (DQ.S.inbox || [])[0]; ev && DQ.ui.DO.openevent(ev.id)"],
      ['story', "DQ.openStory && DQ.openStory('opening_home', { replay: true })"],
      ['combat gear', "DQ.go('combat'); DQ.ui.render(true); DQ.ui.DO.combatgear()"],
      ['food plan', "DQ.go('combat'); DQ.ui.render(true); DQ.ui.DO.planfood(60)"],
      ['choose goal', "DQ.go('overview'); DQ.ui.render(true); DQ.ui.DO.choosegoal()"],
      ['egg ways', "DQ.ui.DO.eggways()"],
      ['skill picker', "DQ.ui.DO.skillpicker && DQ.ui.DO.skillpicker()"],
      ['perks', "DQ.go('fishing'); DQ.ui.render(true); DQ.ui.DO.perktrack('fishing')"],
      ['help', "DQ.go('fishing'); DQ.ui.render(true); DQ.ui.DO.pagehelp && DQ.ui.DO.pagehelp()"],
      ['recent activity', "DQ.openBell && DQ.openBell()"],
      ['field guide', "DQ.go('bestiary'); DQ.ui.render(true); const b = document.querySelector('#view [data-do=\"guide\"]'); b && b.click()"],
      ['sell junk', "DQ.give('troll_bone', 5); DQ.go('character'); DQ.ui.render(true); DQ.ui.DO.sellall && DQ.ui.DO.sellall()"],
      ['sell spare', "DQ.give('troll_bone', 5); DQ.give('bronze_sword', 2); DQ.go('character'); DQ.ui.render(true); DQ.ui.DO.sellspare && DQ.ui.DO.sellspare()"]];
    for (const [name, js] of POPS) {
      const r = await p.evaluate(async js => { for (let i = 0; i < 8; i++) DQ.closeModal(); try { (0, eval)(js); } catch (e) { return { err: String(e).slice(0, 120) }; }
        await new Promise(res => setTimeout(res, 350)); const m = document.querySelector('.modal'); if (!m) return { none: true };
        const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
        const name = e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        const SENT = 'p, .es-line, blockquote, .story-line, .lead, .tip, .note, .desc, .lore, .blurb, .help-read, .ev-b p';
        const out = [], seen = new Set();
        for (const e of m.querySelectorAll('*')) { const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!own.length || !vis(e)) continue;
          const text = e.textContent.replace(/\s+/g, ' ').trim(); if (text.length > 48 || text.length < 2 || /[.!?]$/.test(text) || e.closest(SENT) || e.closest('svg, canvas, [aria-hidden="true"]')) continue;
          const tops = new Set(); for (const n of own) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 1) tops.add(Math.round(q.top / 4)); }
          if (tops.size < 2) continue; const k = name(e) + '|' + text; if (seen.has(k)) continue; seen.add(k);
          out.push({ text, el: name(e), box: name(e.closest('button, .chip, .tag, h2, h3, .panel') || e), lines: tops.size, font: Math.round(parseFloat(getComputedStyle(e).fontSize)), w: Math.round(e.getBoundingClientRect().width) }); }
        for (let i = 0; i < 8; i++) DQ.closeModal(); return { out }; }, js);
      if (r.err) found.push({ size: `${w}x${h}`, page: 'pop:' + name, text: 'could not open: ' + r.err, el: '', box: '', lines: 0, font: 0, w: 0 });
      for (const x of r.out || []) found.push({ size: `${w}x${h}`, page: 'pop:' + name, ...x });
    }
    await p.close();
  }
  await b.close();
  const key = f => `${f.page.split(':')[0]}|${f.el}|${f.text}`; const uniq = new Map(); for (const f of found) { const k = key(f); if (!uniq.has(k)) uniq.set(k, { ...f, sizes: [] }); if (!uniq.get(k).sizes.includes(f.size)) uniq.get(k).sizes.push(f.size); }
  const list = [...uniq.values()];
  console.log(`${list.length} labels on two or more lines` + (errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''));
  for (const f of list.slice(0, +(process.env.MAX || 400))) console.log(`${f.page.padEnd(22)} ${f.lines}L ${String(f.font).padStart(2)}px w${String(f.w).padStart(4)}  ${f.el} in ${f.box} · "${f.text}" · ${f.sizes.join(',')}`);
  if (process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE, JSON.stringify(list, null, 1));
  process.exit(list.length || errors.length ? 1 : 0);
})();
