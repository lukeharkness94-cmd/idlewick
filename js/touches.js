/* Idlewick: nice little touches. Small, quiet details layered onto the existing scenes and systems, never new menus
   or notifications: villagers return to restored places, the light follows your clock, each region has its weather,
   your weapon and companion keep you company while you work, the journal keeps small memories, villagers leave notes
   and nod at your title, unique finds sparkle, and boss specials are telegraphed. Motion is CSS (time-based) and is
   switched off by Reduce effects and reduced-motion settings. Loaded after journal.js, before pixel_runtime.js. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { esc, ico, fmt } = DQ;
const S = () => DQ.S;
const hash = str => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const dayKey = () => new Date().toDateString();

/* ---------- 2. time of day, from the player's own clock ---------- */
DQ.timeOfDay = (h = new Date().getHours()) => h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 18 ? 'day' : h >= 18 && h < 21 ? 'dusk' : 'night';
const syncTod = () => { if (document.body && document.body.dataset) document.body.dataset.tod = DQ.timeOfDay(); };
syncTod(); setInterval(syncTod, 5 * 60000);

/* ---------- 3. weather by region ---------- */
const WEATHER = { willowbrook: 'pollen', mossbarrow: 'leaves', saltmere: 'rain', ironpeak: 'snow', gloomfen: 'mist', emberfall: 'embers', skyreach: 'wind', hollow: 'motes' };
const weatherHtml = town => {
  const w = WEATHER[town]; if (!w) return '';
  const n = w === 'mist' ? 5 : w === 'rain' ? 22 : 14;
  return `<span class="weather w-${w}" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const r = hash(town + i), r2 = hash(i + town + 'b'); return `<i style="--x:${Math.round(r * 100)}%;--d:${(2 + r2 * 4).toFixed(2)}s;--t:-${(r * 6).toFixed(2)}s;--s:${(.6 + r2 * .8).toFixed(2)}"></i>`; }).join('')}</span>`;
};

/* ---------- 1. (retired 27 Nov 2026) villagers used to stand in the activity scenes once a town was restored; the owner's
   rule is that activity backdrops have no bystanders, and townsfolk now walk the Home and Village scenes instead
   (js/town_walkers.js) ---------- */

/* ---------- 5. your companion keeps you company (work scenes show your tool, never your weapon) ---------- */
const petHtml = () => { const p = S().pets.active && D.PET[S().pets.active]; return p ? `<span class="scene-pet ${['fish', 'ghost', 'bird'].includes(p.spr) ? 'floats' : ''}" aria-hidden="true">${DQ.petSprite(p, 64)}</span>` : ''; };
const trick0 = DQ.trickNote;
if (trick0) DQ.trickNote = (text, where) => { trick0(text, where); const pet = !(DQ.sim && DQ.sim.on) && !DQ.forecasting && document.querySelector('.scene-pet'); if (pet) { pet.classList.remove('hop'); void pet.offsetWidth; pet.classList.add('hop'); } };

/* layered onto every render: work scenes and the arena */
const render0 = UI.render;
UI.render = fresh => {
  render0(fresh);
  const town = S().town, scene = document.querySelector('.activity-scene');
  /* work scenes take the town's own weather and hour from js/work_scenes.js (28 Nov 2026); the companion still keeps you company */
  if (scene && !scene.dataset.touched) { scene.dataset.touched = '1'; if (scene.querySelector('.scene-worker')) scene.insertAdjacentHTML('beforeend', petHtml()); }
  const arena = document.querySelector('.encounter-arena');
  if (arena && !arena.querySelector('.weather')) arena.insertAdjacentHTML('afterbegin', '<span class="tod-tint" aria-hidden="true"></span>' + weatherHtml(town));
  /* 7. a fresh unique glows in the pack until you have looked at it */
  if (S().freshUnique && UI.view === 'character') { const id = S().freshUnique; setTimeout(() => { if (S().freshUnique === id && UI.view === 'character') S().freshUnique = null; }, 4000); }
  /* 11. a cosy home at night: now the hearth and the living town show the hour themselves (js/hearth.js,
     js/town_life.js, 27 Nov 2026), so the old night card no longer stacks above Home */
};
const pack0 = UI.packGrid;
if (pack0) UI.packGrid = () => { const h = pack0(), id = S().freshUnique; return id ? h.replace(`data-a="${id}" data-b="pack"`, `data-a="${id}" data-b="pack" data-fresh="1"`) : h; };

/* ---------- 11. the night-time home ---------- */
const nightHtml = () => {
  const owned = S().house && S().house.owned, act = DQ.act ? DQ.actLabel().toLowerCase() : '';
  return `<section class="panel night-home" aria-label="Night">${owned && DQ.cottageArt ? `<span class="nh-art">${DQ.cottageArt(2)}<i class="nh-glow"></i></span>` : `<span class="nh-art nh-fire">${ico('fire')}</span>`}<div><span class="k">Night in ${esc(D.TOWN[S().town].name)}</span><p>${owned ? `The cottage windows glow. ${esc(S().name)} rests by the fire` : `${esc(S().name)} warms their hands at the inn’s hearth`}${act ? `, while the night shift carries on ${esc(act)}` : ''}.</p></div></section>`;
};

