/* Idlewick: the full gauntlet (programme step 10d; owner, 25 Dec 2026: "Race people"; tests/gauntlet.cjs). From Athleticism 22
   somebody turns up to race you at a station of their own, a hundred laps each: Fletcher Sibbie on the sand bag, Dob on the
   millstone at 37, Corwen under the twin logs at 52 and Brother Aldous on the cracked bell at 70. Win and they build you a
   piece of a gauntlet. At 85, with all four pieces up, Marro lets you run the whole of it, and a lap of that trains Speed,
   Dodge and Recovery together. At 92 there's the goat.

   A race is your ordinary laps at that station, for the ordinary XP, with both times kept as you go. It carries on while
   you're away and waits for you if you stop. Lose and you go again, for nothing. Both times are rolled with the game's
   dice, theirs like somebody's with `stat` in the stat that station trains, so training it is what wins. Saved in
   S.ath.races { id: { lap, me, them, n } } and S.ath.won { id: seconds in front }; nothing in a forecast.
   The pieces and the hero getting over them are drawn in js/hand_gauntlet_1.js. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.depthSys || !D.ATH || !D.ATH_FULL) return;
const FULL = D.ATH_FULL.id, LAPS = 100;
/* somebody who has trained all three evenly wins about one race in three, and four in five or better with that station's
   own stat trained twice as much (tests/training-skills.cjs) */
const R = D.RACES = [
  { id: 'sibbie', who: 'sibbie', short: 'Sibbie', n: 'Fletcher Sibbie', lvl: 22, at: 'speed:15', stat: 17, laps: LAPS, piece: 'wall', name: 'Climbing wall',
    ask: 'I’ve got four pennies says I can do a hundred laps on your sand bag before you can. If I lose I’ll build you a climbing wall. I’ve got the wood already, and I’ve got more arrows than… oh, good shot! Sorry. Are you on?',
    won: 'That’s four pennies I owe you, and I’d told Tam I’d win, so I owe Tam a pie as well. Your wall’s up! I ran out of pegs, so it’s arrows you’re standing on. One went in a bit high. Leave that one.',
    lost: 'Ha! That’s mine. Go again? I’ll give you the same odds.' },
  { id: 'dob', who: 'kael', short: 'Dob', n: 'Dob the smith', lvl: 37, at: 'recovery:30', stat: 30, laps: LAPS, piece: 'bars', name: 'Iron bars',
    ask: 'I’ve come up here for the cold. It’s lovely, isn’t it? Race me on the millstone, a hundred hauls each. I’ve had all the water in your bucket, so I’m ready when you are. If you win, I’ll make you some iron bars to swing on.',
    won: 'You beat me fair and square! I’ve put your bars up. The fourth one’s bent, because I had a go on it. Mind yourself, they’re still warm. Is there any more water?',
    lost: 'Got you! Have a drink and we’ll go again. Actually, I’ve had the drink.' },
  { id: 'corwen', who: 'corwen', short: 'Corwen', n: 'Fencing-master Corwen', lvl: 52, at: 'dodge:45', stat: 42, laps: LAPS, piece: 'beam', name: 'Balance beam',
    ask: 'I am told that you are quick under the twin logs. I have been watching, and your left foot is not. Shall we do a hundred laps each? If you win I shall put up a beam for you to walk along, because you need one.',
    won: 'I was behind at the end, so the race is yours. Well done. The beam is up, and I have chalked my own footprints on it. Please put your feet where I put mine.',
    lost: 'That one was mine. Your left foot was late four times. Shall we begin again?' },
  { id: 'aldous', who: 'aldous', short: 'Aldous', n: 'Brother Aldous', lvl: 70, at: 'recovery:60', stat: 58, laps: LAPS, piece: 'steps', name: 'Stone steps',
    ask: 'It’s four hundred steps down from the monastery, and I’ve done them twice today because I forgot my lunch. It’s pea soup. Will you race me on the cracked bell? A hundred hauls. If you win… hang on… if you win I’ll bring you some of our steps. We’ve got plenty.',
    won: 'Oh, well done. Give me a minute. I’ve brought your steps down one at a time, and I had my lunch on the top one when they were finished. I’ve left the basket up there. I’m not going back for it.',
    lost: 'Did I win? Did I really? Oh, I need to sit down. We can go again in a minute.' },
  { id: 'goat', who: 'marro', short: 'The goat', n: 'Coach Marro', lvl: 92, at: FULL, stat: 77, laps: 40, goat: true,
    ask: 'A goat got loose up here and did this whole gauntlet in under two minutes! The garrison saw it! Well, it’s back! It’s been in my office and it’s eaten the register! Forty laps, you and the goat! I’m holding the glass! Go!',
    won: 'You’ve beaten the goat! I’ve rubbed its time off the slate and put yours up! It isn’t bothered! It’s on the top step with your lunch! It lives here now!',
    lost: 'The goat wins! The garrison’s cheering for the goat! Again!' }];
