/* Idlewick: time passing (polish stage 5, owner 28 Nov 2026: "the big ones (a new season, a new chapter) get a short
   title moment that takes no clicks"; docs/polish-pass.md). js/time_rules.js holds the timings table (seconds) and the
   decisions as pure functions; js/title_moment.js shows one title at a time; this file draws the titles' little
   pictures and wires the moments to the game, after the game has already changed:
   - A new day: the first time you play after dawn by your own clock each day, "Day 12" with the town you are in and its
     weather from town_life.js, over a small picture of that morning (the sky by the hour, the sun or the moon, the
     weather falling, the ground in its season, a cottage with its window lit). Under Always daytime the picture is plain
     day; with the weather switched off there is no weather.
   - The season turning: the first day you play in a new season (the real month, as DQ.season() has it) the day's title
     becomes the season's, "Autumn on the old road", over a tree in that season with its leaves, snow, blossom or
     butterflies inside the picture. It carries the day, so there is one moment, never two.
   - A new region: the first arrival in a town (this replaces the old arrival sting in js/adventures.js) gets its name,
     its kind of place, a line in the game's voice, a view of the town as it stands (its landmark, cropped from its own
     scene at 1x) and the opening phrase of its own music theme.
   - A new chapter: accepting a main-story quest whose chapter has no scene of its own on the story screen (the
     Willowbrook chapters have theirs) gives its name and its giver's portrait over a page turn.
   Nothing here plays in a simulation, a forecast, time away (Welcome Back reports it; a day due then waits behind it), a
   hidden window or the first-hour flow (the opening, the first quest, the first half hour: the day is still counted,
   quietly). Under Reduce effects the title and its picture stand still. A click or a key finishes it. It never draws
   from Math.random. The save gains only S.seen.days ({ last, n, season }; see time_rules.js). Automated browsers leave
   all of it alone unless localStorage['idlewick.time'] = '1'. tests/polish-time.cjs. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, R = DQ.TIME;
if (!R) return;
const T = R.T, esc = DQ.esc, TM = () => DQ.titleMoment;
const ms = s => Math.round(s * 1000);
const stats = { checks: 0, days: 0, seasons: 0, regions: 0, chapters: 0, absorbed: 0, sounds: {} };
const quiet = () => !!((DQ.sim && DQ.sim.on) || DQ.forecasting);
const enabled = () => { if (!navigator.webdriver) return true; try { return localStorage.getItem('idlewick.time') === '1'; } catch (e) { return false; } };
const clock = () => (DQ.timeNow ? DQ.timeNow() : new Date());
const firstQuestDone = () => !!(D.QM && D.QM.first_steps && DQ.questState && DQ.questState(D.QM.first_steps) === 'done');
const firstRun = () => R.suppressed({ opening: !!(DQ.introLive && DQ.introLive()), firstQuestDone: firstQuestDone(), playtime: S().playtime });
const play = name => { if (!name || !DQ.sfx) return; stats.sounds[name] = (stats.sounds[name] || 0) + 1; DQ.sfx(name); };
const html = (art, t) => `<span class="lwm-art">${art}</span><span class="lwm-txt"><small>${esc(t.small)}</small><b>${esc(t.big)}</b>${t.line ? `<em>${esc(t.line)}</em>` : ''}</span>`;

/* ================= the little pictures, drawn in code at 32 x 32 and shown at 2x ================= */
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const px = (x, c, X, Y, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(Math.round(X), Math.round(Y), w, h); };
/* each silhouette outlined in its material's darkest colour: every empty pixel beside a filled one */
const outline = (c, col) => { const x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h).data, on = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && d[(Y * w + X) * 4 + 3] > 0;
  x.fillStyle = col; for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (!on(X, Y) && (on(X - 1, Y) || on(X + 1, Y) || on(X, Y - 1) || on(X, Y + 1))) x.fillRect(X, Y, 1, 1); return c; };
/* five-step ramps, light to dark: warm lights, cool shadows */
const SKY = { dawn: ['#2e3366', '#5a4478', '#9c5a7c', '#e08a6a', '#f4bc7c'], day: ['#3f6fc0', '#4d80cc', '#5f92d6', '#78a6e0', '#96bce8'],
  dusk: ['#24264e', '#4c3462', '#8e4a5e', '#d0704a', '#eea05a'], night: ['#0c1230', '#11183a', '#162044', '#1c264e', '#222c58'] };
