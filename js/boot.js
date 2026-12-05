/* Idlewick: title screen, character creation and startup. */
(() => {
const DQ = window.DQ, D = DQ.data, { $, $$, ico, esc } = DQ;
DQ.started = false;

function fireflies(cv) {
  const tint = '243,213,138';
  const cx = cv.getContext('2d'); let w, h; const fit = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; }; fit(); addEventListener('resize', fit);
  /* their own seeded randomness (polish stage 4: life never draws from Math.random, the game's rolls) */
  const hsh = DQ.LIFE ? DQ.LIFE.hash : (a, b) => ((Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1 + 1) % 1; let born = 0;
  const fl = Array.from({ length: 46 }, (_, i) => ({ x: hsh(201, i), y: hsh(202, i), r: .6 + hsh(203, i) * 1.8, p: hsh(204, i) * 6, s: .02 + hsh(205, i) * .05 }));
  let lastFrame=performance.now();
  /* reduced motion: one still frame of fireflies, no drifting (27 Nov 2026 audit: the loop ignored the setting) */
  const still = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (DQ.S && DQ.S.settings && DQ.S.settings.reduceFx);
  let drawnStill = false;
  const loop = (dt, t) => { /* on the shared animation clock (util.js); returning false ends it */
    if (!cv.isConnected) return false;
    if (still()) { if (drawnStill) return; drawnStill = true; t = 0; } else drawnStill = false;
    const frames=Math.max(0,Math.min(3,(t-lastFrame)/(1000/60)));lastFrame=t; cx.clearRect(0, 0, w, h);
    for (const f of fl) { f.x += Math.sin(t / 2400 + f.p) * .0004 * frames; f.y -= f.s * .0006 * frames; if (f.y < -.02) { f.y = 1.02; f.x = hsh(206, born++); } const a = .35 + .65 * Math.abs(Math.sin(t / 900 + f.p)); cx.fillStyle = `rgba(${tint},${a * .85})`; cx.beginPath(); cx.arc(f.x * w, f.y * h, f.r, 0, 6.3); cx.fill(); cx.fillStyle = `rgba(${tint},${a * .12})`; cx.beginPath(); cx.arc(f.x * w, f.y * h, f.r * 6, 0, 6.3); cx.fill(); }
  };
  DQ.frame.add(loop);
}

/* The title (20 Nov 2026 redo): it follows the player's theme like the rest of the game. Behind a parchment card,
   the hero's current town (a new hero's Willowbrook, half-mended or not) at the smallest whole-number scale that
   covers the window, cropped from the middle and never stretched; dusk under the dark theme. */
const titleTown = () => { const t = DQ.S && DQ.S.town; return t && D.TOWN && D.TOWN[t] ? t : 'willowbrook'; };
function sceneFit() {
  const box = $('#title .title-scene'), img = box && box.querySelector('img'); if (!img) return;
  const w = box.clientWidth || innerWidth, h = box.clientHeight || innerHeight, k = Math.max(1, Math.ceil(Math.max(w / 640, h / 360)));
  Object.assign(img.style, { width: 640 * k + 'px', height: 360 * k + 'px', left: Math.round((w - 640 * k) / 2) + 'px', top: Math.round((h - 360 * k) / 2) + 'px' });
  /* drawn at the detail it is shown at (one art pixel per design px; DQ.sceneUrl's k), redrawn when the window needs another whole scale */
  const kd = Math.min(5, Math.max(2, k)); if (DQ.sceneUrl && img.dataset.k !== String(kd)) { img.dataset.k = kd; img.src = DQ.sceneUrl(titleTown(), kd); }
}
function titleHtml(has) {
  const S = DQ.S, url = DQ.sceneUrl ? 'data:,' : ''; /* the picture is drawn by sceneFit at the scale it is shown at */
  return `<div class="title-scene" aria-hidden="true">${url ? `<img class="pxa" src="${url}" alt="" draggable="false">` : ''}</div><div class="title-wash"></div><canvas id="tcv"></canvas>
    <div class="title-in"><div class="title-card"><div class="logo">${ico('candle')}<h1>Idlewick</h1><p>A cosy idle adventure. Mend the towns, find the missing bells, put the kettle on.</p></div>
    ${DQ.saveHealth ? `<p role="alert">${esc(DQ.saveHealth)}</p>` : ''}<div class="tmenu" id="tmenu">${has ? `<button class="tbtn primary" id="t-cont"><span>Continue</span><small>${esc(S.name)} · Hero ${DQ.advLvl()} · ${DQ.fmtTime(S.playtime)} played</small>${(() => { let a = ''; try { a = S.act ? DQ.actLabel(S.act) : ''; } catch (e) { a = ''; } const t = D.TOWN[S.town] ? D.TOWN[S.town].name : ''; return `<small class="t-last">${a ? `Last time: ${esc(a.charAt(0).toLowerCase() + a.slice(1))} in ${esc(t)}` : `Resting in ${esc(t)}`}</small>`; })()}</button>` : ''}<button class="tbtn ${has ? '' : 'primary'}" id="t-new"><span>New game</span></button></div></div></div>
    <button class="iconb tmute" id="t-mute" aria-label="Mute">${ico('sound')}</button><small class="ver">Version 0.4 · Close the game any time: your hero keeps working while you are away</small>`;
}

addEventListener('resize', () => { if (!$('#title').hidden) sceneFit(); });
function showTitle() {
  const has = DQ.load(), t = $('#title'); DQ.applyTheme(); t.hidden = false; t.innerHTML = titleHtml(has); sceneFit(); fireflies($('#tcv'));
  const go = () => { DQ.audioInit(); DQ.musicMode('title'); DQ.musicStart(); };
  $('#t-mute').onclick = () => { go(); DQ.setMuted(!DQ.S.settings.muted); $('#t-mute').innerHTML = ico(DQ.S.settings.muted ? 'mute' : 'sound'); };
  if (has) { $('#t-cont').onclick = () => { go(); start(false); }; $('#t-cont').focus(); }
  $('#t-new').onclick = () => { go(); DQ.sfx('click'); if (DQ.introWanted({ letter: true })) readWrenLetter(create); else create(); };
  if (!has) $('#t-new').focus({ preventScroll: true, focusVisible: false });
}

/* The letter opens before there is a new hero or a new save. */
function readWrenLetter(reply, back = showTitle) {
  const title = $('#title'), menu = $('#tmenu'), still = DQ.S.settings.storyScenes === false || DQ.S.settings.reduceFx || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art = DQ.pixelArt;
  menu.className = 'tmenu wren-incoming' + (still ? ' still' : '');
  menu.innerHTML = `<div class="wren-silhouette" aria-hidden="true">
      <img class="pxa profile" src="${art.heroSideUrl({})}" alt=""><img class="pxa front" src="${art.heroUrl({})}" alt="">
    </div>
    <article class="letter-paper" aria-label="Wren’s letter">${DQ.wrenLetterHtml()}</article>
    <div class="cr-act"><button type="button" class="tbtn" id="letter-back"><span>Back</span></button>
      <button type="button" class="tbtn" id="letter-skip" ${still ? 'hidden' : ''}><span>Skip scene</span></button>
      <button type="button" class="tbtn primary" id="letter-reply"><span>Write back</span></button></div>`;
  const leave = next => { menu.className = 'tmenu'; menu.onclick = null; menu.onkeydown = null; title.scrollTop = 0; next(); };
  menu.onclick = e => {
    const id = e.target.closest('button')?.id;
    if (id === 'letter-back') leave(back);
    if (id === 'letter-reply') leave(reply);
    if (id === 'letter-skip') { menu.classList.add('still'); $('#letter-skip').hidden = true; $('#letter-reply').focus(); }
  };
  menu.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); leave(back); } };
  $('#letter-reply').focus({ preventScroll: true, focusVisible: false });
}

