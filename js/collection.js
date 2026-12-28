/* Odds and tries for the museum (owner, 21 Dec 2026, polish sweep decision 24: "Fold into the Museum"). The old
   Collection page is gone: each museum wing's side panel shows, for the entry picked, its real odds and how many tries
   the hero has had, read from the live save: a beast's source in the Menagerie, a boss's rare drops in the Trophy
   Hall, a lucky find's count in Lucky finds, and the drop a creature's Hall of Creatures entry asks for. Hatching eggs
   and their countdowns live in the yard. Nothing here changes any odds. Each try is its own roll; the meter only
   compares your tries with the average needed, so a long dry streak is visible and honest. The old page id opens the
   Museum. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, fmt } = Q;
const SK_STAT = { fishing: ['catch', 'catches'], woodcutting: ['chop', 'logs cut'], mining: ['mine', 'ores mined'], thieving: ['thieve', 'pockets picked'], cooking: ['cook', 'dishes cooked'], crafting: ['craft', 'things crafted'], smithing: [['smelt', 'smith'], 'bars and pieces made'], sailing: ['voyage', 'voyages'], carpentry: ['carve', 'pieces carved'] };
const stat = k => (Array.isArray(k) ? k : [k]).reduce((n, x) => n + (S().stats[x] || 0), 0);
const oneIn = p => p >= 1 ? 'Guaranteed' : `${Q.chancePct(p)} chance`;
/* a companion's source: where, the odds per try, and tries so far */
Q.petOdds = id => { const p = D.PET[id], s = p.src || {};
  if (s.type === 'skill') { const st = SK_STAT[s.skill] || ['', 'actions']; return { where: D.SK[s.skill].name, p: s.chance, per: 'action', tries: st[0] ? stat(st[0]) : 0, unit: st[1], go: D.SK[s.skill].page || s.skill }; }
  if (s.type === 'harvest') return { where: 'Farming', p: s.chance, per: 'harvest', tries: S().stats.harvest || 0, unit: 'harvests', go: 'farming' };
  if (s.type === 'boss') return { where: D.MON[s.mon].name, p: s.chance, per: 'victory', tries: S().beast.kills[s.mon] || 0, unit: 'victories', go: 'combat' };
  if (s.type === 'shop') return { where: `Shop, ${D.TOWN[s.town].name}`, price: s.price, go: 'bestiary' };
  if (s.type === 'hunt') { const m = D.MON[s.mon]; return { where: `${(n => n === 'Unknown creature' ? '' : n + ', ')(Q.monName ? Q.monName(m) : m.name)}${D.TOWN[m.town].name} or traps`, p: Math.max(.008, .05 - m.cl * .00035), per: 'defeat', tries: S().beast.kills[m.id] || 0, unit: 'defeated', go: 'combat' }; }
  return { where: 'Unknown' }; };
const meter = (tries, p) => { const exp = Math.max(1, Math.round(1 / p)), pct = Math.min(100, Math.round(tries / exp * 100)); return `<span class="col-meter ${tries > exp ? 'over' : ''}" data-tip="text:Your tries against the average needed"><span class="bar"><i style="width:${pct}%"></i></span></span>`; };
const row = (cls, art, name, sub, right) => `<div class="mu-odds-row ${cls}"><span class="mu-odds-art">${art}</span><span class="mu-odds-t"><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="mu-odds-o">${right}</span></div>`;
const tries = (n, unit, p) => `<small class="mu-tries">${fmt(n)} ${unit} so far</small>${meter(n, p)}`;
const itemArt = (id, known) => `<span class="activity-item-art ${known ? '' : 'blackout'}" style="--art-size:32px">${Q.itemIco(D.ITEMS[id])}</span>`;
/* a beast in the Menagerie: where it comes from, its odds and your tries, or the egg warming in the yard */
const beastOdds = id => { const own = S().pets.owned[id], egg = Q.eggOf && Q.eggOf(id); if (own) return '';
  if (egg) return `<p class="mu-odds-line">An egg is warming in the yard, hatches in <span data-beast-due="${egg.due}">${Q.fmtTime(Math.max(0, egg.due - Date.now()))}</span></p>`;
  const o = Q.petOdds(id); if (!o || o.where === 'Unknown') return '';
  const odds = o.price ? `${fmt(o.price)} coins` : o.luck ? (o.p ? `${oneIn(o.p)} each task, ${oneIn(o.kill)} each victory` : '') : o.per === 'try' && o.p ? `${Math.round(o.p * 100)}% chance a try` : o.trap ? `${o.tracks}/5 tracks` : o.p ? `${oneIn(o.p)} per ${o.per}` : '';
  const counted = o.p && !o.luck && o.per !== 'try' && !o.price;
  return `<div class="mu-odds"><span class="k">How to get this beast</span>${row('', '', esc(o.where), '', `<b>${esc(odds)}</b>${counted ? tries(o.tries || 0, o.unit, o.p) : ''}`)}</div>`; };
