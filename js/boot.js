/* Idlewick: title screen, character creation and startup. */
(() => {
const DQ = window.DQ, D = DQ.data, { $, $$, ico, esc } = DQ;
DQ.started = false;

function fireflies(cv) {
  /* sixteen of them, low over the grass, in the scene's own square pixels: each climbs a little as it lights, fades, then
     is dark for a while and turns up somewhere near (until 23 Dec 2026, 46 soft round glows all over the sky) */
  const PX = 3, LIT = ['#7d7a3c', '#d9cf6a', '#fff3b0'];
  const cx = cv.getContext('2d'); let w, h; const fit = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; }; fit(); addEventListener('resize', fit);
  /* their own seeded randomness (polish stage 4: life never draws from Math.random, the game's rolls) */
  const hsh = DQ.LIFE ? DQ.LIFE.hash : (a, b) => ((Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1 + 1) % 1; let born = 0;
  const fl = Array.from({ length: 16 }, (_, i) => ({ x: hsh(201, i), y: .62 + hsh(202, i) * .32, p: hsh(204, i), t: 3.4 + hsh(205, i) * 3.8, n: 0 }));
  /* reduced motion: one still frame of fireflies, no drifting (27 Nov 2026 audit: the loop ignored the setting) */
  const still = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (DQ.S && DQ.S.settings && DQ.S.settings.reduceFx);
  let drawnStill = false;
  const loop = (dt, t) => { /* on the shared animation clock (util.js); returning false ends it */
    if (!cv.isConnected) return false;
    if (still()) { if (drawnStill) return; drawnStill = true; t = 0; } else drawnStill = false;
    cx.clearRect(0, 0, w, h);
    for (const f of fl) { const u = f.p + t / 1000 / f.t, n = Math.floor(u), k = u - n; if (n !== f.n) { f.n = n; if (!still()) { f.x = (f.x + (hsh(206, born) - .5) * .12 + 1) % 1; f.y = Math.max(.6, Math.min(.95, f.y + (hsh(207, born++) - .5) * .06)); } }
      if (k > .34 && !still()) continue; /* dark two thirds of the time */ const on = still() ? .17 : k, c = LIT[on < .05 || on > .27 ? 0 : on < .1 || on > .2 ? 1 : 2];
      const X = Math.round((f.x * w + Math.sin(on * 9 + f.p * 6) * 9) / PX) * PX, Y = Math.round((f.y * h - on * 70) / PX) * PX; cx.fillStyle = c; cx.fillRect(X, Y, PX, PX); }
  };
  DQ.frame.add(loop);
}

/* The title (20 Nov 2026 redo): it follows the player's theme like the rest of the game. Behind a parchment card,
   the hero's current town (a new hero's Withy Green, half-mended or not) at the smallest whole-number scale that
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
    <div class="title-in"><div class="title-card"><div class="logo">${ico('candle')}<h1>Idlewick</h1><p>Mend eight towns, find the missing bells, put the kettle on.</p></div>
    ${DQ.saveHealth ? `<p role="alert">${esc(DQ.saveHealth)}</p>` : ''}<div class="tmenu" id="tmenu">${has ? `<button class="tbtn primary" id="t-cont"><span>Continue</span><small>${esc(S.name)}, Hero ${DQ.advLvl()}, ${DQ.fmtTime(S.playtime)} played</small>${(() => { let a = ''; try { a = S.act ? DQ.actLabel(S.act) : ''; } catch (e) { a = ''; } const t = D.TOWN[S.town] ? D.TOWN[S.town].name : ''; return `<small class="t-last">${a ? `Last time: ${esc(a.charAt(0).toLowerCase() + a.slice(1))} in ${esc(t)}` : `Resting in ${esc(t)}`}</small>`; })()}</button>` : ''}<button class="tbtn ${has ? '' : 'primary'}" id="t-new"><span>New game</span></button><button class="t-load" id="t-load">Load a save</button></div></div></div>
    <button class="iconb tmute" id="t-mute" aria-label="Mute">${ico('sound')}</button><small class="ver">Version 0.4. Close the game any time: your hero keeps working while you are away</small>`;
}

addEventListener('resize', () => { if (!$('#title').hidden) sceneFit(); });
/* Load a save (owner, 20 Dec 2026): from the title or Settings, a hero saved to a file or copied as text replaces the
   one on this device (kept first as an earlier save when there is one), and the game opens on the title with Continue. */
DQ.loadSaveDialog = () => {
  const done = () => { DQ.act = null; location.reload(); };
  DQ.modal({ title: 'Load a save', body: `<p>This replaces the hero on this device.</p><div class="btnrow"><button class="btn" id="ls-file">Load from file</button><input type="file" id="ls-pick" accept=".txt,.idlewick,text/plain" hidden></div><label for="save-string">Or paste your save</label><textarea id="save-string" rows="5"></textarea>`,
    actions: [{ label: 'Cancel' }, { label: 'Load this save', primary: true, fn: () => { const f = $('#save-string'); if (DQ.importSave(f.value)) return done(); DQ.fieldError(f, 'This isn’t an Idlewick save. Paste the whole text and try again. Nothing has changed.'); return false; } }] });
  const pick = $('#ls-pick'); $('#ls-file').onclick = () => pick.click();
  pick.onchange = () => { const f = pick.files && pick.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { if (DQ.importSave(String(r.result))) done(); else DQ.fieldError($('#ls-file'), 'That file isn’t an Idlewick save. Nothing has changed.'); }; r.readAsText(f); };
};
function showTitle() {
  const has = DQ.load(), t = $('#title'); DQ.applyTheme(); t.hidden = false; t.innerHTML = titleHtml(has); sceneFit(); fireflies($('#tcv'));
  const go = () => { DQ.audioInit(); DQ.musicMode('title'); DQ.musicStart(); };
  $('#t-mute').onclick = () => { go(); DQ.setMuted(!DQ.S.settings.muted); $('#t-mute').innerHTML = ico(DQ.S.settings.muted ? 'mute' : 'sound'); };
  if (has) { $('#t-cont').onclick = () => { go(); start(false); }; $('#t-cont').focus(); }
  $('#t-new').onclick = () => { go(); DQ.sfx('click'); newHero(); };
  $('#t-load').onclick = () => { go(); DQ.loadSaveDialog(); };
  if (!has) $('#t-new').focus({ preventScroll: true, focusVisible: false });
}

/* A new hero (owner, 6 Dec 2026: "not sure all of the opening cut scenes are there. It should be a simple set up to the
   lore"): the opening plays from Withy Green's noon bell to Peg's letter under your door (js/intro.js, as a prelude),
   you write back (character creation, below), and the walk home and the well follow once the hero exists. Skip and
   Escape go to the letter. Without story scenes (or for automated browsers) the letter is read on its own. */
const DEFAULT_LOOK = () => ({ skin: D.LOOKS.skin[0], hair: D.LOOKS.hair[1], tunic: D.LOOKS.tunic[0], face: 'bright', style: 'sides', gender: 'n' });
function newHero() {
  const previous = DQ.S, draft = DQ.newState('', DEFAULT_LOOK()); draft.settings = { ...previous.settings }; DQ.S = draft;
  const reply = () => create(previous), back = () => { DQ.S = previous; showTitle(); };
  if (!DQ.introWanted({ letter: true })) return reply();
  if (DQ.S.settings.storyScenes !== false && DQ.playIntro) return DQ.playIntro({ prelude: true, onDone: r => { DQ.musicMode && DQ.musicMode('title'); if (r === 'back') back(); else reply(); } });
  readWrenLetter(reply, back);
}

/* Peg's letter on its own: the same sheet as in the opening (js/intro.js DQ.wrenLetterHtml) */
function readWrenLetter(reply, back = showTitle) {
  const title = $('#title'), menu = $('#tmenu'), still = DQ.S.settings.reduceFx || matchMedia('(prefers-reduced-motion: reduce)').matches;
  menu.className = 'tmenu lw-reading' + (still ? ' still' : '');
  menu.innerHTML = `<article class="letter-paper lw-sheet" aria-label="Peg’s letter">${DQ.wrenLetterHtml()}</article>
    <div class="lw-actions on"><button type="button" class="btn" id="letter-back">Back</button>
      <button type="button" class="btn primary" id="letter-reply">${ico('quest')}<span>Write back</span></button></div>`;
  menu.querySelectorAll('.op-l').forEach(p => p.classList.add('on')); DQ.paintLetterSeal && DQ.paintLetterSeal(menu, 3);
  const leave = next => { menu.className = 'tmenu'; menu.onclick = null; menu.onkeydown = null; title.scrollTop = 0; next(); };
  menu.onclick = e => {
    const id = e.target.closest('button')?.id;
    if (id === 'letter-back') leave(back);
    if (id === 'letter-reply') leave(reply);
  };
  menu.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); leave(back); } };
  $('#letter-reply').focus({ preventScroll: true, focusVisible: false });
}

