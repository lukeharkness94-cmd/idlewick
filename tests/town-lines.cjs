/* Town lines (writing pass, area 3, 13 Dec 2026: "Keep it short", plain and comic, one fact in one place, nothing
   wrong). Every player-facing line about a town or place, read from the game's own data in Node (tests/page-harness.cjs):
   1  each town's line on the map is short and plain, and its first sentence stands alone (the Journal's first-arrival
      entry quotes it)
   2  a restoration card is a line of story, one benefit and the villager's thanks: each at most 90 characters, the
      benefit one sentence said the RPG way ("Fishing XP +5%", never "+5% Fishing XP"), true to the code (coins you win
      or find, never "every source"; healing outside fights, never "resting"), with no standing or shop tail; what the
      building opens in the shop is its own line, in the tooltip of Buy local supplies
   3  a town's restored reward leads with the stat, never a bare "+N%"
   4  the stages fit every kind of site (no walls or foundations for a pond), and a project's place is a noun phrase
      ("Dig out the old archive" is the old archive)
   5  the delivery tooltip tells the truth about the crew's loaf (one when a line is all in, not one per delivery)
   6  the locked town's grand opening says it in one short line, and its button has no stray separator
   7  houses, occasions and their lines stay short; Mucklefen's occasion is on the boardwalk the town lays */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage());
assert.equal(loadErrors.length, 0, 'the game loads: ' + loadErrors.join('; '));
const DQ = ctx.DQ, D = DQ.data, UI = DQ.ui;
const bad = (list, what) => assert.equal(list.length, 0, `${what}: ${list.slice(0, 8).join(' | ')}`);
const EPIC = /\b(mighty|ancient power|destiny|legendary|gentle place to learn|it turns out)\b/i;
const first = s => s.split(/(?<=[.!?])\s/)[0];

/* 1 the towns */
bad(D.TOWNS.filter(t => !t.blurb || t.blurb.length > 92 || EPIC.test(t.blurb)).map(t => `${t.id} (${(t.blurb || '').length})`), 'town lines at most 92 characters and plain');
bad(D.TOWNS.filter(t => first(t.blurb).length < 20 || first(t.blurb).length > 90).map(t => `${t.id}: ${first(t.blurb)}`), 'a town line opens with a sentence that stands alone');
bad(D.TOWNS.filter(t => !t.tag || t.tag.length > 24).map(t => t.id), 'town kinds are a few words');

/* 2 restoration cards */
const P = Object.entries(D.PROJECTS);
bad(P.filter(([, p]) => !p.story || p.story.length > 90).map(([id, p]) => `${id} story (${(p.story || '').length})`), 'stories at most 90 characters');
bad(P.filter(([id]) => D.PROJECT_VOICES[id] && D.PROJECT_VOICES[id][1].length > 90).map(([id]) => `${id} thanks (${D.PROJECT_VOICES[id][1].length})`), 'thanks at most 90 characters');
bad(P.filter(([, p]) => !p.reward || p.reward.length > 80 || !/\.$/.test(p.reward) || /\.\s/.test(p.reward)).map(([id, p]) => `${id}: ${p.reward}`), 'a benefit is one sentence of at most 80 characters');
bad(P.filter(([, p]) => /^[+−-]\d|every source|[Rr]esting health|local standing|Supplies at the|the The /.test(p.reward)).map(([id, p]) => `${id}: ${p.reward}`), 'benefits lead with the stat and say what the code does');
/* the coins bonus is for coins won or found (fights, lifts, pouches, voyages), not sales or quest pay */
bad(P.filter(([, p]) => p.fx && p.fx.coin && !/^Coins you win or find \+\d+%/.test(p.reward)).map(([id]) => id), 'the coins bonus says which coins');
bad(P.filter(([, p]) => p.fx && p.fx.regen && !/heal \d+% faster outside fights/.test(p.reward)).map(([id]) => id), 'the healing bonus says when');
/* the card's benefit line is the reward's first sentence: the whole reward now shows there */
for (const [id, p] of P) assert.equal(String(p.reward).split(/(?<=\.)\s/)[0], p.reward, id + ': the card shows the whole benefit');
/* the shop line: its own field, the real items, the standing it needs */
for (const [id, p] of P.filter(([, p]) => !p.relic)) {
  const offers = D.LOCAL_SUPPLIES.filter(o => o.project === id);
  assert.ok(p.supplies && offers.length, id + ' has a supplies line');
  for (const o of offers) assert.ok(p.supplies.includes(D.ITEMS[o.item].name), `${id} names ${o.item}`);
  assert.equal(/at (\d+) standing/.test(p.supplies) ? +p.supplies.match(/at (\d+) standing/)[1] : 10, offers[0].standing, id + ' says the standing it needs');
}
DQ.S = DQ.newState(); DQ.S.projects.well = true; DQ.S.projectGiven = { inn: { log_normal: 3 } };
UI.tab.projectChoice = 'well'; const done = UI.projectsPanel();
assert.ok(done.includes(`data-tip="text:${D.PROJECTS.well.supplies}"`), 'Buy local supplies carries the shop line');
assert.ok(done.includes(D.PROJECTS.well.reward) && !done.includes('standing and this building'), 'the restored card says its benefit once, without the shop tail');