const by = id => R.find(r => r.id === id), row = r => D.ATH_STATIONS[r.at], PIECES = R.filter(r => r.piece), rec = v => v && typeof v === 'object' && !Array.isArray(v);
const Z = () => { const a = S().ath; if (!rec(a.races)) a.races = {}; if (!rec(a.won)) a.won = {}; return a; };
(Q.saveChecks = Q.saveChecks || []).push(st => { const a = st && st.ath; if (!rec(a)) return; const num = v => (Number.isFinite(v) && v > 0 ? v : 0), races = {}, won = {};
  if (rec(a.races)) for (const r of R) { const x = a.races[r.id]; if (rec(x)) races[r.id] = { lap: Math.min(r.laps - 1, Math.floor(num(x.lap))), me: num(x.me), them: num(x.them), n: Math.floor(num(x.n)) }; }
  if (rec(a.won)) for (const r of R) if (Number.isFinite(a.won[r.id])) { won[r.id] = num(a.won[r.id]); delete races[r.id]; }
  for (const [k, v] of [['races', races], ['won', won]]) if (Object.keys(v).length) a[k] = v; else delete a[k]; }); /* nobody raced, nothing kept */
Q.raceOpen = id => { const r = by(id); return !!r && !!S() && Q.skillUnlocked('athletics') && Q.depthSys('athletics', 'race') && Q.lvl('athletics') >= r.lvl && (!r.goat || Q.gauntletUp()); };
Q.raceWon = id => !!S() && !!rec(S().ath) && !!rec(S().ath.won) && id in S().ath.won;
Q.gauntletPieces = () => PIECES.filter(r => Q.raceWon(r.id)).length;
Q.gauntletUp = () => Q.gauntletPieces() === PIECES.length;
/* a new hero, or a script that stops here, can't run what isn't built */
{ const c0 = Q.KIND_EXT.course.check; Q.KIND_EXT.course.check = id => c0(id) || (id === FULL && !Q.gauntletUp() ? 'All four pieces have to be up first' : ''); }
const running = r => !!Q.act && Q.act.kind === 'course' && Q.act.id === r.at;
/* the one being run now, or null */
Q.raceNow = () => (S() ? R.find(r => running(r) && Z().races[r.id]) || null : null);
/* one of their laps. The goat's quicker than anybody until it stops to eat something, about one lap in eight */
const theirs = r => { const p = row(r).par * (1 - .0025 * (r.stat - 1)); if (!r.goat) return Math.round(p * Q.rnd(920, 1080) / 100) / 10; return Math.round(p * .93 * (Q.rnd(1, 8) === 1 ? 1.6 : 1) * Q.rnd(880, 1120) / 100) / 10; };
const tenth = v => Math.round(v * 10) / 10, secs = v => tenth(v).toFixed(1) + '\u00a0s';
/* what somebody's lap usually takes, by Marro's glass */
Q.raceUsual = (id, me) => { const r = by(id), c = D.ATH_STATIONS[r.at]; return tenth(c.par * (1 - .0025 * ((me ? (c.full ? Q.athAverage() : Q.athLvl(c.course)) : r.stat) - 1))); };
/* a quarter of the level it opens at */
Q.raceXp = id => { const l = by(id).lvl; return Math.round((D.XPF[l + 1] - D.XPF[l]) / 4); };
const over = (r, s) => { const z = Z(), gap = tenth(Math.abs(s.me - s.them));
  if (s.me > s.them) { z.races[r.id] = { lap: 0, me: 0, them: 0, n: s.n + 1 }; ST.say(`${r.short} won by ${secs(gap)}. You’re going again.`, 'info'); return; }
  z.won[r.id] = gap; delete z.races[r.id]; Q.addXp('athletics', Q.raceXp(r.id));
  ST.say(`You beat ${r.goat ? 'the goat' : r.short} by ${secs(gap)}.`, 'quest');
  ST.note({ kind: 'unlock', key: 'race:' + r.id, icon: 'athletics', col: D.SK.athletics.col, title: r.goat ? 'You beat the goat' : `You beat ${r.short}`, text: r.goat ? 'Your time’s on the slate now, and the goat’s on your steps.' : `Your ${r.name.toLowerCase()}’s up on the gauntlet.`, action: { label: 'Have a look', fn: () => go(r.id) } });
  Q.emit && Q.emit('race', { id: r.id }); if (!Q.sim.on && UI.renderHud) UI.renderHud(); /* you carry on at the station, and the Now card says that */ };
{ const l0 = Q.onLap; Q.onLap = (id, t) => { l0(id, t); const r = R.find(x => x.at === id), s = r && Z().races[r.id]; if (!s || Q.raceWon(r.id)) return; s.lap++; s.me = tenth(s.me + t); s.them = tenth(s.them + theirs(r)); if (s.lap >= r.laps) over(r, s); }; }
/* start it, or go back to one that's waiting */
Q.raceStart = id => { const r = by(id); if (!r || Q.forecasting || !Q.raceOpen(id) || Q.raceWon(id)) return false; const z = Z(), fresh = !z.races[id]; if (fresh) z.races[id] = { lap: 0, me: 0, them: 0, n: 0 }; if (!Q.startAct('course', r.at)) { if (fresh) delete z.races[id]; return false; } Q.depthUse && Q.depthUse('athletics', 'race'); Q.save && Q.save(false); return true; };
/* the Now card names who you're racing */
{ const n0 = UI.DO && UI.DO.nowactivity; if (n0) UI.DO.nowactivity = (...x) => { const r = Q.raceNow(), full = Q.act && Q.act.id === FULL; return r || full ? go(r && !r.goat ? r.id : 'slate') : n0(...x); }; }
{ const l0 = Q.KIND_EXT.course.label; Q.KIND_EXT.course.label = a => { const r = a && Q.act === a && Q.raceNow(); return r ? `Racing ${r.goat ? 'the goat' : r.short}` : l0(a); }; }
if (D.QUEST_TITLES && Q.questTitleEarned) { D.QUEST_TITLES.goat = 'Quicker than the goat'; const e0 = Q.questTitleEarned; Q.questTitleEarned = id => (id === 'goat' ? Q.raceWon('goat') : e0(id)); }

