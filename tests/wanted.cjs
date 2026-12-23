/* The Wanted board (owner, 7 Dec 2026; js/wanted.js): two warrants per fight area, pinned in order, one at a time. A
   warrant counts wins against its creature from when it is taken (S.beast.kills), with any weapon; handing it in pays
   its coins and stamps the area, atomically; dropping loses the count; nothing happens in a forecast; a bad save entry
   is dropped. The strip sits under the fight areas, the wanted creature wears a tag and the foe card shows the tally.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/wanted.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      S.tut.prepareCombat = false;
      const areas = Object.values(D.AREAS).flat().filter(a => !/:(hunt|farm)$/.test(a.id));
      out.everyArea = areas.every(a => { const w = D.WARRANTS.filter(x => x.area === a.id); return w.length >= 1 && w.length <= 2; });
      out.oneEach = new Set(D.WARRANTS.map(w => w.mon)).size === D.WARRANTS.length;
      out.sane = D.WARRANTS.every(w => D.MON[w.mon] && !D.MON[w.mon].boss && !D.MON[w.mon].mini && w.n >= 10 && w.n <= 25 && w.coins >= 200 && typeof DQ.warrantLine(w) === 'string');
      out.closedEarly = !DQ.wantedOpen() && !DQ.warrantOffer();
      S.xp.melee = D.XPF[8]; S.xp.hp = D.XPF[8]; S.coins = 0;
      const w = DQ.warrantOffer(); out.firstHere = !!w && w.town === 'willowbrook' && w.tier === 0;
      out.secondWaits = !DQ.warrantAvailable(DQ.warrant(`${w.area}:1`));
      S.beast.kills[w.mon] = 4;
      DQ.forecasting = true; out.noForecastTake = DQ.takeWarrant(w.id) === false && !S.wanted.cur; DQ.forecasting = false;
      out.took = DQ.takeWarrant(w.id) && DQ.warrantProgress().got === 0;
      out.noSecond = DQ.takeWarrant(`${w.area}:1`) === false;
      S.beast.kills[w.mon] += 3; out.counts = DQ.warrantProgress().got === 3;
      out.notYet = DQ.handInWarrant() === false && S.coins === 0;
      DQ.go('combat'); DQ.ui.render(true);
      /* Where to fight keeps one line; the warrant itself is on the Notice board's Wanted tab (owner, 21 Dec 2026) */
      out.line = /3 \/ /.test(document.querySelector('#view .nb-line[data-a="wanted"]')?.innerText || '');
      out.tag = !!document.querySelector('#view .wt-tag'); out.stamps = document.querySelectorAll('#view .wt-stamps').length >= 2;
      DQ.ui.boardTab = 'wanted'; DQ.go('noticeboard'); DQ.ui.render(true);
      out.strip = !!document.querySelector('#view .wanted-strip') && /3 \/ /.test(document.querySelector('#view .wanted-strip').innerText); DQ.go('combat'); DQ.ui.render(true);
      out.dropped = DQ.dropWarrant() && !S.wanted.cur; DQ.takeWarrant(w.id); out.recount = DQ.warrantProgress().got === 0;
      S.beast.kills[w.mon] += w.n + 3; out.capped = DQ.warrantProgress().got === w.n;
      DQ.forecasting = true; out.noForecastPay = DQ.handInWarrant() === false; DQ.forecasting = false;
      const paid = DQ.handInWarrant(); out.paid = !!paid && S.coins === w.coins && DQ.warrantDone(w.id) && !S.wanted.cur;
      out.again = DQ.takeWarrant(w.id) === false;
      out.secondOpens = DQ.warrantAvailable(DQ.warrant(`${w.area}:1`)) || DQ.combatLvl() < D.MON[DQ.warrant(`${w.area}:1`).mon].cl - 3;
      out.stamped = DQ.areaStamps(w.area)[0] === true;
      /* a failed save rolls the hand-in back */
      const w2 = D.WARRANTS.find(x => x.id !== w.id && DQ.warrantAvailable(x)); if (w2) { DQ.takeWarrant(w2.id); S.beast.kills[w2.mon] = (S.beast.kills[w2.mon] || 0) + w2.n; const sv = DQ.save, c0 = S.coins; DQ.save = () => false;
        out.rollback = DQ.handInWarrant() === false && S.coins === c0 && !DQ.warrantDone(w2.id) && S.wanted.cur && S.wanted.cur.id === w2.id; DQ.save = sv; } else out.rollback = true;
      const st = JSON.parse(JSON.stringify(S)); st.wanted = { cur: { id: 'nowhere:0', base: 1 }, done: { [w.id]: 5, 'gone:1': 3 } }; for (const f of DQ.saveChecks) f(st);
      out.cleaned = JSON.stringify(st.wanted) === JSON.stringify({ cur: null, done: { [w.id]: 5 }, pieces: {} });
      return out; });
    /* style bounties (js/depth.js): Melee, Ranged and Magic count only wins with their weapon, on their own page's header */
    const sb = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; for (const k of ['melee', 'ranged', 'magic', 'hitpoints', 'defence']) S.xp[k] = D.XPF[62];
      for (const q of D.QUESTS.filter(q => q.town === 'willowbrook').slice(0, 3)) S.q[q.id] = { s: 'done' }; S.beast.kills.rat = (S.beast.kills.rat || 0) + 3;
      const o = DQ.depthOrder('melee'); out.order = !!o && o.type === 'kill';
      const m = D.MON[o.mon], style = DQ.weaponStyle(), hook = mm => { for (const h of DQ.killHooks) h(mm); };
      hook(m); out.ownStyle = DQ.depthOrderProgress(style, DQ.depthOrder(style)) >= 0; out.counted = DQ.styleWinsFor(style, m.id) === 1;
      const other = ['melee', 'ranged', 'magic'].find(x => x !== style); out.otherNot = DQ.styleWinsFor(other, m.id) === 0;
      DQ.go(style === 'magic' ? 'magic' : style); DQ.ui.render(true);
      out.tab = !!document.querySelector('#view .style-bounty .sb-seal') && !!document.querySelector('#view .style-bounty [data-do=noticeopen]') && ![...document.querySelectorAll('#view .tab,#view [role=tab]')].some(t => /Bounties/.test(t.textContent));
      out.notInHeader = !document.querySelector('.dp-cx');
      out.panel = /only wins with/.test(DQ.ui.styleBountyLine(style));
      return out; });
    /* the region pieces (js/wanted_pieces.js): one per region, a mix, given once when every warrant of the region is served */
    const pc = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}, P = D.WANTED_PIECES || {}, ids = Object.values(P);
      out.onePerRegion = D.TOWNS.every(t => P[t.id] && D.ITEMS[P[t.id]]) && ids.length === D.TOWNS.length;
      const slots = ids.map(id => D.ITEMS[id].slot), styles = ids.filter(id => D.ITEMS[id].slot === 'weapon').map(id => D.ITEMS[id].style).sort().join();
      out.mix = styles === 'magic,melee,ranged' && slots.filter(s => ['head', 'body', 'shield'].includes(s)).length === 3 && slots.filter(s => ['ring', 'amulet'].includes(s)).length === 2;
      out.signatures = ids.every(id => { const u = D.ITEMS[id].unique; return u && u.key && u.name && u.text && D.UNIQUE_USE[u.key]; }) && new Set(ids.map(id => D.ITEMS[id].unique.key)).size === ids.length;
      out.art = ids.every(id => DQ.artImage && /<img|<canvas/.test(DQ.artImage('item', id, 64) || ''));
      /* under the smithed piece of the same level */
      const smith = { head: 'rune_helm', shield: 'astral_shield', body: 'starmetal_body' };
      out.underSmithed = ids.every(id => { const it = D.ITEMS[id], sm = D.ITEMS[smith[it.slot]]; if (!sm) return true; const L = Object.values(it.req)[0], sL = Object.values(sm.req)[0]; return L < sL || it.b.def <= sm.b.def * (1 + (L - sL) * .006); });
      /* Night watch halves tracking */
      const t0 = DQ.trackMs(); S.inv.watch_tricorn = 1; for (const k of ['defence']) S.xp[k] = Math.max(S.xp[k], D.XPF[30]); DQ.equipItem('watch_tricorn'); out.tracker = DQ.trackMs() === Math.round(t0 / 2);
      /* Steady light: no ordinary blow takes more than 18% of health */
      S.xp.defence = D.XPF[70]; S.inv.lantern_shield = 1; DQ.equipItem('lantern_shield'); DQ.fxDirty(); DQ.effectHits = {};
      /* a test fixture: one Withy Green creature made to hit for 60% of the hero's health, restored afterwards */
      S.tut.prepareCombat = false; const ogre = D.MONLIST.filter(m => m.town === 'willowbrook' && !m.boss && !m.mini && !m.tower && !m.hl && !m.huntKind && !m.ground).sort((a, b) => b.max - a.max)[0], max0 = ogre.max;
      ogre.max = Math.ceil(DQ.maxHp() * .6); S.inv.shark = 500; S.settings.autoEat = true; let started = false, tries = 0;
      /* a fight can end before a big enough blow lands (rolls), so fight again, up to three times, until one does */
      while (tries < 3 && !(DQ.effectHits.steady > 0)) { tries++; S.hp = DQ.maxHp(); started = DQ.startAct('fight', ogre.id, { quiet: true });
        for (let i = 0; i < 400 && DQ.act; i++) DQ.advanceTime(1000, 1000, DQ.act ? DQ.act.progress || 0 : 0); DQ.stopAct(true); }
      ogre.max = max0;
      out.steady = started && (DQ.effectHits.steady || 0) > 0 ? true : { started: !!started, tries, hits: DQ.effectHits, act: DQ.act && DQ.act.kind, rest: DQ.defeatRest ? DQ.defeatRest() : null, hp: S.hp, max: DQ.maxHp(), kills: S.beast.kills[ogre.id], ogre: ogre.id, lastLog: (S.log || []).slice(-3) };
      DQ.unequip && DQ.unequip('shield'); DQ.unequip && DQ.unequip('head');
      /* the award: the last Withy Green warrant brings the Tally ring, once; a failed save gives nothing */
      const wb = D.WARRANTS.filter(w => w.town === 'willowbrook'), last = wb[wb.length - 1]; S.wanted.pieces = {}; S.wanted.done = {}; for (const w of wb.slice(0, -1)) S.wanted.done[w.id] = 1;
      const kills = S.beast.kills, ready = () => { S.wanted.cur = { id: last.id, base: (kills[last.mon] || 0) - last.n }; };
      ready(); const inv0 = DQ.have('tally_ring'), save0 = DQ.save; DQ.save = () => false; const bad = DQ.handInWarrant(); DQ.save = save0;
      out.failedNoPiece = bad === false && DQ.have('tally_ring') === inv0 && !S.wanted.pieces.willowbrook && !S.wanted.done[last.id];
      ready(); const ok = DQ.handInWarrant(); out.awarded = ok && ok.piece === 'tally_ring' && DQ.have('tally_ring') === inv0 + 1 && !!S.wanted.pieces.willowbrook;
      /* the Tally ring raises the next purse */
      S.inv.tally_ring = Math.max(1, S.inv.tally_ring || 0); DQ.equipItem('tally_ring'); delete S.wanted.done[last.id]; ready(); const c0 = S.coins, again = DQ.handInWarrant();
      out.onceOnly = again && !again.piece && DQ.have('tally_ring') <= inv0 + 1; out.purse = again && again.paid === Math.round(last.coins * 1.25) && S.coins - c0 === again.paid;
      /* the save keeps the record and drops unknown regions */
      const st = JSON.parse(JSON.stringify(S)); st.wanted.pieces.atlantis = 1; for (const f of DQ.saveChecks) f(st); out.saveClean = !!st.wanted.pieces.willowbrook && !st.wanted.pieces.atlantis;
      return out; });
    for (const [k, v] of Object.entries(pc)) assert.equal(v, true, 'region piece: ' + k + ' ' + JSON.stringify(v));
    /* Rook (owner, 7 Dec 2026): the one giver of every warrant, met on the board, his story told a region at a time */
    const rk = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}, f = DQ.folkOf('Rook');
      out.oneGiver = D.WARRANTS.every(w => w.giver === 'Rook') && !!f && f.drifter === 1 && f.notes.length === 9;
      out.newFace = !D.QUESTS.some(q => q.giver === 'Rook') && !!DQ.folkUrl(f, 2) && !!(D.FOLK_VOICES && D.FOLK_VOICES.rook) && !!(D.FOLK_LETTERS && D.FOLK_LETTERS.rook);
      const keep = JSON.stringify(S.wanted); S.wanted = { cur: null, done: {}, pieces: {} };
      out.unmetFirst = !DQ.rookMet() && !DQ.folkMet().includes(f) && DQ.rookBeat() === 0;
      const ws = D.TOWNS.map(t => D.WARRANTS.find(w => w.town === t.id)).filter(Boolean);
      S.wanted.done[ws[0].id] = 1; out.firstBeat = DQ.rookMet() && DQ.rookBeat() === 1 && DQ.folkMet().includes(f);
      S.wanted.done[D.WARRANTS.filter(w => w.town === ws[0].town)[1].id] = 1; out.sameRegionNoBeat = DQ.rookBeat() === 1;
      for (const w of ws) S.wanted.done[w.id] = 1; out.allBeats = DQ.rookBeat() === 8 && DQ.rookBeatLine(8).length > 0;
      DQ.go('people'); DQ.ui.tab.folk = 'rook'; DQ.ui.render(true); const page = document.querySelector('.folk-detail')?.innerText || '';
      out.people = /Harrow/.test(page) && /On the road/.test(page) && /Bell Raids/.test(page);
      S.wanted = JSON.parse(keep); return out; });
    for (const [k, v] of Object.entries(rk)) assert.equal(v, true, 'Rook: ' + k);
    for (const [k, v] of Object.entries(sb)) assert.ok(v, 'style bounty: ' + k);
    for (const [k, v] of Object.entries(r)) assert.ok(v, k);
    assert.deepEqual(errors, []);
    console.log(`PASS wanted board: ${Object.keys(r).length} checks; style bounties: ${Object.keys(sb).length} checks; region pieces: ${Object.keys(pc).length} checks; Rook: ${Object.keys(rk).length} checks`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
