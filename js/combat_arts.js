/* Idlewick: combat arts (owner, 22 Nov 2026: "each combat type - ranged, melee and magic - [should work] like magic,
   where as you use them they level up and you can then unlock new skills and specialties").
   Melee and Ranged now have a book like Magic's spellbook: ten arts each, opened by that style's own level. You choose
   one per style (S.arts.melee / S.arts.ranged); it is used whenever you fight with that style, the way a chosen spell is.
   An art changes accuracy or damage, can change the damage type (thrusts stab, maces crush, fire arrows burn), or adds
   an effect on a hit (bleeding, pinning, striking twice, a hunter's mark on animals). The spellbook grows from five
   spells to twelve across the four elements. Effects reach combat through DQ.pstats, the dtype the engine reads
   (ps.dtype) and DQ.artHit; nothing else about combat changes. Page: Combat → Combat arts. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico } = Q;
/* a technique's trade-off as chips and one line on when it helps, read from its numbers (owner, 21 Dec 2026) */
const pctChip = (v, n) => `<span class="arts-chip ${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}% ${n}</span>`;
const artChips = a => [a.dtype ? `<span class="arts-chip">${esc(D.DTYPES[a.dtype] ? D.DTYPES[a.dtype].name : a.dtype)} damage</span>` : '', a.bleed ? '<span class="arts-chip">Hits make the foe bleed</span>' : '', a.pin ? '<span class="arts-chip">Hits pin the foe</span>' : '',
  a.twice ? `<span class="arts-chip">Every ${a.twice}th attack hits twice</span>` : '', a.animals ? pctChip(a.animals, 'Damage to animals') : '', a.others ? pctChip(a.others, 'Damage to others') : '',
  a.acc ? pctChip(a.acc, 'Accuracy') : '', a.dmg ? pctChip(a.dmg, 'Damage') : '', a.dr ? pctChip(-a.dr, 'Damage taken').replace('down', 'up') : ''].join('');
const artWhen = a => a.animals ? 'Good against animals and weaker against everything else.' : a.bleed ? 'Good in long fights, where the bleeding adds up.'
  : a.pin ? 'Good against creatures that hit hard: a pinned foe misses more.' : a.dr ? 'Good when fights are hurting you more than you’d like.'
  : a.twice ? 'Good for steady damage once you land most blows.' : a.dtype && !a.acc ? 'Use it on creatures weak to it. The foe card in a fight says which.'
  : a.acc > 0 && a.dmg > 0 ? 'Better at everything, with nothing to give up.' : a.acc > 0 ? 'Good when you miss a lot.' : a.dmg > 0 ? 'Good once you land most of your blows.' : '';