/* ---------- the page: a second tab on Athleticism ---------- */
let go = () => {};
if (!UI.V || !UI.V.athletics || typeof document === 'undefined' || !ST.tab) return;
const esc = Q.esc, A = Q.pixelArt, ART = () => A && A.GAUNTLET, ico = n => (Q.ico ? Q.ico(n) : '');
/* where each stands: the middle of its piece, as a share of the frame, so a wider frame has longer runs between them */
const X = { wall: .097, bars: .309, beam: .555, steps: .785, slate: .944 }, UP = 50;
const SPOTS = [...PIECES.map(r => r.id), 'slate'];
const sel = () => { const v = UI.tab.gauntAt; if (SPOTS.includes(v)) return v; const now = Q.raceNow(); if (now) return now.goat ? 'slate' : now.id; const r = PIECES.find(x => Q.raceOpen(x.id) && !Q.raceWon(x.id)); return r ? r.id : 'slate'; };
go = id => { UI.tab.gauntAt = by(id) && by(id).goat ? 'slate' : id; ST.go('athletics'); };
const metBefore = r => !Q.folkMet || Q.folkMet().some(f => f.id === r.who) || (r.who === 'marro' && Q.raceWon('sibbie')), hello = r => (!metBefore(r) && D.FOLK_HELLO && D.FOLK_HELLO[r.who] ? D.FOLK_HELLO[r.who] + ' ' : '');
const askOf = r => hello(r) + r.ask;
const gap = (r, s) => { const d = tenth(s.them - s.me), who = r.short; return !s.lap ? 'You’re both on the line.' : d === 0 ? 'You’re dead level.' : d > 0 ? `You’re ${secs(d)} in front.` : `${who}’s ${secs(-d)} in front.`; };
const say = r => { const s = Z().races[r.id]; return s ? `Lap ${Math.min(r.laps, s.lap + 1)} of ${r.laps}. ${gap(r, s)}` : ''; };
const put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
UI.B = UI.B || {};
UI.B.gtsay = (el, id) => { const r = by(id); if (r && S()) put(el, say(r)); };
UI.B.gtbest = el => put(el, Q.athBest(FULL) ? secs(Q.athBest(FULL)) : 'Not run');
/* both heads along their lane. A second or two is nothing in a hundred laps, so the gap is drawn wider than it is */
UI.B.gtlane = (el, a) => { const [id, k] = String(a).split('/'), r = by(id), s = r && Z().races[id]; if (!s) return; const mine = Math.min(1, (s.lap + (running(r) ? Q.workFrac() : 0)) / r.laps), lead = s.lap ? Math.max(-.09, Math.min(.09, (s.me - s.them) / row(r).par * .06)) : 0, f = Math.max(0, Math.min(1, k === 'me' ? mine : mine + lead)), v = (f * 100).toFixed(1) + '%'; if (el.style.left !== v) el.style.left = v; };
const face = (r, size) => { const g = r.goat && ART() && ART().goatFace(); return g ? ST.img(g.url, g.w, g.h) : Q.folkPortrait ? Q.folkPortrait(r.n, size) : ''; };
const mine = () => { const u = Q.heroBustUrl && Q.heroBustUrl(S().look); return u ? `<img class="px" src="${u}" width="48" height="48" alt="" draggable="false">` : ''; };
const strip = r => { const lane = (k, pic, name) => `<div class="gt-lane"><b>${esc(name)}</b><span class="gt-track"><i data-b="gtlane:${r.id}/${k}">${pic}</i></span></div>`;
  return `<div class="gt-strip" role="group" aria-label="The race"><p class="stand-left" data-b="gtsay:${r.id}">${esc(say(r))}</p>${lane('me', mine(), 'You')}${lane('them', face(r, 48), r.short)}</div>`; };