const GROUND = { spring: ['#9ad870', '#78c058', '#5aa246', '#428436', '#2a5a26'], summer: ['#86c45c', '#68aa48', '#4e8e3a', '#3a702e', '#244a20'],
  autumn: ['#e0b860', '#c49a48', '#a07a3a', '#7a5a2c', '#4a361c'], winter: ['#f6faff', '#dfe8f6', '#c0cce2', '#97a6c4', '#5e6c8e'] };
const CANOPY = { spring: ['#b4e88a', '#8ed06a', '#6cb452', '#4e9440', '#2e6428'], summer: ['#9ed468', '#78ba4e', '#58a03e', '#3e8232', '#245422'],
  autumn: ['#ffd46a', '#f4a640', '#dc7432', '#b04a26', '#6e2a18'] };
const BARK = ['#a87850', '#7a5436', '#523822', '#2e1e12'];
const BANDS = [[0, 5], [5, 9], [9, 13], [13, 17], [17, 22]];
const sky = (x, ramp) => BANDS.forEach(([a, b], i) => px(x, ramp[i], 0, a, 32, b - a));
/* a hill: an outline along its top in the darkest colour, a lit row under it, then mid and shade */
const hill = (x, ramp, top) => { for (let X = 0; X < 32; X++) { const y = top(X); px(x, ramp[4], X, y); px(x, ramp[0], X, y + 1); px(x, ramp[1], X, y + 2, 1, 2); px(x, ramp[2], X, y + 4, 1, 3); px(x, ramp[3], X, y + 7, 1, 32 - y - 7); } };
/* a sphere-lit round form (the canopy, a cloud), lit from the top-left, in a five-step ramp */
const sphere = (x, cx, cy, rx, ry, ramp) => { for (let Y = Math.floor(cy - ry); Y <= cy + ry; Y++) for (let X = Math.floor(cx - rx); X <= cx + rx; X++) {
  const nx = (X + .5 - cx) / rx, ny = (Y + .5 - cy) / ry, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
  const nz = Math.sqrt(1 - r2), l = (-nx * .55 - ny * .6 + nz * .58); px(x, ramp[l > .82 ? 0 : l > .55 ? 1 : l > .25 ? 2 : 3], X, Y); } };
const cottage = (season, lit) => { const c = canvas(12, 12), x = c.getContext('2d'), wall = ['#f0e2c4', '#d8c6a0', '#b49a74'], roof = season === 'winter' ? ['#ffffff', '#e2eaf6', '#a8b4cc'] : ['#d8b060', '#b08a40', '#7a5a28'];
  px(x, wall[0], 2, 6, 2, 5); px(x, wall[1], 4, 6, 4, 5); px(x, wall[2], 8, 6, 1, 5);
  for (let i = 0; i < 5; i++) { px(x, roof[0], 1 + i, 5 - i, 1, 1); px(x, roof[1], 2 + i, 5 - i, 8 - 2 * i, 1); px(x, roof[2], 9 - i, 5 - i, 1, 1); }
  px(x, '#7a5a3a', 8, 0, 1, 2); px(x, lit ? '#ffd070' : '#3e5266', 3, 7, 2, 2); if (!lit) px(x, '#9ab8d8', 3, 7); px(x, '#5a3a22', 6, 8, 1, 3);
  return outline(c, '#2e2218'); };
