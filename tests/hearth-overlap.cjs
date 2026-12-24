/* node tests/hearth-overlap.cjs: nothing in the hearth covers anything else (polish stage 7, owner 28 Nov 2026: "The
   world remembers": "give every placed thing its own spot in one layout table, and unit-test that no two overlap").
   js/hearth.js (the room, its furniture, keepsakes and hotspots), js/remember_rules.js (the one layout table: the room's
   fixed pieces and the new keepsakes' slots), js/remember.js (the tool rack, the finished guide pages, the done goals'
   slips, the boots, the vault bells). Needs the preview server.
   Fixtures, at 1920 x 1080 and 1440 x 900 (the desktop and laptop classes):
     fresh: a new hero (only the boots by the bookshelf);
     maximal: every town reached and every boss beaten (eight trophies), every named weapon, the best tool of every
       family, every museum wing, relic and curiosity, the five enchanted things for the house, every beast owned, every skill at 99 with field-guide entries
       finished in five topics, the first six main quests done and three letters on the desk; once with the smallest
       companion on the rug and once with the biggest.
   For each: 1 the layout table mirrors the hearth's own numbers; 2 every drawn piece (keepsakes, rack, pages, slips,
   boots) lies inside the room and covers no other piece, the room's fixed furniture, the hero or the companion (a piece
   may sit on its host: a trophy on the chimney breast, a slip on the board, a letter on the desk); 3 no two hotspots
   overlap (a letter's sits on the desk's, as the letter sits on the desk), none covers the hero, none but the
   companion's own covers the companion, and every one stays inside the room's picture; 4 no new piece sits under
   today's note. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';

/* the host each earlier row hangs on (js/hearth.js ROWS) */
const HOST = { trophy: 'fireplace', rack: 'weaponRack', shelf: 'museumShelf', bed: 'baskets', slips: 'board' };
const hit = (a, b, t = .5) => a.x < b.x + b.w - t && a.x + a.w > b.x + t && a.y < b.y + b.h - t && a.y + a.h > b.y + t;
const inside = (a, b, t = .5) => a.x >= b.x - t && a.y >= b.y - t && a.x + a.w <= b.x + b.w + t && a.y + a.h <= b.y + b.h + t;

const stands = (a, b) => a.x >= b.x && a.x + a.w <= b.x + b.w && a.y + a.h > b.y && a.y + a.h <= b.y + b.h + 1;

const fixtureMax = big => { const D = DQ.data, S = DQ.S;
  for (const t of D.TOWNS) S.towns[t.id] = Object.assign(S.towns[t.id] || {}, { visited: true, boss: true });
  for (const id of D.RARE_WEAPONS) DQ.give(id, 1);
  for (const [k] of D.TOOLS) DQ.give(`tool_${k}_5`, 1);
  const ids = Object.keys(D.PET).filter(id => DQ.realSize); for (const id of ids) S.pets.owned[id] = S.pets.owned[id] || { bondXp: 0 };
  const h = id => DQ.realSize('beast', id).h, byH = ids.slice().sort((a, b) => h(a) - h(b)); S.pets.active = big ? byH[byH.length - 1] : byH[0];
  S.museum = S.museum || {}; S.museum.got = S.museum.got || {}; S.museum.wings = {};
  for (const w of D.WINGS || []) S.museum.wings[w.id] = Date.now();
  for (const it of Object.values(D.ITEMS)) if (it.type === 'relic') S.museum.got['r:' + it.id] = Date.now();
  for (const c of D.CURIOS || []) S.museum.got['x:' + c.id] = Date.now();
  for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[99]; }
  S.mast = S.mast || {}; for (const k of ['fish', 'wood', 'mine', 'thieve']) for (const n of D.NODES[k].slice(0, 3)) S.mast[k + ':' + n.id] = 1600;
  for (const r of Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && !r.secret).slice(0, 3)) S.mast['recipe:' + r.id] = 1600;
  if (!(S.letters && S.letters.list && S.letters.list.length)) { DQ.S.q.first_steps={s:'active',p:[0,0]}; DQ.applyOpeningRoute(); for (let i = 0; i < 3; i++) DQ.letterWrite({ force: true }); }
  for (const id of DQ.mainQuestChain().slice(0, 6)) S.q[id] = Object.assign(S.q[id] || {}, { s: 'done', p: (S.q[id] && S.q[id].p) || [] });
  for (const id of D.HOUSE_MAGIC || []) DQ.give(id, 1);
  S.raids = { best: 50, bells: Object.fromEntries(D.RAIDS.mods.map(m => [m.id, 1])) };
  DQ.fxDirty && DQ.fxDirty(); };

