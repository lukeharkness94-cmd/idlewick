/* How long each guild quest takes (programme step 4, 24 Dec 2026): node scripts/sim-guilds.cjs [skill ...]
   A hero at 99 in everything, in the best gear and tools, does each objective on the real engine (the whole game,
   tests/page-harness.cjs) and the events are counted. Things made at a bench are timed from scratch: gathering every
   ingredient counts, unless a shop sells it. "hands" is work that holds the hero; "clock" is time that passes by itself
   (crops, pots, studies, drills), so a quest takes the longer of the two. Used by tests/guild-sizing.cjs. Evidence only. */
const { compilePage, loadPage } = require('../tests/page-harness.cjs');
const page = loadPage(compilePage()), Q = page.ctx.DQ, D = Q.data, S = () => Q.S; Q.save = () => true;
const K = +process.env.LONG || 1, HOUR = 3600000,   /* LONG=8 for eight times the sample on the rare finds */
  NODE = { catch: 'fish', chop: 'wood', mine: 'mine', thieve: 'thieve' };
const OTHER = +process.env.OTHER || 75; let base = null, now = [];   /* the skill at 99; every other at 75 (Attack 95, Defence and Health 90) */
const fresh = () => { if (base) Q.S = structuredClone(base); else { Q.S = Q.newState(); const s = S(); s.settings.notify = false; for (const t of D.TOWNS) s.towns[t.id] = { visited: true, boss: true };
    for (const k of D.SKILLS) { s.unlocked[k.id] = true; s.xp[k.id] = D.XPF[OTHER]; } s.atkXp = D.XPF[95]; for (const k of ['defence', 'hitpoints']) s.xp[k] = D.XPF[90]; s.coins = 5e6; s.settings.boardAuto = true; for (const b of D.BOATS) s.inv[b[0]] = 1; s.farm.plotsBought = D.PLOT_PRICES.length; for (const q of D.QUESTS) if (!q.guild) s.q[q.id] = { s: 'done', p: [] }; for (const t of D.TOWNS) { const c = D.RECIPES['survey_' + t.id]; if (c) for (const k of Object.keys(c.out)) { s.inv[k] = 1; ((s.seen = s.seen || {}).items = s.seen.items || {})[k] = 1; } }
    for (const sk of ['fishing', 'woodcutting', 'mining', 'thieving']) { const t = Object.values(D.ITEMS).filter(i => i.type === 'tool' && i.toolSkill === sk).sort((a, b) => b.tier - a.tier)[0]; if (t) s.inv[t.id] = 1; }
    const z = Q.depthState(); z.used = z.used || {}; for (const l of Object.values(D.DEPTH_SYSTEMS || {})) for (const x of [].concat(l)) z.used[x.id || x] = 1;
    for (let k = 0; k < 4; k++) { Q.achDirty = true; Q.checkAch(); } base = structuredClone(Q.S); }
  for (const k of now) S().xp[k] = D.XPF[99]; if (now.includes('athletics') && S().ath) for (const k of ['speed', 'dodge', 'recovery']) (S().ath.xp = S().ath.xp || {})[k] = D.XPF[75]; Q.fxDirty(); };
const gear = style => { const best = {}; for (const it of Object.values(D.ITEMS)) { if (it.type !== 'gear' && it.slot !== 'ammo' || !it.slot || it.unique || !/^(astral|starmetal|voidsteel|rune|runite|elder|arrow|staff|bow|wraith|amulet|ring|cape)/.test(it.id)) continue;
    if (it.slot === 'weapon' && (Q.weaponStyleOf ? Q.weaponStyleOf(it.id) : it.style) !== style) continue; if (Q.canEquip && !Q.canEquip(it.id).ok) continue; const sc = Object.values(it.b || {}).reduce((n, v) => n + v, 0); if (!best[it.slot] || sc > best[it.slot][1]) best[it.slot] = [it.id, sc]; }
  for (const [id] of Object.values(best)) { S().inv[id] = (S().inv[id] || 0) + (D.ITEMS[id].slot === 'ammo' ? 20000 : 1); Q.equipItem(id); } };
