/* One tooltip card (owner, 21 Dec 2026, polish sweep step 6, concept A "Picture card"): items, skills, creatures,
   perks and buildings share one layout. The thing's picture beside its name, a grey kind line under the name, one line
   of what it does, striped fact rows, one status line, and a quiet footer for where it comes from, what uses it and
   what it is worth. The older tooltip builders still write their pieces (each file adds its own line); this last pass
   arranges whatever they wrote into the card, so nothing they say is lost. Leaving this file out leaves the older
   tooltips (DQ.tipCard's default in js/fx.js passes them through). */
(() => {
const Q = DQ, D = Q.data, esc = Q.esc, S = () => Q.S, fmt = n => (Q.fmt ? Q.fmt(n) : String(n));
const frag = h => { const d = document.createElement('div'); d.innerHTML = h; return d; };
const take = (f, sel) => { const e = f.querySelector(sel); if (e) e.remove(); return e; };
const html = e => (e ? e.innerHTML : '');
const head = (pic, name, kind, sil) => `<div class="tc-head">${pic ? `<span class="tc-pic${sil ? ' sil' : ''}">${pic}</span>` : ''}<span class="tc-id"><b class="tc-name">${name}</b>${kind ? `<span class="tc-kind">${kind}</span>` : ''}</span></div>`;
const facts = rows => rows.length ? `<div class="tc-facts">${rows.map(([l, v, d]) => `<div class="tc-f"><span>${l}</span><span><b>${v}</b>${d || ''}</span></div>`).join('')}</div>` : '';
const status = (cls, words) => words ? `<div class="tc-st ${cls}">${words}</div>` : '';
const line = words => words ? `<p class="tc-line">${words}</p>` : '';
const notes = list => list.length ? `<div class="tc-notes">${list.join('')}</div>` : '';
const foot = list => list.length ? `<div class="tc-foot">${list.join('')}</div>` : '';
const rest = f => [...f.childNodes].map(n => n.nodeType === 1 ? n.outerHTML : (n.textContent.trim() ? `<div>${esc(n.textContent)}</div>` : '')).filter(Boolean);
/* the parts stay siblings so the tooltip's first speed shows the head alone (journal.css #tip.brief) */
const card = (kind, body) => body.replace('<div class="tc-head">', `<div class="tc-head" data-tc="${kind}">`);
const art = (k, id) => { try { return Q.artImage ? Q.artImage(k, id, 32, '', '') : ''; } catch (e) { return ''; } };

/* ---------- items ---------- */
const verbFor = it => it.type === 'tool' ? 'use' : it.slot === 'weapon' || it.slot === 'ammo' ? 'wield' : it.slot ? 'wear' : 'use';
const item = (id, h) => {
  const it = D.ITEMS[id]; if (!it || !h) return h;
  const f = frag(h);
  const name = take(f, ':scope > b'), em = take(f, ':scope > em'), gp = take(f, '.gear-purpose'), flav = take(f, '.flav'), purpose = take(f, '.item-purpose');
  const stat = take(f, '.stat-l'), cmp = take(f, '.cmpline'), made = [...f.querySelectorAll('.tip-made')]; made.forEach(e => e.remove());
  const worth = [...f.querySelectorAll(':scope > .dim')].find(e => /^Worth/.test(e.textContent.trim())); if (worth) worth.remove();
  const routes = [...f.querySelectorAll('.item-route-section')]; routes.forEach(e => e.remove());
  const tail = [...f.querySelectorAll('.item-origin, .uses')]; tail.forEach(e => e.remove());
  /* stat rows, each with its change against what is worn */
  const delta = {};
  if (cmp) for (const s of cmp.querySelectorAll('span:not(.gear-cmp)')) { const m = s.textContent.trim().match(/^(.+?) ([+−-][\d.,]+%?)$/); if (m) delta[m[1]] = [m[2], /^[−-]/.test(m[2]) ? 'dn' : 'up']; }
  const rows = [];
  if (stat) for (const part of stat.textContent.split(', ')) { const m = part.trim().match(/^(.+?) ([+−-]?[\d.,]+%?)$/); if (!m) continue; const d = delta[m[1]]; rows.push([esc(m[1]), esc(m[2]), d ? `<span class="${d[1]}">${esc(d[0])}</span>` : '']); }
  let lead = '';
  if (gp) { const t = gp.textContent, m = t.match(/([\d.]+)s base attack(?:, ([\w ]+))?/); if (m) rows.push(['Speed', `${(+m[1]).toFixed(1)} s${m[2] ? ', ' + esc(m[2].trim()) : ''}`]); lead = esc(t.replace(/(^|, )[\d.]+s base attack.*$/, '')); if (m && t.indexOf(m[0]) === 0) lead = ''; }
  /* requirements become one status line; a food's healing a fact */
  const reqs = [], bad = [];
  for (const e of [...f.querySelectorAll(':scope > .ok, :scope > .bad')]) {
    const t = e.textContent.trim(), r = t.match(/^([✓✗])\s*(.+? \d+)$/);
    if (r) { (r[1] === '✓' ? reqs : bad).push(esc(r[2])); e.remove(); continue; }
    const hp = t.match(/^\+(\d+) HP$/); if (hp) { rows.unshift(['Heals', `+${hp[1]} HP`]); e.remove(); }
  }
  const st = bad.length ? status('no', `Needs ${bad.join(' and ')}`) : reqs.length ? status('ok', `✓ You can ${verbFor(it)} this (${reqs.join(', ')})`) : '';
  const say = html(purpose) || html(flav) || lead, more = purpose && flav ? `<p class="tc-flav">${html(flav)}</p>` : '';
  const footer = [...routes.map(s => { const k = s.querySelector('.tt-k'), label = /where/i.test(k ? k.textContent : '') ? 'Used in' : 'Comes from'; const icons = s.querySelector('.item-route-icons'); return `<div class="tc-icons"><span>${label}</span>${icons ? icons.outerHTML : ''}</div>`; }),
    ...tail.map(e => e.outerHTML), worth ? `<div class="tc-worth">${html(worth)}</div>` : ''].filter(Boolean);
  return card('item', head(art('item', id), name ? html(name) : esc(it.name), html(em)).replace(/<\/span><\/div>$/, made.map(e => `<span class="tc-made">${html(e)}</span>`).join('') + '</span></div>') + line(say) + more + facts(rows) + st + notes(rest(f)) + foot(footer));
};

/* ---------- creatures ---------- */
const mon = (id, h) => {
  if (!h) return h;
  const m = D.MON[id], f = frag(h);
  const name = take(f, ':scope > b'), em = take(f, ':scope > em');
  const emT = em ? em.textContent : '', defeated = emT.split(', ')[0], coins = (emT.match(/drops coins \(([^)]*)\)/) || [])[1];
  const rows = []; if (coins) rows.push(['Drops', `coins (${esc(coins.replace('-', '–'))})`]);
  let found = 0, unfound = 0;
  for (const e of [...f.querySelectorAll(':scope > div')]) {
    const t = e.textContent.trim();
    const r = t.match(/^(Common|Uncommon|Rare|Elite|Legendary|Mythical|Very rare): (.*)$/);
    if (r) { const u = r[2].match(/(\d+) undiscovered/); unfound += u ? +u[1] : 0; found += r[2].replace(/,?\s*\d+ undiscovered/, '').split(',').filter(s => s.trim()).length; e.remove(); continue; }
    if (/^Research it to see every drop/.test(t)) { e.remove(); continue; }
    const w = t.match(/^(Weak|Resists): (.*)$/); if (w) { rows.push([w[1] === 'Weak' ? 'Weak to' : 'Resists', esc(w[2])]); e.remove(); }
  }
  if (found) rows.push(['Drops found', fmt(found)]);
  if (unfound) rows.push(['Still to find', `${fmt(unfound)} drop${unfound === 1 ? '' : 's'}`]);
  let st = '', footer = [];
  for (const e of [...f.querySelectorAll(':scope > .dim')]) {
    const t = e.textContent.trim();
    const g = t.match(/^Research (\d+\/6)(.*)$/); if (g) { st = status('nx', `Field guide ${esc(g[1])}${esc(g[2])}`); e.remove(); continue; }
    const k = t.match(/^(\d+) defeats reveal weaknesses\.?$/); if (k) { footer.push(`<div>${k[1]} defeats show its weak spots</div>`); e.remove(); }
  }
  const town = m && D.TOWN && D.TOWN[m.town] ? D.TOWN[m.town].name : '';
  const kind = m ? `Creature${m.cl ? ', level ' + m.cl : ''}${town ? ', ' + esc(town) : ''}` : 'Animal';
  return card('mon', head(art('creature', id), name ? html(name) : esc(Q.monName && m ? Q.monName(m) : id), kind) + line(esc(defeated ? defeated.replace(/^Not yet defeated$/, 'Not defeated yet.').replace(/defeated$/, 'defeated.') : '')) + facts(rows) + st + notes(rest(f)) + foot(footer));
};

/* ---------- skills (the rail's tooltip and the older skill one) ---------- */
const groupOf = sk => { if (['melee', 'ranged', 'magic', 'attack', 'strength', 'defence', 'hitpoints'].includes(sk)) return 'Combat'; const g = (Q.ui && Q.ui.DOCK_GROUPS || []).find(([, list]) => list.includes(sk)); return g ? g[0] : ''; };
const skill = (sk, h) => {
  const s = D.SK[sk]; if (!s || !h) return h;
  const f = frag(h), th = take(f, '.tt-head');
  /* the older skill tooltip ends on a short blurb of its own: the card's line says it instead */
  const blurbEl = [...f.querySelectorAll(':scope > .dim')].pop(); if (blurbEl && blurbEl === f.lastElementChild) blurbEl.remove(); const blurb = s.blurb || (blurbEl ? blurbEl.textContent.trim() : '');
  const learned = Q.skillUnlocked ? Q.skillUnlocked(sk) : true, g = groupOf(sk);
  const kind = `${g ? g + ' skill' : 'Skill'}, ${learned ? 'Level ' + Q.lvl(sk) : 'Not learned yet'}`;
  if (th) { const old = th.querySelector('small'); if (old && !learned && !/Not learned/.test(old.textContent)) f.prepend(Object.assign(document.createElement('div'), { className: 'tc-st no', textContent: old.textContent })); }
  return card('skill', head(art('skill', sk), esc(s.name), kind) + line(esc(blurb || '')) + rest(f).join(''));
};

/* ---------- perks (the skill page's perk chips) ---------- */
Q.tips.perk = a => {
  const [sk, lv] = String(a).split(':'), s = D.SK[sk], p = (D.PERKS || []).find(x => String(x.lvl) === lv); if (!s || !p) return '';
  const VERB = { fishing: 'fish', woodcutting: 'chop', mining: 'mine', farming: 'farm', hunting: 'hunt', thieving: 'steal', cooking: 'cook', smithing: 'smith', crafting: 'craft', magic: 'cast' };
  const own = Q.lvl(sk) >= p.lvl, does = p.speed ? (VERB[sk] ? `You ${VERB[sk]} ${Math.round(p.speed * 100)}% faster.` : `${s.name} is ${Math.round(p.speed * 100)}% faster.`) : `${Math.round(p.dbl * 100)}% chance of a double.`;
  return card('perk', head(art('skill', sk), esc(p.name), `Perk, ${esc(s.name)} ${p.lvl}`) + line(esc(does)) + (own ? status('ok', '✓ Yours') : status('nx', `At ${esc(s.name)} ${p.lvl}, ${fmt(p.lvl - Q.lvl(sk))} to go`)));
};

/* ---------- buildings (restoration sites) ---------- */
Q.tips.site = id => {
  const p = D.PROJECTS && D.PROJECTS[id]; if (!p) return '';
  const ps = Q.projectState ? Q.projectState(id) : '', lab = Q.PROJECT_STATE && Q.PROJECT_STATE[ps] ? Q.PROJECT_STATE[ps][0] : '';
  const given = (S().projectGiven || {})[id] || {}, done = !!S().projects[id];
  const short = Object.fromEntries(Q.projectShortfall ? Q.projectShortfall(id) : []);
  /* what is held counts the things a site takes in its place (oak logs for the well's logs), as the site does */
  const rows = done ? [] : Object.entries(p.cost || {}).map(([k, need]) => { const n = need - (short[k] || 0), ok = !short[k], nm = k === 'coins' ? 'Coins' : (Q.itemDiscovered && !Q.itemDiscovered(k) ? '???' : (D.ITEMS[k] ? D.ITEMS[k].name : k)); return [esc(nm), `${fmt(n)} / ${fmt(need)}`, ok ? '<span class="up">✓</span>' : '']; });
  let pic = ''; try { const A = Q.pixelArt, c = A && A.stageCanvas && A.stageCanvas(p.art || id, Q.projectStage ? Q.projectStage(id) : 4, 2); const u = c && (c.toDataURL ? c.toDataURL() : c.src); if (u) pic = `<img class="px" src="${u}" width="32" height="32" alt="">`; } catch (e) {}
  const town = D.TOWN && D.TOWN[p.town] ? D.TOWN[p.town].name : '';
  const cls = ps === 'ready' || done ? 'ok' : ps === 'can' ? 'nx' : 'no';
  return card('site', head(pic, esc(p.name), `Restoration${town ? ' in ' + esc(town) : ''}`) + line(esc(done && Q.projectGain ? Q.projectGain(id) : p.reward || '')) + facts(rows) + status(cls, done ? '✓ Restored' : (cls === 'ok' ? '✓ ' : '') + esc(lab)));
};

/* the last pass: every older builder's tooltip arranged into the card */
Q.tipCard = (kind, arg, h, t) => {
  try {
    /* perk chips and site signs keep a plain text tip for when this file is left out, and name their card here */
    const own = t && t.dataset && t.dataset.tipcard; if (own) { const i = own.indexOf(':'), k = own.slice(0, i), a = own.slice(i + 1); const c = Q.tips[k] && Q.tips[k](a, t); if (c) return c; }
    if (!h || /class="tc-head/.test(h)) return h;
    if (kind === 'item') return item(arg, h);
    if (kind === 'mon') return mon(arg, h);
    if (kind === 'rail' || kind === 'skill') return skill(arg, h);
  } catch (e) { console.warn('tip card', kind, e); }
  return h;
};
})();