const measure = p => p.evaluate(() => { const H = document.querySelector('.home-scene .hearth'), R = DQ.REMEMBER, HR = DQ.HEARTH_ROOM;
  const img = H.querySelector('.hearth-room').getBoundingClientRect(), kx = img.width / HR.w, ky = img.height / HR.h;
  const toRoom = r => ({ x: (r.left - img.left) / kx, y: (r.top - img.top) / ky - HR.oy, w: r.width / kx, h: r.height / ky });
  const spots = [...H.querySelectorAll('.hearth-spot')].map(b => Object.assign({ key: b.dataset.spot }, toRoom(b.getBoundingClientRect())));
  const pet = DQ.hearthPet && DQ.hearthPet.rect && DQ.hearthPet.rect(), cat = DQ.POKE.HEARTH.cat;
  return { spots, keep: DQ.hearthKeep(), fixed: R.FIXED, room: R.ROOM, mirror: { spots: HR.spots, letter: HR.letter, hero: HR.hero, heroK: HR.heroK },
    pet: pet ? Object.assign({ key: 'companion' }, pet) : { key: 'cat', x: cat.x, y: cat.y, w: cat.w, h: cat.h }, notes: ['.home-pins', '.home-tray'].map(q => document.querySelector(q)).filter(n => n && n.getBoundingClientRect().top < img.bottom && n.getBoundingClientRect().width).map(n => Object.assign({ key: n.className }, toRoom(n.getBoundingClientRect()))),
    letters: DQ.lettersWaiting().length, scale: +H.dataset.scale }; });

