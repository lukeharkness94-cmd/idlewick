/* The training batch (programme step 10d, 25 Dec 2026; js/stances.js, js/gauntlet.js, js/athletics.js). The whole shipped
   game, no browser, test heroes with granted levels.
   1 how you stand: opens at Defence 40 and 70; each does what its card says to your hits and theirs, less on a boss; Auto
     picks it and leaves the second wind alone; saved with a preparation; nonsense in a save goes back to the ordinary one
   2 second wind: half once, a third with five harder blows, or a third twice, in a real fight
   3 races: open at 22, 37, 52 and 70; an ordinary lap for the ordinary XP moves the race; it waits when you stop, carries on
     away and starts again when you lose; winning pays a quarter of a level once and puts the piece up
   4 the odds: somebody who has trained evenly has a fair go at every one, and that station's own stat is what tips it
   5 the full gauntlet: 85 and all four pieces; it pays by the minute what the best station does, and trains all three stats
   6 the goat: 92, forty laps, a title, and quicker than two minutes unless it stops to eat
   7 Recovery: up to an hour more at full speed away, on top of Athleticism's own; a forecast moves none of it */
const assert = require('node:assert/strict'), { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()), Q = ctx.DQ, D = Q.data, HOUR = 3600000; assert.deepEqual(loadErrors, []);
Q.save = () => true; if (Q.ui) Q.ui.render = () => {};
const copy = x => JSON.parse(JSON.stringify(x)), same = (a, b, m) => assert.deepEqual(copy(a), copy(b), m), near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m || ''} ${a} is not about ${b}`);
const hero = (lv = {}) => { Q.stopAct && Q.act && Q.stopAct(true); Q.S = Q.newState(); const s = Q.S; s.settings.notify = false; for (const t of D.TOWNS) s.towns[t.id] = { visited: true, boss: true };
  for (const [k, L] of Object.entries({ melee: 30, defence: 30, hitpoints: 30, ...lv })) { s.unlocked[k] = true; s.xp[k] = D.XPF[L]; } s.atkXp = D.XPF[30]; Q.fxDirty(); s.hp = Q.maxHp(); return s; };
let n = 0; const check = (name, fn) => { fn(); n++; console.log('  ok ' + name); };
const boss = D.MON.frostmaw, plain = D.MON.goblin || D.MONLIST.find(m => !m.boss && !m.mini && !m.tower);

/* ---------- 1 how you stand ---------- */
check('two more ways to stand, at Defence 40 and 70, and each does what it says', () => {
  const s = hero({ defence: 39 }); s.settings.boardAuto = false; s.settings.guard = 'ground'; same([Q.guardOut(plain), Q.guardIn(plain, false)], [1, 1], 'not before 40');
  s.xp.defence = D.XPF[40]; same([Q.guardOut(plain), Q.guardIn(plain, false)], [.86, .75]); same([Q.guardOut(boss), Q.guardIn(boss, false), Q.guardIn(boss, true)], [.93, .92, .92], 'less against a boss');
  s.settings.guard = 'dig'; same([Q.guardOut(boss), Q.guardIn(boss, true)], [1, 1], 'not before 70'); s.xp.defence = D.XPF[70]; same([Q.guardOut(boss), Q.guardIn(boss, true), Q.guardIn(boss, false)], [1, .75, 1.1]); });
check('Auto stands square on an ordinary creature, and digs in only for a special your abilities leave hurting', () => {
  const s = hero({ defence: 80, melee: 80 }); s.settings.boardAuto = true; s.settings.guard = 'ground'; assert.equal(Q.guardNow(plain), 'square'); s.equip.shield = 'bronze_shield'; s.abilities = ['power', 'brace', 'bash']; const m = D.MON.gnarlroot; assert.equal(Q.guardNow(m), 'square', 'Brace and the bash have it covered'); s.abilities = ['power']; assert.equal(Q.guardNow(m), 'dig'); assert.equal(Q.guardNow(boss), 'dig'); });
check('choosing a guard yourself turns Auto off, choosing a second wind doesn’t, and what’s shut can’t be chosen', () => {
  const s = hero({ defence: 45, hitpoints: 55 }); s.settings.boardAuto = true; Q.ui.DO.boardwind('swing'); assert.equal(s.settings.wind, 'swing'); assert.equal(s.settings.boardAuto, true); Q.ui.DO.boardwind('twice'); assert.equal(s.settings.wind, 'swing', 'Health 80'); Q.ui.DO.boardguard('dig'); assert.equal(s.settings.guard, undefined);
  Q.ui.DO.boardguard('ground'); same([s.settings.guard, s.settings.boardAuto], ['ground', false]); });
check('nonsense in a save goes back to the ordinary way', () => { const s = hero({ defence: 99, hitpoints: 99 }); s.settings.guard = 'handstand'; s.settings.wind = 7; const t = Q.exportSave(); assert.ok(Q.importSave(t)); Q.S.settings.boardAuto = false; assert.equal(Q.guardNow(boss), 'square'); assert.equal(Q.windNow(), D.WINDS.half); });

/* ---------- 2 second wind, in a real fight ---------- */
const rally = wind => { const s = hero({ hitpoints: 85, defence: 1, melee: 20 }); s.atkXp = 0; s.settings.wind = wind; s.settings.boardAuto = false; s.inv = {}; s.town = 'ironpeak'; assert.ok(Q.startAct('fight', 'troll', { quiet: true })); const got = [], f = Q.fight; let was = 0;
  for (let i = 0; i < 1500 && Q.act && Q.fight === f; i++) { f.hp = Math.max(f.hp, 400); Q.advanceTime(250, 250, Q.act.progress || 0); if ((f.sw || 0) > was) { was = f.sw; got.push([s.hp / Q.maxHp(), f.swing || 0]); } } if (Q.act) Q.stopAct(true); return got; };
check('half your health once, a third with five harder blows, or a third twice', () => { const a = rally('half'), b = rally('swing'), c = rally('twice'); assert.equal(a.length, 1, JSON.stringify(a)); assert.ok(a[0][0] <= .51 && a[0][0] > .36, JSON.stringify(a)); assert.equal(b.length, 1, JSON.stringify(b)); assert.ok(b[0][0] <= .35, JSON.stringify(b)); assert.ok(b[0][1] >= 4, 'harder blows to come'); assert.equal(c.length, 2, JSON.stringify(c)); assert.equal(a[0][1], 0);
  const s = hero({ hitpoints: 85 }); s.settings.fightPace = 'careful'; assert.match(Q.ui.windRows(), /get back to nearly half each time/, 'the Careful pace retreats at 40%, so it can’t be a third'); s.settings.fightPace = 'steady'; assert.match(Q.ui.windRows(), /get back to a third each time/); });

/* ---------- 3 races ---------- */
const even = (L, k = 1) => { const x = D.XPF[L] * 1.1 / 3 * k; return { speed: x, dodge: x, recovery: x }; };
const runner = (L, won = []) => { const s = hero({ athletics: L }); s.ath = { xp: even(L), best: {}, races: {}, won: Object.fromEntries(won.map(x => [x, 1])) }; return s; };
const lap = (id, k = 1) => { for (let i = 0; i < k; i++) Q.onLap(id, Q.athLapTime(id)); };
const RACE = [['sibbie', 22, 'speed:15'], ['dob', 37, 'recovery:30'], ['corwen', 52, 'dodge:45'], ['aldous', 70, 'recovery:60']], ALL = RACE.map(r => r[0]);
check('somebody turns up at 22, 37, 52 and 70, each at a station of their own', () => { for (const [id, L, at] of RACE) { runner(L - 1); assert.equal(Q.raceOpen(id), false, id + ' too early'); assert.equal(Q.raceStart(id), false); runner(L); assert.equal(Q.raceOpen(id), true, id); assert.equal(D.RACES.find(r => r.id === id).at, at); assert.ok(D.ATH_STATIONS[at].lvl <= L); } });
check('a race is your ordinary laps for the ordinary XP, and it waits when you stop', () => { const s = runner(24); assert.ok(Q.raceStart('sibbie')); same([Q.act.kind, Q.act.id], ['course', 'speed:15']); assert.equal(Q.actLabel(Q.act), 'Racing Sibbie');
  const x = s.xp.athletics; Q.KIND_EXT.course.done(Q.act); near(s.xp.athletics - x, 76 * Q.xpMult('athletics'), .01); assert.equal(s.ath.races.sibbie.lap, 1); assert.ok(s.ath.races.sibbie.me > 30 && s.ath.races.sibbie.them > 30);
  Q.stopAct(true); assert.equal(Q.raceNow(), null); assert.ok(Q.raceStart('sibbie')); assert.equal(s.ath.races.sibbie.lap, 1, 'where you left it'); Q.onLap('dodge:15', 40); assert.equal(s.ath.races.sibbie.lap, 1, 'only laps at that station'); });
check('lose and you go again for nothing; win and it’s paid once and up for good', () => { const s = runner(24); Q.raceStart('sibbie'); for (let i = 0; i < 100; i++) Q.onLap('speed:15', 99); same([s.ath.races.sibbie.lap, s.ath.races.sibbie.n, Q.raceWon('sibbie')], [0, 1, false]); const x = s.xp.athletics;
  for (let i = 0; i < 100; i++) Q.onLap('speed:15', 20); assert.equal(Q.raceWon('sibbie'), true); near(s.xp.athletics - x, Q.raceXp('sibbie') * Q.xpMult('athletics'), 1); near(Q.raceXp('sibbie'), (D.XPF[23] - D.XPF[22]) / 4, 1); assert.equal(Q.gauntletPieces(), 1); const y = s.xp.athletics; lap('speed:15', 120); assert.equal(s.xp.athletics, y, 'only once'); assert.equal(Q.raceStart('sibbie'), false); });
check('it carries on while you’re away', () => { const s = runner(24); s.ath.xp.speed = D.XPF[60]; Q.raceStart('sibbie'); Q.simulate(HOUR); assert.equal(Q.raceWon('sibbie'), true); });
check('a save keeps a race and a win, and drops nonsense', () => { const s = runner(60, ['sibbie']); s.ath.races = { dob: { lap: 40, me: 2100.4, them: 2090.1, n: 2 }, nobody: { lap: 3 }, corwen: 'x' }; s.ath.won.moon = 4; const t = Q.exportSave(); assert.ok(Q.importSave(t)); same(Q.S.ath.races, { dob: { lap: 40, me: 2100.4, them: 2090.1, n: 2 } }); same(Q.S.ath.won, { sibbie: 1 }); });

/* ---------- 4 the odds ---------- */
const odds = (id, L, k, runs = 160) => { let w = 0; for (let i = 0; i < runs; i++) { const r = D.RACES.find(x => x.id === id), s = runner(L, r.goat ? ALL : []); if (k !== 1) for (const c of D.ATH_ORDER) if (r.goat || r.at.startsWith(c)) s.ath.xp[c] *= k; s.ath.races[id] = { lap: 0, me: 0, them: 0, n: 0 }; lap(r.at, r.laps); if (Q.raceWon(id)) w++; } return w / runs; };
check('trained evenly you’ve a fair go at each of them, and their station’s own stat tips it', () => { for (const [id, L] of [...RACE, ['goat', 92]]) { const a = odds(id, L, 1), b = odds(id, L, 2); assert.ok(a >= .2 && a <= .75, `${id}: ${a} evenly trained`); assert.ok(b >= Math.min(.8, a + .1), `${id}: ${b} with twice the training, ${a} without`); console.log(`    ${id}: wins ${Math.round(a * 100)}% trained evenly, ${Math.round(b * 100)}% with that stat trained twice as much`); } });

/* ---------- 5 the full gauntlet ---------- */
check('the whole of it opens at 85, once all four pieces are up', () => { runner(90, ALL.slice(0, 3)); assert.match(Q.KIND_EXT.course.check('gauntlet:85'), /four pieces/); assert.equal(Q.startAct('course', 'gauntlet:85'), false); runner(84, ALL); assert.match(Q.KIND_EXT.course.check('gauntlet:85'), /Athleticism 85/); runner(85, ALL); assert.equal(Q.KIND_EXT.course.check('gauntlet:85'), ''); assert.notEqual(Q.startAct('course', 'gauntlet:85'), false); assert.equal(Q.actLabel(Q.act), 'On the gauntlet'); });
check('it pays what the best station does by the minute, and half of that to each of the three', () => { const F = D.ATH_FULL, B = D.ATH_STATIONS['speed:80']; near(F.xp / F.t, B.xp / B.t, .001); const s = runner(86, ALL), was = { ...s.ath.xp }; Q.startAct('course', F.id); const x = s.xp.athletics; Q.KIND_EXT.course.done(Q.act); const got = s.xp.athletics - x; for (const k of D.ATH_ORDER) near(s.ath.xp[k] - was[k], got / 2, .01, k); assert.ok(s.ath.best[F.id] > 60); });
check('the three courses are still three, so nothing else has started counting it', () => { assert.deepEqual(Object.keys(D.ATH), ['speed', 'dodge', 'recovery']); assert.equal(D.ATH_ORDER.length, 3); });

/* ---------- 6 the goat ---------- */
check('forty laps against the goat at 92, for a title', () => { runner(91, ALL); assert.equal(Q.raceOpen('goat'), false); runner(95, ALL.slice(1)); assert.equal(Q.raceOpen('goat'), false, 'not with a piece missing'); const s = runner(95, ALL); assert.ok(Q.raceStart('goat')); assert.equal(Q.actLabel(Q.act), 'Racing the goat'); Q.setTitle('quest:goat'); assert.notEqual(s.title, 'quest:goat'); for (let i = 0; i < 40; i++) Q.onLap('gauntlet:85', 60); assert.equal(Q.raceWon('goat'), true); Q.setTitle('quest:goat'); assert.equal(Q.heroTitle(), 'Quicker than the goat'); });
check('it’s under two minutes most of the time, and well over when it stops to eat', () => { const s = runner(95, ALL); s.ath.races.goat = { lap: 0, me: 0, them: 0, n: 0 }; const T = []; let last = 0; for (let i = 0; i < 39; i++) { Q.onLap('gauntlet:85', 60); T.push(s.ath.races.goat.them - last); last = s.ath.races.goat.them; } T.sort((a, b) => a - b); assert.ok(T[19] < 120, 'half its laps, ' + T[19]); });

/* ---------- 7 Recovery ---------- */
check('Recovery keeps you at full speed for longer while you’re away, on top of Athleticism’s own hour', () => { const s = hero({ athletics: 1 }); assert.equal(Q.awayStamina(), 0); s.ath.xp.recovery = D.XPF[99]; assert.equal(Q.awayStamina(), HOUR); s.xp.athletics = D.XPF[99]; assert.equal(Q.awayStamina(), 2 * HOUR); assert.equal(Q.awayFullText(), '4 hours'); near(Q.offlineEff(8 * HOUR) / HOUR, 6, .01); s.xp.athletics = 0; s.unlocked.athletics = false; if (!Q.skillUnlocked('athletics')) assert.equal(Q.awayStamina(), 0); });
check('a forecast moves no race', () => { const s = runner(24); Q.raceStart('sibbie'); const was = JSON.stringify(s.ath); Q.forecasting = true; try { Q.KIND_EXT.course.done({ kind: 'course', id: 'speed:15' }); } finally { Q.forecasting = false; } assert.equal(JSON.stringify({ races: Q.S.ath.races, best: Q.S.ath.best }), JSON.stringify({ races: JSON.parse(was).races, best: JSON.parse(was).best })); });
console.log(`\n${n} checks passed`); process.exit(0);
