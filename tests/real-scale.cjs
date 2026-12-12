/* node tests/real-scale.cjs: real sizes beside the hero outside combat (owner, 28 Nov 2026: "we need to consider
   scaling with the animals and also character in the home room - presume the main character is around 6 ft tall, a lot
   of the bosses should be larger larger but some of the small creatures should be barely up to his knee for example -
   consider scale in all of the skills to bring in realism"). js/real_size.js (sizes, DQ.realScale: pure),
   js/real_scale.js (the scenes), js/hearth.js (the rug and the baskets), js/farm_scene.js (livestock).
   Node: every hunting animal, mythical beast, companion and farm animal has a real size of its own; the scale is a
        whole number for every drawing size and hero scale, never under the floor; the hearth (hero 6x on desktop, 2x
        on a phone), hunting, capture, ranch (2x and 3x pens) and farm scenes choose the same size for the same thing
        within one step; sanity: a chicken under the hero's knee, a thimblefox smaller than a chicken, a moose and a
        bison taller than the hero, a walrus and an elephant seal longer than the hero is tall, a cow to the chest.
   Browser (fixture: a new hero, every skill at 99, lures, capture kits and seeds granted; beasts and livestock owned
   by the fixture): the same checks on what the scenes actually draw: hunting a chicken, a red deer, a moose and a
   walrus; capturing a thimblefox and a griffin; the companion on the hearth's rug; the ranch's pens; the farm's
   livestock; every one at a whole-number multiple of its drawing, standing on the hero's ground line. */