const LOOK_NAMES = {
  hair: ['Dark brown', 'Chestnut', 'Blond', 'Copper', 'Silver'],
  tunic: ['Blue', 'Red', 'Green', 'Purple', 'Ochre', 'Slate']
};
const PACK_STORY = { sword: 'a bronze sword', bow: 'a bow and 300 arrows', staff: 'a staff and 300 runes' };
const NAMES = ['Tamsin', 'Hob', 'Bryn', 'Odo', 'Petra', 'Wil', 'Mags', 'Cuthbert', 'Nell', 'Alder', 'Rook', 'Fen', 'Ottilie', 'Barnaby'];
function create() {
  const previous = DQ.S, pick = list => list[Math.floor(Math.random() * list.length)];
  const look = { skin: D.LOOKS.skin[0], hair: D.LOOKS.hair[1], tunic: D.LOOKS.tunic[0], face: 'bright' };
  let starter = 'sword', name = '';
  DQ.S = DQ.newState('', look);
  DQ.S.settings = { ...previous.settings };
  const menu = $('#tmenu');
  const kit = () => D.STARTER_KITS[starter];
  const portrait = () => {
    DQ.S.equip.weapon = kit().weapon;
    return `<img class="pxa" src="${DQ.heroFineUrl(look)}" width="144" height="192" alt="Your hero with a ${kit().label.toLowerCase()}">`;
  };
  const palette = key => `<select id="cr-${key}" aria-label="${key === 'hair' ? 'Hair colour' : 'Tunic colour'}">${D.LOOKS[key].map((c, i) => `<option value="${c}" ${look[key] === c ? 'selected' : ''}>${LOOK_NAMES[key][i]}</option>`).join('')}</select>`;
  const faces = () => DQ.HERO_FACES.map(f => `<button type="button" class="swatch face-swatch ${look.face === f ? 'on' : ''}" data-k="face" data-c="${f}" aria-label="Face: ${f}" aria-pressed="${look.face === f}"><img class="pxa" src="${(DQ.heroFaceUrl || DQ.heroBustUrl)({ ...look, face: f })}" width="32" height="32" alt=""></button>`).join('');
  const item = (id, label, quantity = 1) => `<span class="cr-slot">${DQ.itemIco(D.ITEMS[id])}<span>${esc(label)}${quantity > 1 ? ` ×${quantity}` : ''}</span></span>`;
  const renderKit = () => {
    const k = kit();
    $('#crp').innerHTML = portrait();
    $('#cr-pack').innerHTML = item(k.weapon, D.ITEMS[k.weapon].name) + (k.ammo ? item(k.ammo, 'Arrows', k.quantity) : '') + (k.runes ? item('rune', 'Runes', k.runes) : '') + item('bread', 'Bread', 5) + `<span class="cr-slot">${ico('coin')}<span>25 coins</span></span>`;
    $('#cr-note').textContent = (k.ammo ? 'Arrows are already equipped. ' : k.runes ? 'Spark is ready. Each cast uses a rune. ' : '') + 'You can change weapons later.';
  };
  const draw = () => {
    menu.innerHTML = `<div class="create cr-reply"><div class="cr-appearance">
      <div class="cr-port" id="crp"></div>
      <div class="cr-swatches"><span class="k" id="cr-skin-label">Skin</span><div class="sws" role="group" aria-labelledby="cr-skin-label">${D.LOOKS.skin.map((c, i) => `<button type="button" class="swatch ${look.skin === c ? 'on' : ''}" data-k="skin" data-c="${c}" style="background:${c}" aria-label="Skin tone ${i + 1}" aria-pressed="${look.skin === c}"></button>`).join('')}</div>
      <span class="k" id="cr-face-label">Face</span><div class="sws faces" id="cr-faces" role="group" aria-labelledby="cr-face-label">${faces()}</div></div>
      <button type="button" class="tbtn" id="cr-dice"><span>Surprise me</span></button></div>
      <div class="cr-form"><h1 id="cr-heading" tabindex="-1">Reply to Wren</h1>
      <article class="letter-paper cr-reply-paper" aria-labelledby="cr-heading">
        <p class="letter-dear">Dear Wren,</p>
        <p>It’s <input id="crname" aria-label="Your name" maxlength="20" placeholder="Adventurer" autocomplete="off" value="${esc(name)}">. I’m coming home to help. Tell Mabel I still know how to carry a bucket.</p>
        <p>My hair’s ${palette('hair')} these days, and my ${palette('tunic')} tunic’s seen a fair bit of road.</p>
        <p>I’ve packed my <select id="cr-weapon" aria-label="Starting weapon">${Object.entries(D.STARTER_KITS).map(([id, k]) => `<option value="${id}" ${id === starter ? 'selected' : ''}>${esc(k.label.toLowerCase())}</option>`).join('')}</select> and your letter. I’ll be there as soon as I can.</p>
        <p class="letter-sign">See you at the well, <span id="cr-signature"></span></p>
      </article>
      <div><span class="k">Your pack</span><div class="cr-pack" id="cr-pack"></div><p class="cr-note" id="cr-note"></p></div>
      <p id="cr-save-status" role="alert" hidden></p></div>
      <div class="cr-act"><button type="button" class="tbtn" id="cr-back"><span>Back to title</span></button>
        <button type="button" class="tbtn" id="cr-reread"><span>Reread letter</span></button>
        <button type="button" class="tbtn primary" id="cr-go"><span>Send reply</span></button></div></div>`;
    $('#cr-signature').textContent = heroName();
    renderKit();
    $('#cr-heading').focus({ preventScroll: true });
  };
  const heroName = () => name.trim().slice(0, 20) || 'Adventurer';
  const showError = message => {
    const status = $('#cr-save-status');
    status.hidden = false;
    status.textContent = message;
  };
  const commit = () => {
    const draft = DQ.S;
    DQ.S = previous;
    if (DQ.hasSave() && DQ.backup && !DQ.backup('before new hero')) {
      DQ.S = draft;
      return showError('Could not back up your existing hero. Download a backup first.');
    }
    DQ.S = DQ.newState(heroName(), look, starter);
    DQ.S.settings = draft.settings;
    DQ.S.tut.prepareCombat = true;
    DQ.S.journal = [{ t: Date.now(), kind: 'begin', icon: 'candle', town: 'willowbrook', text: `You come home to Willowbrook with ${PACK_STORY[starter]}, five loaves and Wren’s letter in your pocket.` }];
    if (DQ.noteOrigin) for (const id of [...Object.keys(DQ.S.inv), ...Object.values(DQ.S.equip), DQ.S.ammo?.id]) if (id) DQ.noteOrigin(id, 'In your pack when you came home');
    if (DQ.save()) start(true);
    else { DQ.S = draft; showError(DQ.saveHealth); }
  };
  const begin = () => DQ.hasSave() ? DQ.modal({ title: 'Begin a new hero?', body: '<p>Your existing hero will be kept in automatic backups. Your new adventure replaces the active save.</p>', actions: [{ label: 'Begin new hero', primary: true, fn: commit }, { label: 'Keep existing hero' }] }) : commit();
  const write = () => {
    draw();
    menu.oninput = e => { if (e.target.id === 'crname') { name = e.target.value; $('#cr-signature').textContent = heroName(); } };
    menu.onchange = e => {
      if (e.target.id === 'cr-weapon') { starter = e.target.value; return renderKit(); }
      if (e.target.id !== 'cr-hair' && e.target.id !== 'cr-tunic') return;
      look[e.target.id.slice(3)] = e.target.value;
      $('#crp').innerHTML = portrait();
      $('#cr-faces').innerHTML = faces();
    };
    menu.onclick = e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.id === 'cr-go') return begin();
      if (t.id === 'cr-back') { DQ.S = previous; return showTitle(); }
      if (t.id === 'cr-reread') return readWrenLetter(write, write);
      DQ.sfx('click');
      if (t.id === 'cr-dice') {
        for (const k of ['skin', 'hair', 'tunic']) look[k] = pick(D.LOOKS[k]);
        look.face = pick(DQ.HERO_FACES); name = pick(NAMES); starter = pick(Object.keys(D.STARTER_KITS));
        draw();
        $('#cr-dice').focus({ preventScroll: true });
      }
      if (t.dataset.k) {
        look[t.dataset.k] = t.dataset.c;
        $$(`.swatch[data-k="${t.dataset.k}"]`).forEach(button => {
          button.classList.toggle('on', button === t);
          button.setAttribute('aria-pressed', String(button === t));
        });
        $('#crp').innerHTML = portrait();
        if (t.dataset.k === 'skin') $('#cr-faces').innerHTML = faces();
      }
    };
  };
  write();
}