/* a boss's or mini-boss's rare drops, in the Trophy Hall */
UI.bossDropRows = m => { const kills = S().beast.kills[m.id] || 0, met = kills > 0 || (Q.combatLvl && Q.combatLvl() >= (m.boss || m.mini || {}).req);
  return (m.drops || []).filter(([id, , p]) => { const it = D.ITEMS[id]; return it && p < .2 && (it.slot || it.unique || it.rare); }).map(([id, , p]) => { const found = !!(S().beast.drops || {})[m.id + ':' + id];
    return row(found ? 'got' : '', itemArt(id, found || met), found || met ? esc(D.ITEMS[id].name) : '???', '', found ? `<span class="tag ok">✓ Found</span>` : `<b>${oneIn(p)} per victory</b>${tries(kills, 'victories', p)}`); }).join(''); };
const trophyOdds = id => { const m = D.MON[id]; if (!m || m.tower) return ''; const rows = UI.bossDropRows(m); return rows ? `<div class="mu-odds"><span class="k">Rare drops</span>${rows}</div>` : ''; };
/* a lucky find: its count toward the certain one, or the level that opens it */
const luckyOdds = id => { const r = Q.depthRareInfo && Q.depthRareInfo(id); if (!r) return '';
  const give = r.held && !r.donated ? `<div class="btnrow"><button class="btn primary" data-do="depthdonate" data-a="${esc(id)}">Donate to the museum</button></div>` : '';
  if (r.found) return r.donated ? '' : `<p class="mu-odds-line">Found${r.held ? '' : ', but no longer held'}.</p>${give}`;
  if (!r.chance) return `<div class="mu-odds"><span class="k">Where this turns up</span>${row('', '', esc(r.where), '', r.open ? '<b>The first time you finish the job</b>' : `<span class="tag">Lv ${r.lvl}</span>`)}</div>`;
  return `<div class="mu-odds"><span class="k">Where this turns up</span>${row('', '', esc(r.where), '', r.open ? `<b>${oneIn(r.chance)} per ${esc(r.per)}, certain by ${fmt(r.pity)}</b><small class="mu-tries">${fmt(r.tries)} of ${fmt(r.pity)} so far</small>${meter(r.tries, 1 / r.pity)}` : `<span class="tag">Lv ${r.lvl}</span>`)}</div>${give}`; };
/* the drop a creature's Hall of Creatures entry asks for (js/museum.js), once you have met it */
const hallOdds = id => { const m = D.MON[id], want = Q.hallDrop ? Q.hallDrop(id) : null, kills = S().beast.kills[id] || 0; if (!m || !want || !kills) return '';
  if (Q.hallGiven(id)) return `<p class="mu-odds-line">Given: ${esc(D.ITEMS[want.id].name)}</p>`;
  const n = Q.have(want.id), it = D.ITEMS[want.id], verb = m.hl ? 'catch' : 'defeat';
  return `<div class="mu-odds"><span class="k">The hall would like</span>${row(n ? 'got' : '', itemArt(want.id, true), esc(it.name), `${n ? `${fmt(n)} held` : `None held`}`, `<b>${oneIn(want.p)} per ${verb}</b>`)}${n ? `<div class="btnrow"><button class="btn primary" data-do="museumgive" data-a="${esc(id)}">Give ${esc(it.name.toLowerCase())}</button></div>` : ''}</div>`; };
/* a curio: the work it turns up in, its odds and the count that makes it certain (js/stray_finds.js) */
const strayOdds = id => { const r = Q.strayInfo && Q.strayInfo(id); if (!r || r.found) return ''; if (!r.chance) return '';
  return `<div class="mu-odds"><span class="k">Where this turns up</span>${row('', '', esc(r.where), '', `<b>${oneIn(r.chance)} per ${esc(r.per)}, certain by ${fmt(r.pity)}</b><small class="mu-tries">${fmt(r.tries)} of ${fmt(r.pity)} so far</small>${meter(r.tries, 1 / r.pity)}`)}</div>`; };
UI.museumOdds = (e, w) => { try {
  if (w.id === 'curios') return strayOdds(e.key.slice(2));
  if (w.id === 'beasts' && e.pet && !e.evolved) return beastOdds(e.pet);
  if (w.id === 'trophies' && e.mon) return trophyOdds(e.mon);
  if (w.id === 'rarefinds' && e.item) return luckyOdds(e.item);
  if (w.id === 'creatures' && e.mon) return hallOdds(e.mon);
} catch (x) {} return ''; };
/* the old page id (links, saved hashes) opens the Museum */
const go0 = Q.go; Q.go = (id, ...a) => go0(id === 'collection' ? 'museum' : id, ...a);
})();