/* a line of pixels (Bresenham), and bare branches with snow along their tops */
const line = (x, x0, y0, x1, y1, col, at) => { let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
  for (;;) { px(x, col, x0, y0); if (at) at.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
const bare = (x, branches) => { const pts = []; for (const b of branches) line(x, ...b, BARK[1], pts);
  const d = x.getImageData(0, 0, x.canvas.width, x.canvas.height).data, w = x.canvas.width;
  for (const [X, Y] of pts) if (Y > 0 && !d[((Y - 1) * w + X) * 4 + 3]) px(x, '#ffffff', X, Y - 1); };
const smallTree = season => { const c = canvas(11, 13), x = c.getContext('2d');
  if (season === 'winter') bare(x, [[5, 8, 2, 3], [5, 8, 9, 2], [5, 7, 5, 1], [3, 5, 1, 4], [7, 4, 9, 5]]);
  else sphere(x, 5.5, 4.6, 4.6, 4, CANOPY[season] || CANOPY.summer);
  px(x, BARK[0], 4, 8, 1, 4); px(x, BARK[1], 5, 8, 1, 4); px(x, BARK[2], 6, 9, 1, 3); px(x, BARK[1], 3, 12); px(x, BARK[2], 6, 12);
  return outline(c, season === 'winter' ? BARK[3] : (CANOPY[season] || CANOPY.summer)[4]); };
const cloudSprite = () => { const c = canvas(10, 5), x = c.getContext('2d'), ramp = ['#f4f2ee', '#dcdce4', '#b8bcca', '#9aa0b4'];
  sphere(x, 3.5, 2.6, 3, 2.2, ramp); sphere(x, 6.5, 2.2, 3, 2.2, ramp); return outline(c, '#7a8098'); };

/* the morning picture's still layer: sky, sun or moon, stars, hills, the cottage and a tree */
const dayBase = ({ phase, season, weather, hour }) => {
  const c = canvas(32, 32), x = c.getContext('2d'), grey = weather === 'rain' || weather === 'snow' || weather === 'mist';
  let ramp = SKY[phase] || SKY.day; if (grey) ramp = ramp.map(v => mix(v, '#8890a0', .45)); else if (weather === 'cloud') ramp = ramp.map(v => mix(v, '#9aa4b8', .25));
  sky(x, ramp);
  const s = R.sunAt(phase === 'day' && hour == null ? 13 : hour);
  if (phase === 'night') { if (!grey) for (const [X, Y] of [[3, 3], [8, 8], [13, 2], [27, 12], [17, 9], [5, 14], [29, 3]]) px(x, '#e8ecff', X, Y);
    const m = canvas(7, 7), mx = m.getContext('2d'); sphere(mx, 3.5, 3.5, 2.6, 2.6, ['#fbf8ea', '#eae6d2', '#cfcab4', '#a8a690']); px(mx, ramp[1], 4, 2, 2, 3); outline(m, '#6a6a82');
    x.globalAlpha = grey ? .45 : 1; x.drawImage(m, s.x - 3, s.y - 3); x.globalAlpha = 1; }
  else { const m = canvas(9, 9), mx = m.getContext('2d'); sphere(mx, 4.5, 4.5, 3.2, 3.2, ['#fff6c8', '#ffe27a', '#ffc84a', '#f6a63a']); outline(m, '#e07a2a');
    x.globalAlpha = grey ? .4 : 1; x.drawImage(m, s.x - 4, s.y - 4); x.globalAlpha = 1; }
  let g = GROUND[season] || GROUND.autumn; if (phase === 'night') g = g.map(v => mix(v, '#141a3c', .55)); else if (phase !== 'day') g = g.map(v => mix(v, '#e08a6a', .14));
  hill(x, g.map(v => mix(v, ramp[3], .35)), X => 19 + Math.round(1.6 * Math.sin(X / 4.5 + .8)));
  const front = X => 24 + Math.round(1.8 * Math.sin(X / 6 + 2.4));
  hill(x, g, front);
  const lit = phase !== 'day';
  /* the tree on the left and the cottage on the right, below the sun's path (js/time_rules.js sunAt); after dark they
     sit in the night's blue, and only the window keeps its lamp */
  const dim = { night: ['#141a3c', .5], dawn: ['#5a3a6a', .18], dusk: ['#4a2e5a', .22] }[phase];
  const tinted = c => { if (dim) { const t = c.getContext('2d'); t.globalCompositeOperation = 'source-atop'; t.globalAlpha = dim[1]; t.fillStyle = dim[0]; t.fillRect(0, 0, c.width, c.height); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over'; } return c; };
  x.drawImage(tinted(smallTree(season)), 1, front(6) - 11);
  const cy = front(21) - 9; x.drawImage(tinted(cottage(season, lit)), 16, cy); if (lit) px(x, '#ffd070', 19, cy + 7, 2, 2);
  return c;
};
/* the season picture's still layer: the sky in the season's light, the ground, and a tree in its season */
const seasonBase = season => {
  const c = canvas(32, 32), x = c.getContext('2d'), tint = { autumn: ['#f0b070', .25], winter: ['#c8d0e0', .45], spring: ['#f8d0e0', .15], summer: ['#ffffff', 0] }[season] || ['#ffffff', 0];
  sky(x, SKY.day.map(v => mix(v, tint[0], tint[1])));
  const g = GROUND[season] || GROUND.autumn; for (let X = 0; X < 32; X++) { const y = 25 + (X % 9 === 4 ? -1 : 0); px(x, g[4], X, y); px(x, g[0], X, y + 1); px(x, g[1], X, y + 2, 1, 2); px(x, g[2], X, y + 4, 1, 2); px(x, g[3], X, y + 6, 1, 3); }
  const t = canvas(32, 28), tx = t.getContext('2d');
  /* the trunk, lit on its left, with a root either side */
  px(tx, BARK[0], 14, 15, 1, 11); px(tx, BARK[1], 15, 15, 2, 11); px(tx, BARK[2], 17, 15, 1, 11); px(tx, BARK[1], 13, 25); px(tx, BARK[2], 18, 25);
  if (season === 'winter') {
    /* bare branches with snow along their tops */
    bare(tx, [[15, 16, 7, 8], [16, 16, 25, 7], [15, 12, 10, 3], [16, 12, 21, 3], [16, 14, 16, 2], [10, 11, 5, 8], [21, 10, 27, 9], [12, 6, 13, 3], [19, 6, 18, 2], [8, 9, 6, 5], [23, 8, 24, 4]]);
    px(tx, BARK[0], 14, 13, 1, 3); px(tx, BARK[1], 15, 13, 2, 3);
    outline(t, BARK[3]);
  } else {
    const ramp = CANOPY[season] || CANOPY.summer; px(tx, BARK[1], 12, 14, 2, 1); px(tx, BARK[1], 18, 13, 2, 1);
    sphere(tx, 16, 9.5, 9.5, 7.5, ramp); sphere(tx, 10.5, 12, 4.2, 3.6, ramp); sphere(tx, 21.5, 11.5, 4.4, 3.8, ramp);
    if (season === 'spring') for (let i = 0; i < 16; i++) { const h1 = (i * 7919 + 13) % 97 / 97, h2 = (i * 104729 + 7) % 89 / 89, X = Math.round(8 + h1 * 16), Y = Math.round(4 + h2 * 11);
      if (tx.getImageData(X, Y, 1, 1).data[3]) px(tx, i % 3 ? '#ffe0ee' : '#f6a8c8', X, Y); }
    if (season === 'autumn') for (let i = 0; i < 6; i++) px(x, ['#f4a640', '#dc7432', '#b04a26'][i % 3], 5 + i * 4, 27 + (i % 2));
    outline(t, ramp[4]);
  }
  x.drawImage(t, 0, 0);
  if (season === 'winter') for (let X = 0; X < 32; X += 3) px(x, '#ffffff', X, 24);
  return c;
};
/* what moves inside a picture, drawn over its still layer at t seconds */
const particles = (x, kind, n, t) => {
  for (let i = 0; i < n; i++) { const p = R.drift(kind, i, t);
    if (kind === 'rain') { x.globalAlpha = .75; px(x, '#c8dcf6', p.x, p.y, 1, 2); x.globalAlpha = 1; }
    else if (kind === 'snow') px(x, '#ffffff', p.x, p.y);
    else if (kind === 'leaf') px(x, ['#f4a640', '#dc7432', '#ffd46a'][i % 3], p.x, p.y, p.f ? 2 : 1, p.f ? 1 : 2);
    else if (kind === 'petal') px(x, i % 2 ? '#ffd6e6' : '#f6a8c8', p.x, p.y, p.f ? 2 : 1, 1);
    else if (kind === 'butterfly') { const col = i % 2 ? '#f4f6ff' : '#ffd84a', lo = i % 2 ? '#a8b8e0' : '#e89a2a', dk = i % 2 ? '#2e3a6a' : '#6a3a10';
      /* wings open (two each side, the lower one in shade) or folded up over the back */
      if (p.f) { px(x, col, p.x - 2, p.y - 2, 2, 2); px(x, col, p.x + 1, p.y - 2, 2, 2); px(x, lo, p.x - 1, p.y); px(x, lo, p.x + 1, p.y); }
      else { px(x, col, p.x - 1, p.y - 3, 1, 2); px(x, lo, p.x + 1, p.y - 3, 1, 2); }
      px(x, dk, p.x, p.y - 2, 1, 3); } }
};
const weatherLayer = (x, weather, phase, t) => {
  if (weather === 'rain') particles(x, 'rain', R.PARTICLES.rain[1], t);
  else if (weather === 'snow') particles(x, 'snow', R.PARTICLES.snow[1], t);
  else if (weather === 'mist') { x.globalAlpha = .3; for (const [y, k] of [[21, 0], [26, .5]]) { const off = Math.floor(((t / T.pic.mist + k) % 1) * 32); for (let X = 0; X < 32; X++) if ((X + off) % 16 < 11) px(x, '#e6ecf4', X, y, 1, 2); } x.globalAlpha = 1; }
  else if (weather === 'cloud') { const cl = sprites.cloud || (sprites.cloud = cloudSprite()); [[3, 0], [9, .55]].forEach(([y, k]) => x.drawImage(cl, Math.round(((t / T.pic.cloud + k) % 1) * 46) - 12, y)); }
  else if (phase === 'night') for (const [i, X, Y] of [[0, 8, 8], [1, 27, 12], [2, 13, 2]]) if (Math.floor(t / T.pic.twinkle + i * .37) % 3 === 0) px(x, '#9aa8d8', X, Y);
};
const sprites = {};
/* a picture in the title's art well: a canvas at 2x, its still layer drawn once and what moves redrawn on DQ.frame */
const picture = (base, moving) => (art, still) => {
  const c = canvas(32, 32), x = c.getContext('2d'); c.className = 'pxa lwm-pic'; c.width = 32; c.height = 32; c.style.width = '64px'; c.style.height = '64px';
  c.setAttribute('aria-hidden', 'true'); art.appendChild(c);
  const draw = t => { x.clearRect(0, 0, 32, 32); x.drawImage(base, 0, 0); moving(x, t); };
  if (still) { draw(T.pic.still); return null; }
  const t0 = performance.now(); let on = true; draw(0);
  const fn = () => { if (!on || !c.isConnected) return false; draw((performance.now() - t0) / 1000); };
  DQ.frame.add(fn); return () => { on = false; DQ.frame.remove(fn); };
};

/* ================= the four moments ================= */
const townName = id => (D.TOWN[id] || {}).name || '';
const weatherNow = town => { const on = !(S().settings && S().settings.townWeather === false), wx = on && DQ.townWeather ? DQ.townWeather(town) : 'clear'; return { wx, word: R.weatherWord(wx, town, on) }; };
const hourNow = () => (DQ.townHour ? DQ.townHour() : new Date().getHours());
const dayMoment = mo => {
  const town = S().town, w = weatherNow(town), hour = hourNow(), phase = R.phaseOf(hour), season = mo.season || R.seasonOf(clock());
  if (mo.type === 'season') {
    const t = R.seasonText({ season, day: mo.day, town: townName(town), weather: w.word }), [kind, n] = R.PARTICLES[season] || ['leaf', 6], base = seasonBase(season);
    stats.seasons++;
    return { type: 'season', id: season, cls: 'time season ' + season, col: { autumn: '#e0a050', winter: '#a8c8f0', spring: '#f4a6c6', summer: '#9ad870' }[season], times: R.titleTimes('season'),
      html: () => html('', t), picture: picture(base, (x, s) => particles(x, kind, n, s)), sound: () => play('time_' + season), text: t };
  }
  const t = R.dayText({ day: mo.day, town: townName(town), weather: w.word }), base = dayBase({ phase, season, weather: w.wx, hour });
  stats.days++;
  return { type: 'day', id: 'day' + mo.day, cls: 'time day ' + phase, col: phase === 'night' ? '#9aa8d8' : '#f2c27a', times: R.titleTimes('day'),
    html: () => html('', t), picture: picture(base, (x, s) => weatherLayer(x, w.wx, phase, s)), sound: () => play('time_day'), text: t };
};
const regionMoment = id => {
  const town = D.TOWN[id], t = R.regionText({ id, name: town.name, tag: town.tag }), A = DQ.pixelArt || {};
  let art = '';
  /* one art pixel per design pixel (owner, 5 Dec 2026): the town is drawn at k times the detail (A.logicalOf keeps its
     640 x 360 size), so its landmark is cropped from it at that k, an 84 x 54 window of the scene at 2x */
  try { const url = DQ.sceneUrl && DQ.sceneUrl(id), meta = A.sceneMeta && A.sceneMeta[id], lm = meta && meta.landmark, lg = (url && A.logicalOf && A.logicalOf(url)) || [640, 360], k = A.fineK ? A.fineK(2) : 1, W = k > 1 ? 84 : 112, H = k > 1 ? 54 : 72;
    /* the landmark whole when it fits, else its top (the windmill's sails, the lighthouse's lamp) */
    const cx = lm ? lm.x + lm.w / 2 : 320, top = lm ? (lm.h <= H - 8 ? lm.y + lm.h / 2 - H / 2 : lm.y - 4) : 180 - H / 2;
    const X = Math.max(0, Math.min(lg[0] - W, Math.round(cx - W / 2))), Y = Math.max(0, Math.min(lg[1] - H, Math.round(top)));
    if (url) art = `<span class="lwm-scene" aria-hidden="true" style="width:${W * k}px;height:${H * k}px;background-image:url('${url}');background-size:${lg[0] * k}px ${lg[1] * k}px;background-position:-${X * k}px -${Y * k}px"></span>`; } catch (e) { console.error("arrival picture", e); }
  stats.regions++;
  return { type: 'region', id, cls: 'time region', col: town.col || '#d8b050', times: R.titleTimes('region'), html: () => html(art, t), sound: () => play('time_region_' + id), valid: () => S().town === id, text: t };
};
const chapterMoment = q => {
  const t = R.chapterText({ name: q.name, giver: q.giver, town: townName(q.town) }), art = DQ.folkPortrait ? DQ.folkPortrait(q.giver, 64, 'pxa') : '';
  stats.chapters++;
  return { type: 'chapter', id: q.id, cls: 'time chapter', col: '#e2c072', times: R.titleTimes('chapter'), html: () => html(art || DQ.ico('quest'), t), sound: () => play('time_chapter'),
    valid: () => ['active', 'ready'].includes(DQ.questState(q)), text: t };
};
const request = m => TM() ? TM().request(m) : 'drop';

/* ---------- a new day (and the season it may bring): looked at while someone plays ---------- */
let lastInput = -1e9, lastCheck = -1e9;
const touched = () => { lastInput = performance.now(); };
document.addEventListener('pointerdown', touched, { capture: true, passive: true });
document.addEventListener('keydown', touched, { capture: true, passive: true });
const check = () => {
  if (!enabled() || !DQ.started || quiet() || document.hidden || !S()) return null;
  if (performance.now() - lastInput > T.playing * 1000) return null;
  stats.checks++;
  const seen = S().seen = S().seen || {}, rec0 = seen.days, date = clock();
  const seed = rec0 ? 1 : R.seedDays((Array.isArray(S().journal) ? S().journal : []).map(e => e && e.t), date);
  const fr = firstRun(), { rec, moment } = R.step(rec0, date, { firstRun: fr, seed });
  if (rec !== rec0) seen.days = rec;
  if (!moment) { if (rec !== rec0) stats.absorbed++; return null; }
  const m = dayMoment(moment); request(m); return m.type;
};
DQ.on('ui', () => { const t = performance.now(); if (t - lastCheck < T.check * 1000) return; lastCheck = t; check(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 0); });

/* ---------- a first arrival: js/adventures.js calls this where it used to play its sting ---------- */
DQ.arrivalMoment = id => {
  if (quiet()) return;
  if (!enabled() || !D.TOWN[id] || firstRun()) return DQ.sfx && DQ.sfx('region');
  /* built now (the town as it stands), asked for once the travel has finished its own work (the new town's page), so
     that work never eats into the title's time */
  const m = regionMoment(id); setTimeout(() => { if (m.valid()) request(m); }, 0);
};
/* ---------- a chapter: a main-story quest accepted, when the story screen has no scene for it ---------- */
const hasScene = id => Object.values(D.STORY_SCENES || {}).some(s => s.quest === id && (!DQ.storyCinematic || DQ.storyCinematic(s)));
const start0 = DQ.startQuest;
if (start0) DQ.startQuest = (id, ...a) => {
  const q = D.QM[id], before = q && DQ.questState(q), r = start0(id, ...a);
  if (q && enabled() && !quiet() && R.chapterDue({ main: !!q.main, hasScene: hasScene(id), before, after: DQ.questState(q) }) && !firstRun()) request(chapterMoment(q));
  return r;
};

DQ.timeMoments = {
  stats, check, enabled, firstRun,
  record: () => (S() && S().seen && S().seen.days) || null,
  /* tests and screenshots: build a moment as the game would and ask for it, through the same gates */
  show: (type, o = {}) => {
    if (type === 'region') return request(regionMoment(o.id || S().town));
    if (type === 'chapter') return request(chapterMoment(D.QM[o.id]));
    return request(dayMoment({ type, day: o.day || ((S().seen.days || {}).n || 1), season: o.season }));
  },
  pictures: { dayBase, seasonBase, particles, weatherLayer }
};
})();