/* ---------- 8. boss tells: a warning beat before the special, a nudge when it lands ---------- */
DQ.on('bossTell', (m, next) => { const foe = document.getElementById('av-foe'); if (!foe) return; foe.classList.toggle('tell', !!next); });
// Boss impacts use the existing fighter recoil, damage numbers and special tell. Keep the arena still.

/* ---------- 9. villagers notice your title (once each) ---------- */
DQ.titleNod = q => {
  const t = DQ.heroTitle && DQ.heroTitle(); if (!t || !q || !q.giver) return '';
  const nods = S().nods = S().nods || {}; if (nods[q.giver]) return ''; nods[q.giver] = t;
  return `${q.giver} looks at you again. “${t}, is it? I’d heard.” `;
};

/* ---------- 10. a note left on the door ---------- */
const NOTES = {
  willowbrook: [['Mabel', 'Saved you a pie, it’s on the sill, eat it tonight. Don’t tell Orrin, he’s had his.'], ['Elder Peg', 'The well’s running lovely today, pet. I thought you’d want to know.'], ['Sergeant Orrin', 'Goblins sighted: none. I do not like it. Call in when convenient.']],
  mossbarrow: [['Granny Bramble', 'Double yolks three days running, dear. It might not be you.'], ['Granny Bramble', 'You left mud on my step, dear, so I’ve done your boots.']],
  saltmere: [['Harbourmaster Ilsa', '12.40, gull took my sandwich. Not for the log. I thought you’d laugh.'], ['Harbourmaster Ilsa', 'Tide times are pinned by your door. Spring tide Thursday. Move your boots.']],
  ironpeak: [['Captain Hrod', 'Snow on the pass, light wind. There is a scarf in the gatehouse for you. It is the grey one.'], ['Foreman Dunmore', 'There’s copper on the lower level, and I’ve kept you a bucket. Nearly a full one.']],
  gloomfen: [['Nan Poole', 'A quiet night, love. Everybody stayed where they were.']],
  emberfall: [['Dob the smith', 'The forge is warm if you want to dry your socks. Don’t put them where I put mine.']],
  skyreach: [['Abbot Tull', 'The chimes went by themselves at dawn. Did you hear them, all that way off?']],
  hollow: [['The Last Herald', 'You were here, or you will be. I’ve left the lamp on for whichever it is.']]
};
/* now and then, after four hours or more, a neighbour (or the boss you beat here) has left a word: Welcome Back shows it
   (js/welcome.js) */
DQ.doorNote = gap => {
  const b = D.TOWN[S().town] && D.MON[D.TOWN[S().town].boss], won = b && S().towns[S().town] && S().towns[S().town].boss && D.BOSS_VOICES && D.BOSS_VOICES[b.id];
  if (!(gap >= 4 * 3600e3) || hash(dayKey() + S().name) > .45) return '';
  const list = (NOTES[S().town] || NOTES.willowbrook).concat(won ? [[D.BOSS_VOICES[b.id][0], D.BOSS_VOICES[b.id][2]]] : []);
  const [who, text] = list[Math.floor(hash(dayKey() + 'note') * list.length)];
  return `<div class="door-note" role="note"><p>${esc(text)}</p><small>${esc(who)}, on a note under the door</small></div>`;
};

/* ---------- 6. small memories in the journal ---------- */
const mem = key => { const M = S().memories = S().memories || {}; if (M[key]) return false; M[key] = 1; return true; };
const kill0 = DQ.recordKill;
DQ.recordKill = (m, drops) => {
  kill0(m, drops); if (DQ.forecasting || !DQ.journal) return;
  const k = S().beast.kills[m.id] || 0;
  if ((k === 100 || k === 1000) && mem(`kills:${m.id}:${k}`)) DQ.journal('memory', `Your ${fmt(k)}th ${m.name.toLowerCase()}. ${k === 1000 ? 'People you’ve never met know about it.' : 'You could do it in your sleep, and once you nearly did.'}`, 'skull');
};
const qev0 = DQ.qev;
DQ.qev = (ev, key, n) => {
  qev0(ev, key, n); if (DQ.forecasting || !DQ.journal) return;
  if (ev === 'catch') { const node = D.NODE && D.NODE['fish:' + key]; if (node && node.lvl >= 20 && mem('fish:' + key)) DQ.journal('memory', `Landed your first ${node.name.toLowerCase()}.`, 'fish'); }
};
DQ.on('welcome', (sum, gap) => { if (gap >= 8 * 3600e3 && DQ.journal && mem('away8')) DQ.journal('memory', 'The longest you’ve been away: eight hours or more. Mabel kept your chair.', 'moon'); });
const notify0 = DQ.notify;
DQ.notify = o => { if (o && o.kind === 'death' && DQ.journal && mem('death')) DQ.journal('memory', 'Knocked out for the first time. You woke up by the campfire with somebody’s coat over you.', 'heart'); return notify0(o); };
})();