const check = (m, tag) => {
  /* 1 the table mirrors the hearth */
  for (const k of ['window', 'shelf', 'map', 'chest', 'desk', 'board']) { const a = m.mirror.spots[k], b = m.fixed[k]; assert.deepEqual([a.x, a.y, a.w, a.h], [b.x, b.y, b.w, b.h], `${tag}: the layout table's ${k} is the hearth's`); }
  assert.deepEqual([m.mirror.letter.x, m.mirror.letter.y, m.mirror.letter.w, m.mirror.letter.h], [m.fixed.letters.x, m.fixed.letters.y, m.fixed.letters.w, m.fixed.letters.h], tag + ': letters');
  const hero = m.fixed.hero; assert.deepEqual([hero.x, hero.y + hero.h, hero.w, hero.h], [m.mirror.hero.x, m.mirror.hero.y, 24 * m.mirror.heroK, 32 * m.mirror.heroK], tag + ': the hero');
  /* 2 drawn pieces */
  const pieces = m.keep.map(e => Object.assign({ host: e.on || HOST[e.row] }, e));
  for (const e of pieces) assert.ok(inside(e, m.room), `${tag}: ${e.key} lies inside the room`);
  for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) assert.ok(!hit(pieces[i], pieces[j]), `${tag}: ${pieces[i].key} and ${pieces[j].key} overlap`);
  const fixed = Object.entries(m.fixed).map(([key, b]) => Object.assign({ key }, b)).filter(b => b.key !== 'letters' || m.letters);
  for (const e of pieces) for (const f of fixed) { const hosts = [].concat(e.host || []);
    /* a piece with two hosts stands on them (the quill in its book on the desk, the snow globe on the sill): its foot is on each and it leans over neither end */
    if (hosts.includes(f.key)) { assert.ok(hosts.length > 1 ? stands(e, f) : inside(e, f), `${tag}: ${e.key} sits on its ${f.key}`); continue; }
    assert.ok(!hit(e, f), `${tag}: ${e.key} covers the ${f.key}`); }
  for (const e of pieces) assert.ok(!hit(e, m.pet), `${tag}: ${e.key} covers the ${m.pet.key} on the rug`);
  /* 3 hotspots */
  const own = new Set(['pet', 'poke:pet']), onDesk = new Set(['letter']);
  for (const s of m.spots) { assert.ok(s.w > 1 && s.h > 1, `${tag}: ${s.key} has a target`); assert.ok(inside(s, m.room), `${tag}: ${s.key}'s target stays in the room's picture ${JSON.stringify(s)}`); }
  for (let i = 0; i < m.spots.length; i++) for (let j = i + 1; j < m.spots.length; j++) { const a = m.spots[i], b = m.spots[j];
    if ((onDesk.has(a.key) && b.key === 'desk') || (onDesk.has(b.key) && a.key === 'desk')) continue;
    assert.ok(!hit(a, b), `${tag}: the ${a.key} and ${b.key} hotspots overlap ${JSON.stringify([a, b])}`); }
  /* the hero walks about on a layer that takes no clicks (owner, 29 Nov 2026: 1.5x as tall; js/hearth_walk.js), so a
     hotspot may lie behind them: the fire still takes its poke. Keepsakes drawn in the room still keep off their spot. */
  for (const s of m.spots) { if (own.has(s.key)) continue; if (m.pet.key === 'companion') assert.ok(!hit(s, m.pet), `${tag}: the ${s.key} hotspot covers the companion`); }
  /* 4 the goal pinned over the room's top right (owner, 18 Dec 2026) hides no way in and no keepsake */
  for (const n of m.notes) { for (const s of m.spots) assert.ok(!hit(s, n), `${tag}: the ${s.key} hotspot lies under ${n.key} ${JSON.stringify([s, n])}`);
    for (const e of pieces) assert.ok(!hit(e, n), `${tag}: ${e.key} lies under ${n.key}`); }
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    for (const [w, h] of [[1920, 1080], [1440, 900]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(() => localStorage.setItem('idlewick.hearth', '1'));
      await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
      await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
      const home = async () => { await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.settings.notify = false; DQ.paused = true; DQ.go('overview'); DQ.ui.render(true); });
        await p.waitForFunction(() => { const L = DQ.hearthLive(); return L && L.src && L.key.includes(DQ.hearthKeep().map(e => e.key + (e.more || '') + (e.row === 'tools' && e.id ? '=' + e.id : '')).join(',')); }, null, { timeout: 15000 });
        await p.waitForFunction(() => !(DQ.S.pets && DQ.S.pets.active) || (DQ.hearthPet.rect() && document.querySelector('.hearth-spot[data-spot="pet"]')), null, { timeout: 15000 });
        /* settled: the companion's drawing has loaded and the targets have been placed round it (two looks alike) */
        const look = () => p.evaluate(() => JSON.stringify([...document.querySelectorAll('.home-scene .hearth-spot')].map(b => b.dataset.spot + b.style.cssText)));
        let a = await look(); for (let i = 0; i < 20; i++) { await p.waitForTimeout(250); const b2 = await look(); if (b2 === a) break; a = b2; } };
      await home(); const fresh = await measure(p);
      assert.deepEqual(fresh.keep.map(e => e.row), ['boots'], `${w}x${h}: a new hero's room holds only the boots: ${fresh.keep.map(e => e.key)}`);
      check(fresh, `${w}x${h} fresh`);
      for (const big of [false, true]) {
        await p.evaluate(fixtureMax, big); await home(); const m = await measure(p);
        for (const row of ['trophy', 'rack', 'shelf', 'bed', 'tools', 'pages', 'slips', 'boots', 'bells', 'magic_broom', 'magic_candles', 'magic_teapot', 'magic_quill', 'magic_globe']) assert.ok(m.keep.some(e => e.row === row), `${w}x${h}: the maximal room has its ${row}`);
        assert.ok(m.spots.some(s => s.key === 'letter'), 'letters on the desk');
        check(m, `${w}x${h} maximal (${big ? 'biggest' : 'smallest'} companion, ${m.pet.key}, ${m.scale}x)`);
      }
      await p.close();
    }
    assert.deepEqual(errors, []);
    console.log('PASS hearth-overlap: at 1920x1080 and 1440x900, fresh and maximal rooms (smallest and biggest companion): every piece inside the room on its own spot, no hotspot over another, the hero or the companion, nothing new under the note');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