/* how many of an objective an hour of one job brings, counted by the quest itself */
const run = (q, i, kind, id, ms, prep) => { fresh(); if (prep) prep(); const o = q.obj[i], n0 = o.n; o.n = 1e9; S().q[q.id] = { s: 'active', p: q.obj.map(() => 0), g: 2 };
  try { const why = []; const at = kind === 'fight' ? D.MON[id] : kind === 'recipe' ? null : null; if (at) S().town = at.town; if (!Q.startAct(kind, id, { quiet: true, area: at && at.area, onBlocked: m => why.push(m) })) return { rate: 0, why: why[0] || 'would not start' }; Q.simulate(ms); return { rate: S().q[q.id].p[i] / (ms / HOUR), n: S().q[q.id].p[i], prior: q.guildTier === 'welcome' ? Q.guildPrior(q, i) : null, why: Q.act ? '' : 'stopped' }; } finally { o.n = n0; } };
const recipeFor = (ev, key) => Object.values(D.RECIPES).find(r => r.ev === ev && r.out[key] && !r.once);
const stock = r => () => { for (const k of Object.keys(r.in)) S().inv[k] = 1e6; };
/* seconds of the hero's hands in one of a thing, from scratch; clock is growing time */
const shop = new Set(D.TOWNS.flatMap(t => D.SHOPS[t.id] || [])), memo = {};
const secs = (id, deep = 0) => { if (memo[id] !== undefined) return memo[id]; if (deep > 7) return Infinity; let best = shop.has(id) && D.ITEMS[id].buy ? 0 : Infinity;
  for (const [kind, ns] of Object.entries(D.NODES)) for (const n of ns) if (n.item === id) { const sk = { fish: 'fishing', wood: 'woodcutting', mine: 'mining' }[kind]; if (sk) best = Math.min(best, Q.durFor(kind, n.id) / 1000 / (1 + Q.dblChance(sk))); }
  if (/^crop_/.test(id)) best = Math.min(best, 0);
  for (const r of Object.values(D.RECIPES)) if (r.out[id] && !r.once && !r.in[id]) best = Math.min(best, recipeSecs(r, deep + 1) / r.out[id] / (1 + Q.dblChance(r.skill)));
  if (deep === 0) memo[id] = best; return best; };
