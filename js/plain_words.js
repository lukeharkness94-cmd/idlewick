/* Idlewick: explanations in plain sentences (owner, 12 Dec 2026: "we need to use more natural language when explaining
   things ... 'You've unlocked nets' 'Nets allow you to fish faster' ... naturally written but not too wordy").
   The unlock tables keep their compact entries ("Nets (Speed +10%, chance of a double catch +5%, XP −20%, fewer rare
   finds)") because short chips and the "Next · Lv N" previews read them; everything that explains a thing in words
   (level-up notes, tooltips, the perk list, companion notes) turns them into sentences here:
   "Nets: you fish 10% faster and are 5% more likely to get a double catch, but earn 20% less XP and find fewer rare
   things." Loaded after skill_perks.js and the companion files, before pixel_runtime.js. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || {};
const SKN = () => Object.values(D.SK || {}).map(s => s.name).join('|');
/* how each skill's work is said: "you fish 10% faster" */
const VERB = { fishing: 'fish', woodcutting: 'chop', mining: 'mine', smithing: 'smith', cooking: 'cook', crafting: 'craft', thieving: 'steal',
  hunting: 'hunt', beastmastery: 'work with beasts', enchanting: 'enchant', sailing: 'sail', athletics: 'train', carpentry: 'work wood',
  herbalism: 'brew', exploration: 'explore', farming: 'farm', research: 'study', melee: 'train', ranged: 'train', magic: 'work magic',
  defence: 'train', hitpoints: 'train' };
const verb = sk => VERB[sk] || 'work';
const skName = sk => (D.SK && D.SK[sk] && D.SK[sk].name) || '';
const times = n => +n === 2 ? 'twice as' : +n === 3 ? 'three times as' : `${n} times as`;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const low = s => s && !/^[A-Z]{2}/.test(s) && !new RegExp(`^(${SKN()})\\b`).test(s) ? s[0].toLowerCase() + s.slice(1) : s;

