/* Shadow sweep (owner, 11 Dec 2026: "Check the shadows of all buttons across the entire interface in every scenario to
   ensure there's no clipping"). Opens every page (DQ.ui.V), each of its tabs, a fight and the wrap sweep's pop-ups at
   desktop sizes with its granted mid-game fixture, and reports any control (button, tab, card, chip, tile, slot) whose
   drop shadow or ring reaches past an ancestor that clips (overflow hidden, auto, scroll or clip) while the control
   itself sits inside it, so the shadow is cut off. A control scrolled partly out of its list is scrolling, not clipping.
   Usage: node scripts/audit-shadows.cjs [SIZES=1920x1080,1440x900] [UISCALE=1.3] [PAGES=shop,combat]; exits 1 when
   anything is found. */
const { chromium } = require('playwright');
const SCAN = root => { const out = [], seen = new Set();
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
  const name = e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  /* the outward reach of a box-shadow list: left, top, right, bottom */
  const reach = s => { const o = [0, 0, 0, 0]; if (!s || s === 'none') return o;
    for (const part of s.split(/,(?![^(]*\))/)) { if (/inset/.test(part)) continue; const n = part.replace(/rgba?\([^)]*\)|#[0-9a-f]+|[a-z-]+\([^)]*\)/gi, '').match(/-?[\d.]+px|-?[\d.]+(?=\s|$)/g) || [];
      const [x, y, blur, spread] = [0, 1, 2, 3].map(i => parseFloat(n[i] || 0)); const e = blur + spread;
      o[0] = Math.max(o[0], e - x); o[1] = Math.max(o[1], e - y); o[2] = Math.max(o[2], e + x); o[3] = Math.max(o[3], e + y); } return o; };
  const SEL = 'button, [role=tab], [role=button], a.btn, .btn, .chip, .illustrated-card, .qrow, .tile, .slot, .eq, .card, .need-tile, .food-tile, .ab-tile, .area-card, .rc-chip, .filter-toggle, .lw-dropdown > button';
  for (const e of root.querySelectorAll(SEL)) { if (!vis(e) || e.closest('svg, canvas, .sr-only')) continue;
    const cs = getComputedStyle(e); const rc = reach(cs.boxShadow); const ol = parseFloat(cs.outlineWidth) && cs.outlineStyle !== 'none' ? parseFloat(cs.outlineWidth) + Math.max(0, parseFloat(cs.outlineOffset) || 0) : 0;
    const r = e.getBoundingClientRect(); const sh = [r.left - Math.max(rc[0], ol), r.top - Math.max(rc[1], ol), r.right + Math.max(rc[2], ol), r.bottom + Math.max(rc[3], ol)];
    if (sh[0] === r.left && sh[1] === r.top && sh[2] === r.right && sh[3] === r.bottom) continue;
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const ac = getComputedStyle(a);
      const cx = ac.overflowX !== 'visible', cy = ac.overflowY !== 'visible'; if (!cx && !cy) continue;
      const q = a.getBoundingClientRect(), bl = parseFloat(ac.borderLeftWidth) || 0, bt = parseFloat(ac.borderTopWidth) || 0, br = parseFloat(ac.borderRightWidth) || 0, bb = parseFloat(ac.borderBottomWidth) || 0;
      const box = [q.left + bl, q.top + bt, q.right - br, q.bottom - bb];
      /* the control itself must sit inside the clip on that axis (else it is scrolled, not clipped) */
      const inX = r.left >= box[0] - 1 && r.right <= box[2] + 1, inY = r.top >= box[1] - 1 && r.bottom <= box[3] + 1;
      /* a scroller cuts a shadow at an edge only where it has nothing more to scroll; mid-list it is scrolling */
      const sx = /auto|scroll/.test(ac.overflowX), sy = /auto|scroll/.test(ac.overflowY);
      const atL = !sx || a.scrollLeft <= 0, atR = !sx || a.scrollLeft + a.clientWidth >= a.scrollWidth - 1, atT = !sy || a.scrollTop <= 0, atB = !sy || a.scrollTop + a.clientHeight >= a.scrollHeight - 1;
      const cut = []; if (cx && inX && inY) { if (atL && sh[0] < box[0] - 1) cut.push('left ' + Math.round(box[0] - sh[0])); if (atR && sh[2] > box[2] + 1) cut.push('right ' + Math.round(sh[2] - box[2])); }
      if (cy && inX && inY) { if (atT && sh[1] < box[1] - 1) cut.push('top ' + Math.round(box[1] - sh[1])); if (atB && sh[3] > box[3] + 1) cut.push('bottom ' + Math.round(sh[3] - box[3])); }
      if (cut.length) { const k = name(e) + '|' + name(a) + '|' + cut.map(c => c.split(' ')[0]).join(); if (!seen.has(k)) { seen.add(k); out.push({ text: (e.textContent || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 30), el: name(e), box: name(a), cut: cut.join(' ') }); } break; }
      if (cx && cy) break; }
  } return out; };
