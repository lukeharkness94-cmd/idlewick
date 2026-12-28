/* Idlewick: odd things that turn up at work (owner, 28 Dec 2026: "get rid of the decisions in town"; "Find them in normal
   play"). The Curiosities wing of the museum used to be filled by the world events, which are gone; each curio now turns
   up in the work it belongs to, a small chance a go and certain by a count. Star shards come out of the ground from
   Mining 30, and the first one brings the Stargazer's hood's pattern and the star itself. Time away counts; a forecast
   doesn't. Tries are S.museum.tries. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S, off = () => !S() || Q.forecasting;
/* what is counted (the game's own quest events), the odds a go and the go that makes it certain */
const FIND = D.STRAY_FINDS = {
  star:      { ev: 'mine', skill: 'mining', lvl: 30, chance: 1 / 500, pity: 1250, per: 'ore', where: 'Mining, from level 30' },
  traveller: { ev: 'walk', skill: 'exploration', chance: 1 / 80, pity: 200, per: 'walk', where: 'Exploration, on any walk' },
  bandits:   { ev: 'kill', is: k => k === 'bandit', chance: 1 / 80, pity: 200, per: 'win', where: 'Fighting robbers on the road' },
  raid:      { ev: 'kill', is: k => !!(D.MON[k] && (D.MON[k].mini || D.MON[k].boss)), chance: 1 / 12, pity: 30, per: 'win', where: 'Beating bosses and mini-bosses' },
  merchant:  { ev: 'thieve', skill: 'thieving', chance: 1 / 500, pity: 1250, per: 'lift', where: 'Thieving, from any mark' },
  festival:  { ev: 'craft', skill: 'crafting', chance: 1 / 400, pity: 1000, per: 'thing made', where: 'Crafting, making anything' },
};
const has = id => !!((S().museum || {}).curios || {})[id];
const tries = () => { const m = S().museum = S().museum || {}; if (!m.tries || typeof m.tries !== 'object') m.tries = {}; return m.tries; };
const open = f => !f.skill || (Q.skillUnlocked(f.skill) && Q.lvl(f.skill) >= (f.lvl || 1));
const shard = () => { Q.give('star_shard', 1); if (Q.learnRecipe) Q.learnRecipe('stargazer_hood'); if (Q.log && !(Q.sim && Q.sim.on)) Q.log('There’s a star shard in among the ore.', 'good'); };
const go = (id, f) => { const got = has(id);
  /* shards keep turning up after the first; a curio is found once */
  if (got && id !== 'star') return;
  const t = tries(), n = got ? 0 : (t[id] = (t[id] || 0) + 1);
  if (!(n >= f.pity || Q.chance(f.chance))) return;
  if (!got) { delete t[id]; if (Q.museumCurio) Q.museumCurio(id); }
  if (id === 'star') shard(); };
const q0 = Q.qev;
if (q0) Q.qev = (ev, k, n = 1, ...a) => { const r = q0(ev, k, n, ...a);
  if (!off()) for (const [id, f] of Object.entries(FIND)) if (f.ev === ev && (!f.is || f.is(k)) && open(f)) for (let i = 0; i < Math.min(n, 50); i++) go(id, f);
  return r; };
/* for the museum: where it turns up, the odds and how far along the count is */
Q.strayInfo = id => { if (id === 'recipes') return { where: 'Finding your first hidden recipe', open: true, found: has(id) }; const f = FIND[id]; if (!f || !S()) return null;
  return { where: f.where, chance: f.chance, per: f.per, pity: f.pity, tries: ((S().museum || {}).tries || {})[id] || 0, open: open(f), found: has(id) }; };

/* saves from before the events went: what they left behind is paid back in coins, a building they broke is whole again,
   a star half dug up is handed over, and a hero in the middle of one of their fights is simply out of it */
const PAY = { festivals: 400, stalls: 250, fort: 250 };
(Q.saveChecks = Q.saveChecks || []).push(st => { if (!st) return; const w = st.worldKept, scale = (n, t) => Math.round(n * Math.pow(D.TOWN[t].idx + 1, 1.5));
  let back = 0;
  if (w && typeof w === 'object') for (const [k, n] of Object.entries(PAY)) for (const [a, b] of Object.entries(w[k] || {})) { const t = k === 'fort' ? b : a; if (D.TOWN[t]) back += scale(n, t); }
  if (back) st.coins = (st.coins || 0) + back;
  if (st.worldDoing && st.worldDoing.ev === 'star') { st.inv = st.inv || {}; st.inv.star_shard = (st.inv.star_shard || 0) + 3; const r = st.recipes = st.recipes && typeof st.recipes === 'object' ? st.recipes : {}; for (const k of ['known', 'heard']) (r[k] = r[k] || {}).stargazer_hood = r[k].stargazer_hood || Date.now();
    const m = st.museum = st.museum && typeof st.museum === 'object' ? st.museum : {}; (m.curios = m.curios || {}).star = m.curios.star || Date.now(); }
  const act = a => a && a.kind === 'fight' && /^ev_/.test(String(a.id)); if (act(st.act)) st.act = null; if (Array.isArray(st.queue)) st.queue = st.queue.filter(a => !act(a));
  if (Array.isArray(st.buffs)) st.buffs = st.buffs.filter(b => !b || !['Resting an injury', 'Nursing an injury', 'Festival'].includes(b.name));
  for (const k of ['worldKept', 'worldDoing', 'damaged', 'inbox', 'lastPace']) delete st[k];
  for (const k of Object.keys(st.seen || {})) if (/^(world|away):/.test(k)) delete st.seen[k];
  const m = st.museum; if (m && m.tries !== undefined) { const z = m.tries && typeof m.tries === 'object' && !Array.isArray(m.tries) ? m.tries : {}; m.tries = Object.fromEntries(Object.entries(z).filter(([k, n]) => FIND[k] && Number.isInteger(n) && n > 0)); } 
  /* the first hidden recipe has its place in the museum, whoever learned one before the museum noticed */
  if (st.recipes && Object.keys(st.recipes.known || {}).length && m && m.curios && !m.curios.recipes) m.curios.recipes = Date.now(); });
})();
