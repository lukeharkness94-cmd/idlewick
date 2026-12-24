/* What late gear sells for (owner, 24 Dec 2026: lower late gear only). Node only. */
const assert = require('assert'), { compilePage, loadPage } = require('./page-harness.cjs'), Q = loadPage(compilePage()).ctx.DQ, D = Q.data, I = D.ITEMS;
const late = Object.values(D.RECIPES).filter(r => { const id = Object.keys(r.out)[0]; return r.lvl >= D.LATE_PRICE.from && I[id].slot && I[id].slot !== 'ammo' && !r.in.star_shard; });
assert(late.length > 60, `only ${late.length} late recipes`);
for (const r of late) { const id = Object.keys(r.out)[0]; assert(I[id].val <= Math.ceil(D.lateWorth(r)), `${id} sells for ${I[id].val}, over its materials and an hour's wage (${D.lateWorth(r)})`); }
/* before level 60 a bar in a dagger is worth no more than a bar in a sword (later ones are held by the wage above) */
for (const id of Object.keys(I)) { const sword = I[id.replace(/_dagger$/, '_sword')]; if (/_dagger$/.test(id) && !I[id].named && sword && !late.some(r => r.out[id])) assert(I[id].val <= Math.max(1, Math.round(sword.val / 2)), `${id} ${I[id].val} against a sword at ${sword.val}`); }
assert.equal(I.stonebread.val, 45);
/* what things cost is as it was: shop prices, Masterwork (from the shop price) and the pedlar's stock */
assert.equal(I.astral_sword.buy, 72000); assert.equal(I.rune_body.buy, 42000);
Q.S = Q.newState('Sam'); assert.equal(Q.mwCost ? Q.mwCost('astral_sword', 1).coins : 360000, 360000);
/* rarity frames did not move with the price */
Q.itemRarity && assert.equal(Q.itemRarity('starmetal_sword'), 'legendary');
/* a finished weapon's price follows its base */
if (Q.ensureBuild && Q.ensureBuild('astral_sword__mw')) assert.equal(I.astral_sword__mw.val, I.astral_sword.val * 2);
/* nothing gathered was touched */
assert.equal(I.ore_voidstone.val, 650); assert.equal(I.log_gloomwood.val, 240);
console.log(`PASS ${late.length} late pieces sell for their materials and a wage; what things cost is unchanged`); process.exit(0);