/* 3 a town's restored reward */
bad(Object.entries(D.TOWN_RESTORED).filter(([, r]) => /(^|· )[+−-]\d/.test(r.text) || r.text.length > 45).map(([t, r]) => `${t}: ${r.text}`), 'town rewards lead with the stat');

/* 4 stages and places */
bad(DQ.PROJECT_STAGES.filter(s => /wall|foundation|scaffold/i.test(s)), 'stages fit every kind of site');
assert.equal(DQ.projectPlace('hollow_archive'), 'the old archive');
bad(P.filter(([id]) => !/^the /.test(DQ.projectPlace(id))).map(([id]) => `${id}: ${DQ.projectPlace(id)}`), 'every site has a place to name');

/* 5 the crew's loaf */
UI.tab.projectChoice = 'inn'; const work = UI.projectsPanel();
assert.doesNotMatch(work, /each delivery also pays/, 'the loaf comes once a line is all in');
assert.match(work, /a loaf when everything’s in/);
assert.ok(work.includes(D.PROJECT_NOW.inn) && !work.includes(D.PROJECTS.inn.story), 'an unfinished site says what is wrong with it now');
bad(P.filter(([id]) => !D.PROJECT_NOW[id] || D.PROJECT_NOW[id].length > 90).map(([id]) => id), 'every site has a line for how it stands now, at most 90 characters');

/* 6 the grand opening */
DQ.S = DQ.newState(); DQ.S.coins = 20000; for (const id of DQ.townSites('willowbrook')) DQ.S.projects[id] = true;
const gate = UI.gateRoutes('willowbrook'), para = (gate.match(/<p class="sm">([^<]*)<\/p>/) || [])[1] || '';
assert.ok(para && para.length <= 90, 'the grand opening is one short line: ' + para);
assert.match(gate, /Hold the grand opening <span|Hold the grand opening [^·]/, 'no stray separator before the price');
assert.match(gate, /Beat Grubnash/); assert.match(gate, /Finish restoring Withy Green/);

/* 7 houses and occasions */
bad(Object.entries(D.HOUSES).filter(([, h]) => !h.line || h.line.length > 70).map(([t]) => t), 'house lines short');
bad(Object.entries(D.TOWN_OCCASIONS).flatMap(([t, o]) => o.filter(s => s.length > 105).map(s => `${t}: ${s.length}`)), 'occasion lines at most 105 characters');
assert.doesNotMatch(D.TOWN_OCCASIONS.gloomfen.join(' '), /reedwalk/, 'Mucklefen lays a boardwalk');
assert.doesNotMatch(D.TOWN_OCCASIONS.mossbarrow[1], /wheel/, 'Mossbarrow’s mill is a windmill');

console.log(`town-lines: ${D.TOWNS.length} towns, ${P.length} sites, ${D.LOCAL_SUPPLIES.length} supplies, ${Object.keys(D.HOUSES).length} houses; ok`);