const sceneHtml = () => { const a = ART(), b = a.scene(), cur = sel(), goatUp = Q.raceWon('goat');
  const spots = PIECES.map(r => { const up = Q.raceWon(r.id), open = Q.raceOpen(r.id), im = up || open ? a.piece(r.piece === 'steps' && goatUp ? 'stepsgoat' : r.piece) : null, s = Z().races[r.id];
    return ST.spot({ act: 'gauntpick', i: r.id, at: `left:${(X[r.piece] * 100).toFixed(2)}%;bottom:${UP}px`, pic: im ? ST.img(im.url, im.w, im.h, up ? '' : 'gt-ghost') + (r.piece === 'steps' && goatUp ? goatOnTop() : '') : '', sign: !open && !up ? '???' : r.name, sub: up ? `${r.short}’s` : open ? (s ? `Racing ${r.short}` : `Beat ${r.short}`) : `Level ${r.lvl}`, lock: !up && !open, on: cur === r.id, cls: 'gt-spot', name: up ? `${r.name}, built by ${r.n}` : open ? `${r.name}: beat ${r.n} to win this piece` : `Opens at Athleticism ${r.lvl}` }); });
  const im = a.piece('slate'); spots.push(ST.spot({ act: 'gauntpick', i: 'slate', at: `left:${(X.slate * 100).toFixed(2)}%;bottom:${UP}px`, pic: ST.img(im.url, im.w, im.h), sign: 'The slate', sub: Q.gauntletUp() && Q.lvl('athletics') >= D.ATH_FULL.lvl ? (Q.athBest(FULL) ? secs(Q.athBest(FULL)) : 'Not run') : `Level ${D.ATH_FULL.lvl}`, bind: Q.gauntletUp() && Q.lvl('athletics') >= D.ATH_FULL.lvl ? 'gtbest' : '', on: cur === 'slate', cls: 'gt-spot gt-slate', name: 'Coach Marro’s slate: the full gauntlet' }));
  const run = Q.act && Q.act.kind === 'course' && Q.act.id === FULL, goat = run && Z().races.goat && a.goat();
  return ST.scene({ id: 'gaunt', url: b.url, w: b.w, h: b.h, spots, extra: run ? `<span class="gt-run" aria-hidden="true"><img class="px gt-hero" alt="" draggable="false">${goat ? `<img class="px gt-goat" src="${goat.url}" width="${goat.w}" height="${goat.h}" alt="" draggable="false">` : ''}</span>` : '' }); };