function start(isNew) {
  const S = DQ.S, away = Date.now() - S.lastSeen;
  DQ.firstRun = isNew; DQ.started = true; if (DQ.applyScale) DQ.applyScale(); if (DQ.applyLettering) DQ.applyLettering();
  $('#title').classList.add('out'); setTimeout(() => { $('#title').hidden = true; $('#title').classList.remove('out'); $('#title').innerHTML = ''; }, 600);
  $('#app').hidden = false; DQ.musicMode(DQ.act?.kind === 'fight' ? 'combat' : S.town); DQ.musicStart(); DQ.audioApply();
  D.SKILLS.forEach(s => { if (DQ.skillUnlocked(s.id)) S.unlocked[s.id] = true; });
  DQ.resumeAfterLoad(); DQ.ui.init();
  const h = location.hash.slice(1); if (h && (DQ.ui.V[h] || D.SK[h]) && !isNew) { DQ.ui.view = h; DQ.ui.render(true); }
  if (!isNew && away > 30000) { const sum = DQ.simulateAway(away, { report: true }); DQ.makeAwayEvents(sum, away); DQ.emit('welcome', sum, away); }
  S.tele = S.tele || { adv: {}, skill: {}, first: {}, away: [], sessions: 0 }; S.tele.sessions++; DQ.sessMs = 0; DQ.sessStart = Date.now();
  DQ.startLoop(); DQ.checkAch();
  if (isNew) {
    DQ.log(`Welcome to Willowbrook, ${S.name}. Wren and Mabel could use a hand. Choose a village job to begin.`);
    setTimeout(() => { DQ.firstRun = false; }, 900);
    setTimeout(() => { const q = D.QUESTS.filter(x => DQ.questState(x) === 'new'); q.forEach(x => S.seen['q:' + x.id] = 1); }, 100);
  } else DQ.firstRun = false;
  DQ.save();
  /* a new hero hears why they are here (js/intro.js) */
  if (isNew && DQ.playIntro && DQ.introWanted && DQ.introWanted()) DQ.playIntro({ arrival: true });
}

function ready() { DQ.injectSprite(); DQ.pixelInit(); DQ.fxInit(); showTitle(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