/* one compact clause → { vp } (a verb phrase after "you") or { st } (a statement of its own), with bad = a cost */
const RULES = [
  /* the fighting techniques (D.TECHNIQUES, 13 Dec 2026 wording): "Melee damage +3%", "Staff and wand accuracy +4%" */
  [/^(Melee|Ranged|Magic) damage and accuracy \+([\d.]+)%$/, m => ({ vp: `deal ${m[2]}% more ${m[1].toLowerCase()} damage and hit ${m[2]}% more often` })],
  [/^(Melee|Ranged|Magic) damage \+([\d.]+)%$/, m => ({ vp: `deal ${m[2]}% more ${m[1].toLowerCase()} damage` })],
  [/^(Melee|Ranged) accuracy \+([\d.]+)%$/, m => ({ vp: `hit ${m[2]}% more often with ${m[1].toLowerCase()} weapons` })],
  [/^[Ss]taff and wand accuracy \+([\d.]+)%$/, m => ({ vp: `hit ${m[1]}% more often with staves and wands` })],
  [/^([\d.]+)% chance a shot uses no arrow$/, m => ({ vp: `have a ${m[1]}% chance that a shot uses no arrow` })],
  [/^Staff or wand: ([\d.]+)% chance a cast uses no runes$/, m => ({ vp: `have a ${m[1]}% chance, with a staff or wand, that a cast uses no runes` })],
  [/^Specials: damage taken [−-]([\d.]+)%$/, m => ({ vp: `take ${m[1]}% less damage from special attacks` })],
  [/^Speed \+([\d.]+)%$/, (m, sk) => ({ vp: `${verb(sk)} ${m[1]}% faster` })],
  [/^Speed [−-]([\d.]+)%$/, (m, sk) => ({ vp: `${verb(sk)} ${m[1]}% slower`, bad: 1 })],
  [/^(\w+) ([\d.]+)% faster$/, (m, sk) => m[1] === 'Crops' ? { vp: `grow crops ${m[2]}% faster` } : ({ vp: `${verb(Object.keys(D.SK).find(k => D.SK[k].name === m[1]) || sk)} ${m[2]}% faster` })],
  [/^Crops grow ([\d.]+)% faster$/, m => ({ vp: `grow crops ${m[1]}% faster` })],
  [/^(?:(\w+) )?XP \+([\d.]+)%$/, m => ({ vp: `earn ${m[2]}% more ${m[1] ? m[1] + ' ' : ''}XP` })],
  [/^(?:(\w+) )?XP [−-]([\d.]+)%$/, m => ({ vp: `earn ${m[2]}% less ${m[1] ? m[1] + ' ' : ''}XP`, bad: 1 })],
  [/^XP in every skill \+([\d.]+)%$/, m => ({ vp: `earn ${m[1]}% more XP in every skill` })],
  [/^[Cc]hance of finding a rare ×([\d.]+)$/, m => ({ vp: `find rare things ${times(m[1])} often` })],
  [/^[Cc]hance of a masterwork ×([\d.]+)$/, m => ({ vp: `make masterworks ${times(m[1])} often` })],
  [/^[Cc]hance of a lucky find \+([\d.]+)%$/, m => ({ vp: `are ${m[1]}% more likely to make a lucky find` })],
  [/^[Cc]hance of a coppice pole ([\d.]+)%$/, m => ({ vp: `get a coppice pole ${m[1]}% of the time` })],
  [/^[Cc]hance of (.+) \+([\d.]+)%$/, m => ({ vp: `are ${m[2]}% more likely to get ${m[1]}` })],
  [/^(?:\+([\d.]+)% chance to repeat|Chance to repeat \+([\d.]+)%)$/, m => ({ vp: `are ${m[1] || m[2]}% more likely to do an action twice for free` })],
  [/^[Ff]ewer rare finds$/, () => ({ vp: 'find fewer rare things', bad: 1 })],
  [/^[Ff]ewer masterworks$/, () => ({ vp: 'make fewer masterworks', bad: 1 })],
  [/^Now and then a masterwork: one extra$/, () => ({ vp: 'sometimes make a masterwork, which gives one extra' })],
  [/^Now and then a fine or prize find: one or two extra$/, () => ({ vp: 'sometimes get a fine or prize find, worth one or two extra' })],
  [/^Now and then, (.+)$/, m => ({ vp: `sometimes get ${m[1].replace(/^double (catch|harvest|brew)\b/, 'a double $1')}` })],
  [/^Your best (.+) on record$/, m => ({ vp: `keep a record of your best ${m[1]}` })],
  [/^Your own (\w+): (.+)$/, (m, sk) => { const r = say1(m[2], sk); return { vp: `get your own ${m[1]}, and with it you ${r.vp || r.st}` }; }],
  [/^Coins \+([\d.]+)%$/, m => ({ vp: `get ${m[1]}% more coins` })],
  [/^Burnt food [−-]([\d.]+)%$/, m => ({ vp: `burn ${m[1]}% less food` })],
  [/^Food heals \+([\d.]+)%$/, m => ({ vp: `heal ${m[1]}% more from food` })],
  [/^(?:\w+ )?regen \+([\d.]+)%$/, m => ({ vp: `recover health ${m[1]}% faster` })],
  [/^Damage taken [−-]([\d.]+)%$|^[−-]([\d.]+)% damage taken$/, m => ({ vp: `take ${m[1] || m[2]}% less damage` })],
  [/^Damage \+([\d.]+)%$/, m => ({ vp: `deal ${m[1]}% more damage` })],
  [/^Boss specials: [−-]([\d.]+)% damage$/, m => ({ vp: `take ${m[1]}% less damage from bosses' special attacks` })],
  [/^\+([\d.]+)% (melee|ranged|spell) damage and accuracy$/, m => ({ vp: `deal ${m[1]}% more ${m[2]} damage and hit ${m[1]}% more often` })],
  [/^\+([\d.]+)% (melee|ranged|spell) damage$/, m => ({ vp: `deal ${m[1]}% more ${m[2]} damage` })],
  [/^\+([\d.]+)% (melee|ranged|spell) accuracy$/, m => ({ vp: `hit ${m[1]}% more often with ${m[2] === 'spell' ? 'spells' : m[2] + ' weapons'}` })],
  [/^([\d.]+)% chance: free (shot|cast)$/, m => ({ vp: `have a ${m[1]}% chance of a free ${m[2]}` })],
  [/^New combat art$/, () => ({ vp: 'learn a new combat art' })],
  [/^Creature (?:study|field guide) \+([\d.]+)%$/, m => ({ vp: `fill creatures’ field-guide pages ${m[1]}% faster` })],
  [/^Animals produce \+([\d.]+)%$/, m => ({ st: `your animals produce ${m[1]}% more` })],
  [/^Study speed \+([\d.]+)%$/, m => ({ vp: `study ${m[1]}% faster` })],
  [/^Extra materials from level ([\d.]+) (\w+)$/, m => ({ vp: `get extra materials from level ${m[1]} ${m[2]}` })],
  [/^A legendary find$/, () => ({ vp: 'can turn up a legendary find' })],
  [/^Townsfolk (.+)$/, m => ({ st: `townsfolk ${m[1]}` })],
  [/^[Tt]he shoring (.+)$/, m => ({ st: `the shoring ${m[1].replace(/gives way ([\d.]+)% of swings/, 'gives way on $1% of swings')}`, bad: 1 })],
  [/^an? (.+)$/, m => ({ vp: `can find ${m[0]}` })],
  [/^herbs for (.+)$/, m => ({ vp: `can add herbs for ${m[1]}` })],
  [/^meals for (.+)$/, m => ({ vp: `can cook meals for ${m[1]}` })],
  [/^one brew for (.+)$/, m => ({ vp: `can make one brew for ${m[1]}` })],
  [/^(see|set|build|match|shorten|compost) (.+)$/, m => ({ vp: `can ${m[0]}` })],
  /* a statement already: "Fish bite best in one weather or hour", "each fish prefers one bait" */
  [/./, m => ({ st: m.input })]
];
function say1(part, sk) { for (const [re, f] of RULES) { const m = part.match(re); if (m) return f(m, sk); } return { st: part }; }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

