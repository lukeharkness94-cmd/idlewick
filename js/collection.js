/* Collection log (Dec 2026): Hero → Collection. Every rare thing in the game with its real odds and how many tries
   you have had, read from the live save: companion eggs, rare drops from bosses and challenges, and rare finds while
   working. Nothing here changes any odds. Each try is its own roll; the meter only compares your tries with the
   average needed, so a long dry streak is visible and honest. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
const SK_STAT = { fishing: ['catch', 'catches'], woodcutting: ['chop', 'logs cut'], mining: ['mine', 'ores mined'], thieving: ['thieve', 'pockets picked'], cooking: ['cook', 'dishes cooked'], crafting: ['craft', 'things crafted'], smithing: [['smelt', 'smith'], 'bars and pieces made'], sailing: ['voyage', 'voyages'], carpentry: ['carve', 'pieces carved'] };
const stat = k => (Array.isArray(k) ? k : [k]).reduce((n, x) => n + (S().stats[x] || 0), 0);
const oneIn = p => p >= 1 ? 'Guaranteed' : `${Q.chancePct(p)} chance`;
/* a companion's source: where, the odds per try, and tries so far */
Q.petOdds = id => { const p = D.PET[id], s = p.src || {}, spec = (D.BEAST_SPECIES || {})[id];
  if (s.type === 'skill') { const st = SK_STAT[s.skill] || ['', 'actions']; return { where: D.SK[s.skill].name, p: s.chance, per: 'action', tries: st[0] ? stat(st[0]) : 0, unit: st[1], go: D.SK[s.skill].page || s.skill }; }
  if (s.type === 'harvest') return { where: 'Farming', p: s.chance, per: 'harvest', tries: S().stats.harvest || 0, unit: 'harvests', go: 'farming' };
  if (s.type === 'boss') return { where: D.MON[s.mon].name, p: s.chance, per: 'victory', tries: S().beast.kills[s.mon] || 0, unit: 'victories', go: 'combat' };
  if (s.type === 'shop') return { where: `Shop · ${D.TOWN[s.town].name}`, price: s.price, go: 'bestiary' };
  if (s.type === 'hunt') { const m = D.MON[s.mon]; return { where: `${(n => n === 'Unknown creature' ? '' : n + ' · ')(DQ.monName ? DQ.monName(m) : m.name)}${D.TOWN[m.town].name} or traps`, p: Math.max(.008, .05 - m.cl * .00035), per: 'defeat', tries: S().beast.kills[m.id] || 0, unit: 'defeated', go: 'combat' }; }
  if (spec) return { where: `Trapper · Hero ${spec.hero}`, trap: true, tracks: (S().pets.tracks || {})[id] || 0, go: 'beastmastery' };
  return { where: 'Unknown' }; };
const meter = (tries, p) => { const exp = Math.max(1, Math.round(1 / p)), pct = Math.min(100, Math.round(tries / exp * 100)); return `<span class="col-meter ${tries > exp ? 'over' : ''}" data-tip="text:Your tries against the average needed"><span class="bar"><i style="width:${pct}%"></i></span></span>`; };
const petRow = p => { const own = S().pets.owned[p.id], egg = Q.eggOf && Q.eggOf(p.id), o = Q.petOdds(p.id), kind = Q.eggKind ? Q.eggKind(p.id) : { name: 'Egg' };
  const art = own ? Q.petSprite(p, 48) : `<span class="${egg ? 'egg-wobble' : 'col-unk'}">${Q.eggImg ? Q.eggImg(p.id, 48) : ''}</span>`;
  const state = own ? `<span class="tag ok">✓ ${own.caught ? 'Caught' : 'Hatched'}</span>` : egg ? `<span class="tag warn">In the hatchery · <span data-beast-due="${egg.due}">${Q.fmtTime(Math.max(0, egg.due - Date.now()))}</span></span>` : '';
  /* a lucky-find egg (beast_capture.js) has two odds, per action and per fight; a capture shows its chance per try */
  const odds = o.price ? `${fmt(o.price)} coins` : o.luck ? (o.p ? `<span class="col-odds" data-tip="text:${oneIn(o.p)} each skilling action, ${oneIn(o.kill)} each victory or catch">${Q.ico('hammer')}${Q.ico('sword')}Any task</span>` : '') : o.per === 'try' && o.p ? `${Math.round(o.p * 100)}% chance a try` : o.trap ? `${o.tracks}/5 tracks` : o.p ? `${oneIn(o.p)} per ${o.per}` : '';
  const counted = !own && !egg && o.p && !o.luck && o.per !== 'try';
  const tries = counted ? `<small class="col-tries">${meter(o.tries, o.p)}</small>` : '';
  return `<article class="col-row ${own ? 'got' : egg ? 'egg' : ''}" style="--c:${p.col}"><span class="col-art">${art}</span><div class="col-t"><b>${own ? esc(p.name) : esc(kind.name)}</b><small>${own ? esc(p.text) : esc(o.where)}</small></div><div class="col-o">${state || (o.luck ? odds : counted ? `<b data-tip="text:${odds}. ${fmt(o.tries)} ${o.unit} so far"><span class="mono">${fmt(o.tries)}</span> ${o.unit}</b>` : `<b>${odds}</b>`)}${tries}</div></article>`; };