const goatOnTop = () => { const g = ART().goat(); return g ? ST.img(g.url, g.w, g.h, 'gt-top') : ''; };
const stop = '<button class="btn stop" data-do="stop">Stop</button>', stat = r => { const c = row(r); return c.full ? '' : D.ATH[c.course].stat; };
const raceSide = r => { const won = Q.raceWon(r.id), open = Q.raceOpen(r.id), s = Z().races[r.id], c = row(r), on = running(r) && !!s;
  if (!won && !open) return `<h2>Not yet</h2><p class="stand-say">Somebody will want to race you at Athleticism ${r.lvl}.</p>`;
  const words = won ? r.won : s && s.n && s.lap < 10 ? r.lost : askOf(r);
  const who = `<div class="gt-who">${Q.folkPortrait ? Q.folkPortrait(r.n, 64) : ''}<div><b>${esc(r.n)}</b><p class="stand-say">“${esc(words)}”</p></div></div>`;
  if (won) return `<h2>${esc(r.name)}</h2>${who}<p class="stand-left">You won by ${secs(S().ath.won[r.id])}.</p>`;
  const mins = Math.round(c.t * r.laps / 60000), k = stat(r);
  return `<h2>${on ? 'Racing' : 'Race'} ${esc(r.short)}</h2>${who}<p class="gt-facts">${r.laps} laps on the ${esc(c.name.toLowerCase())}, about ${mins} minutes. ${esc(r.short)} usually takes ${secs(Q.raceUsual(r.id))} a lap by Marro’s glass, and you take ${secs(Q.raceUsual(r.id, true))}. More ${k} makes you quicker.</p>${s && !on ? `<p class="stand-left">${esc(say(r))}</p>` : ''}<div class="stand-do">${on ? stop + '<span class="stand-note">The race carries on while you’re away. Lose and you go again.</span>' : `<button class="btn primary" data-do="gauntrace" data-a="${r.id}">${s ? 'Carry on the race' : `Race ${esc(r.short)}`}</button>`}</div>`; };