/* "Speed +10%, chance of a double catch +5%, XP −20%, fewer rare finds" → "you fish 10% faster and are 5% more likely to
   get a double catch, but earn 20% less XP and find fewer rare things" (no capital, no full stop) */
DQ.statSay = (stats, sk) => {
  const raw = String(stats).trim(); if (!raw) return '';
  /* "Now and then, …" and "Your own spot: …" keep their commas */
  const parts = /^(Now and then|Your own \w+:)/.test(raw) ? [raw] : raw.split(/,\s*/);
  const c = parts.map(p => say1(p.trim(), sk)), good = c.filter(x => !x.bad), bad = c.filter(x => x.bad);
  const gv = good.filter(x => x.vp).map(x => x.vp), gs = good.filter(x => x.st).map(x => x.st);
  const bv = bad.filter(x => x.vp).map(x => x.vp), bs = bad.filter(x => x.st).map(x => x.st);
  let out = gv.length ? `you ${list(gv)}` : '';
  if (gs.length) out = out ? `${out}, and ${list(gs)}` : list(gs);
  if (bv.length) out = out ? `${out}, but ${gv.length ? '' : 'you '}${list(bv)}` : `you ${list(bv)}`;
  if (bs.length) out = out ? `${out}, but ${list(bs)}` : list(bs);
  return out;
};

/* one unlock entry as a sentence: "Nets: you fish 10% faster …", "Technique: Heavy Hands …" */
DQ.perkSay = (entry, sk) => {
  const e = String(entry), m = e.match(/^(.*?) \(([^()]+)\)$/);
  if (m) { const name = m[1].replace(/^Technique: /, ''), s = low(DQ.statSay(m[2], sk)); return /^Technique: /.test(m[1]) ? `New technique, ${name}: ${s}.` : `${name}: ${s}.`; }
  const t = e.match(/^Ability: (.+)$/); if (t) return `You've learned a new ability, ${t[1]}.`;
  const c = e.match(/^([^:]+): (.+)$/); if (c) return `${c[1]}: ${low(c[2].replace(/\.$/, ''))}.`;
  return `${e}.`;
};

