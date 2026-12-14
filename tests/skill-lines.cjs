/* Skill lines (writing pass, area 2, 13 Dec 2026: "Keep it short", one short line says what a thing is or does, RPG
   wording, nothing wrong). Every player-facing line about a skill, read from the game's own data in Node
   (tests/page-harness.cjs):
   1  each skill's one line (the unlock moment and the skill page) is one short sentence with no padding or epic words,
      and true to the weapon kinds (Ranged is bows, crossbows and knives; Magic is staves and wands)
   2  first-visit steps are short and the Help text tells the truth: arrows are a bonus, never needed; no giver who
      only one opening route has; Herbalism makes field supplies; Exploration starts with a chart
   3  unlock and perk lines say their stat the RPG way ("Chance to repeat +0.5%", never "+0.5% chance to repeat"),
      name the skill's own thing (trees, rocks, animals), and turn into plain sentences without leftover tokens
   4  every milestone and depth step is at most 130 characters, without jargon ("eligible", "individual copy") or bare
      tokens ("+6% double", "−10% speed"), methods in the short form ("Nets: 10% faster, but 20% less XP"), never just "A new ability.", and never names an animal, beast or creature
      (locked content stays unnamed); weapon legends name the weapons that count
   5  the "Next · Lv N" line never reads just "New combat art"
   6  "Safe to leave running" says what it means for that skill only */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage());
assert.equal(loadErrors.length, 0, 'the game loads: ' + loadErrors.join('; '));
const DQ = ctx.DQ, D = DQ.data, UI = DQ.ui;
const bad = (list, what) => assert.equal(list.length, 0, `${what}: ${list.slice(0, 8).join(' | ')}`);

/* 1 one line a skill */
const EPIC = /\b(powerful|mighty|ancient power|destiny|legendary might|practical discoveries|permanent improvements)\b/i;
bad(D.SKILLS.filter(s => !s.blurb || s.blurb.length > 90 || EPIC.test(s.blurb)).map(s => `${s.id} (${(s.blurb || '').length})`), 'skill lines short and plain');
assert.match(D.SK.ranged.blurb, /crossbow/i, 'Ranged is not only bows'); assert.match(D.SK.magic.blurb, /wand/i, 'Magic names wands');
assert.doesNotMatch(D.SKILL_GUIDE.smithing[1].join(' '), /Arrows/, 'Smithing makes no arrows (Crafting does)');
assert.doesNotMatch(D.SKILL_GUIDE.ranged[1].join(' '), /^Uses arrows$|with a bow$/m, 'arrows are a bonus and every ranged weapon levels Ranged');

/* 2 first-visit steps and Help */
const L = DQ.skillLessons, steps = [], help = [];
for (const [k, l] of Object.entries(L)) { for (const s of l.steps || []) if (s[1].length > 60) steps.push(`${k}: ${s[1]}`); help.push(`${k}: ${l.text} ${l.towards || ''} ${l.goal || ''} ${(l.steps || []).map(s => s[1]).join(' ')}`); }
bad(steps, 'first-visit steps at most 60 characters');
const all = help.join('\n');
bad(help.filter(h => /eligible|individual|Elder Wren asks|for Mabel\.|string from cowhide|Arrows are used|matching arrows|Brew potions from recipes/.test(h)), 'Help and first-visit lines tell the truth');
assert.match(L.ranged.text, /aren’t needed/, 'arrows are a bonus');
assert.ok(L.herbalism.steps.some(s => /bait/.test(s[1])) && L.exploration.steps.some(s => /chart/i.test(s[1])), 'Herbalism and Exploration steps say what the skill really does');