const slateSide = () => { const F = D.ATH_FULL, L = Q.lvl('athletics'), n = Q.gauntletPieces(), run = Q.act && Q.act.kind === 'course' && Q.act.id === FULL, goat = by('goat'), racing = run && Z().races.goat, open = Q.raceOpen('goat'), won = Q.raceWon('goat'), waiting = Z().races.goat;
  const who = t => `<div class="gt-who">${Q.folkPortrait ? Q.folkPortrait('Coach Marro', 64) : ''}<div><b>Coach Marro</b><p class="stand-say">“${esc(t)}”</p></div></div>`, hi = hello({ who: 'marro' });
  if (L < F.lvl || !Q.gauntletUp()) return `<h2>The full gauntlet</h2>${who(hi + (n < 4 ? 'I want this field full! Beat people at their own stations and they’ll build you a piece each! When it’s all up, you run the lot in one go!' : 'It’s all up! Look at it! Now get fitter, and you can run the lot in one go!'))}<ul class="gt-need"><li class="${n >= 4 ? 'ok' : ''}"><span>Pieces up</span><b>${n} / 4</b></li><li class="${L >= F.lvl ? 'ok' : ''}"><span>Athleticism</span><b>${L} / ${F.lvl}</b></li></ul>`;
  const words = open && !won ? (waiting && waiting.n && waiting.lap < 5 ? goat.lost : askOf(goat)) : won ? goat.won : hi + 'Up the wall, along the bars, over the beam, up the steps and off the end! All of it, no stopping! Every lap trains the lot!';
  const xp = F.xp * Q.xpMult('athletics'), facts = `<p class="gt-facts">${Math.round(xp).toLocaleString('en-GB')} XP a lap, and half that to each of Speed, Dodge and Recovery. ${Q.athBest(FULL) ? `Your best is ${secs(Q.athBest(FULL))}.` : `Par is ${secs(F.par)}.`}</p>`;
  const title = won ? `<button class="btn" data-do="gaunttitle">${S().title === 'quest:goat' ? 'Take the title off' : 'Wear “Quicker than the goat”'}</button>` : '';
  return `<h2>The full gauntlet</h2>${who(words)}${facts}<div class="stand-do">${run ? stop + (racing ? '<span class="stand-note">The race carries on while you’re away. Lose and you go again.</span>' : '') : open && !won ? `<button class="btn primary" data-do="gauntrace" data-a="goat">${waiting ? 'Carry on the race' : 'Race the goat'}</button>` : `<button class="btn primary" data-do="gauntrun">Run the full gauntlet</button>`}${title}</div>`; };
ST.tab({ skill: 'athletics', id: 'gauntlet', sys: 'race', label: 'The gauntlet', icon: 'flag', first: ['Courses', 'athletics'], page: () => { if (!ART()) return ''; const at = sel(), r = by(at), now = Q.raceNow();
  return ST.page({ id: 'gaunt', title: 'The gauntlet', line: Q.gauntletUp() ? 'The wall, the bars, the beam and the steps, all in one go.' : 'Beat somebody at their own station and they build you a piece of it.', scene: sceneHtml(), foot: now ? strip(now) : '', side: r ? raceSide(r) : slateSide() }); } });
{ const v0 = UI.V.athletics; UI.V.athletics = () => ST.wrap('athletics', v0); }
Object.assign(UI.DO, {
  gauntpick: i => { UI.tab.gauntAt = i; Q.sfx && Q.sfx('tab'); UI.render(false); },
  gauntrace: id => { if (Q.raceStart(id)) { UI.tab.gauntAt = by(id).goat ? 'slate' : id; UI.render(false); } },
  gauntrun: () => { if (Q.startAct('course', FULL)) UI.render(false); },
  gaunttitle: () => { const t = 'quest:goat', before = S().title; if (!Q.raceWon('goat')) return; Q.setTitle(before === t ? null : t); if (Q.save && Q.save() === false) S().title = before; UI.renderHud && UI.renderHud(); UI.render(false); } });
/* the courses page says so at the station itself, in one line that opens the race */
UI.raceLine = id => { const r = R.find(x => x.at === id); if (!r || r.goat || Q.raceWon(r.id) || !Q.raceOpen(r.id)) return ''; const s = Z().races[r.id]; return `<button class="btn sm gt-line" data-do="gauntgo" data-a="${r.id}">${s ? `<span data-b="gtsay:${r.id}">${esc(say(r))}</span>` : `${esc(r.short)} wants to race you here`}</button>`; };
UI.DO.gauntgo = id => go(id);
{ const f0 = UI.focusCourse; UI.focusCourse = id => (id === FULL ? go('slate') : f0(id)); }
Q.on && Q.on('race', () => { if (UI.view === 'athletics') UI.render(false); });