/* ---------- the books ---------- */
const ART = (id, name, lvl, text, fx) => ({ id, name, lvl, text, ...fx });
D.ARTS = {
  /* power-neutral by design (22 Nov audit): each art trades one thing for another, changes the damage type, or adds
     an effect at a cost, so boss balance (scripts/sim-bosses.cjs, run without arts) still holds. Capstones give +4%/+4%. */
  melee: [
    ART('steady', 'Steady Strikes', 1, 'Accuracy +8%, but damage −6%', { acc: .08, dmg: -.06 }),
    ART('cleave_art', 'Cleaving Blows', 8, 'Slash damage', { dtype: 'slash' }),
    ART('thrust', 'Piercing Thrust', 15, 'Stab damage', { dtype: 'stab' }),
    ART('crush_art', 'Crushing Blows', 22, 'Crush damage', { dtype: 'crush' }),
    ART('heavy', 'Heavy Swing', 30, 'Damage +14%, but accuracy −12%', { dmg: .14, acc: -.12 }),
    ART('bleed', 'Bleeding Edge', 40, 'Hits make the foe bleed, but damage −8%', { bleed: true, dmg: -.08 }),
    ART('breaker', 'Guard Breaker', 50, 'Accuracy +15%, but damage −10%', { acc: .15, dmg: -.1 }),
    ART('riposte', 'Riposte', 62, 'Damage taken −8%, but damage dealt −8%', { dr: .08, dmg: -.08 }),
    ART('whirl', 'Whirlwind', 75, 'Every 5th attack strikes twice, but damage −12%', { twice: 5, dmg: -.12 }),
    ART('master_form', 'Master’s Form', 90, 'Damage and accuracy +4%', { dmg: .04, acc: .04 })
  ],
  ranged: [
    ART('aimed_draw', 'Aimed Draw', 1, 'Accuracy +8%, but damage −6%', { acc: .08, dmg: -.06 }),
    ART('broadhead', 'Broadheads', 8, 'Damage +10%, but accuracy −8%', { dmg: .1, acc: -.08 }),
    ART('fire_arrows', 'Fire Arrows', 16, 'Fire damage', { dtype: 'fire' }),
    ART('frost_arrows', 'Frost Arrows', 28, 'Frost damage', { dtype: 'frost' }),
    ART('pinning', 'Pinning Shot', 36, 'Hits pin the foe, but damage −8%', { pin: true, dmg: -.08 }),
    ART('storm_arrows', 'Storm Arrows', 46, 'Storm damage', { dtype: 'storm' }),
    ART('hunters_mark', 'Hunter’s Mark', 55, 'Animals: damage +20%; others: damage −6%', { animals: .2, others: -.06 }),
    ART('volley_art', 'Volley', 66, 'Every 5th shot hits twice, but damage −12%', { twice: 5, dmg: -.12 }),
    ART('piercing_bolt', 'Piercing Bolt', 78, 'Accuracy +15%, but damage −10%', { acc: .15, dmg: -.1 }),
    ART('starshot', 'Starshot', 90, 'Aether damage, damage and accuracy +4%', { dtype: 'aether', dmg: .04, acc: .04 })
  ]
};
D.ART = Object.fromEntries(Object.values(D.ARTS).flat().map(a => [a.id, a]));
/* the spellbook: the five spells stay, seven join them between and after */
/* the new spells fill elements and levels between the old ones; none hits harder than Aether Blast (36), so Magic
   stays level with Melee and Ranged (D.STYLE_TUNE parity); the late ones are worth it for their element and cost */
const MORE = [['ember_dart', 'Ember Dart', 6, 7, 1, 'fire'], ['gale', 'Gale Cutter', 18, 12, 2, 'storm'], ['hail', 'Hailstorm', 34, 20, 3, 'frost'], ['inferno', 'Inferno', 49, 30, 4, 'fire'],
  ['blizzard', 'Blizzard', 66, 36, 5, 'frost'], ['tempest', 'Tempest', 76, 36, 4, 'storm'], ['starfall', 'Starfall', 86, 36, 3, 'aether']];
for (const [id, name, lvl, max, runes, el] of MORE) if (!D.SPELLS.some(s => s.id === id)) { D.SPELLS.push({ id, name, lvl, max, runes }); D.SPELL_EL[id] = el; ((D.UNL.magic = D.UNL.magic || {})[lvl] = D.UNL.magic[lvl] || []).push(name + ' spell'); }
D.SPELLS.sort((a, b) => a.lvl - b.lvl);
for (const [sk, list] of Object.entries(D.ARTS)) for (const a of list) if (a.lvl > 1) ((D.UNL[sk] = D.UNL[sk] || {})[a.lvl] = D.UNL[sk][a.lvl] || []).push(`${a.name} (New combat art)`);
/* ---------- which art is in use ---------- */
const open = a => a && Q.lvl(Object.keys(D.ARTS).find(k => D.ARTS[k].includes(a))) >= a.lvl;
Q.artFor = style => { const list = D.ARTS[style]; if (!list) return null; const id = (S().arts || {})[style], a = D.ART[id]; return open(a) ? a : list[0]; };
Q.setArt = (style, id) => { const a = D.ART[id]; if (!a || !D.ARTS[style] || !D.ARTS[style].includes(a) || !open(a)) return false; (S().arts ||= {})[style] = id; Q.save(); Q.fxDirty && Q.fxDirty(); return true; };
const ps0 = Q.pstats;
Q.pstats = () => { const ps = ps0(); const a = Q.artFor(ps.style); if (!a) return ps;
  ps.art = a; ps.acc *= 1 + (a.acc || 0); if (a.dmg) { ps.maxRaw *= 1 + a.dmg; ps.max = Math.max(1, Math.round(ps.maxRaw)); }
  if (a.dtype) ps.dtype = a.dtype; if (a.dr) ps.red = Math.min(.75, ps.red + a.dr); return ps; };