/* plain unlocks grouped into sentences by what you now do with them */
const GATHER = { fishing: 'fish for', thieving: 'steal from' };
const MAKE = { cooking: 'cook', herbalism: 'brew', smithing: 'smith', crafting: 'craft', carpentry: 'make', enchanting: 'make', exploration: 'make', magic: 'make' };
const nodeNames = sk => new Set(Object.values(D.NODES || {}).flat().filter(n => n && n.skill === sk).map(n => n.name));
const recipeNames = sk => new Set((D.RLIST && D.RLIST[sk] || []).map(r => r.name));
DQ.unlockSay = (sk, entries) => {
  const out = [], groups = new Map(), add = (k, x) => (groups.get(k) || groups.set(k, []).get(k)).push(x);
  const nodes = nodeNames(sk), recipes = recipeNames(sk);
  for (const raw of entries) {
    const e = String(raw); let m;
    if (recipes.has(e)) { add(`You can now ${MAKE[sk] || 'make'}`, e); continue; }
    if ((m = e.match(/^Beast bonuses \+([\d.]+)%$/))) { out.push(`Your beasts' bonuses are ${m[1]}% stronger.`); continue; }
    if (/^Farm animals /.test(e)) { out.push(`Your f${e.slice(1)}.`); continue; }
    if (/^(Put|Pick|Hire|Carve|Set|Train|Write|Fit) /.test(e)) { out.push(`You can now ${low(e)}.`); continue; }
    if (/\([^()]+\)$/.test(e) || /^(Ability|Technique): /.test(e) || (/^[^:]+: /.test(e) && !/^Equip: /.test(e) && !/^The (Bags|Pendulum|Haul): /.test(e))) { out.push(DQ.perkSay(e, sk)); continue; }
    if ((m = e.match(/^Equip: (.+)$/))) add('You can now use', m[1]);
    else if ((m = e.match(/^(.+) spell$/))) add('You can now cast', m[1]);
    else if ((m = e.match(/^Grow (.+)$/))) add('You can now grow', m[1]);
    else if ((m = e.match(/^Keep (.+)$/))) add('You can now keep', /(ee|sh)p$|^[A-Z]\w* \w/.test(m[1]) ? m[1].toLowerCase() : m[1].toLowerCase() + 's');
    else if ((m = e.match(/^Voyage to (.+)$/))) add('You can now sail to', m[1]);
    else if ((m = e.match(/^The (Bags|Pendulum|Haul): (.+)$/))) add('New stations:', `${m[2]} on the ${m[1]}`);
    else if (nodes.has(e)) { if (GATHER[sk]) add(`You can now ${GATHER[sk]}`, sk === 'thieving' ? 'the ' + e : e); else if (/ (tree|rock)$/.test(e)) add(`You can now ${sk === 'mining' ? 'mine' : 'chop'}`, 'the ' + e); else add('You can now gather', e); }
    else if (recipes.has(e)) add(`You can now ${MAKE[sk] || 'make'}`, e);
    else add(`You've unlocked`, e);
  }
  const lead = [...groups].map(([k, v]) => `${k} ${list(v)}.`);
  return [...lead, ...out].join(' ');
};

/* ---------- companions: their trick and bonus in sentences ---------- */
const TRICK_SAY = {
  biscuit: 'Each gather has a 2.5% chance of one extra resource.',
  toast: 'Your crops grow 10% faster.',
  bubbles: 'You have an 8.3% chance of catching two fish at once.',
  acorn: "You find twice as many birds' nests.",
  nugget: 'You find twice as many gems while mining.',
  whiskers: 'Your first failed pickpocket each minute does you no harm.',
  cinder: 'Each smelt has a 10% chance of an extra bar.',
  quill: 'Your research runs 10% faster.',
  pudding: 'Your first dish never burns, and the rest burn 25% less often.',
  gobbo: 'The enemy skips its second attack in every fight.',
  tusky: 'Each fight opens with a free hit worth half your max hit.',
  bill: 'Coin pouches hold 50% more coins.',
  frostling: "Bosses' special attacks deal 20% less damage to you.",
  bogwisp: 'Field guide entries unlock one stage early.',
  wyrmling: 'Every 6th attack adds a fire hit.',
  stormchick: 'The first 10 actions of each task are 25% faster.',
  hollowling: 'You have a 5% chance to repeat an action for free.'
};
D.TRICK_SAY = TRICK_SAY;
const pc = v => `${+(v * 100).toFixed(1)}%`;
/* a companion's bonus as verb phrases after "you" */
const bonusVp = b => [b.xpAll && `earn ${pc(b.xpAll)} more XP in every skill`, ...(xs => xs.length > 1 && xs.every(([, v]) => v === xs[0][1]) ? [`earn ${pc(xs[0][1])} more ${list(xs.map(([k]) => skName(k) || k))} XP`] : xs.map(([k, v]) => `earn ${pc(v)} more ${skName(k) || k} XP`))(Object.entries(b.xp || {})),
  ...Object.entries(b.speedSk || {}).map(([k, v]) => `${verb(k)} ${pc(v)} faster`), b.coin && `find ${pc(b.coin)} more coins`, b.dmg && `deal ${pc(b.dmg)} more damage`,
  b.dr && `take ${pc(b.dr)} less damage`, b.heal && `heal ${pc(b.heal)} more from food`, b.speed && `do every task ${pc(b.speed)} faster`,
  b.grow && `grow crops ${pc(b.grow)} faster`, b.regen && `recover health ${pc(b.regen)} faster`, b.gather && `gather ${pc(b.gather)} faster`].filter(Boolean);
