/* A weapon's three layers (owner, 26 Dec 2026, programme step 10f: metal, finish, enchantment; js/custom_weapons.js,
   js/enchantment.js, js/skill_expansion.js, js/gear_inscriptions.js). Node only, on the whole game.
   1 an enchantment belongs to the weapon: a handle, a finish or a new metal never takes any of it off;
   2 your own astral or elder weapon is turned into voidsteel and then starmetal, worn, packed or banked, for the infusion's
     own ore, runes, level and XP; refused plainly, and a failed save changes nothing;
   3 the infused tiers take the finishes at the prices of the weapon they began as;
   4 moving an old weapon's enchantment takes its strength, elements and inscription in one go, never for something weaker;
   5 the Infusions list carries the enchantment of the last copy along, and leaves it when another copy is still held;
   6 none of it adds power: the same weapon, plain or finished, hits the same, and a rank is worth what it was;
   7 the bench is one panel of three rows with one button, and the name is the weapon's own with the rest under it. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, U = Q.ui; U.render = U.renderHud = () => {}; Q.toast = () => {}; let saves = true; Q.save = () => saves;
const J = v => JSON.parse(JSON.stringify(v)); let n = 0; const pass = m => { n++; console.log('PASS ' + m); };
const hero = (L = 92) => { const S = Q.S = Q.newState('Sam'); S.settings.notify = false; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; for (const k of D.SKILLS) { S.xp[k.id] = D.XPF[L]; S.unlocked[k.id] = true; } S.atkXp = D.XPF[L]; S.coins = 2e7; S.smithGear = { anvil: 6, hammer: 6 };
  for (const k of Object.keys(D.ITEMS)) if (/^(plank_|bar_|gem_|ore_|shard_|rune$|crown_coral|edge_pearl)/.test(k)) S.bank[k] = 200; Q.fxDirty(); return S; };
const infused = Object.values(D.RECIPES).filter(r => /^infuse_/.test(r.id)).map(r => ({ r, to: Object.keys(r.out)[0], from: Object.keys(r.in).find(k => D.ITEMS[k].slot) }));
const dress = S => { S.equip.weapon = 'astral_sword'; for (let i = 0; i < 3; i++) assert.ok(Q.enchant('astral_sword')); assert.ok(Q.attune('astral_sword', 'fire')); assert.ok(Q.inscribePiece('astral_sword', 'homeward')); };

{ const S = hero(); dress(S); const line = '+3, fire, Homeward', bonus = J(Q.bonus()); let id = 'astral_sword';
  for (const step of [() => Q.refitWeapon(id, 'worn', 'yew'), () => Q.finishWeapon(id, 'worn'), () => Q.refitWeapon(id, 'worn', 'elder'), () => Q.finishWeapon(id, 'worn'), () => Q.refitWeapon(id, 'worn', null)]) { const r = step(); assert.ok(r.ok, r.reason); id = r.id; assert.equal(Q.S.equip.weapon, id); assert.equal(Q.enchLine(id, 'worn'), line, id); assert.deepEqual(J(Q.bonus()), bonus, id + ': the same stats'); }
  const v = Q.infuseWeapon(id, 'worn'); assert.ok(v.ok, v.reason); assert.equal(v.id, 'voidsteel_sword__mw2'); assert.equal(Q.enchLine(v.id, 'worn'), line); const s = Q.infuseWeapon(v.id, 'worn'); assert.ok(s.ok, s.reason); assert.equal(s.id, 'starmetal_sword__mw2'); assert.equal(Q.enchLine(s.id, 'worn'), line);
  assert.deepEqual(J(Q.S.enchants), { starmetal_sword: 3 }); assert.deepEqual(J(Q.S.attune), { starmetal_sword: ['fire'] }); pass('a handle, a finish and a new metal leave +3, fire and Homeward where they are'); }

{ for (const { r, to, from } of infused.filter(x => D.ITEMS[x.to].slot === 'weapon')) { const S = hero(99); S.inv[from] = 1; assert.equal(Q.infuseTo(from), to); const xp = S.xp.enchanting, ore = Object.keys(r.in).find(k => k !== from && k !== 'rune'), had = [Q.have(ore), Q.have('rune')];
    assert.deepEqual(J(Q.infuseCost(from)), J(Object.fromEntries(Object.entries(r.in).filter(([k]) => k !== from)))); const o = Q.infuseWeapon(from, 'pack'); assert.ok(o.ok, from + ': ' + o.reason); assert.equal(Q.S.inv[to], 1); assert.ok(!Q.S.inv[from]); assert.deepEqual([Q.have(ore), Q.have('rune')], [had[0] - r.in[ore], had[1] - r.in.rune]); assert.ok(Q.S.xp.enchanting > xp); }
  let S = hero(70); S.inv.astral_sword = 1; assert.match(Q.infuseWhy('astral_sword', 'pack'), /Needs Enchanting 76/); assert.equal(Q.infuseWeapon('astral_sword', 'pack').ok, false);
  S = hero(80); S.xp.melee = D.XPF[70]; S.equip.weapon = 'astral_sword'; assert.match(Q.infuseWhy('astral_sword', 'worn'), /Melee 75/, 'never leaves a hero holding what they cannot wield'); S.bank.astral_sword = 1; assert.equal(Q.infuseWhy('astral_sword', 'bank'), '');
  assert.match(Q.infuseWhy('starmetal_sword', 'pack'), /no metal past/); S = hero(); dress(S); S.bank.ore_voidstone = 1; assert.match(Q.infuseWeapon('astral_sword', 'worn').reason, /voidstone/);
  S = hero(); dress(S); const snap = J([S.enchants, S.attune, S.equip, S.bank, S.xp, S.gearInscriptions]); saves = false; assert.equal(Q.infuseWeapon('astral_sword', 'worn').ok, false); saves = true; assert.deepEqual(J([Q.S.enchants, Q.S.attune, Q.S.equip, Q.S.bank, Q.S.xp, Q.S.gearInscriptions]), snap, 'a failed save changes nothing');
  Q.forecasting = true; assert.equal(Q.infuseWeapon('astral_sword', 'worn').ok, false); Q.forecasting = false;
  S = hero(); dress(S); S.enchants.voidsteel_sword = 1; S.inv.voidsteel_sword = 1; const g = [Q.have('rune'), Q.have('gem_sapphire')], o = Q.infuseWeapon('astral_sword', 'worn'); assert.ok(o.ok); assert.equal(Q.rankOf('voidsteel_sword'), 3, 'the stronger of two stays'); assert.deepEqual([Q.have('rune'), Q.have('gem_sapphire')], [g[0] - 25 + 5, g[1] + 1], 'and the other’s runes and gem come back');
  pass('your own weapon becomes voidsteel and then starmetal for the infusion’s own costs, or says why not'); }

{ hero(); for (const { to } of infused.filter(x => D.ITEMS[x.to].slot === 'weapon')) { let root = to; while (infused.some(x => x.to === root)) root = infused.find(x => x.to === root).from; for (const t of [1, 2, 3]) assert.deepEqual(J(Q.mwCost(to, t)), J(Q.mwCost(root, t)), to); assert.equal(Q.mwAnvil(to), Q.mwAnvil(root)); }
  assert.deepEqual(J(Q.mwCost('starmetal_sword', 1)), { coins: 360000, bar_astral: 2 }); assert.equal(Q.mwCost('voidsteel_sword', 3).edge_pearl, 2); Q.S.inv.starmetal_sword = 1; assert.ok(Q.finishWeapon('starmetal_sword', 'pack').ok); pass('voidsteel and starmetal are finished at the prices of the astral or elder weapon they began as'); }

{ let S = hero(); dress(S); S.inv.astral_sword = 1; Q.unequip('weapon'); S.equip.weapon = 'voidsteel_sword'; S.bank.astral_sword = 0; const c0 = S.coins, r0 = Q.have('rune'), row = Q.refitRows('voidsteel_sword').find(x => x.from === 'astral_sword'); assert.ok(row && !row.why, JSON.stringify(row)); assert.equal(row.has, '+3, fire, Homeward');
  assert.deepEqual(J(row.cost), { coins: 225, rune: 15 }); const was = J(S); saves = false; assert.equal(Q.refitEnchantment('astral_sword', 'voidsteel_sword'), false); saves = true; assert.deepEqual(J(Q.S.enchants), was.enchants); assert.ok(Q.refitEnchantment('astral_sword', 'voidsteel_sword'));
  assert.equal(Q.enchLine('voidsteel_sword', 'worn'), '+3, fire, Homeward'); assert.equal(Q.enchLine('astral_sword'), '', 'the old one is plain'); assert.deepEqual([Q.S.coins, Q.have('rune')], [c0 - 225, r0 - 15]);
  S = hero(); S.equip.weapon = 'voidsteel_sword'; S.enchants = { voidsteel_sword: 4, astral_sword: 2 }; S.inv.astral_sword = 1; const low = Q.refitRows('voidsteel_sword').find(x => x.from === 'astral_sword'); assert.match(low.why, /less than this one/); assert.equal(Q.refitEnchantment('astral_sword', 'voidsteel_sword'), false); assert.equal(Q.refitOptions().length, 0);
  pass('moving an enchantment takes all of it in one go, and never swaps a stronger one for a weaker'); }

{ const go = extra => { const S = hero(); S.equip.head = 'astral_helm'; assert.ok(Q.enchant('astral_helm')); assert.ok(Q.inscribePiece('astral_helm', 'ward')); Q.unequip('head'); if (extra) S.inv.astral_helm = 2; assert.ok(Q.startAct('recipe', 'infuse_voidsteel_helm', { quiet: true })); for (let i = 0; i < 20 && !Q.have('voidsteel_helm'); i++) Q.simulate(1000); Q.stopAct(true); return Q.S; };
  let S = go(false); assert.ok(Q.have('voidsteel_helm') >= 1); assert.equal(Q.rankOf('voidsteel_helm'), 1); assert.equal(Q.rankOf('astral_helm'), 0); assert.equal(S.gearInscriptions[0].item, 'voidsteel_helm');
  { const T = hero(); T.inv.astral_sword = 1; assert.doesNotMatch(U.recipeGateLinks(D.RECIPES.infuse_voidsteel_sword), /cwinfuse/, 'a plain one is what the list wants'); Q.ensureBuild('astral_sword__yew__mw2'); T.inv.astral_sword__yew__mw2 = 1; assert.match(U.recipeGateLinks(D.RECIPES.infuse_voidsteel_sword), /To keep the yew handle and Masterwork II on your astral sword, turn it into voidsteel at the forge\./); assert.doesNotMatch(U.recipeGateLinks(D.RECIPES.infuse_voidsteel_helm), /cwinfuse/);
    U.DO.cwinfuse('infuse_voidsteel_sword'); assert.deepEqual([U.forge.open, U.forge.from, U.forge.to, U.forge.wood, U.forge.mw], [true, 'pack|astral_sword__yew__mw2', 'voidsteel_sword', 'yew', 2], 'the button opens the forge on that very sword'); }
  S = go(true); assert.equal(Q.rankOf('astral_helm'), 1, 'another copy still wears it'); assert.equal(Q.rankOf('voidsteel_helm'), 0); pass('the Infusions list no longer leaves an enchantment behind'); }

{ hero(); const stat = id => { Q.ensureBuild(id); Q.S.equip.weapon = id; Q.fxDirty(); return J(Q.pstats()); }; for (const base of ['astral_sword', 'voidsteel_bow', 'starmetal_staff']) assert.deepEqual(stat(base + '__yew__mw3'), stat(base), base + ': no finish adds to a hit'); Q.S.equip.weapon = 'starmetal_sword'; const a = J(Q.bonus()); Q.S.enchants.starmetal_sword = 5; Q.fxDirty(); const b = J(Q.bonus()); assert.equal(b.atk - a.atk, 5); pass('nothing here adds power'); }

{ const S = hero(); dress(S); Q.refitWeapon('astral_sword', 'worn', 'yew'); Q.finishWeapon('astral_sword__yew', 'worn'); const id = Q.S.equip.weapon, it = D.ITEMS[id]; assert.equal(it.name, 'Astral sword'); assert.equal(Q.buildLine(id), 'Yew handle, Masterwork'); assert.equal(Q.fullName(id), 'Astral sword, yew handle, Masterwork'); assert.equal(Q.fullName('bread'), D.ITEMS.bread.name);
  const c = Q.enchantChoices(id), g = k => c.filter(x => x.group === k).map(x => x.key); assert.deepEqual(J(g('strength')), ['rank']); assert.deepEqual(J(g('element')), ['el:fire', 'el:frost', 'el:storm', 'el:aether']); assert.deepEqual(J(g('inscription')), ['ins:homeward', 'ins:ward']); assert.ok(c.find(x => x.key === 'ins:ward').st === 'open', 'the other inscription can take its place');
  U.tab['cross:enchanting'] = 'equipment'; U.tab.enchantItem = id; U.tab.enchantChoice = 'el:frost'; const h = U.V.enchanting(); assert.equal((h.match(/class="btn primary task-primary"/g) || []).length, 1, 'one button'); assert.match(h, /Yew handle, Masterwork<\/p>/); assert.match(h, /\+3, fire, Homeward<\/p>/); assert.match(h, />Put frost on this weapon</); assert.equal((h.match(/<h3 class="forge-sub">/g) || []).length, 3);
  Q.S.equip.head = 'astral_helm'; assert.ok(!Q.enchantChoices('astral_helm').some(x => x.group === 'element'), 'elements are for weapons'); pass('one panel, three rows, one button, and the weapon keeps its own name'); }
console.log(`\n${n} checks passed`); process.exit(0);