const dropRows = () => { const out = [];
  for (const m of D.MONLIST.filter(m => (m.boss || m.mini) && !m.tower).sort((a, b) => a.cl - b.cl)) { const kills = S().beast.kills[m.id] || 0, met = kills > 0 || Q.combatLvl() >= (m.boss || m.mini).req;
    for (const [id, , p] of m.drops) { const it = D.ITEMS[id]; if (!it || p >= .2 || !(it.slot || it.unique || it.rare)) continue; const found = !!(S().beast.drops || {})[m.id + ':' + id];
      out.push([found ? 2 : 1 - Math.min(1, kills * p), out.length, `<article class="col-row ${found ? 'got' : ''}" style="--c:${it.col}"><span class="col-art ${found || met ? '' : 'col-unk'}">${Q.itemIco(it)}</span><div class="col-t"><b>${found || met ? esc(it.name) : '???'}</b><small>${met ? esc(m.name) : `A challenge in ${esc(D.TOWN[m.town].name)}`}</small></div><div class="col-o">${found ? `<span class="tag ok">✓ Found</span>` : `<b>${oneIn(p)} per victory</b><small class="col-tries"><b class="mono">${fmt(kills)}</b> victories so far${meter(kills, p)}</small>`}</div></article>`]); } }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).join(''); };
const workRows = () => { const E = D.ECONOMY || {}, rows = [['fishing', 'Sunken chest', 'Coins and a gem', E.fishChestChance, 'catch', 'catches'], ['fishing', 'Sodden coin pouch', 'A handful of coins', E.fishPouchChance, 'catch', 'catches'], ['woodcutting', "Bird's nest", 'Coins or a gem', E.woodNestChance, 'chop', 'logs cut'], ['mining', 'Uncut gem', 'A gem in the rock', E.mineGemChance, 'mine', 'ores mined']];
  return rows.filter(r => r[3]).map(([sk, name, what, p, st, unit]) => `<article class="col-row" style="--c:${D.SK[sk].col}"><span class="col-art">${ico(sk)}</span><div class="col-t"><b>${name}</b><small>${D.SK[sk].name} · ${what}</small></div><div class="col-o"><b>${oneIn(p)} each action</b><small class="col-tries"><b class="mono">${fmt(S().stats[st] || 0)}</b> ${unit} so far</small></div></article>`).join(''); };
/* the skills' legends: named once found, a count toward the certain one while it is open, a level before that */
const legendRows = () => { const rows = (DQ.depthLegendList ? DQ.depthLegendList() : []).map(r => ({ ...r, who: D.SK[r.sk].name, icon: r.sk, per: 'try', need: r.method ? `Use ${r.method}` : '' }));
  for (const x of D.LEGENDS7 || []) rows.push({ sk: x.art, id: x.id, name: x.name, lvl: D.LEGEND7.lvl, open: DQ.legend7Open(x.key), found: DQ.legend7Found(x.key), tries: DQ.legend7Count(x.key), pity: D.LEGEND7.pity, chance: D.LEGEND7.chance, who: x.skills.map(sk => D.SK[sk].name).join(' and '), icon: x.art, per: x.per, need: '' });
  const rank = r => (r.found ? 2 : r.open ? 1 - Math.min(1, (r.tries || 0) / (r.pity || 1)) : 1.5);
  return rows.sort((a, b) => rank(a) - rank(b)).map(r => { const it = D.ITEMS[r.id];
    return `<article class="col-row ${r.found ? 'got' : ''}" data-legend="${r.id}" style="--c:${D.SK[r.sk].col}"><span class="col-art ${r.found ? '' : 'col-unk'}">${r.found && it ? Q.itemIco(it) : ico(r.icon)}</span><div class="col-t"><b>${r.found ? esc(r.name) : '???'}</b><small>${esc(r.who)} · A legendary find${!r.found && r.open && r.need ? ' · ' + esc(r.need) : ''}</small></div><div class="col-o">${r.found ? `<span class="tag ok">✓ Found</span>` : r.open ? `<b>${oneIn(r.chance)} per ${r.per} · certain by ${fmt(r.pity)}</b><small class="col-tries"><b class="mono">${fmt(r.tries)}</b> of ${fmt(r.pity)} so far${meter(r.tries, 1 / r.pity)}</small>` : `<span class="tag">Lv ${r.lvl}</span>`}</div></article>`; }).join(''); };
UI.colTab = 'eggs';
UI.V.collection = () => { const pets = Q.collectiblePets ? Q.collectiblePets() : D.PETS, own = pets.filter(p => S().pets.owned[p.id]).length, tab = UI.colTab;
  /* nearest completion first (check-in plan item 5): hatching, then the closest by tries, tracks or coins, then the ones you have */
  const near = p => { if (S().pets.owned[p.id]) return 2; if (Q.eggOf && Q.eggOf(p.id)) return -1; const o = Q.petOdds(p.id);
    return 1 - Math.min(1, o.price ? S().coins / o.price : o.trap ? o.tracks / 5 : o.p && o.per !== 'try' && !o.luck ? (o.tries || 0) * o.p : 0); };
  const body = tab === 'eggs' ? `<div class="col-list">${pets.map((p, i) => [p, i, near(p)]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(x => petRow(x[0])).join('')}</div>`
    : tab === 'drops' ? `<div class="col-list">${dropRows()}</div>`
    : `<div class="col-list">${workRows()}</div><h3 class="col-sub">Legendary finds</h3><div class="col-list">${legendRows()}</div>`;
  return `<section class="panel shophead col-head"><div><span class="k">Collection log</span><h2>${own} of ${pets.length} beasts at your ranch</h2></div><div class="tabs">${[['eggs', 'Beast eggs'], ['drops', 'Rare drops'], ['work', 'Lucky finds']].map(([k, n]) => `<button class="tab ${tab === k ? 'on' : ''}" data-do="coltab" data-a="${k}">${n}</button>`).join('')}</div></section><section class="panel col-panel">${body}</section>`; };
UI.DO.coltab = a => { UI.colTab = a; UI.render(false); };
})();