const bonusNoun = b => { const k = Object.keys(b || {}).filter(x => x !== 'speedSk' || Object.keys(b.speedSk).length); if (k.length !== 1) return 'these bonuses';
  return { xpAll: 'the XP bonus', xp: Object.keys(b.xp || {}).length > 1 ? 'the XP bonuses' : 'the XP bonus', coin: 'the coin bonus', dmg: 'the damage bonus', dr: 'the protection',
    heal: 'the healing bonus', speed: 'the speed bonus', speedSk: 'the speed bonus', grow: 'the growth bonus', regen: 'the recovery bonus', gather: 'the gathering bonus' }[k[0]] || 'the bonus'; };
/* "School spotter: you have an 8.3% chance of catching two fish at once. You also earn 3% more Fishing XP." */
DQ.petSay = p => { if (!p) return ''; const vp = bonusVp(p.bonus || {}), t = TRICK_SAY[p.id];
  if (t) return `${p.trick ? p.trick.name + ': ' : ''}${p.trick ? low(t) : t}${vp.length ? ` You also ${list(vp)}.` : ''}`;
  if (vp.length) return `You ${list(vp)}.`;
  return p.text || ''; };
/* what the bond grows, said truthfully: a trick stays as it is; the old bonus grows with the bond */
DQ.petBondSay = p => { if (!p) return ''; const spec = DQ.beastSpec && DQ.beastSpec(p.id);
  if (spec && spec.passive && spec.passive !== 'legacy') return `It grows as your bond with ${p.name} deepens.`;
  if (!bonusVp(p.bonus || {}).length) return '';
  const n = bonusNoun(p.bonus); return `${cap(n)} ${/bonuses|these/.test(n) ? 'grow' : 'grows'} as your bond with ${p.name} deepens.`; };
for (const p of D.PETS || []) if (!(D.BEAST_ROLES && D.BEAST_ROLES[p.id])) { const s = DQ.petSay(p); if (s) p.text = s.replace(/\.$/, ''); }
/* the bond passive on the companion card, in a sentence */
const PASSIVE_SAY = { crit: v => `You have a ${v} better chance of a critical hit`, coin: v => `You find ${v} more coins`, xpAll: v => `You earn ${v} more XP in every skill`, boss: v => `You deal ${v} more damage to bosses` };
if (DQ.beastPassiveText && DQ.beastPassive) {
  const pt0 = DQ.beastPassiveText;
  DQ.beastPassiveText = id => { const p = D.PET[id], b = DQ.beastPassive(id); if (!p || !b) return pt0(id);
    const role = D.BEAST_ROLES && D.BEAST_ROLES[id] ? ' ' + D.BEAST_ROLES[id].text : '';
    if (b.key === 'legacy') { const m = +(1 + .25 * (Math.min(5, b.level) - 1) + Math.max(0, b.level - 5) * .05).toFixed(2);
      return `${p.text}.${m > 1 ? ` Your bond makes ${bonusNoun(p.bonus)} ${m}× as strong.` : ''}${role}`; }
    const f = PASSIVE_SAY[b.key]; if (!f) return pt0(id);
    return `${f(pc(b.value))}${b.level === 10 && b.key === 'crit' ? ', and critical hits strike twice' : ''}.${role}`; };
}
})();