const assert = require('node:assert/strict');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node ---------------- */
{
  const h = harness();
  for (const f of ['creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'beastmastery_data']) { try { h.load(f); } catch (e) { /* checked in the browser part */ } }
  h.load('combat_motion_rules'); h.load('real_size');
  const Q = h.q, D = Q.data, R = Q.REAL_SIZE, HERO = Q.realSize('hero').h;
  assert.equal(HERO, 1.83, 'the hero is six foot');
  /* every thing the hero stands beside has a size of its own, not a guess */
  assert.equal((D.HUNT_GROUND || []).length, 40, 'the forty hunting animals are loaded');
  for (const id of D.HUNT_GROUND) { const s = Q.realSize('creature', id); assert.equal(s.by, 'table', id + ' has a listed size'); assert.ok(s.h > .1 && s.h < 3, id); }
  assert.equal(D.MYTHS.length, 30, 'the thirty mythical beasts are loaded');
  for (const m of D.MYTHS) { const s = Q.realSize('myth', m.id); assert.equal(s.by, 'myth', m.id + ' has a size'); assert.deepEqual(Q.realSize('beast', 'wild_' + m.id), s, m.id + ': the caught beast is the same size'); }
  for (const p of D.PETS) { const s = Q.realSize('beast', p.id); assert.ok(['pet', 'myth'].includes(s.by), p.id + ' (' + p.kind + ') has a size of its own: ' + s.by); }
  for (const a of D.ANIMALS) assert.equal(Q.realSize('livestock', a.id).by, 'livestock', a.id + ' has a size');
  for (const k of ['fish', 'tree']) for (const n of D.NODES[k === 'tree' ? 'wood' : 'fish']) assert.equal(Q.realSize(k, n.id).by, k, n.id + ' has a size');
  /* whole numbers, never under the floor, for any drawing and hero scale; capped by the frame */
  for (const heroK of [1, 2, 3, 4, 5, 6, 9]) for (const drawn of [8, 13, 20, 26, 31, 46]) for (const real of [.07, .22, .45, .9, 1.83, 2.3, 6, 20]) {
    const r = Q.realScale({ size: { h: real, l: 0 }, drawn, heroK }); assert.ok(Number.isInteger(r.s) && r.s >= R.minScale(heroK), `${real} m, ${drawn} rows at ${heroK}x: ${r.s}`);
    const capped = Q.realScale({ size: { h: real, l: 0 }, drawn, heroK, maxPx: 150 }); assert.ok(Number.isInteger(capped.s) && (capped.s * drawn <= 150 || capped.s === R.minScale(heroK)), 'the frame caps it');
  }
  /* the same thing, the same size in every scene (normalised to a 3x hero), within one step, where no frame holds it */
  const SCENES = { 'hearth (desktop)': 6, 'hearth (phone)': 2, hunting: 3, capture: 3, 'ranch (3x pens)': 3, 'ranch (2x pens)': 2, farm: 3 };
  const things = [...D.HUNT_GROUND.map(id => ['creature', id]), ...D.MYTHS.map(m => ['myth', m.id]), ...D.PETS.map(p => ['beast', p.id]), ...D.ANIMALS.map(a => ['livestock', a.id])];
  for (const [kind, id] of things) for (const drawn of [14, 22, 29]) {
    const at = Object.entries(SCENES).map(([n, k]) => [n, Q.realScale({ kind, id, drawn, drawnW: 26, heroK: k }).s * 3 / k]);
    const lo = Math.min(...at.map(a => a[1])), hi = Math.max(...at.map(a => a[1])), floor = Math.max(...Object.values(SCENES).map(k => R.minScale(k) * 3 / k));
    if (hi > floor) assert.ok(hi - lo <= 1.5 + 1e-9, `${id} (${drawn} rows) is drawn alike in every scene: ${JSON.stringify(at)}`);
  }
  /* sanity: what the eye checks against a six-foot hero */
  const h1 = (k, id) => Q.realSize(k, id).h, len = (k, id) => Math.max(Q.realSize(k, id).h, Q.realSize(k, id).l);
  const knee = .28 * HERO, chest = .72 * HERO, waist = .55 * HERO;
  assert.ok(h1('creature', 'chicken') < knee, 'a chicken is under the hero\'s knee');
  assert.ok(h1('livestock', 'hen') < knee, 'so is a hen');
  assert.ok(h1('myth', 'thimblefox') < h1('creature', 'chicken'), 'a thimblefox is smaller than a chicken');
  assert.ok(h1('creature', 'moose') > HERO && h1('creature', 'bison') > HERO, 'a moose and a bison stand taller than the hero');
  assert.ok(len('creature', 'walrus') > HERO && len('creature', 'elephant_seal') > HERO, 'a walrus and an elephant seal are longer than the hero is tall');
  assert.ok(h1('creature', 'red_deer') > chest, 'a red deer\'s head is over the hero\'s chest');
  assert.ok(h1('livestock', 'cow') > waist && h1('livestock', 'cow') < HERO, 'a cow comes to the chest');
  assert.ok(h1('beast', 'biscuit') <= knee && h1('beast', 'cinder') <= knee, 'a brownie and a sprite at the shin');
  assert.ok(h1('beast', 'nugget') >= .45 * HERO && h1('beast', 'nugget') <= .65 * HERO, 'a golem to the waist');
  assert.ok(h1('beast', 'bond_wolf') >= .3 && h1('beast', 'bond_wolf') <= .9, 'a chimera dog-sized');
  assert.ok(h1('myth', 'griffin') >= 1.6 && h1('myth', 'kirin') >= 1.6, 'a griffin and a kirin are horse-sized');
  assert.ok(h1('myth', 'eclipse_roc') > 2 * HERO, 'an eclipse roc is enormous');
  assert.ok(Q.realSize('fish', 'shrimp').l < .15 && Q.realSize('fish', 'shark').l > HERO, 'a shrimp a hand long, a shark longer than the hero');
  assert.ok(h1('tree', 'oak') > 5 * HERO, 'a tree is far taller than the hero');
  /* Thieving's buildings and locks (owner, 12 Dec 2026: "consider actual house sizing!"; js/thieving_scene.js draws them
     from these; tests/thieving-jobs.cjs checks the drawing) */
  const bd = k => Q.realSize('building', k), lk = k => Q.realSize('lock', k);
  for (const k of ['door', 'sill', 'storey', 'eaves', 'ridge', 'table']) assert.equal(bd(k).by, 'building', k + ' has a size');
  assert.equal(bd('door').h, 2.0, 'a door is 2 m'); assert.ok(bd('door').h > HERO, 'the hero walks through a door');
  assert.equal(bd('sill').h, .9, 'a window sill at 0.9 m'); assert.ok(bd('storey').h >= 2.4 && bd('storey').h <= 2.8, 'a storey of a house');
  assert.equal(bd('eaves').h, 2.7, 'a single storey to its eaves'); assert.equal(bd('ridge').h, 5.5, 'a cottage ridge'); assert.equal(bd('table').h, .75, 'a table at the hip');
  for (const k of ['box', 'cashchest', 'casket', 'safe', 'bigsafe', 'gate', 'vaultdoor', 'lastdoor']) assert.equal(lk(k).by, 'lock', k + ' has a size');
  assert.equal(lk('box').h, .5, 'a strongbox half a metre'); assert.equal(lk('vaultdoor').h, 2.4, 'a vault door 2.4 m'); assert.ok(lk('safe').h < HERO && lk('bigsafe').h > HERO, 'a safe to the shoulder, the counting-house safe over the hero');
  assert.ok(R.LOCK.dial > 1.1 && R.LOCK.dial < 1.4, 'a safe dial at chest height');
  /* a goblin whelp is not the size of Grubnash (the companion's own size wins over the creature it came from) */
  assert.ok(h1('beast', 'gobbo') < h1('creature', 'grubnash') / 2, 'a whelp, not the boss');
  /* an absurd multiple wants a bigger drawing */
  assert.ok(Q.realScale({ kind: 'myth', id: 'eclipse_roc', drawn: 29, heroK: 3 }).wants64, 'the eclipse roc wants a bigger drawing');
  assert.ok(!Q.realScale({ kind: 'creature', id: 'chicken', drawn: 28, heroK: 3 }).wants64, 'a chicken does not');
  console.log('real-scale node: ok');
}

/* ---------------- Browser ---------------- */
(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => localStorage.setItem('idlewick.hearth', '1'));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; for (let i = 0; i < 12; i++) Q.closeModal(); S.tut.hidden = true; Object.assign(S.settings, { notify: false, muted: true, storyScenes: false }); Q.paused = true;
      for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[99]; } for (const l of D.HUNT_LURES || []) S.inv[l.id] = 50; for (const c of D.CROPS) Q.give('seed_' + c.id, 5); Q.fxDirty && Q.fxDirty(); });
    /* what a scene draws: the target's scale and drawn height, the hero's, and whether its feet meet the hero's */
    const measure = sel => p.evaluate(sel => { const img = document.querySelector(sel), hero = document.querySelector('#view .scene-worker img'); if (!img) return null;
      const b = DQ.spriteBox(img), s = +img.dataset.realScale, r = img.getBoundingClientRect(), z = r.width / img.offsetWidth || 1, feet = r.top + (b.y1 + 1) * s * z, [nw, nh] = DQ.pixelArt.natOf(img); /* the logical size: a fine drawing is s x its pixels */
      return { s, eq: s * nw / 32, h: b.h * s, w: b.w * s, whole: img.offsetWidth === nw * s && img.offsetHeight === nh * s, feet, heroFeet: hero ? hero.getBoundingClientRect().bottom : null, heroH: hero ? hero.offsetHeight * 31 / 32 : 93, z }; }, sel);
    const hunt = id => p.evaluate(id => { DQ.stopAct(); DQ.S.beast.kills[id] = 1; DQ.ui.taskChoice.hunting = id; const t = DQ.huntTierOf(id); DQ.ui.huntTier = DQ.data.HUNT_TIERS.indexOf(t); DQ.go('hunting'); DQ.startAct('hunt', id); DQ.ui.render(true); }, id);
    const got = {};
    for (const id of ['chicken', 'red_deer', 'moose', 'walrus']) { await hunt(id); await p.waitForTimeout(400); got[id] = await measure('#view .activity-scene.hunt .scene-target img');
      assert.ok(got[id] && Number.isInteger(got[id].s) && got[id].whole, id + ' at a whole-number scale ' + JSON.stringify(got[id]));
      assert.ok(Math.abs(got[id].feet - got[id].heroFeet) <= 4 * got[id].z, id + ' stands on the hero\'s ground line ' + JSON.stringify(got[id])); }
    const H = got.chicken.heroH;
    assert.ok(got.chicken.h <= .34 * H, 'a chicken comes to the hero\'s knee: ' + got.chicken.h + ' of ' + H);
    assert.ok(got.red_deer.h >= .8 * H && got.red_deer.h <= 1.25 * H, 'a red deer holds its head about as high as the hero\'s: ' + got.red_deer.h);
    assert.ok(got.moose.h > H, 'a moose stands over the hero: ' + got.moose.h);
    assert.ok(got.walrus.w > H, 'a walrus is longer than the hero is tall: ' + got.walrus.w);
    /* capture */
    const capture = id => p.evaluate(id => { DQ.stopAct(); const K = DQ.captureKit(id); DQ.S.inv[K.tool] = 5; DQ.S.inv[K.bait] = 20; DQ.ui.DO.capturepick(id); DQ.startAct('capture', id); DQ.ui.render(true); }, id);
    for (const id of ['thimblefox', 'griffin']) { await capture(id); await p.waitForTimeout(400); got[id] = await measure('#view .activity-scene.capture .scene-target img'); assert.ok(got[id] && got[id].whole, id + ' whole'); }
    assert.ok(got.thimblefox.h < got.chicken.h, 'a thimblefox is smaller than a chicken');
    assert.ok(got.griffin.h >= .9 * H, 'a griffin is horse-sized: ' + got.griffin.h);
    /* the hearth: the companion on the rug at the same size beside the hero as in Capture, within one step */
    for (const id of ['thimblefox', 'griffin']) {
      await p.evaluate(id => { DQ.stopAct(); DQ.S.pets.owned['wild_' + id] = { bondXp: 0, evolved: false, trainingUntil: 0 }; DQ.setPet('wild_' + id); DQ.S.settings.homeView = 'hearth'; DQ.go('overview'); DQ.ui.render(true); }, id);
      await p.waitForFunction(id => DQ.hearthPet && DQ.hearthPet.id() === 'wild_' + id && DQ.hearthPet.image() && DQ.hearthBeastScale(), id, { timeout: 8000 });
      const hs = await p.evaluate(() => DQ.hearthBeastScale()); assert.ok(Number.isInteger(hs.s) && Number.isInteger(hs.heroK), 'the rug: whole numbers ' + JSON.stringify(hs));
      if (!hs.capped) assert.ok(Math.abs(hs.s * 3 / hs.heroK - got[id].s) <= 1, `${id} on the rug matches Capture: ${hs.s} at ${hs.heroK}x vs ${got[id].s} at 3x`);
      const rect = await p.evaluate(() => DQ.hearthPet.rect()); assert.ok(rect && rect.w > 0, 'the companion\'s hotspots follow its drawing');
    }
    const room = await p.evaluate(() => ({ heroK: DQ.HEARTH_ROOM.heroK, k: +document.querySelector('.hearth').dataset.scale, layer: document.querySelector('.hearth-pet').width }));
    assert.equal(room.heroK, 3, 'the hero stands at three times the room\'s scale (owner, 29 Nov 2026: "at least 1.5x as tall")'); assert.equal(room.layer, 320 * room.k, 'the beasts\' layer is at page resolution');
    /* the ranch: pens at their scale, the same beasts at the same size within one step */
    await p.evaluate(() => { DQ.ui.beastMode = 'beasts'; DQ.go('beastmastery'); DQ.ui.render(true); }); await p.waitForTimeout(400);
    const pens = await p.evaluate(() => [...document.querySelectorAll('#view .pen[data-id] .pen-beast img')].map(img => ({ id: img.closest('.pen').dataset.id, s: +img.dataset.realScale, k: +getComputedStyle(img.closest('.pen')).getPropertyValue('--k'), whole: img.offsetWidth === DQ.pixelArt.natOf(img)[0] * +img.dataset.realScale })));
    for (const id of ['thimblefox', 'griffin']) { const pen = pens.find(e => e.id === 'wild_' + id); assert.ok(pen && pen.whole, id + ' in its pen ' + JSON.stringify(pens));
      /* compared in 32 px drawing steps: Capture shows a big beast's own 64 x 64 drawing, where it has one, at half the scale */
      assert.ok(Math.abs(pen.s * 3 / pen.k - got[id].eq) <= 1, `${id} in its pen matches Capture: ${pen.s} at ${pen.k}x vs ${got[id].eq} (Capture ${got[id].s}x)`); }
    /* the farm: the hen and the cow in the pasture */
    await p.evaluate(() => { const F = DQ.S.farm; F.pensBought = Math.max(F.pensBought, 2); F.animals = [{ id: 'hen', t: 0, stored: 0, happy: 0, name: 'Poppy' }, { id: 'cow', t: 0, stored: 0, happy: 0, name: 'Daisy' }];
      DQ.plant(0, DQ.data.CROPS[0].id, { quiet: true }); DQ.stopAct(); DQ.go('farming'); DQ.ui.render(true); }); await p.waitForTimeout(500);
    const farm = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#view .farm-work .farm-animal')].map(img => { const b = DQ.spriteBox(img), s = +img.dataset.realScale; return [img.dataset.id, { s, h: b.h * s, whole: img.offsetWidth === DQ.pixelArt.natOf(img)[0] * s }]; })));
    assert.ok(farm.hen && farm.cow && farm.hen.whole && farm.cow.whole, 'the livestock stand in the farm scene ' + JSON.stringify(farm));
    assert.ok(farm.hen.h <= .34 * H && farm.cow.h > .55 * H && farm.cow.h < 1.1 * H, 'a hen at the shin, a cow to the chest ' + JSON.stringify(farm));
    assert.equal(farm.hen.s, got.chicken.s, 'the hen is the size of the chicken on the hunting ground');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('real-scale browser: ok');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