/* 3 unlock and perk lines */
const unl = []; for (const [sk, m] of Object.entries(D.UNL)) for (const [l, a] of Object.entries(m)) for (const t of a) unl.push([sk, +l, String(t)]);
bad(unl.filter(([, , t]) => /\+[\d.]+% chance to repeat|Creature study|level 50 spots\)/.test(t) && !/^Fish oil/.test(t)).map(x => x.join(' ')), 'perk lines lead with the stat and name the skill’s own thing');
bad(unl.filter(([, , t]) => /\(([^()]+)\)$/.test(t) && t.match(/\(([^()]+)\)$/)[1].length > 90).map(x => x.join(' ')), 'perk stats fit one line');
bad(unl.filter(([, , t]) => t.length > 100).map(x => x.join(' ')), 'unlock lines at most 100 characters');
const said = unl.filter(([, , t]) => /\([^()]+\)$/.test(t)).map(([sk, , t]) => [t, DQ.perkSay(t, sk)]);
bad(said.filter(([, s]) => /you \+|\(|\)| [−+]\d|^\w+: [a-z]+ [a-z]+ a plot/.test(s.replace(/^[^:]+: /, ''))).map(([t, s]) => `${t} → ${s}`), 'perk lines read as plain sentences');
assert.equal(DQ.perkSay('Tracker I (Creature field guide +5%)', 'hunting'), 'Tracker I: you fill creatures’ field-guide pages 5% faster.', 'Tracker speeds the creature field guide, not animals');
assert.match(DQ.perkSay('Richer soil (compost a plot up to three times)', 'farming'), /you can compost/);
for (const sk of ['ranged', 'magic', 'melee']) assert.ok((D.UNL[sk][80] || []).some(t => / with a /.test(t) && /legendary/.test(t)), sk + ' legend line names its weapons');

/* 4 milestones and depth steps */
const NAMES = new Set([...(D.HUNT_GROUND || []).map(id => (D.MON[id] || {}).name), ...Object.values(D.MYTHS || D.MYTH || {}).map(m => m && m.name)].filter(n => n && n.length > 3).map(n => n.toLowerCase()));
const depth = []; for (const src of [D.DEPTH, D.DEPTH_REWARDS]) for (const [sk, list] of Object.entries(src)) for (const s of list || []) depth.push([sk, s.lvl, s.name, s.text]);
bad(depth.filter(([, , , t]) => t.length > 130).map(x => `${x[0]} ${x[1]} ${x[3].length}`), 'milestone lines at most 130 characters');
bad(depth.filter(([, , n, t]) => /eligible|individual copy|committing|triggering|provisioned|tracked walk|^A new ability\.$/.test(`${n} ${t}`) || /^[A-Z][^:]*: you (work|earn|are)\b/.test(t) || /[+−-]\d+% (double|speed)\b|^[A-Z][\w’ -]+: [−+-]\d+% speed/.test(t)).map(x => `${x[0]} ${x[1]} ${x[2]}`), 'milestones in plain words');
bad(depth.filter(([, , n, t]) => { const s = ` ${n} ${t} `.toLowerCase(); return [...NAMES].some(m => new RegExp(`[^a-z]${m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^a-z]`).test(s)); }).map(x => `${x[0]} ${x[1]} ${x[2]}`), 'milestones never name a hunting animal or a mythical beast');
assert.ok(D.DEPTH.ranged.some(s => /crossbow/.test(s.text)) && D.DEPTH.magic.some(s => /staff or wand/.test(s.text)), 'weapon legends name what counts');
assert.ok(!(D.UNL.carpentry[20] || []).some(t => /^Shallow-water refits \(Now and then a masterwork/.test(t)), 'the refit is not a masterwork chance');

/* 5 the Next line */
for (const sk of ['melee', 'ranged']) for (const [l, a] of Object.entries(D.UNL[sk])) if (a.some(t => /\(New combat art\)$/.test(t))) {
  const brief = UI.unlockBrief({ lvl: +l, what: a.join(', '), sk }); assert.notEqual(brief, 'New combat art', `${sk} ${l} names its art`); }

/* 6 Safe to leave running */
const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'js', 'muse_idle.js'), 'utf8');
assert.doesNotMatch(src, /failed pickpockets cause no injury or notoriety, shoring cannot collapse and field traps/, 'each skill gets its own line');
assert.match(src, /IDLE_TIP\[skill\]/);

console.log(`skill-lines: ${D.SKILLS.length} skills, ${unl.length} unlock lines, ${depth.length} milestone lines, ${Object.keys(L).length} guides; ok`);
