/* The newer weapon kinds (owner, 5 Dec 2026: "Can we add a couple of other options for weapons too? Such as throwing
   knives and crossbows (or equivalent fantasy name) into ranged and wands into magic?"; js/weapon_kinds.js).
   Every throwing knife set, crossbow and wand exists with a recipe on its own level, a 64 x 64 drawing and a 16 x 16
   sprite of its own, the same stat line and wear level as the bow or staff it mirrors (one hit for a tier whatever the
   kind), equips, is drawn in the hero's hands, fights to the same forecast as its sibling and moves on the stage by its
   own kind (a throw, a crossbow shot, a wand flick). */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, D = Q.data, A = Q.pixelArt, CM = Q.COMBAT_MOTION, out = { bad: [] };
      const K = D.WEAPON_KINDS, ids = [...K.knives, ...K.crossbow, ...K.wand], bad = m => out.bad.push(m);
      out.counts = [K.knives.length, K.crossbow.length, K.wand.length];
      const seenBig = new Map(), seenSmall = new Map();
      for (const id of ids) { const it = D.ITEMS[id], sib = D.ITEMS[D.WEAPON_SIBLING[id]];
        if (!it || it.slot !== 'weapon') { bad(id + ' is not a weapon'); continue; }
        if (!sib) { bad(id + ' has no sibling'); continue; }
        if (JSON.stringify(it.b) !== JSON.stringify(sib.b)) bad(id + ' stats differ from ' + sib.id);
        if (JSON.stringify(it.req) !== JSON.stringify(sib.req)) bad(id + ' wear level differs from ' + sib.id);
        if (it.style !== sib.style) bad(id + ' style differs');
        const rs = Object.values(D.RECIPES).filter(r => r.out && r.out[id]); if (rs.length !== 1) bad(id + ' has ' + rs.length + ' recipes');
        const big = A.ITEM_BIG[id] && A.ITEM_BIG[id](); if (!big) { bad(id + ' has no 64 x 64 drawing'); } else { const c = big.render(); if (c.length !== 4096) bad(id + ' drawing is not 64 x 64'); if (c.filter(Boolean).length < 300) bad(id + ' drawing is thin');
          const k = c.join(','); if (seenBig.has(k)) bad(id + ' drawn like ' + seenBig.get(k)); seenBig.set(k, id); }
        const sm = A.itemSprite(id).render(), sk = sm.join(','); if (sm.length !== 256 || sm.filter(Boolean).length < 20) bad(id + ' 16 x 16 sprite'); if (seenSmall.has(sk)) bad(id + ' sprite like ' + seenSmall.get(sk)); seenSmall.set(sk, id);
        if (!A.weaponArt[id]) bad(id + ' not in the weapon art');
        if (!/(throwing knives|crossbow|wand)$/.test(it.name) || /^(Shortbow|Staff)/.test(it.name)) bad(id + ' named ' + it.name);
      }
      /* one level each: no two recipes in one group share a level (js/level_spread.js keeps none) */
      out.kept = (D.LEVEL_SPREAD && D.LEVEL_SPREAD.kept || []).length;
      const by = {}; for (const id of ids) { const r = Object.values(D.RECIPES).find(r => r.out && r.out[id]), g = Q.recipeGroup ? Q.recipeGroup(r) : { g: r.tab, s: '' }, key = r.skill + '|' + g.g + '|' + g.s;
        for (const o of D.RLIST[r.skill]) { if (o === r) continue; const go = Q.recipeGroup ? Q.recipeGroup(o) : { g: o.tab, s: '' }; if (o.skill + '|' + go.g + '|' + go.s === key && o.lvl === r.lvl) bad(id + ' shares level ' + r.lvl + ' with ' + o.id); } by[id] = r.skill + ' ' + r.lvl; }
      out.levels = by;
      /* the stage: each kind its own move, ready pose and shot */
      out.moves = { knives: CM.heroMove(K.knives[0], D), crossbow: CM.heroMove(K.crossbow[0], D), wand: CM.heroMove(K.wand[0], D), bow: CM.heroMove('bow_normal', D), staff: CM.heroMove('staff_normal', D) };
      out.ready = ['throw', 'crossbow', 'wand'].every(k => !!CM.READY[k]);
      /* the hero holds it: front, side and the fine hero all change with the weapon, and differently from the sibling */
      const fig = (w, f) => JSON.stringify(f({ face: 'bright', skin: 0, hair: 1, tunic: '#3f7fbf', weapon: w }).render());
      for (const [kind, sibType] of [['knives', 'bow'], ['crossbow', 'bow'], ['wand', 'staff']]) for (const f of [A.hero, A.heroFine].filter(Boolean)) {
        const none = fig(null, f), own = fig({ type: kind, col: '#8e98a4', orb: kind === 'wand' ? '#8fc0ff' : null }, f), sib = fig({ type: sibType, col: '#8e98a4', orb: sibType === 'staff' ? '#8fc0ff' : null }, f);
        if (own === none) bad('the hero does not hold the ' + kind); if (own === sib) bad('the ' + kind + ' is drawn like a ' + sibType); }
      /* fit for a fight: levels, the weapon equipped, a creature in town */
      for (const k of ['ranged', 'magic', 'defence', 'hitpoints']) Q.S.xp[k] = D.XPF[40]; Q.S.atkXp = D.XPF[40]; Q.S.unlocked.magic = true; Q.S.unlocked.ranged = true;
      Q.S.inv.shrimp = 40; Q.S.ammo = { id: null, n: 0 }; Q.openingCombatNeed = () => null;
      const mon = Object.values(D.MON).find(m => m.town === Q.S.town && !m.boss && !m.mini && (m.lvl || 1) <= 6);
      out.mon = mon && mon.id;
      const fc = id => { Q.S.inv[id] = (Q.S.inv[id] || 0) + 1; Q.equipItem(id); Q.fxDirty(); Q.S.hp = Q.maxHp(); const strip = o => JSON.stringify(Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => typeof v === 'number').sort()));
        const f = Q.forecast(mon.id); return { worn: Q.S.equip.weapon === id, fight: strip(Q.bonus()) + strip(Q.pstats()) + JSON.stringify(D.WTYPES[D.weaponType()].speed), win: f && f.winRate }; };
      out.fc = {}; for (const id of ['bow_normal', 'crossbow_normal', 'bronze_knives', 'staff_normal', 'wand_normal']) out.fc[id] = fc(id);
      /* a real fight with each kind: it runs, it lands blows, and the creature falls */
      out.fights = {};
      for (const id of ['crossbow_normal', 'bronze_knives', 'wand_normal']) { Q.S.inv[id] = (Q.S.inv[id] || 0) + 1; Q.equipItem(id); Q.fxDirty(); Q.S.hp = Q.maxHp(); const k0 = Q.S.stats.kill;
        const ok = Q.startAct('fight', mon.id, { quiet: true }); let ms = 0; while (ms < 10 * 60000 && Q.S.stats.kill === k0 && Q.act) { Q.simulate(2000); ms += 2000; }
        out.fights[id] = { ok: !!ok, kills: Q.S.stats.kill - k0, worn: Q.S.equip.weapon === id }; Q.stopAct(true); }
      /* throwing knives take no arrows; a crossbow takes them as a bow does */
      Q.S.inv.arrow_bronze = 50; Q.equipItem('bronze_knives'); Q.fxDirty(); const ammoId = Object.keys(D.ITEMS).find(k => D.ITEMS[k].slot === 'ammo' && D.ITEMS[k].tier === 0) || Object.keys(D.ITEMS).find(k => D.ITEMS[k].slot === 'ammo');
      Q.S.inv[ammoId] = 50; Q.S.ammo = { id: ammoId, n: 50 }; out.knivesThrow = Q.throwsKnives(); Q.equipItem('crossbow_normal'); out.crossbowThrows = Q.throwsKnives();
      out.dtype = { knives: D.WTYPES.knives.dtype, crossbow: D.WTYPES.crossbow.dtype, wand: D.WTYPES.wand.dtype };
      return out; });
    assert.deepEqual(r.bad, [], r.bad.join('\n'));
    assert.deepEqual(r.counts, [9, 9, 9], 'nine of each kind: seven tiers and two infused');
    assert.equal(r.kept, 0, 'level_spread keeps no clash');
    assert.deepEqual(r.moves, { knives: 'throw', crossbow: 'crossbow', wand: 'wand', bow: 'bow', staff: 'staff' }, 'each kind moves its own way');
    assert.ok(r.ready, 'each new move has a ready pose');
    assert.ok(r.mon, 'a creature to fight in the first town');
    for (const id of Object.keys(r.fc)) assert.ok(r.fc[id].worn, id + ' equips');
    /* the same bonuses, accuracy, hit and pace as the sibling (a forecast's dice are seeded from the save, so its numbers
       are compared only for a sure win) */
    for (const [id, sib] of [['crossbow_normal', 'bow_normal'], ['bronze_knives', 'bow_normal'], ['wand_normal', 'staff_normal']]) {
      assert.equal(r.fc[id].fight, r.fc[sib].fight, id + ' fights exactly as ' + sib + ': ' + JSON.stringify(r.fc));
      assert.equal(r.fc[id].win, r.fc[sib].win, id + ' wins as often as ' + sib + ': ' + JSON.stringify(r.fc)); }
    for (const [id, f] of Object.entries(r.fights)) { assert.ok(f.ok && f.worn, id + ' starts a fight'); assert.ok(f.kills >= 1, id + ' wins a fight: ' + JSON.stringify(f)); }
    assert.equal(r.knivesThrow, true, 'knives are thrown, not shot'); assert.equal(r.crossbowThrows, false, 'a crossbow shoots arrows');
    assert.deepEqual(r.dtype, { knives: 'stab', crossbow: 'pierce', wand: 'bolt' });
    /* the Combat stage draws the fight with each kind without an error */
    for (const id of ['crossbow_normal', 'bronze_knives', 'wand_normal']) {
      await p.evaluate(id => { const Q = DQ; Q.equipItem(id); Q.fxDirty(); Q.S.hp = Q.maxHp(); const m = Object.values(Q.data.MON).find(m => m.town === Q.S.town && !m.boss && !m.mini && (m.lvl || 1) <= 6); Q.startAct('fight', m.id, { quiet: true }); Q.go('combat'); Q.ui.render(true); }, id);
      await p.waitForTimeout(2500);
      if (process.env.SHOT_DIR) await p.screenshot({ path: require('path').join(process.env.SHOT_DIR, 'weapon-kinds-' + id + '.png') });
      await p.evaluate(() => DQ.stopAct(true));
    }
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join('\n'));
    console.log('PASS weapon kinds: 27 items, own levels, own art, sibling stats, hero, forecast parity, fights and stage moves');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
