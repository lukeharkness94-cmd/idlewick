/* Sample heroes for save tests (22 Dec 2026): one at each stretch of the game, as plain saves of an older revision, so
   every change that converts a save proves nothing earned is lost. Each stage of the programme adds what it converts.
     const { heroes } = require('./heroes-harness.cjs'); heroes(Q) -> [{ name, save }]
   Not a test of its own (the runner skips files named *harness*). */
const copy = o => JSON.parse(JSON.stringify(o));
function heroes(Q) {
  const D = Q.data, out = [];
  const make = (name, lvl, towns, fill) => {
    const s = Q.newState('Sample ' + name); delete s.rev; s.created = 1; s.lastSeen = 1764000000000;
    for (const k of D.SKILLS) { s.xp[k.id] = Math.max(s.xp[k.id] || 0, D.XPF[Math.max(k.id === 'hitpoints' ? 10 : 1, lvl)] || 0); if (lvl > 1) s.unlocked[k.id] = true; }
    s.atkXp = D.XPF[lvl] || 0; s.unlockRules = 2; s.towns = {};
    D.TOWNS.slice(0, towns).forEach((t, i) => { s.towns[t.id] = { visited: true, boss: i < towns - 1 }; }); s.town = D.TOWNS[towns - 1].id;
    if (fill) fill(s); out.push({ name, save: copy(s) }); };
  const done = (s, ...ids) => ids.forEach(id => { const q = D.QM[id]; if (!q) throw Error('no quest ' + id); s.q[id] = { s: 'done', p: q.obj.map(o => o.n) }; });
  const route = (s, r) => { done(s, 'first_steps'); s.q.first_steps.openingRoute = r; s.choices = { ...s.choices, openingPriority: r }; };
  const BELLS = ['bl_silence', 'bl_road', 'bl_ledger', 'bl_orrin', 'bl_tide'];
  make('new', 1, 1);
  make('combat 5, kitchen route', 5, 1, s => { route(s, 'kitchen'); s.coins = 340; s.inv = { shrimp: 12, bread: 3 }; });
  /* said No thanks to Peg's axe under the old rule */
  make('combat 12, declined the axe', 12, 2, s => { route(s, 'kitchen'); s.fork = { apron: true, declined: true }; s.coins = 4100; s.inv = { iron_sword: 1, bread: 5 }; });
  /* the old offer still waiting, in its old words */
  make('combat 14, offer waiting', 14, 2, s => { route(s, 'timber'); s.fork = { axe: true }; s.coins = 6000; s.inbox = [{ id: 'forkgift', type: 'forkgift', at: 1, title: 'Mabel the Cook has something for you', ic: 'quest', col: '#f3d58a', text: 'x', opts: [['buy', 'Buy for 2,500 coins', ''], ['no', 'No thanks', 'The offer ends']] }]; s.worldKept = { stalls: { willowbrook: 'Perla' }, festivals: {}, fort: {} }; s.damaged = { well: 1 }; });
  make('combat 22, ledger undecided', 22, 3, s => { route(s, 'kitchen'); done(s, 'bl_silence', 'bl_road'); s.q.bl_ledger = { s: 'ready', p: [25, 10] }; s.coins = 9000; });
  make('combat 30, chose Ilsa', 30, 4, s => { route(s, 'kitchen'); done(s, ...BELLS); s.choices.bl_ledger = 'ilsa'; s.equip.head = 'wardens_greathelm'; s.coins = 12000; s.inv = { mithril_sword: 1, salmon: 30 }; s.bank = { log_oak: 240, ore_iron: 90 }; });
  make('combat 30, chose Silt', 30, 4, s => { route(s, 'timber'); done(s, ...BELLS); s.choices.bl_ledger = 'silt'; s.equip.ring = 'smugglers_knot'; s.coins = 12000; s.bank = { plank_oak: 60, ember_core: 2 }; });
  make('mid-game', 48, 5, s => { route(s, 'timber'); done(s, ...BELLS, 'bl_ring'); s.choices.bl_ledger = 'ilsa'; s.coins = 184000; s.inv = { adamant_sword: 1, wardens_greathelm: 1, lobster: 60, rune: 900 }; s.bank = { smugglers_knot: 0, gem_ruby: 7, bar_mithril: 44, wool: 12 };
    s.enchants = { adamant_sword: 3 }; for (const [id, p] of Object.entries(D.PROJECTS)) if (p.town === 'willowbrook' && !p.relic) s.projects[id] = true; s.trophies = { grubnash: 1, oldtusk: 1 }; });
  make('late', 99, 8, s => { route(s, 'kitchen'); s.fork = { apron: true, axe: true }; done(s, ...BELLS, 'bl_ring'); s.choices.bl_ledger = 'silt'; s.coins = 9400000; s.equip = { weapon: 'astral_sword', head: 'astral_helm', body: 'astral_body' }; s.inv = { anglerfish: 200, wardens_greathelm: 1 }; s.bank = { smugglers_knot: 1, bar_astral: 60, log_elder: 900 };
    for (const [id, p] of Object.entries(D.PROJECTS)) if (!p.relic) s.projects[id] = true; for (const t of D.TOWNS) s.towns[t.id].boss = true;
    s.houses = { willowbrook: { at: 0, last: 0, up: 3 }, hollow: { at: 0, last: 0, up: 1 } }; s.townImp = { willowbrook: D.TOWN_IMPROVE.kinds.slice(0, 1) }; for (const t of D.TECHS || []) s.research.done[t.id] = true; });
  /* working by the three methods cut on 24 Dec 2026, half-way through some Field notes begun by hand */
  make('combat 50, cut methods', 50, 5, s => { route(s, 'timber'); s.coins = 61000; s.depth = { ...(s.depth || {}), method: { carpentry: 'jigs', research: 'crossref', enchanting: 'burn' } }; for (const t of (D.TECHS || []).filter(t => t.tier === 1 && !t.repeatable)) s.research.done[t.id] = true;
    s.research.active = [{ id: (D.TECHS.find(t => t.repeatable) || {}).id, left: 90000 }].filter(a => a.id); s.decor = { owned: { braided_rug: true }, rooms: {} }; s.house.owned = true; });
  /* what step 5 of the programme saves: books written, a drop asked for, an element, joinery and furniture */
  make('late, books and joinery', 99, 8, s => { route(s, 'kitchen'); s.coins = 2100000; for (const [id, p] of Object.entries(D.PROJECTS)) if (!p.relic) s.projects[id] = true; for (const t of D.TOWNS) s.towns[t.id].boss = true;
    s.inv = { iron_sword: 1, shard_fire: 40, plank_wraithbark: 25 }; s.attune = { iron_sword: ['fire', 'storm'] }; s.joinery = { forge: { up: 'rack', made: ['rack', 'posts'] }, inn: { up: null, made: ['table'] } }; for (const t of D.TECHS || []) s.research.done[t.id] = true; s.research.notes = true;
    s.after = { goblin: Object.keys(D.ITEMS).find(k => k === 'goblin_ear') || '' }; s.house.owned = true; s.decor = { owned: { rocking_chair: true, globe: true }, rooms: { parlour: ['globe', null, null, 'rocking_chair', null, null] } }; });
  /* what step 6 saves: a house for each purpose, decor and a trophy in one, a speciality for each choice, suppers eaten */
  make('late, lodgers and suppers', 99, 8, s => { route(s, 'timber'); s.coins = 4300000; for (const [id, p] of Object.entries(D.PROJECTS)) if (!p.relic) s.projects[id] = true; for (const t of D.TOWNS) { s.towns[t.id].boss = true; s.trophies = { ...(s.trophies || {}), [t.boss]: 1 }; }
    s.houses = { willowbrook: { at: 0, last: 0, up: 1, use: 'guest', lodger: 'mabel' }, mossbarrow: { at: 0, last: 0, use: 'work', work: { sk: 'cooking', lists: { cooking: [{ kind: 'recipe', id: Object.values(D.RECIPES).find(r => r.skill === 'cooking' && r.out.shrimp).id, rule: 'time:60' }] } } }, saltmere: { at: 0, last: 0, up: 3, trophy: 'trophy:' + D.TOWNS[0].boss } };
    s.townImp = { willowbrook: D.TOWN_IMPROVE.kinds.slice(), saltmere: D.TOWN_IMPROVE.kinds.slice(0, 2) }; s.townSpec = { willowbrook: { id: 'festival', at: 0 }, saltmere: { id: 'market', at: 0 }, hollow: { id: 'craft', at: 0 } };
    s.suppers = { told: { mabel: 3, orrin: 1 }, last: 0 }; s.house.owned = true; s.decor = { owned: { globe: true, keep_mabel: true }, rooms: { parlour: [null, 'keep_mabel', null, null, null, null], 'house:saltmere': ['globe', null] } }; });
  /* Exploration before step 7: an old ruin finished, one begun, walks taken, a region of their own; and after it: places found, a ruin in use, a long walk begun */
  make('combat 60, old ruins', 60, 6, s => { route(s, 'timber'); s.coins = 90000; s.unlocked.exploration = true; s.inv = { bread: 30, chart_willowbrook: 1, chart_mossbarrow: 1 }; s.ruins = { willowbrook: { stage: 2, tracked: false }, mossbarrow: { stage: 1, tracked: true } };
    s.mast = { 'recipe:observe_willowbrook': 14, 'recipe:observe_mossbarrow': 5 }; s.depth = { ...(s.depth || {}), own: { exploration: 'survey:saltmere' }, method: { exploration: 'digs' } }; });
  make('late, a map filled in', 99, 8, s => { route(s, 'kitchen'); s.coins = 700000; s.unlocked.exploration = true; for (const t of D.TOWNS) s.inv['chart_' + t.id] = 1; s.decor = { owned: { keep_whale_tooth: true }, rooms: {} };
    s.chart = { t: { willowbrook: { look: null, way: 8, goods: 12, ruin: 15, carry: true, use: 'garden', at: 0 }, saltmere: { look: 'ruin', way: 16, goods: 3, ruin: 9 } }, w: { walk_coast: 40, walk_pass: 11 } }; });
  /* orders before step 8, one a skill, with half-done daily errands, and a quest begun on its old objectives; and after it: three notes, a swap spent */
  make('combat 70, old orders', 70, 6, s => { route(s, 'kitchen'); s.coins = 320000; s.rev = 4; s.q.hungry_cook = { s: 'active', p: [4] }; s.inv = { raw_trout: 12 }; s.dailyErrands = { day: 20445, rows: [{ id: 'fish', have: 3, paid: false }] };
    s.depth = { ...(s.depth || {}), orders: { fishing: 4, cooking: 1 }, comm: { fishing: { type: 'deliver', item: 'raw_trout', n: 15, giver: 'Harbourmaster Ilsa', coins: 900, xp: 500, at: 0 }, thieving: { type: 'count', what: 'clean lifts', n: 40, done: 11, giver: 'Whisper', coins: 700, xp: 300, at: 0 }, melee: { type: 'kill', mon: 'rat', n: 12, start: 0, giver: 'Sergeant Orrin', coins: 60, xp: 40, at: 0 } } }; });
  make('mid-game, three notes', 48, 5, s => { route(s, 'timber'); done(s, 'hungry_cook'); s.coins = 51000; s.inv = { salmon: 12 }; s.orders = { slots: [{ id: 'mabel_supper', who: 'mabel', sk: 'cooking', key: 'salmon', n: 12, coins: 540, xp: 1150, done: 0, at: 5 }, { id: 'orrin_kills', who: 'orrin', sk: 'combat', deed: 'kills', n: 15, coins: 1950, xp: 0, done: 6, at: 5 }, { id: 'wren_walks', who: 'wren', sk: 'exploration', deed: 'walks', n: 3, coins: 500, xp: 420, done: 1, at: 5 }], bag: ['wren_logs', 'mabel_fish'], n: 41, told: 2, sent: 38, past: ['wren_walks'], swap: 0 }; });
  /* ships and beasts before step 10e: fittings, a hired hand, a voyage order, a pen a beast with something waiting; and after it: ships on routes, a wreck half up, homes built and somebody chosen to go out */
  make('combat 60, fitted ships and pens', 60, 6, s => { route(s, 'timber'); s.rev = 6; s.coins = 140000; for (const k of ['boat_skiff', 'boat_cog', 'boat_sloop']) s.inv[k] = 1; s.sailingHull = 'boat_sloop'; s.shipFittings = { boat_cog: { hold: true, sails: true }, boat_sloop: { arms: true } }; s.sailCrew = { lookout: true }; s.voyageOrders = { boat_cog: 'loot' };
    s.pets.owned = { wild_kirin: { bondXp: 700, penAt: 1764000000000 - 95 * 60000 }, wild_bellhare: { bondXp: 0 }, bond_wolf: { bondXp: 300 } }; s.pets.active = 'bond_wolf'; });
  make('late, a fleet and homes', 90, 8, s => { route(s, 'kitchen'); s.coins = 900000; for (const b of D.BOATS) s.inv[b[0]] = 1; s.sailingHull = 'boat_galleon'; s.fleet = { r: { boat_cog: { to: 'gull_rock', own: true, want: 'coins', at: 0, n: 12, coins: 900, got: { cloth: 4 } } }, w: { g: 60000, n: 3, up: false } };
    for (const m of D.MYTHS.slice(0, 20)) s.pets.owned['wild_' + m.id] = { bondXp: 40 }; s.pets.active = 'wild_kirin'; s.homes = { built: ['crag', 'meadow'], pick: { burrows: ['wild_bellhare'] }, at: { wild_bellhare: 0 } }; });
  /* weapons before step 10f: a rank on a weapon that has since had a handle and Masterwork, a second rank on the finished
     one, and a rank left behind on a bow and a helm that were infused; and after it: one of each on a weapon of three layers */
  make('late, stranded enchantments', 95, 8, s => { route(s, 'kitchen'); s.rev = 7; s.coins = 500000; s.equip = { weapon: 'astral_sword__yew__mw2', head: 'voidsteel_helm' }; s.inv = { voidsteel_bow: 1, iron_sword__oak: 1 }; s.bank = { rune: 40 };
    s.enchants = { astral_sword: 3, astral_sword__yew__mw2: 2, bow_elder: 4, astral_helm: 1, iron_sword: 2 }; });
  make('late, a finished starmetal sword', 99, 8, s => { route(s, 'timber'); s.rev = 8; s.coins = 700000; s.equip = { weapon: 'starmetal_sword__elder__mw3' }; s.enchants = { starmetal_sword: 5 }; s.attune = { starmetal_sword: ['fire', 'frost'] };
    s.gearInscriptions = [{ item: 'starmetal_sword__elder__mw3', effect: 'homeward', serial: 1, place: 'worn' }]; s.nextInscription = 1; });
  return out;
}
module.exports = { heroes };