const missing = id => { if (Number.isFinite(secs(id))) return []; const rs = Object.values(D.RECIPES).filter(r => r.out[id] && !r.once); return rs.length ? [...new Set(rs.flatMap(r => Object.keys(r.in).flatMap(missing)))] : [id]; };
const recipeSecs = (r, deep = 0) => Q.durFor('recipe', r.id) / 1000 + Object.entries(r.in).reduce((t, [k, n]) => t + n * secs(k, deep), 0);
const one = (q, i) => { const o = q.obj[i], ev = o.ev; now = [q.guild, ...(D.MASTERY_GUILDS[q.guild].also || [])]; if (now.some(k => ['melee', 'ranged', 'magic'].includes(k))) now.push('melee'); for (const k of Object.keys(memo)) delete memo[k]; fresh(); const hands = h => ({ hands: h, clock: 0 }), clock = h => ({ hands: 0, clock: h }), per = r => r.rate > 0 ? { ...hands(o.n / r.rate), n: r.n, prior: r.prior } : { hands: Infinity, clock: 0, why: r.why };
  if (NODE[ev]) return per(run(q, i, NODE[ev], o.key, HOUR));
  if (['cook', 'smith', 'craft', 'carve'].includes(ev) || ev === 'brew' && recipeFor('brew', o.key)) { const r = recipeFor(ev, o.key), kit = Object.entries(r.in).reduce((t, [k, n]) => t + n * secs(k), 0) / 3600, b = run(q, i, 'recipe', r.id, HOUR, stock(r)); return b.rate ? { hands: o.n / b.rate + (Number.isFinite(kit) ? o.n * kit : 0), clock: 0, bench: o.n / b.rate, n: b.n, prior: b.prior, why: Number.isFinite(kit) ? '' : 'parts that only drop, not timed: ' + Object.keys(r.in).flatMap(missing).join(', ') } : per(b); }
  if (ev === 'brew') { const p = D.POTION_RECIPES.find(r => r.id === o.key), n = Object.entries(p.in || p.need || {}).filter(([k]) => /^crop_/.test(k)); const g = Math.max(0, ...n.map(([k, c]) => { const cr = D.CROP[k.slice(5)]; return cr ? grow(cr) * Math.ceil(c * o.n / avgYield(cr)) / plots() : 0; })); return clock(g); }
  if (ev === 'harvest' || ev === 'hybrid') { const c = D.CROP[o.key] || D.CROP[(D.GUILD_HYBRIDS || [])[0]]; return clock(grow(c) * Math.ceil(o.n / plots())); }
  if (ev === 'did') { const [k, id] = o.key.split(':'), r = D.RECIPES[id]; return per(run(q, i, k, id, HOUR, r ? stock(r) : null)); }
  if (ev === 'lap' || ev === 'parlap') return per(run(q, i, 'course', o.key, HOUR));
  if (ev === 'sail') return per(run(q, i, 'sail', o.key, 4 * HOUR, null));
  if (ev === 'prize') { const [k, id] = o.key.split(':'); return per(k === 'survey' ? run(q, i, 'recipe', 'observe_' + id, 8 * K * HOUR, stock(D.RECIPES['observe_' + id])) : run(q, i, k, id, (k === 'sail' ? 60 : 6) * K * HOUR, null)); }
  if (ev === 'masterwork') { const r = D.RECIPES[o.key]; return per(run(q, i, 'recipe', r.id, 5 * K * HOUR, stock(r))); }
  if (ev === 'masterworkset') { const r = D.RECIPES[D.GUILD_SETS[o.key][0]], b = run(q, i, 'recipe', r.id, 5 * K * HOUR, stock(r)); return per(b); }
  if (ev === 'masterworkskill') { const r = Object.values(D.RECIPES).filter(r => r.skill === o.key && !r.once && !/^secret_/.test(r.id)).sort((a, b) => b.lvl - a.lvl)[0]; return per(run(q, i, 'recipe', r.id, 5 * K * HOUR, stock(r))); }
  if (ev === 'prizeskill') return per(run(q, i, 'hunt', 'polar_bear', 5 * K * HOUR, () => lures('polar_bear')));
  if (ev === 'kill' && D.MON[o.key].hl) return per(run(q, i, 'hunt', o.key, 2 * HOUR, () => lures(o.key)));
  if (ev === 'guildfight' || ev === 'fairkill') { const st = ev === 'fairkill' ? 'melee' : o.key.split(':')[0], foe = ev === 'fairkill' ? D.MONLIST.filter(m => !m.boss && !m.mini && !m.tower && !m.raid && !m.champion && !(Q.isAnimal && Q.isAnimal(m.id)) && Q.fairKill(m)).sort((a, b) => a.cl - b.cl)[0]?.id : D.GUILD_COURT[0]; return per(run(q, i, 'fight', foe, 2 * HOUR, () => fighter(st))); }
  if (ev === 'boss' || ev === 'special') { const st = ['melee', 'ranged', 'magic'].includes(q.guild) ? q.guild : 'melee'; let n = 0, ms = 0; for (let k = 0; k < 20; k++) { const r = run(q, i, 'fight', 'hollowking', HOUR / 12, () => fighter(st)); n += r.rate / 12; ms += HOUR / 12; } return n ? hands(o.n / (n / (ms / HOUR))) : { hands: Infinity, clock: 0, why: 'never happened' }; }
  if (ev === 'potfish') return clock(o.n * D.POT.water.deep.every / D.POT.max / HOUR);   /* three pots in deep water */
  if (ev === 'longdone') { const wood = o.key === 'woodcutting', most = wood ? D.GROVE.old * (1 + 3 * D.GROVE.more) / HOUR : D.MINE.seam, [k, n] = wood ? ['wood', Q.depthTopNode('woodcutting')] : ['mine', Q.depthTopNode('mining')]; fresh(); return hands(most * Q.durFor(k, n.id) / n.t); }   /* the biggest old tree, a stretch of the seam: base hours at the hero's own speed */
  if (ev === 'heisthaul') return per(run(q, i, 'thieve', o.key, 6 * HOUR, () => { for (const k of ['string', 'bread', 'rune', ...Object.keys(D.ITEMS).filter(k => /^bar_/.test(k))]) S().inv[k] = 1e6; }));
  if (ev === 'study') { const t = D.TECH[o.key]; return clock(Math.ceil(o.n / Q.researchSlots()) * t.mins / 60 / Q.researchRate()); }
  if (ev === 'trapspring') return per(run(q, i, 'capture', o.key, 4 * HOUR, () => { const K = Q.captureKit(o.key); S().inv[K.tool] = 1e5; S().inv[K.bait] = 1e6; const C = S().pets.capture = S().pets.capture || {}; C.plan = C.plan || {}; C.plan[o.key] = Object.assign([], (Q.myth ? Q.myth(o.key) : Object.values(D.MYTHS).find(m => m.id === o.key)).reads); }));
  if (ev === 'train') return clock(o.n * 10 / 60 / 3);
  if (ev === 'generation') { const a = D.ANIMAL.hen; return clock(o.n * D.LINE.young * Q.animalPeriod({ id: 'hen' }) / HOUR); }   /* one hen, collected each time she's ready */
  if (ev === 'order') { fresh(); const note = D.ORDER_NOTES.find(n => n.sk === o.key), j = Q.orderMake(note); if (o.key === 'research') return clock(o.n * Math.ceil(j.n / Q.researchSlots()) * D.TECH.field_notes.mins / 60 / Q.researchRate());
    const one = o.key === 'exploration' ? D.RECIPES.observe_hollow.t / 1000 : 0; return { ...hands(o.n * j.n * one / 3600), why: `one asks for ${j.n} ${Q.orderWhat(j).toLowerCase()}` }; }
  if (ev === 'trialtop') return hands(5 * 0.12);
  return { hands: 0, clock: 0, why: 'not timed: ' + ev + (ev === 'order' ? ' (its size follows the skill)' : '') }; };