/* ---------- running it: the hero over each piece as the lap goes, and the goat along the same way ---------- */
/* [pose, from x, from y, to x, to y, share of the lap]; x across the frame and y over the ground, in page pixels */
const way = W => { const c = k => X[k] * W, w = c('wall'), b = c('bars'), m = c('beam'), s = c('steps'), P = [], add = (...a) => P.push(a);
  add('run', -50, 0, w - 26, 0, 8); add('climb', w - 26, 0, w - 26, 142, 14); add('run', w - 26, 142, w + 14, 160, 3); add('drop', w + 14, 160, w + 62, 0, 4);
  add('run', w + 62, 0, b - 70, 0, 5); add('hop', b - 70, 0, b - 62, 16, 1); add('hang', b - 62, 16, b + 62, 16, 15); add('drop', b + 62, 16, b + 84, 0, 2);
  add('hop', b + 84, 0, m - 76, 64, 4); add('wobble', m - 76, 64, m + 74, 66, 15); add('drop', m + 74, 66, m + 100, 0, 3);
  add('run', m + 100, 0, s - 74, 0, 3); for (let i = 0; i < 5; i++) add('hop', s - 74 + i * 12, i * 18, s - 62 + i * 12, 18 + i * 18, 2); add('run', s - 14, 90, s + 14, 90, 2); add('drop', s + 14, 90, s + 82, 0, 5); add('run', s + 82, 0, W + 50, 0, 7);
  const T = P.reduce((t, p) => t + p[5], 0); let at = 0; for (const p of P) { p.push(at); at += p[5] / T; p.push(at); } return P; };
Q.gauntletAt = (f, W) => { const P = way(W), p = P.find(x => f <= x[7]) || P[P.length - 1], k = Math.max(0, Math.min(1, (f - p[6]) / (p[7] - p[6] || 1))), x = p[1] + (p[3] - p[1]) * k, y = p[2] + (p[4] - p[2]) * k + (p[0] === 'hop' ? Math.sin(k * Math.PI) * 14 : p[0] === 'drop' ? Math.sin(k * Math.PI) * 10 : 0); return { pose: p[0], x, y, k }; };
const calm = () => document.documentElement.classList.contains('calm') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const SHOW = { run: 'run', hop: 'run', drop: 'wobble', climb: 'climb', hang: 'hang', wobble: 'wobble' };
let live = false; const shown = {};
const frame = () => { const box = document.querySelector('#view .gt-run'), act = Q.act; if (!box || !box.isConnected || !act || act.id !== FULL) { live = false; return false; }
  const a = ART(), W = box.parentElement.clientWidth, still = calm(), f = still ? .985 : Q.workFrac(act), p = still ? { pose: 'run', x: X.slate * W - 66, y: 0 } : Q.gauntletAt(f, W), n = p.pose === 'climb' ? Math.floor(p.y / 20) % 2 : p.pose === 'hang' ? Math.floor(p.x / 19) % 2 : still ? 1 : Math.floor(Math.abs(p.x) / (p.pose === 'wobble' ? 14 : 16)) % 4;
  const im = a.hero(SHOW[p.pose], n), el = box.querySelector('.gt-hero'); if (im && shown.hero !== im.url || !el.src) { el.src = im.url; el.width = im.w; el.height = im.h; shown.hero = im.url; }
  el.style.transform = `translate(${Math.round(p.x - a.runner.x)}px,${-Math.round(p.y)}px)`;
  const g = box.querySelector('.gt-goat'), s = Z().races.goat; if (g) { const lead = s ? Math.max(-.12, Math.min(.12, (s.me - s.them) / 150 * .1)) : 0, gf = Math.max(.001, Math.min(.999, f + lead + (still ? -.1 : .03 * Math.sin(f * 9)))), q = Q.gauntletAt(gf, W), up = q.pose === 'hang' ? 130 : q.y; g.style.transform = `translate(${Math.round(q.x - g.width / 2)}px,${-Math.round(up + (still ? 0 : Math.abs(Math.sin(q.x / 13)) * 7))}px)`; }
  if (still) { live = false; return false; } };
const wake = () => { if (live || !document.querySelector('#view .gt-run')) return; live = true; shown.hero = null; Q.frame.add(frame); };
{ const r0 = UI.render; UI.render = (...a) => { const out = r0(...a); if (UI.view === 'athletics') wake(); return out; }; }
})();
