/* Idlewick: villains to fight, animals to hunt (20–21 Nov 2026, owner feedback).
   Combat areas hold only hostile creatures; animals live in each town's hunting ground (area.hunt, id "<town>:hunt"),
   which Hunting's Quarry tab offers and the combat window leaves out. The roster and stats are data in
   creature_roster.js; this file adds the Mudling and Goblin raider (cloned from the chicken and cow so their drop
   tables match), lays out the areas from D.ROSTER, writes the field-guide notes and gates animals by Hunting level.
   Every creature keeps its id, so old saves keep their kills, field-guide pages and pets. */
(() => {
const DQ = window.DQ, D = DQ.data;
const like = (base, o) => {
  /* the farm animals as they were before the hunting ground changed (28 Nov 2026): the cow has left the game and the
     chicken now drops raw chicken, so their old stats and drops stay the template */
  const b = (D.MON_TEMPLATES || {})[base] || D.MON[base]; if (!b || D.MON[o.id]) return;
  const m = { ...b, ...o, drops: [...o.own, ...b.drops.filter(d => !o.drop.includes(d[0]) && !o.own.some(x => x[0] === d[0]))] };
  delete m.own; delete m.drop; delete m.hl; m.hp = Math.round(o.hp * .62); m.max = Math.max(1, Math.round(o.max * .72));
  D.MON[m.id] = m; D.MONLIST.push(m);
  (D.EXTRA_CREATURES = D.EXTRA_CREATURES || {})[m.id] = { body: o.body, mark: o.mark, index: Object.keys(D.EXTRA_CREATURES).length };
};
/* the chicken and cow lost their weapon drops in creature_roster.js; the villains get them back from the town table */
const townLoot = town => { const g = D.TOWN_GEAR[town] || []; return [['coin_pouch', [1, 1], .05], ['treasure_chest', [1, 1], .004], ...g.map(id => [id, [1, 1], .006]), ['seed_potato', [1, 3], .04], ['bread', [1, 2], .03], ['gem_sapphire', [1, 1], .008]]; };
like('chicken', { id: 'mudling', name: 'Mudling', cl: 1, hp: 3, max: 1, att: 1, def: 1, coins: [0, 3], col: '#7a5a3a', body: 'spectral', mark: 'mud', drop: ['feather', 'egg'], own: [['seed_potato', [1, 2], .12], ...townLoot('willowbrook')] });
like('cow', { id: 'goblin_raider', name: 'Goblin raider', cl: 8, hp: 10, max: 2, att: 3, def: 4, coins: [1, 6], col: '#7fae5c', body: 'humanoid', mark: 'raider', drop: [], own: [['cowhide', [1, 1], .9], ['feather', [2, 5], .5], ...townLoot('willowbrook')] });
if (D.WEAK) { D.WEAK.mudling = { weak: ['slash', 'fire'], resist: ['crush'] }; D.WEAK.goblin_raider = { weak: ['slash'], resist: [] }; }

/* ---------- field-guide notes, in the house voice ---------- */
const NOTES = {
  mudling: ['A lump of mud from the well that gets up at night and walks about. It’s slow and very wet.', 'They started the summer somebody tipped the old well water into the meadow. The boy who did it is a deacon now, and still crosses the road.'],
  goblin_raider: ['One of Grubnash’s raiders, with a sack of stolen hides and a hen’s feather behind its ear.', 'They’re ranked by the size of their sack. A raider called Lumpy has the biggest one in the Thicket, and has to be rolled home.'],
  goblin_slinger: ['A goblin with a sling and a pocketful of gravel. It aims for your head and mostly gets your knee.', 'They practise on the scarecrow at the edge of the meadow. The farmer has put a pan on it.'],
  thicket_spider: ['A spider about the size of a dinner plate. Its silk makes decent bowstring.', 'Hettie kept one in a box for the silk. It ate the box. She found it on the shelf where the box had been, with its legs folded.'],
  goblin_hexer: ['A goblin who has read half a spellbook. It throws green sparks and shouts.', 'It can do three curses. One makes your socks damp and the other two don’t work.'],
  goblin_brute: ['The biggest goblin in the Thicket. It hits like a gate in the wind.', 'They get fed first. One of them sat on the soup by accident and the others just had the bread.'],
  poacher: ['Sets snares in the Bramble glades, and carries an axe in case somebody finds them.', 'The poachers leave a coin on the stump for each deer. It’s the same coin. They pick it up again on the way out.'],
  mossback_spider: ['A big spider with moss on its back. When it’s sitting still you’d take it for a rock.', 'Foresters tap a rock with a stick before they sit down on it, and they do it at home too, with chairs.'],
  barrow_ghoul: ['Something that climbed out of the old barrows and stayed out. You can smell it before you see it.', 'The barrows were shut with a stone and a notice asking them to stay in. The notice was on the outside.'],
  grave_robber: ['Digs up the barrows at night for whatever was buried in them, and swings the shovel at people who ask.', 'They know the graves better than the priest does. He has asked one of them to help with the map.'],
  bramble_witch: ['Lives in a thicket she grew herself. She throws thorns and curses, and jam when she runs out.', 'The jam’s supposed to be very good. The only person who has had any is a boy called Alf, who fell in, and he went back.'],
  dire_wolf: ['A wolf as big as a pony. The rest of the pack do what it does.', 'The Mossbarrow pack howls at about ten every night, and people wind their clocks by it. When it was foggy for a week they were all late for market.'],
  tide_thief: ['Comes in at low tide, takes what the fishers have left on the sand and goes before the water turns.', 'Every fisher in Saltmere has lost a bucket to one. They come back on the next tide, rinsed.'],
  drowned_sailor: ['A sailor who went down with his ship and walked home. He’s still owed two months’ pay.', 'They still keep the ship’s watches. If you ring four bells after dark they’ll line up on the beach and hold out a bowl.'],
  pirate_bosun: ['Runs the deck with a cutlass and a very loud voice.', 'You can hear a bosun’s whistle three coves away. So can every gull on the coast, and it gets difficult to see.'],
  sea_hag: ['A witch out of the sea with weed in her hair. Her curses come in with the tide.', 'She’ll ask your name, very politely. People in Saltmere say they’re called Norman. She has forty Normans now and none of them work.'],
  reef_serpent: ['A long green serpent that winds round the reefs and bites through rope.', 'Its scales look like coins under the water. The dive crews go down in pairs so that one can say “that’s a snake”.'],
  kobold: ['A small miner with a lamp on its helmet. It doesn’t like company in its tunnel.', 'They sing while they dig. The song has forty verses and the dwarves come badly out of all of them.'],
  ice_wight: ['A cold shape in the pass that drifts towards anything warm.', 'It can’t cross a lit hearth. Hearthkeeper Brunn’s family has kept the one at Cold Edge going for two hundred years, and somebody always stays in with it at weddings.'],
  yeti: ['Big, white and long in the arm. The fur’s very warm if you can get it.', 'They’re shy, and they only come out when they think nobody’s about. That’s usually when you’re halfway up a cliff.'],
  giant_leech: ['A leech as long as your arm. It waits in the shallows of the Sunken Road.', 'People in Mucklefen tuck their trousers into their boots and tie string round the top. Visitors ask about the string once.'],
  bog_hag: ['She lives in a hut on stilts and sells cures. She fights with a staff, and she’s had a lot of practice.', 'You get one wish for one favour, and the favour is always fetching something out of deep water. So far it’s been a ring, a boot and her sister.'],
  fen_ghoul: ['A thin pale thing that drags itself out of the reeds at dusk and chews on bones.', 'They can’t stand a lantern. Every house in Mucklefen hangs three on the porch and lends the fourth to next door.'],
  ash_cultist: ['Wears a grey hood and worships the volcano. The staff is real.', 'They go up at sunrise and sing to it. The song is “please don’t”, with a harmony part.'],
  magma_golem: ['Rock and lava in the shape of a person. It drips, and the drips catch fire.', 'A smith called Wat kept one instead of a forge for a week. It was excellent until it went for a walk, so now he lives by the river.'],
  ember_wraith: ['A flame that drifts about with a face in it, looking for something to burn.', 'You get one when somebody puts a forge out in a temper. Smeltham’s smiths have to say goodnight to theirs.'],
  harpy: ['Half bird. Swoops down on travellers for anything shiny and shouts while she does it.', 'It’s spoons, mostly. There’s a nest on the north cliff with four hundred, all facing the same way.'],
  sky_pirate: ['Comes down on a kite with a cutlass and robs airships. Very good boots.', 'They bury their treasure in clouds and draw a map. The weather warden finds a lot of gold on the bowling green.'],
  storm_elemental: ['A thundercloud that walks. It hits like lightning.', 'The weather wardens go up and reason with them, in rubber boots. It’s rained on every one of those meetings.'],
  cloud_giant: ['A giant who lives in the clouds and uses the mountains to step on.', 'They play catch with boulders. When somebody drops one, Highstairs has a bell for it, and you get about nine seconds.'],
  void_stalker: ['Something shaped like a spider that waits on the ceiling of the causeway for footsteps.', 'The Last Warden sings when he goes under there. He says it doesn’t like his voice, and that most people don’t.'],
  hollow_wight: ['One of the Hollow King’s court, cold and still wearing the crown. It gives orders to anybody who comes past.', 'They get up at midnight and dress for dinner, then sit at the table until it gets light.'],
};
if (D.LORE) for (const [id, [note, legend]] of Object.entries(NOTES)) if (D.MON[id] && !D.LORE[id]) D.LORE[id] = { note, legend };

/* ---------- areas from D.ROSTER: two combat areas and a hunting ground per town ---------- */
const W = D.ROSTER_WEIGHTS || [30, 24, 18, 13, 9, 6];
for (const [town, r] of Object.entries(D.ROSTER || {})) {
  const old = D.AREAS[town] || [], area = (i, name, ids) => ({ ...(old[i] || {}), id: `${town}:${i}`, town, name, monsters: ids.filter(id => D.MON[id]).map((id, j) => ({ id, weight: W[j] || 5 })) });
  const list = r.areas.map(([name, ids], i) => area(i, name, ids));
  list.push({ id: `${town}:hunt`, town, name: r.hunt[0], hunt: true, monsters: r.hunt[1].filter(id => D.MON[id]).map((id, j) => ({ id, weight: W[j] || 5 })) });
  D.AREAS[town] = list;
}
DQ.combatAreas = town => (D.AREAS[town] || []).filter(a => !a.hunt);
DQ.huntGround = town => (D.AREAS[town] || []).find(a => a.hunt) || null;
/* an old save fighting in yesterday's Farm fields keeps going in the new hunting ground */
const areaById = id => Object.values(D.AREAS).flat().find(a => a.id === id);
const legacy = { 'willowbrook:farm': 'willowbrook:hunt' };

/* ---------- Hunting level: animals above it cannot be tracked yet; a quest target always can ---------- */
DQ.huntLevel = () => DQ.fieldAccessLevel ? DQ.fieldAccessLevel() : DQ.lvl('hunting');
/* the one hunting ground (hunt_tiers_data.js D.HUNT_GROUND, owner 26 Nov 2026): an animal is listed anywhere animals are
   listed (field guide, museum, bestiary) when it is on the ground or you have already caught one; the rest stay in
   the data for old saves but are never shown as something still to find */
DQ.groundAnimal = id => !!(D.MON[id] && D.MON[id].ground);
DQ.animalListed = m => !!m && (!m.hl || !!m.ground || ((DQ.S && DQ.S.beast.kills[m.id]) || 0) > 0);
DQ.canHunt = m => !m || !m.hl || DQ.huntLevel() >= m.hl || DQ.questWantsKill(m.id);
const pick0 = DQ.pickEncounter;
DQ.pickEncounter = (area, target) => {
  if (!area || !area.hunt) return pick0(area, target);
  if (target && area.monsters.some(e => e.id === target)) return D.MON[target];
  const open = area.monsters.filter(e => DQ.canHunt(D.MON[e.id]));
  return open.length ? pick0({ ...area, monsters: open }, null) : null;
};
const start0 = DQ.startHunt;
DQ.startHunt = (areaId, target = null, forQuest = false) => {
  areaId = legacy[areaId] || areaId; const area = areaById(areaId);
  if (area && area.hunt) { if (target && !DQ.canHunt(D.MON[target])) return false; if (!target && !area.monsters.some(e => DQ.canHunt(D.MON[e.id]))) return false; }
  return start0(areaId, target, forQuest);
};
const next0 = DQ.nextEncounter;
DQ.nextEncounter = defeated => {
  if (DQ.act && legacy[DQ.act.area]) { DQ.act.area = legacy[DQ.act.area]; if (DQ.S.act) DQ.S.act.area = DQ.act.area; }
  const area = DQ.act && areaById(DQ.act.area);
  /* a hunt pays Hunting three times what an ordinary fight does (skill_expansion gives cl x 1.4 for every kill) */
  if (area && area.hunt && defeated && DQ.skillUnlocked && DQ.skillUnlocked('hunting') && !DQ.forecasting) DQ.addXp('hunting', Math.max(6, Math.round(defeated.cl * 2.8)));
  return next0(defeated);
};
/* ---------- fieldwork traps catch the hunting ground's animals, so they bring back what those animals drop ---------- */
const fieldMats = () => {
  if (!DQ.fieldMaterials || DQ.fieldMaterials._roster) return;
  const fm0 = DQ.fieldMaterials;
  DQ.fieldMaterials = town => {
    /* each region's own hauls (hunt_tiers_data.js D.FIELD_MATS, 28 Nov 2026): what its old ground animals gave, each
       from the Hunting level the first of them was found at */
    const t = D.FIELD_MATS && D.FIELD_MATS[town]; if (!t) return fm0(town);
    const out = Object.entries(t).filter(([k, l]) => D.ITEMS[k] && DQ.huntLevel() >= l).map(([k]) => k);
    return out.length ? out : fm0(town);
  };
  DQ.fieldMaterials._roster = true;
};
setTimeout(fieldMats, 0); if (document.readyState !== 'loading') fieldMats(); else document.addEventListener('DOMContentLoaded', fieldMats);

/* ---------- every ordinary enemy can become a companion (hunting.js); the late arrivals too ---------- */
for (const id of ['mudling', 'goblin_raider']) {
  const m = D.MON[id], pid = 'wild_' + id; if (!m || !D.PET || D.PET[pid]) continue;
  const p = { id: pid, name: m.name, kind: 'Wild beast', spr: 'quad', mon: id, col: m.col, collectible: false, src: { type: 'hunt', mon: id }, bonus: id === 'mudling' ? { dr: .02 } : { coin: .03 }, text: id === 'mudling' ? '−2% damage taken' : '+3% coins' };
  D.PETS.push(p); D.PET[pid] = p;
}
/* sprites for the two cloned villains */
const A = DQ.pixelArt;
if (A && A.CREATURE_SPECS && A.blob && A.humanoid) {
  const rp = c => A.ramp(c);
  A.CREATURE_SPECS.mudling = () => { const s = A.blob({ col: '#7a5a3a' }); for (const [x, y] of [[11, 7], [16, 5], [21, 7]]) s.ell(x, y, 1.6, 1.6, rp('#9a9488')); s.line(23, 18, 29, 12, rp('#8fa860')); s.fix(29, 11, '#c8d890'); return s; };
  A.CREATURE_SPECS.goblin_raider = () => { const s = A.humanoid({ skin: '#7fae5c', cloth: '#7a5a36', ears: 'goblin', mouth: 'grin', hat: 'hood', hatCol: '#4e3f2e', weapon: 'dagger', belt: '#5a3a22' });
    /* the loot sack rides on the back and the feather on the hood: placed for the view being drawn (28 Nov 2026) */
    if (A.view && A.view() === 'side') { s.ell(7, 19, 3, 4.4, rp('#9c7a4c')); s.ell(7, 16, 1.6, 1, rp('#b8955f')); s.line(10, 15, 15, 16, rp('#6e5235')); s.line(12, 1, 8, 0, rp('#eee5cf')); s.fix(10, 0, '#ffffff'); return s; }
    s.ell(7, 19, 4, 5, rp('#9c7a4c')); s.ell(7, 16, 2, 1, rp('#b8955f')); s.line(9, 14, 12, 12, rp('#6e5235')); s.line(19, 2, 22, 0, rp('#eee5cf')); s.fix(21, 1, '#ffffff'); return s; };
}
})();