const dt0 = Q.myDtype; if (dt0) Q.myDtype = () => { const st = Q.weaponStyle(), a = st !== 'magic' && Q.artFor(st); return a && a.dtype ? a.dtype : dt0(); };
/* effects on a hit: called by the engine with the hit already rolled */
Q.artHit = (ps, dealt, m, f, max) => { const a = ps && ps.art; if (!a) return dealt;
  if (a.animals) dealt = Math.max(1, Math.round(dealt * (1 + (m.hl ? a.animals : (a.others || 0)))));
  if (a.bleed) f.poison = Math.min(3, (f.poison || 0) + 1);
  if (a.pin) f.pinned = 2;
  if (a.twice && f.pa % a.twice === 0) { dealt += Q.rnd(1, Math.max(1, Math.round(max))); Q.splat('foe', a.name, 'hit', 180); }
  return dealt; };
/* ---------- the page: Combat → Combat arts ---------- */
/* each technique, shot and spell has its own 64 x 64 drawing of the move (js/pixel_items_big_arts.js, owner 12 Dec
   2026), shown at 1x on its card; a locked one is the card's silhouette */
Q.movePic = (style, id, alt = '') => { const A = Q.pixelArt, u = A && A.artBigUrl && A.artBigUrl(style, id); return u ? A.img(u, 64, 64, 64, 'px-big move-pic', alt) : ''; };
/* one style's book, used by the Melee, Ranged and Magic pages (combat_skills.js) */
Q.artsBook = style => {
  const st = Q.weaponStyle(), tab = style;
  let cards, focus, portrait;
  if (tab === 'magic') {
    const cur = D.SPELLS.find(s => s.id === S().spell && Q.lvl('magic') >= s.lvl) || D.SPELLS[0];
    cards = D.SPELLS.map(sp => { const ok = Q.lvl('magic') >= sp.lvl, el = D.DTYPES[D.SPELL_EL[sp.id]];
      return `<button type="button" class="illustrated-card art-card ${ok ? '' : 'locked'} ${sp === cur ? 'selected' : ''}" data-do="${ok ? 'artspell' : ''}" data-a="${sp.id}" ${ok ? '' : 'disabled'} aria-pressed="${sp === cur}">${Q.movePic('magic', sp.id, ok ? sp.name : 'Unknown spell')}<b>${ok ? esc(sp.name) : '???'}</b><small>${ok ? `${esc(el.name)}, hits up to ${Q.spellMax ? Q.spellMax(sp) : sp.max}, ${sp.runes} rune${sp.runes > 1 ? 's' : ''}` : `${ico('lock')}${UI.toGo(`Level ${sp.lvl}`, 'magic')}`}</small></button>`; }).join('');
    portrait=Q.movePic('magic',cur.id,cur.name);
    const el = D.DTYPES[D.SPELL_EL[cur.id]];
    focus = `<h2>${esc(cur.name)}</h2><p>${esc(el.name)}, hits up to ${Q.spellTop(cur)}, ${Q.spellRunesSay(cur)}</p>`;
  } else {
    const cur = Q.artFor(tab); portrait=Q.movePic(tab,cur.id,cur.name);
    cards = D.ARTS[tab].map(a => { const ok = open(a), el = a.dtype && D.DTYPES[a.dtype];
      return `<button type="button" class="illustrated-card art-card ${ok ? '' : 'locked'} ${a === cur ? 'selected' : ''}" data-do="${ok ? 'artpick' : ''}" data-a="${tab}" data-b="${a.id}" ${ok ? '' : 'disabled'} aria-pressed="${a === cur}">${Q.movePic(tab, a.id, ok ? a.name : 'Unknown technique')}<b>${ok ? esc(a.name) : '???'}</b><small>${ok ? esc(a.text) : `${ico('lock')}${UI.toGo(`Level ${a.lvl}`, tab)}`}</small></button>`; }).join('');
    focus = `<h2>${esc(cur.name)}</h2><div class="arts-chips">${artChips(cur)}</div><p class="arts-when">${esc(artWhen(cur))}</p>${st === tab ? '' : `<p class="dim">Used with ${tab === 'melee' ? 'a melee weapon' : 'a ranged weapon'}. You are holding ${st === 'magic' ? 'a staff or wand' : st === 'ranged' ? 'a ranged weapon' : 'a melee weapon'}.</p>`}`;
  }
  const next = (tab === 'magic' ? D.SPELLS : D.ARTS[tab]).find(x => Q.lvl(tab) < x.lvl), what = tab === 'magic' ? 'spell' : tab === 'ranged' ? 'shot' : 'technique';
  /* the move's own 64 x 64 drawing at 2x beside its name, its trade-off as chips, when it helps, and the next one as a
     silhouette (owner, 21 Dec 2026, polish sweep step 5) */
  const big = portrait ? portrait.replace(/width="\d+" height="\d+"/, 'width="128" height="128"') : '', head = focus.replace('<h2>', '<span class="k">In use</span><h2>');
  const nextPic = next ? (Q.movePic(tab, next.id, '') || '').replace('class="', 'class="arts-sil ') : '';
  return `<div class="arts-page"><section class="panel arts-focus"><div class="arts-top"><div class="arts-portrait" aria-hidden="true">${big}</div><div class="arts-txt">${head}</div></div><div class="arts-context">${next ? `<span class="arts-next-pic" aria-hidden="true">${nextPic}</span><p><span class="k">Next ${what}</span>???, ${esc(D.SK[tab].name)} ${next.lvl}, ${next.lvl - Q.lvl(tab)} to go</p>` : `<p>All ${what}s learned.</p>`}<button class="btn skill-route" data-do="go" data-a="combat">${Q.artImage('skill',tab,32)}<span>Open Combat</span></button></div></section>
  <section class="panel arts-book"><div class="illustrated-choices arts-grid">${cards}</div></section></div>`;
};
/* the old Combat arts tab now opens the book of the style you fight with */
UI.V.arts = () => {
  const style = Q.weaponStyle();
  UI.selectStyleBook(style);
  setTimeout(() => { if (UI.view === 'arts') Q.go(style); }, 0);
  return UI.V[style]();
};
Object.assign(UI.DO, {
  artpick: (style, id) => { if (Q.setArt(style, id)) { Q.sfx && Q.sfx('tab'); UI.render(false); } },
  artspell: id => { const sp = D.SPELLS.find(s => s.id === id); if (!sp || Q.lvl('magic') < sp.lvl) return; S().spell = id; S().spellOn = true; Q.save(); Q.sfx && Q.sfx('tab'); UI.render(false); }
});
/* the combat page's Abilities panel shows the technique, shot or spell in use as its first tile, beside the abilities
   (owner, 26 Nov 2026: "techniques unlocked in melee, ranged and magic should be included in the abilities section");
   it opens that style's book. Before 26 Nov this was a link in the Fighting style panel. */