const grow = c => Q.growDur(c) / HOUR, avgYield = c => (c.yld[0] + c.yld[1]) / 2, plots = () => D.PLOT_PRICES.length;
const lures = id => { const l = D.MON[id].lure; S().inv[l] = 1e6; S().hunt = S().hunt || {}; (S().hunt.lureSel = S().hunt.lureSel || {})[id] = l; };
const fighter = st => { gear(st); const f = Object.values(D.ITEMS).filter(i => i.type === 'food' && i.heal).sort((a, b) => b.heal - a.heal)[0]; S().inv[f.id] = 1e5; S().inv.rune = 1e6; if (S().settings) S().settings.eat = S().settings.eat || .5; };
const measure = (skills) => { const out = []; for (const [sk, G] of Object.entries(D.MASTERY_GUILDS)) { if (skills && skills.length && !skills.includes(sk)) continue; for (const id of [G.init, G.specialist]) { const q = D.QM[id], parts = q.obj.map((o, i) => { const t0 = Date.now(), r = { o, ...one(q, i) }; if (process.env.TIME) console.log(id, o.ev, o.key, Date.now() - t0, 'ms'); return r; });
      const hands = parts.reduce((t, p) => t + p.hands, 0), clock = Math.max(0, ...parts.map(p => p.clock)); out.push({ sk, id, tier: q.guildTier, hours: Math.max(hands, clock), hands, clock, parts }); } } return out; };
module.exports = { measure, Q, D };
if (require.main === module) { const f = h => Number.isFinite(h) ? (h < 10 ? h.toFixed(2) : Math.round(h)) : 'never';
  for (const r of measure(process.argv.slice(2))) console.log(r.sk.padEnd(13) + (r.tier === 'welcome' ? 'join      ' : 'specialist') + String(f(r.hours)).padStart(7) + ' h   ' + r.parts.map(p => `${p.o.label}: ${p.clock ? f(p.clock) + ' h by the clock' : f(p.hands) + ' h'}${p.bench !== undefined ? ` (${f(p.bench)} at the bench)` : ''}${p.why ? ` [${p.why}]` : ''}`).join('; '));
  process.exit(0); }