const LOOK_NAMES = {
  hair: ['Dark brown', 'Chestnut', 'Blond', 'Copper', 'Silver'],
  tunic: ['Blue', 'Red', 'Green', 'Purple', 'Ochre', 'Slate'],
  style: ['Short back and sides', 'Short', 'Tousled', 'Long', 'Ponytail', 'Bun', 'Curly'],
  gender: ['Male', 'Female', 'Neutral']
};
/* how the reply describes each style: "My hair's copper and tied back these days" */
const STYLE_WORDS = { sides: 'short back and sides', short: 'short', tousled: 'a mess', long: 'long', ponytail: 'tied back', bun: 'up in a bun', curly: 'curly' };
const PACK_STORY = { sword: 'a bronze sword', bow: 'a bow', staff: 'a staff' };
const NAMES = ['Tamsin', 'Hob', 'Bryn', 'Odo', 'Petra', 'Wil', 'Mags', 'Cuthbert', 'Nell', 'Alder', 'Rook', 'Fen', 'Ottilie', 'Barnaby'];
function create(previous = DQ.S) {
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const look = DEFAULT_LOOK();
  let starter = 'sword', name = '';
  DQ.S = DQ.newState('', look);
  DQ.S.settings = { ...previous.settings };
  const menu = $('#tmenu');
  const kit = () => D.STARTER_KITS[starter];
  const portrait = () => {
    DQ.S.equip.weapon = kit().weapon;
    return `<img class="pxa" src="${DQ.heroFineUrl(look)}" width="144" height="192" alt="Your hero with a ${kit().label.toLowerCase()}">`;
  };
  const named = (key, c) => LOOK_NAMES[key][D.LOOKS[key].indexOf(c)] || '';
  /* the mirror: colour swatches and faces, never a dropdown (AGENTS.md: no native dropdowns) */
  const swatches = key => `<div class="sws" role="radiogroup" aria-labelledby="cr-${key}-label">${D.LOOKS[key].map((c, i) => { const on = look[key] === c, nm = key === 'skin' ? 'Skin tone ' + (i + 1) : named(key, c);
    return `<button type="button" class="swatch ${on ? 'on' : ''}" role="radio" data-k="${key}" data-c="${c}" style="--sw:${c}" aria-label="${esc(nm)}" aria-checked="${on}" title="${esc(nm)}"></button>`; }).join('')}</div>`;
  const styles = () => D.LOOKS.style.map(st => { const on = look.style === st, nm = named('style', st);
    return `<button type="button" class="swatch face-swatch style-swatch ${on ? 'on' : ''}" role="radio" data-k="style" data-c="${st}" aria-label="${esc(nm)}" aria-checked="${on}" title="${esc(nm)}"><img class="pxa" src="${DQ.heroBustUrl({ ...look, style: st })}" width="48" height="48" alt=""></button>`; }).join('');
  const genders = () => D.LOOKS.gender.map(g => { const on = look.gender === g;
    return `<button type="button" class="swatch txt-swatch ${on ? 'on' : ''}" role="radio" data-k="gender" data-c="${g}" aria-checked="${on}">${esc(named('gender', g))}</button>`; }).join('');
  const faces = () => DQ.HERO_FACES.map(f => `<button type="button" class="swatch face-swatch ${look.face === f ? 'on' : ''}" role="radio" data-k="face" data-c="${f}" aria-label="Face: ${f}" aria-checked="${look.face === f}"><img class="pxa" src="${(DQ.heroFaceUrl || DQ.heroBustUrl)({ ...look, face: f })}" width="32" height="32" alt=""></button>`).join('');
  /* the weapon: three tick boxes written into the letter */
  const ticks = () => Object.entries(D.STARTER_KITS).map(([id, k]) => { const on = id === starter;
    return `<button type="button" class="lw-tick ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-kit="${id}" title="${esc(D.ITEMS[k.weapon].name)}"><span class="lw-box" aria-hidden="true">${on ? '✓' : ''}</span>${DQ.itemIco(D.ITEMS[k.weapon])}<span>${esc(k.label.toLowerCase())}</span></button>`; }).join('');
  const item = (id, label) => `<span class="lw-item">${DQ.itemIco(D.ITEMS[id])}${esc(label)}</span>`;
  const renderKit = () => {
    const k = kit();
    $('#crp').innerHTML = portrait();
    $('#cr-ticks').innerHTML = ticks();
    const bits = [item(k.weapon, PACK_STORY[starter])];
    if (k.ammo) bits.push(item(k.ammo, `${k.quantity} arrows`)); if (k.runes) bits.push(item('rune', `${k.runes} runes`));
    bits.push(item('bread', 'five loaves'));
    /* the comma sits inside the item before it, so it never lands apart from its word */
    $('#cr-pack').innerHTML = bits.map(b => b.replace(/<\/span>$/, ',</span>')).join(' ') + ` and <span class="lw-item">${ico('coin')}25 coins.</span>`;
    $('#cr-note').textContent = (k.ammo ? 'Arrows are already loaded. ' : k.runes ? 'Spark is ready: each cast uses a rune. ' : '') + 'You can change weapons later.';
  };
  const words = () => { $('#cr-hair-word').textContent = `${named('hair', look.hair).toLowerCase()} and ${STYLE_WORDS[look.style] || 'short'}`; $('#cr-tunic-word').textContent = named('tunic', look.tunic).toLowerCase(); };
  const draw = () => {
    menu.innerHTML = `<div class="create cr-reply">
      <section class="cr-mirror" aria-labelledby="cr-mirror-h"><h2 id="cr-mirror-h">How you look</h2>
        <div class="cr-mirror-in"><div class="cr-left"><div class="cr-port" id="crp"></div><button type="button" class="btn" id="cr-dice">Surprise me</button></div>
        <div class="cr-rows">
          <div class="cr-row"><span class="k" id="cr-gender-label">Gender</span><div class="sws" id="cr-genders" role="radiogroup" aria-labelledby="cr-gender-label">${genders()}</div></div>
          <div class="cr-row cr-row-wide"><span class="k" id="cr-style-label">Hair style</span><div class="sws styles" id="cr-styles" role="radiogroup" aria-labelledby="cr-style-label">${styles()}</div></div>
          <div class="cr-row"><span class="k" id="cr-hair-label">Hair</span>${swatches('hair')}</div>
          <div class="cr-row"><span class="k" id="cr-skin-label">Skin</span>${swatches('skin')}</div>
          <div class="cr-row"><span class="k" id="cr-tunic-label">Tunic</span>${swatches('tunic')}</div>
          <div class="cr-row"><span class="k" id="cr-face-label">Face</span><div class="sws faces" id="cr-faces" role="radiogroup" aria-labelledby="cr-face-label">${faces()}</div></div>
        </div></div></section>
      <div class="cr-form">
        <article class="letter-paper lw-sheet cr-reply-paper" aria-labelledby="cr-heading">
          <h1 id="cr-heading" class="letter-date" tabindex="-1">On the road, early spring</h1>
          <p class="letter-dear">Dear Peg,</p>
          <p>It’s <label class="lw-blank"><span class="sr-only">Your name</span><input id="crname" maxlength="20" placeholder="your name" autocomplete="off" spellcheck="false" value="${esc(name)}"></label>. I’m coming home to help. Tell Mabel I still know how to carry a bucket.</p>
          <p>My hair’s <b class="lw-ink" id="cr-hair-word"></b> these days, and my <b class="lw-ink" id="cr-tunic-word"></b> tunic’s seen a fair bit of road.</p>
          <p class="lw-tickline">I’ve packed my <span class="lw-ticks" id="cr-ticks" role="radiogroup" aria-label="Starting weapon"></span> and your letter. I’ll be there as soon as I can.</p>
          <p class="letter-sign"><small>See you at the well,</small><span class="lw-hand" id="cr-signature"></span></p>
          <p class="letter-ps">P.S. I’m bringing <span id="cr-pack"></span></p>
        </article>
        <p class="cr-note" id="cr-note"></p>
        <p id="cr-save-status" role="alert" hidden></p>
        <div class="lw-actions on"><button type="button" class="btn" id="cr-back">Back to title</button>
          <button type="button" class="btn" id="cr-reread">Reread Peg’s letter</button>
          <button type="button" class="btn primary" id="cr-go">${ico('quest')}<span>Seal and send</span></button></div></div></div>`;
    $('#cr-signature').textContent = heroName();
    words(); renderKit();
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
    DQ.S.journal = [{ t: Date.now(), kind: 'begin', icon: 'candle', town: 'willowbrook', text: `You come home to Withy Green with ${PACK_STORY[starter]}, five loaves and Peg’s letter in your pocket.` }];
    if (DQ.noteOrigin) for (const id of [...Object.keys(DQ.S.inv), ...Object.values(DQ.S.equip), DQ.S.ammo?.id]) if (id) DQ.noteOrigin(id, 'In your pack when you came home');
    if (DQ.save()) start(true);
    else { DQ.S = draft; showError(DQ.saveHealth); }
  };
  const begin = () => DQ.hasSave() ? DQ.modal({ title: 'Begin a new hero?', body: '<p>Your existing hero will be kept in automatic backups. Your new adventure replaces the active save.</p>', actions: [{ label: 'Begin new hero', primary: true, fn: commit }, { label: 'Keep existing hero' }] }) : commit();
  const write = () => {
    draw();
    menu.oninput = e => { if (e.target.id === 'crname') { name = e.target.value; $('#cr-signature').textContent = heroName(); } };
    menu.onchange = null;
    menu.onclick = e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.id === 'cr-go') return begin();
      if (t.id === 'cr-back') { DQ.S = previous; return showTitle(); }
      if (t.id === 'cr-reread') return readWrenLetter(write, write);
      DQ.sfx('click');
      if (t.id === 'cr-dice') {
        for (const k of ['skin', 'hair', 'tunic', 'style', 'gender']) look[k] = pick(D.LOOKS[k]);
        look.face = pick(DQ.HERO_FACES); name = pick(NAMES); starter = pick(Object.keys(D.STARTER_KITS));
        draw();
        $('#cr-dice').focus({ preventScroll: true });
      }
      if (t.dataset.kit) { starter = t.dataset.kit; renderKit(); $(`.lw-tick[data-kit="${starter}"]`)?.focus({ preventScroll: true }); }
      if (t.dataset.k) {
        look[t.dataset.k] = t.dataset.c;
        $$(`.swatch[data-k="${t.dataset.k}"]`).forEach(button => {
          button.classList.toggle('on', button === t);
          button.setAttribute('aria-checked', String(button === t));
        });
        $('#crp').innerHTML = portrait(); words();
        if (t.dataset.k !== 'face') $('#cr-faces').innerHTML = faces();
        if (t.dataset.k !== 'style') $('#cr-styles').innerHTML = styles();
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
    DQ.log(`Welcome to Withy Green, ${S.name}. Peg and Mabel both need a hand. Choose a village job to begin.`);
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