const render0 = UI.render;
const place = () => { if (UI.view !== 'combat') return; const box = document.querySelector('#view .combat-abils'); if (!box || box.querySelector('.cx-art')) return;
  /* 4 Dec 2026: the spell is a slot of its own beside any weapon, so the panel shows the weapon's technique or shot and
     then the spell (UI.spellLabel, js/combat_board.js); a staff has no technique, only its spell */
  const st = Q.weaponStyle(), art = st === 'magic' ? null : Q.artFor(st), sl = UI.spellLabel ? UI.spellLabel() : null; if (!art && !sl) return;
  const kind = st === 'ranged' ? 'Shot' : 'Technique', tight = document.documentElement.classList.contains('short') || document.documentElement.classList.contains('rail-tight');
  const artTip = art ? `text:${esc(kind)}: ${esc(art.name)}${art.text ? '. ' + esc(art.text) : ''}. Choose another in ${esc(D.SK[st] ? D.SK[st].name : st)}` : '';
  /* windows under 1180 page px tall (html.rail-tight, a 1080 screen included): on the panel's heading line, so the
     column's three empty slots stay inside the window (polish audit, 30 Nov 2026) */
  if (tight) { const k = box.querySelector('.kit-head .k'); if (!k) return;
    k.insertAdjacentHTML('afterend', (art ? `<button type="button" class="linkish cx-art cx-art-line" data-do="go" data-a="${st}" data-tip="${artTip}">${ico('book')}<span>${esc(art.name)}</span></button>` : '') + (sl ? `<button type="button" class="linkish cx-art cx-art-line cx-spell ${sl.on ? '' : 'off'}" data-do="spellpick" data-tip="text:${esc(sl.tip)}">${ico('magic')}<span>${esc(sl.name)}</span>${sl.on && !sl.dry ? '<span class="cx-charge" role="progressbar" aria-label="Magic charge" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-spellcharge></i><span class="cx-charge-label">Charging 0%</span></span>' : ''}</button>` : '')); charge(); return; }
  const html = (art ? `<button type="button" class="ab-tile on cx-art" data-do="go" data-a="${st}" data-tip="${artTip}">${ico('book')}<b>${esc(art.name)}</b><small>${kind}</small></button>` : '') + (sl ? `<button type="button" class="ab-tile on cx-art cx-spell ${sl.on ? '' : 'idle'}" data-do="spellpick" data-tip="text:${esc(sl.tip)}">${ico('magic')}<b>${esc(sl.name)}</b><small>${esc(sl.small)}</small>${sl.on && !sl.dry ? '<span class="cx-charge" role="progressbar" aria-label="Magic charge" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-spellcharge></i><span class="cx-charge-label">Charging 0%</span></span>' : ''}</button>` : '');
  const grid = box.querySelector('.ab-tile')?.parentElement; if (grid) grid.insertAdjacentHTML('afterbegin', html); else box.querySelector('.kit-head')?.insertAdjacentHTML('afterend', html); };