const SCANSRC = '(' + SCAN.toString() + ')';
const fs = require('fs');
const SIZES = (process.env.SIZES || '1920x1080,1440x900,1280x720').split(',').map(s => s.split('x').map(Number));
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
      const r = await p.evaluate(async ([v, ti, SCANSRC]) => { for (let i = 0; i < 6; i++) DQ.closeModal();
        if (ti >= 0) { const t = [...document.querySelectorAll('#pagebar [role=tab], #view [role=tablist] [role=tab]')][ti]; if (!t) return { out: [] }; t.click(); }
        await new Promise(res => setTimeout(res, 150));
        const tabName = ti >= 0 ? ((document.querySelector('#pagebar [role=tab][aria-selected=true], #view [role=tablist] [role=tab][aria-selected=true]') || {}).textContent || '').trim().slice(0, 18) : '';
        const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
        const name = e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        const SCAN = eval(SCANSRC), roots = [...document.querySelectorAll('#view, #nowcard, #skilldock, #hud, #pagebar')]; const out = roots.flatMap(SCAN);
        /* and again with every list scrolled to its end, where the bottom gutter shows */
        const scrollers = roots.flatMap(r => [r, ...r.querySelectorAll('*')]).filter(e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY));
        const was = scrollers.map(e => e.scrollTop); scrollers.forEach(e => { e.scrollTop = e.scrollHeight; }); await new Promise(res => requestAnimationFrame(() => res()));
        for (const f of roots.flatMap(SCAN)) if (!out.some(o => o.el === f.el && o.box === f.box && o.cut === f.cut)) out.push(f); scrollers.forEach((e, i) => { e.scrollTop = was[i]; });
        return { out, tab: tabName }; }, [page, ti, SCANSRC]);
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
      const r = await p.evaluate(async ([js, SCANSRC]) => { for (let i = 0; i < 8; i++) DQ.closeModal(); try { (0, eval)(js); } catch (e) { return { err: String(e).slice(0, 120) }; }
        await new Promise(res => setTimeout(res, 350)); const m = document.querySelector('.modal'); if (!m) return { none: true };
        /* let the pop-up's own entrance (fade, buttons springing in) finish: mid-flight a button sits lower than it rests */
        await Promise.race([Promise.all(m.getAnimations({ subtree: true }).filter(a => isFinite(a.effect?.getComputedTiming?.().endTime)).map(a => a.finished.catch(() => {}))), new Promise(res => setTimeout(res, 1500))]);
        const out = eval(SCANSRC)(m);
        for (let i = 0; i < 8; i++) DQ.closeModal(); return { out }; }, [js, SCANSRC]);
      if (r.err) found.push({ size: `${w}x${h}`, page: 'pop:' + name, text: 'could not open: ' + r.err, el: '', box: '', cut: '' });
      for (const x of r.out || []) found.push({ size: `${w}x${h}`, page: 'pop:' + name, ...x });
    }
    await p.close();
  }
  await b.close();
  const key = f => `${f.page.split(':')[0]}|${f.el}|${f.box}|${f.cut.replace(/\d+/g, '')}`; const uniq = new Map(); for (const f of found) { const k = key(f); if (!uniq.has(k)) uniq.set(k, { ...f, sizes: [] }); if (!uniq.get(k).sizes.includes(f.size)) uniq.get(k).sizes.push(f.size); }
  const list = [...uniq.values()];
  console.log(`${list.length} clipped shadows` + (errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''));
  for (const f of list.slice(0, +(process.env.MAX || 400))) console.log(`${f.page.padEnd(24)} ${f.el} cut by ${f.box} (${f.cut}) · "${f.text}" · ${f.sizes.join(',')}`);
  if (process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE, JSON.stringify(list, null, 1));
  process.exit(list.length || errors.length ? 1 : 0);
})();
