/* Athleticism (combat rework step 4 of 8; owner, 4 Dec 2026; js/athletics_data.js, js/athletics.js). In the real page:
   (1) the skill opens at Combat 5, by level, and never counts towards Combat level;
   (2) three courses of six stations at Athleticism 1, 15, 30, 45, 60 and 80, each with its own name and picture;
   (3) a lap pays Athleticism XP and the same into its course's stat; from Athleticism 5 a tenth more goes to the lowest stat;
   (4) Speed shortens the time between attacks, Dodge shrugs off a boss's special as an ordinary blow (owner, 13 Dec
       2026: neither touches accuracy or the defence roll any more), Recovery shortens the rest after a real defeat;
   (5) the best lap at each station is kept, shown on its card, and survives a save;
   (6) a forecast changes nothing;
   (8) stamina (polish sweep decision 27): full-speed time away is 2 hours at Athleticism 1 and 3 at 99, and Recovery adds up to
       another (owner, 25 Dec 2026: "Longer time away"), shown on the page;
   (7) the page shows the three courses and the three stats, locked stations say only their level, nothing is clipped. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, D = Q.data, out = {}; let S = Q.S;
      Object.assign(S.settings, { notify: false, storyScenes: false, muted: true }); S.tut.hidden = true;
      const lap = () => Q.advanceTime(Q.act.dur);
      /* (1) locked for a new hero, by Combat level; no quest in the way */
      out.skill = { group: D.SK.athletics.group, quest: D.SK.athletics.quest || null, req: JSON.stringify(D.SK.athletics.actionReq) };
      out.lockedAtStart = !Q.skillUnlocked('athletics'); out.refused = Q.KIND_EXT.course.check('speed:1'); out.startLocked = !!Q.startAct('course', 'speed:1', { quiet: true });
      for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[20]; S.atkXp = D.XPF[20]; Q.fxDirty(); S.hp = Q.maxHp();
      out.open = Q.skillUnlocked('athletics');
      const cl = Q.combatLvl(), xp0 = S.xp.athletics; S.xp.athletics = D.XPF[99]; S.ath.xp.speed = S.ath.xp.dodge = S.ath.xp.recovery = D.XPF[99]; Q.fxDirty(); out.combatSame = Q.combatLvl() === cl;
      S.xp.athletics = xp0 || 0; S.ath.xp = { speed: 0, dodge: 0, recovery: 0 }; Q.fxDirty();
      /* (2) three courses, six stations each, their levels, eighteen names and eighteen pictures */
      out.courses = D.ATH_ORDER.join(); out.levels = D.ATH_ORDER.map(c => D.ATH[c].rows.map(x => x.lvl).join()).join('|');
      const rows = Object.values(D.ATH_STATIONS).filter(x => !x.full); /* the full gauntlet (25 Dec 2026) is its own tab: tests/training-skills.cjs */ out.names = new Set(rows.map(x => x.name)).size; out.texts = rows.every(x => x.text && x.par > 0);
      out.art = new Set(rows.map(x => Q.courseArtUrl(x.id))).size; out.cards = new Set(rows.map(x => Q.courseCardUrl(x.id))).size;
      out.specs = D.ATH_ORDER.map(c => Q.workRig.specKey({ kind: 'course', id: c + ':1' })).join();
      out.lockedStation = Q.KIND_EXT.course.check('speed:15');
      /* (3) laps: Athleticism XP, the same into the stat, the stat's level rises */
      const base = JSON.stringify(Q.pstats()), int0 = Q.combatInterval(), rest0 = Q.defeatRest();
      out.started = !!Q.startAct('course', 'speed:1', { quiet: true }); out.label = Q.actLabel(); out.dur = Q.act && Q.act.dur;
      for (let i = 0; i < 12; i++) lap();
      out.count = Q.act ? Q.act.count : -1; out.xp = S.xp.athletics; out.speedXp = S.ath.xp.speed; out.speedLvl = Q.athLvl('speed'); out.laps = S.stats.laps; out.guide = (S.mast || {})['course:speed:1'] || 0;
      out.others = S.ath.xp.dodge + S.ath.xp.recovery; out.lvl = Q.lvl('athletics');
      /* (5) the best lap is kept and only ever falls */
      out.best = Q.athBest('speed:1'); let worse = false; for (let i = 0; i < 20; i++) { const b0 = Q.athBest('speed:1'); lap(); if (Q.athBest('speed:1') > b0) worse = true; } out.bestOnlyFalls = !worse; out.bestNow = Q.athBest('speed:1');
      /* from Athleticism 5 a tenth of a lap also goes to the lowest stat */
      Q.stopAct(true); S.xp.athletics = Math.max(S.xp.athletics, D.XPF[5]); S.ath.xp = { speed: 5000, dodge: 100, recovery: 400 }; Q.fxDirty();
      Q.startAct('course', 'recovery:1', { quiet: true }); const a0 = S.xp.athletics; lap(); const got = S.xp.athletics - a0;
      out.cross = [Math.abs(S.ath.xp.recovery - 400 - got) < 1e-6, Math.abs(S.ath.xp.dodge - 100 - got * D.ATH_CROSS.share) < 1e-6, S.ath.xp.speed === 5000]; Q.stopAct(true);
      /* (4) the stats reach the fight: the time between attacks, boss specials, the rest after a defeat; never the rolls */
      S.ath.xp = { speed: D.XPF[41], dodge: 0, recovery: 0 }; Q.fxDirty(); out.int = Q.combatInterval() / int0; out.speedRolls = JSON.stringify(Q.pstats()) === base; out.speedText = Q.combatSpeedText();
      S.ath.xp = { speed: 0, dodge: D.XPF[41], recovery: 0 }; Q.fxDirty(); out.shrug = Q.athShrug(); out.dodgeRolls = JSON.stringify(Q.pstats()) === base && Q.combatInterval() === int0;
      S.ath.xp = { speed: 0, dodge: D.XPF[99], recovery: 0 }; out.shrug99 = Q.athShrug(); S.ath.xp = { speed: D.XPF[99], dodge: 0, recovery: 0 }; out.int99 = Q.combatInterval() / int0;
      S.ath.xp = { speed: 0, dodge: 0, recovery: 0 }; Q.fxDirty(); out.plain = JSON.stringify(Q.pstats()) === base && Q.combatInterval() === int0 && Q.athShrug() === 0; out.rest0 = rest0;
      /* a live boss fight: a shrugged special lands as an ordinary blow (no special, a label instead); at Dodge 1 no
         special is ever shrugged. Grubnash (War cry every 4th blow) with its hits cut to 1 and health raised so the fight runs on, no abilities */
      { const m = D.MON.grubnash, keep = [m.max, m.hp, S.town]; m.max = 1; m.hp = 1e7; S.town = 'willowbrook';
        Q.openingCombatNeed = () => null; S.settings.boardAuto = false; S.settings.autoAbil = false; S.abilities = []; S.settings.autoEat = false;
        let specials = 0, shrugs = 0; Q.on('bossSpecial', () => specials++); Q.on('splat', (side, text) => { if (side === 'you' && text === 'Shrugged off') shrugs++; });
        const fight = (shrug, n) => { const real = Q.athShrug; Q.athShrug = () => shrug; specials = shrugs = 0; S.hp = Q.maxHp();
          const ok = !!Q.startAct('fight', 'grubnash', { quiet: true }); for (let i = 0; i < n && Q.act && Q.act.kind === 'fight'; i++) { S.hp = Q.maxHp(); Q.advanceTime(Q.act.dur); }
          const fa = Q.fight ? Q.fight.ma : 0; Q.stopAct(true); Q.athShrug = real; return { ok, specials, shrugs, attacks: fa }; };
        out.allShrug = fight(1, 160); out.noShrug = fight(0, 160);
        [m.max, m.hp, S.town] = keep; S.settings.autoEat = true; S.hp = Q.maxHp(); }
      S.ath.xp.recovery = D.XPF[26]; Q.fxDirty(); out.rest26 = Q.defeatRest(); out.restWords = Q.restWords(out.rest26); out.gives = D.ATH_ORDER.map(k => Q.athGives(k)).join(' | ');
      S.ath.xp.recovery = D.XPF[99]; out.rest99 = Q.defeatRest(); S.ath.xp.recovery = D.XPF[26];
      /* (6) a forecast leaves the stats, the bests and the rest alone */
      const before = JSON.stringify([S.ath, S.recoveryLeft, S.xp.athletics]); Q.forecast('rat'); S = Q.S; /* a forecast hands back a restored copy of the save */ out.forecastKept = before === JSON.stringify([S.ath, S.recoveryLeft, S.xp.athletics]);
      /* a real defeat rests for the shortened time */
      Q.playerInput(); // Unattended heroes withdraw before lethal damage, so this defeat must be attended.
      const rat = D.MON.rat, keep = [rat.max, rat.hp, rat.att]; rat.max = 100; rat.hp = 1000; rat.att = 1000; S.hp = 1; S.settings.autoEat = false; Q.openingCombatNeed = () => null; S.armourWorn = true; /* a hero who has never worn armour gets away on 1 health instead (js/town_second_key.js) */
      out.fight = !!Q.startAct('fight', 'rat', { quiet: true, pace: 'push' }); for (let i = 0; i < 240 && Q.act && !(S.recoveryLeft > 0); i++) Q.advanceTime(Q.act.dur); out.recoveryLeft = S.recoveryLeft; out.stop = (S.lastTaskStop || {}).reason || '';
      [rat.max, rat.hp, rat.att] = keep; S.recoveryLeft = 0; S.hp = Q.maxHp(); S.settings.autoEat = true;
      /* a save keeps the stats and bests; a broken one is mended */
      const saved = Q.validateSave(JSON.parse(JSON.stringify(S))); out.saved = !!saved && saved.ath.xp.recovery === S.ath.xp.recovery && saved.ath.best['speed:1'] === S.ath.best['speed:1'];
      const old = JSON.parse(JSON.stringify(S)); delete old.ath; const o2 = Q.validateSave(old); out.oldSave = !!o2 && JSON.stringify(o2.ath) === '{"xp":{"speed":0,"dodge":0,"recovery":0},"best":{}}';
      const bad = JSON.parse(JSON.stringify(S)); bad.ath = { xp: { speed: 5 }, best: { nowhere: 3, 'speed:1': 40.26 } }; const b2 = Q.validateSave(bad); out.badSave = !!b2 && JSON.stringify(b2.ath) === '{"xp":{"speed":5,"dodge":0,"recovery":0},"best":{"speed:1":40.3}}';
      /* something real at least every ten levels, the goat last, and the depth steps name real unlocks */
      const lv = Object.keys(D.UNL.athletics).map(Number).sort((x, y) => x - y); let gap = 0, last = 1; for (const l of lv) { gap = Math.max(gap, l - last); last = l; } out.gap = gap; out.cap = (D.UNL.athletics[92] || []).join();
      /* (7) the page */
      S.xp.athletics = D.XPF[32]; S.ath.xp = { speed: D.XPF[21], dodge: D.XPF[12], recovery: D.XPF[26] }; Q.fxDirty(); Q.go('athletics'); Q.ui.DO.athtab('speed'); Q.ui.render(true); return out; });
    assert.deepEqual([r.skill.quest, r.skill.req], [null, '{"combat":5}'], 'opens at Combat 5, no quest'); assert.notEqual(r.skill.group, 'combat', 'its own rail row, outside the Combat group');
    assert.ok(r.lockedAtStart && !r.startLocked && /Combat/.test(r.refused), 'locked for a new hero: ' + r.refused); assert.ok(r.open, 'open at Combat 5');
    assert.ok(r.combatSame, 'Athleticism and its stats never count towards Combat level');
    assert.equal(r.courses, 'speed,dodge,recovery'); assert.equal(r.levels, Array(3).fill('1,15,30,45,60,80').join('|'));
    assert.deepEqual([r.names, r.art, r.cards], [18, 18, 18], 'eighteen stations, each its own name and drawing'); assert.ok(r.texts); assert.equal(r.specs, 'jab,duck,lift', 'each course has its work spec');
    assert.equal(r.lockedStation, 'Needs Athleticism 15');
    assert.ok(r.started && r.dur > 3000, 'a lap is an ordinary task: ' + r.dur); assert.equal(r.label, 'Punching the flour sack');
    assert.equal(r.count, 12); assert.equal(r.laps, 12); assert.equal(r.guide, 12, 'the field guide counts laps');
    assert.ok(r.xp > 0 && Math.abs(r.xp - r.speedXp) < 1e-6, `a lap pays the same into Speed: ${r.xp} / ${r.speedXp}`); assert.ok(r.speedLvl > 1 && r.speedLvl === r.lvl, 'Speed levels on the skills\' curve'); assert.equal(r.others, 0, 'only its own stat below Athleticism 5');
    assert.ok(r.best > 30 && r.best < 50, 'a best time near the 42 s par: ' + r.best); assert.ok(r.bestOnlyFalls && r.bestNow <= r.best, 'the best only falls');
    assert.deepEqual(r.cross, [true, true, true], 'cross-training: a tenth to the lowest stat, none to the others');
    assert.ok(Math.abs(r.int - .96) < .002 && r.speedRolls, 'Speed 41: 4% less time between attacks, the rolls untouched ' + r.int); assert.match(r.speedText, /4% faster from Speed/, r.speedText);
    assert.ok(Math.abs(r.int99 - .902) < .002, 'Speed 99: 9.8% less time between attacks ' + r.int99);
    assert.ok(Math.abs(r.shrug - .12) < 1e-9 && r.dodgeRolls, 'Dodge 41: a 12% chance to shrug off a special, nothing else ' + r.shrug); assert.ok(Math.abs(r.shrug99 - .294) < 1e-9, 'Dodge 99: 29.4% ' + r.shrug99);
    assert.ok(r.plain, 'at level 1 in all three the hero is exactly as before');
    assert.ok(r.allShrug.ok && r.noShrug.ok, 'the boss fight starts ' + JSON.stringify([r.allShrug, r.noShrug]));
    assert.ok(r.noShrug.specials >= 3 && r.noShrug.shrugs === 0, 'untrained, the specials land: ' + JSON.stringify(r.noShrug));
    assert.ok(r.allShrug.attacks >= 10 && r.allShrug.specials === 0 && r.allShrug.shrugs >= 3, 'shrugged, every special lands as an ordinary blow: ' + JSON.stringify(r.allShrug));
    assert.equal(r.rest0, 300000); assert.equal(r.rest26, 240000, 'Recovery 26: 20% off'); assert.equal(r.restWords, '4 min'); assert.ok(r.rest99 >= 60000 && r.rest99 < 70000, 'Recovery 99 still rests about a minute: ' + r.rest99);
    assert.match(r.gives, /^Attack speed \+0\.1% a level \| Chance to shrug off a boss special \+0\.3% a level \| Time away \+15 min at full speed\. Over a defeat in 4 min$/, r.gives /* Recovery's hour, 25 Dec 2026 */);
    assert.ok(r.forecastKept, 'a forecast changes nothing');
    assert.ok(r.fight, 'the fight starts'); assert.equal(r.recoveryLeft <= 240000 && r.recoveryLeft > 239000, true, 'a real defeat rests for the shortened time: ' + r.recoveryLeft + ' ' + r.stop); assert.match(r.stop, /No fighting for 4 min\./);
    assert.ok(r.saved && r.oldSave && r.badSave, 'saves keep the stats, older saves load, broken state is mended ' + JSON.stringify([r.saved, r.oldSave, r.badSave]));
    assert.ok(r.gap <= 10, 'something real at least every ten levels (owner, 24 Dec 2026: the small perks that filled every fifth level are one steady line): ' + r.gap); assert.equal(r.cap, 'Race the goat', 'the last new thing (25 Dec 2026)');
    /* the page: three courses in a column, each with its stat, six cards, locked ones unnamed */
    await p.locator('#view .ath-tabs').waitFor({ state: 'visible' });
    const page = await p.evaluate(() => { const q = s => [...document.querySelectorAll(s)]; return { tabs: q('#view .ath-tabs [role=tab] .lr-c-name').map(e => e.textContent.trim()), on: q('#view .ath-tabs [aria-selected=true] .lr-c-name').map(e => e.textContent.trim()).join(),
      stats: q('#view .ath-stat').map(e => e.textContent.replace(/\s+/g, ' ').trim()), cards: q('#view .illustrated-card').map(e => e.querySelector('b').textContent), locked: q('#view .illustrated-card.locked').map(e => e.textContent.replace(/\s+/g, ' ').trim()),
      pics: q('#view .illustrated-card .choice-art img').every(i => i.getAttribute('src')), row: !!document.querySelector('#skilldock [data-skill="athletics"], #skilldock [data-a="athletics"]'),
      clipped: q('#view .ath-tabs .lr-c-name, #view .ath-stat .ath-k, #view .illustrated-card b, #view .task-primary').filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)), doc: document.documentElement.scrollHeight <= innerHeight + 1 }; });
    assert.deepEqual(page.tabs, ['The Bags', 'The Pendulum', 'The Haul']); assert.equal(page.on, 'The Bags');
    assert.deepEqual(page.stats, ['Speed 21Attack speed +2%', 'Dodge 12Shrug off +3.3%', 'Recovery 26+15 min at full speed'], JSON.stringify(page.stats));
    assert.deepEqual(page.cards, ['Flour sack', 'Sand bag', 'Leather bag', '???', '???', '???'], 'open stations first, locked ones unnamed'); assert.ok(page.locked.every(t => /^\?\?\? ?Level (45|60|80)(, \d+ to go)?$/.test(t)), 'a locked card shows only its level: ' + JSON.stringify(page.locked));
    assert.ok(page.pics && page.row, 'every card has its picture; the rail has its row'); assert.deepEqual(page.clipped, [], 'no clipped label'); assert.ok(page.doc, 'the page fits the window at 1440 x 900');
    /* a locked station tells nothing about itself when selected */
    await p.locator('#view .illustrated-card.locked').first().click({ force: true }); /* aria-disabled, yet it can be looked at */
    await p.waitForFunction(() => document.querySelector('#view .illustrated-card.locked.selected'), null, { timeout: 5000 }).catch(() => {}); /* the redraw lands after the click */
    const sel = await p.evaluate(() => document.querySelector('#view .activity-stage').textContent.replace(/\s+/g, ' '));
    assert.ok(!/Twin bags|Two bags/.test(sel) && /Needs Athleticism 45/.test(sel), 'the selected locked station stays unnamed: ' + sel.slice(0, 200));
    /* each course runs in the page with its own rig; the Haul's best shows on its card */
    for (const [tab, id, spec] of [['dodge', 'dodge:1', 'duck'], ['recovery', 'recovery:15', 'lift'], ['speed', 'speed:30', 'jab']]) {
      await p.evaluate(([tab, id]) => { DQ.stopAct(true); DQ.ui.focusCourse(id); DQ.startAct('course', id, { quiet: true }); DQ.ui.render(true); }, [tab, id]);
      await p.waitForFunction(s => DQ.workRig.live && DQ.workRig.live.spec.id === s, spec, { timeout: 8000 });
      const live = await p.evaluate(() => { const sc = document.querySelector('#view .activity-scene'); return { station: !!sc.querySelector('.work-station'), lean: sc.querySelector('.scene-worker').className, tab: document.querySelector('#view .ath-tabs [aria-selected=true] .lr-c-name').textContent.trim() }; });
      assert.ok(live.station, id + ': its station is drawn'); assert.equal(live.tab, { dodge: 'The Pendulum', recovery: 'The Haul', speed: 'The Bags' }[tab], 'the page follows the running course'); }
    await p.evaluate(() => { DQ.advanceTime(DQ.act.dur); DQ.ui.render(true); });
    const card = await p.evaluate(() => document.querySelector('#view .illustrated-card.active').textContent.replace(/\s+/g, ' '));
    assert.match(card, /Course record \d+\.\d s/, 'the best time is on the card: ' + card);
    const st = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S, xp0 = S.xp.athletics, rec = S.ath.xp.recovery, out = {}; S.ath.xp.recovery = 0;
      S.xp.athletics = 0; out.low = Q.offlineEff(48 * 3600e3) / 3600e3; out.lowText = Q.offlinePolicy();
      S.xp.athletics = D.XPF[99]; out.high = Q.offlineEff(48 * 3600e3) / 3600e3; out.full = Q.offlineEff(3 * 3600e3) / 3600e3; out.highText = Q.offlinePolicy();
      Q.ui.render(true); out.line = (document.querySelector('#view .ath-stamina') || {}).textContent || ''; S.ath.xp.recovery = D.XPF[99]; out.both = Q.offlineEff(4 * 3600e3) / 3600e3; out.bothText = Q.offlinePolicy(); S.ath.xp.recovery = rec; S.xp.athletics = xp0; Q.ui.render(true); return out; });
    assert.equal(st.both, 4, 'both at 99: four hours away all count'); assert.match(st.bothText, /First 4 hours at full speed/);
    assert.equal(st.low, 9, 'Athleticism 1: nine hours credited'); assert.match(st.lowText, /First 2 hours at full speed/);
    assert.equal(st.high, 9.75, 'Athleticism 99: an hour more at full speed, out of the quarter-speed tail of a 24-hour absence'); assert.equal(st.full, 3, 'three hours away at 99 all count in full');
    assert.match(st.highText, /First 3 hours at full speed/); assert.match(st.line, /Time away at full speed: 3 hours/, 'the page says so: ' + st.line);
    if (process.env.SHOT_DIR) await p.screenshot({ path: require('path').join(process.env.SHOT_DIR, 'athletics-1440x900.png') });
    assert.deepEqual(errors, []); console.log('PASS athletics');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