/* the spell's charge: how far the readied spell is toward its next cast, between the engine's ticks too (display only) */
/* It fills at an even pace and is full just as the spell goes: the cast rides on a blow, so the bar works out which blow
   that will be and closes the gap that is left over the time that is left (owner, 27 Dec 2026: it used to run ahead, sit
   at 100% and jump). It never goes backwards but for the cast, when it empties */
let charging = false, fill = 0, castAt = -1e9, filling = null;
const fillStep = (dt, now) => { const f = Q.fight, a = Q.act, sp = f && a?.kind === 'fight' && Q.castSpell ? Q.castSpell() : null;
  if (!sp) { filling = null; fill = 0; return 0; }
  const every = Q.spellEvery(sp), gain = a.dur * D.PACE[a.pace || 'steady'].speed;
  if (filling !== f) { filling = f; fill = Math.min(1, (f.st || 0) / every); }
  const blows = Math.max(1, Math.ceil((every - (f.st || 0)) / Math.max(1, gain) - 1e-6)) + (f.tracking > 0 ? f.tracking : 0), left = Math.max(0, a.t0 + a.dur - Date.now()) + (blows - 1) * a.dur;
  fill = left <= dt ? 1 : Math.min(1, fill + (1 - fill) * dt / left);
  /* the cast empties it, over a third of a second */
  const out = 1 - (now - castAt) / 350; return out > 0 ? Math.max(fill, out * out) : fill; };
const showFill = k => { const n = Math.round(k * 100), w = (k * 100).toFixed(2) + '%';
  document.querySelectorAll('#view [data-spellcharge]').forEach(b => { if (b.style.width !== w) b.style.width = w; const row = b.parentElement, label = row.querySelector('.cx-charge-label'), text = Q.act?.kind !== 'fight' ? 'Waiting for combat' : n >= 100 ? 'Ready' : 'Charging ' + n + '%';
    if (row.getAttribute('aria-valuenow') !== String(n)) row.setAttribute('aria-valuenow', String(n)); if (label && label.textContent !== text && !row.closest('.cx-cast')) label.textContent = text; }); };
const charge = () => { showFill(fill); if (charging || !Q.frame) return; charging = true; let last = performance.now();
  Q.frame.add(() => { if (UI.view !== 'combat' || !document.querySelector('#view .cx-charge')) { charging = false; filling = null; return false; } const now = performance.now(), dt = Math.min(250, now - last); last = now; showFill(fillStep(dt, now)); }); };
UI.spellFill = () => fill; // for tests
Q.on && Q.on('spellcast', e => { const again = performance.now() - castAt < 60; castAt = performance.now(); fill = 0; if (again) return; /* a twin's second bolt is the same cast */
  const t0 = document.querySelector('#view .cx-spell'); if (t0 && e && !t0.textContent.includes(e.name)) { document.querySelectorAll('#view .cx-art').forEach(x => x.remove()); try { place(); charge(); } catch (err) {} }
  document.querySelectorAll('#view .cx-spell').forEach(t => { t.classList.add('cx-cast'); const label = t.querySelector('.cx-charge-label'); if (label) label.textContent = 'Cast!'; setTimeout(() => t.classList.remove('cx-cast'), 500); }); });
UI.render = (...a) => { const r = render0(...a); try { place(); charge(); setTimeout(() => { place(); charge(); }, 0); } catch (e) {} return r; };
})();
