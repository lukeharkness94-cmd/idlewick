/* Idlewick: Beastmastery captures mythical beasts, and eggs are lucky finds.
   Owner, 26 Nov 2026: "Hunting and beastmastery should be two defined things ... Beastmastery is the ability to trap
   and capture animals to keep them, have them as companions and level them up. Eggs should be random drops in combat
   or skills." Owner, 28 Nov 2026: "There should be NO animals the same in either ... The beastmastery should be
   mythical creatures you can capture with hard work, high skill etc ... Beastmastery should use traps with bait in
   them and require you to have physical traps or leashes or some other thing you can capture - again, something you
   should have to craft to be able to do. The higher level you are, the easier the lower creatures become."

   Capture (KIND_EXT.capture, id = a beast in D.MYTHS, hunt_tiers_data.js). The same machinery as a hunt, so offline
   work, the queue and the Now card behave the same way:
     - a try is two steps: Approaching 55%, Reading 45% of the cycle (8 s + 0.09 s per Beastmastery level of the
       beast, before speed bonuses and field-guide entries);
     - you need Beastmastery at the beast's level, the crafted capture tool that suits it (D.CAPTURE_TOOLS: wooden or
       padded live trap for small beasts, fowling or starwoven net for winged ones, rope or mithril halter for hoofed
       ones, the iron-jaw cage for fierce ones, a warded snare or rune trap for spirits) and its tier's bait (Cooking);
     - trust (owner, 4 Dec 2026): each species is Wary, Curious or Trusting, saved per species (S.pets.capture.trust,
       nothing stored = Wary). On the Read the beast shows a tell (D.CAPTURE_TELLS, by kind) and wants one of Calm,
       Call or Feed at that stage (m.reads, hidden until tried: S.pets.capture.reads). The answer is the standing
       instruction for the species (S.pets.capture.plan, Calm until chosen) or one given live for that try. The read
       works with the square root of the old capture chance (55% + 2.5% per Beastmastery level above the beast,
       35-90%) when the answer is right and half that when it is wrong. A good read moves the beast up a stage, a
       bad one back a stage (never below Wary) and it stays; at Trusting the trap springs. Its kind stays Curious
       afterwards, so with the answers learned a capture takes as many tries as before (DQ.captureChance);
     - one bait per try, used whether it works or not; the tool goes home with the beast you keep;
     - Beastmastery XP per try on the same scale as Hunting XP (a try that does not spring the trap pays 30%);
     - a success keeps the beast (DQ.awardPet('wild_<id>', { hatched: true })): straight to your pens, no egg. A beast
       you already own is tagged and let go instead: full XP, no duplicate, the tool is kept.
   A beast's name stays ??? until you have tried to catch one. Never in a forecast.

   Companions caught from ordinary animals before 28 Nov 2026 are let go on load (owner: "Get rid"); nothing else about
   the hero changes. Eggs (D.EGG_DROP and the older sources) only ever hatch companions that still exist.
   Expeditions (the Trapper) are retired: nothing can be sent, and one already out still comes back once. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
if (!D.HUNT_TIERS || !D.MYTHS || !Q.KIND_EXT || !Q.KIND_EXT.hunt) return;
D.CAPTURE_STEPS = [['Approaching', .55, 'paw'], ['Reading', .45, 'heart']];
D.TRUST = ['Wary', 'Curious', 'Trusting'];
D.READS = [{ id: 'calm', name: 'Calm', does: 'Stand still and talk low' }, { id: 'call', name: 'Call', does: 'Call it over' }, { id: 'feed', name: 'Feed', does: 'Toss it a little of the bait' }];
D.READ = Object.fromEntries(D.READS.map(r => [r.id, r]));
/* what the beast does on the Read, by kind and by what it wants: the same tell means the same thing across a kind */
D.CAPTURE_TELLS = {
  small: { calm: 'Ears flat, one paw off the ground.', call: 'It sits up and looks straight at you.', feed: 'Its nose is going. It has found the bait.' },
  winged: { calm: 'Feathers up, wings half open.', call: 'It tilts its head at you, one eye and then the other.', feed: 'It’s coming along the branch towards the bait, sideways.' },
  hoofed: { calm: 'It paws the ground and blows.', call: 'Ears forward. It takes one step, then waits.', feed: 'It stretches its neck towards the bait and no further.' },
  fierce: { calm: 'Hackles up, and a growl you can feel in your boots.', call: 'It circles, watching you and not the cage.', feed: 'It licks its chops and eyes the bait.' },
  spirit: { calm: 'It flickers, and the air goes cold.', call: 'It drifts closer when you move and away when you stop.', feed: 'It’s hanging in the air just over the bait.' } };
/* each species wants one answer when wary and one when curious, fixed by its name */
{ const h = t => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  for (const m of D.MYTHS) m.reads = [0, 1].map(st => D.READS[h(m.id + ':' + st) % 3].id); }
D.EGG_DROP = { action: 1 / 2000, kill: 1 / 500 };
const myth = id => D.MYTH[id] || null;
Q.isMyth = id => !!myth(id);
const pid = id => 'wild_' + id;
const owned = id => !!(S().pets.owned[pid(id)] || (Q.eggOf && Q.eggOf(pid(id))));
const rec = () => { const p = S().pets; const C = p.capture = p.capture && typeof p.capture === 'object' ? p.capture : {}; C.recent = Array.isArray(C.recent) ? C.recent : []; C.tries = C.tries && typeof C.tries === 'object' ? C.tries : {}; for (const k of ['trust', 'reads', 'plan']) C[k] = C[k] && typeof C[k] === 'object' ? C[k] : {}; return C; };
/* a beast is named once you have tried to catch one, or own one */
Q.mythSeen = id => !!myth(id) && ((rec().tries[id] || 0) > 0 || owned(id));
Q.mythName = id => { const m = myth(id); return m ? (Q.mythSeen(id) ? m.name : '???') : ''; };
Q.captureKit = id => { const m = myth(id); if (!m) return null; const tool = D.captureToolFor(m.kind, m.bl); return { tool, trap: tool, bait: D.CAPTURE_BAIT[m.tier] }; };
Q.captureChance = id => { const m = myth(id); if (!m) return 0; return Math.max(.35, Math.min(.9, .55 + .025 * (Q.lvl('beastmastery') - m.bl))); };
/* ---------- trust: the stage, what is known of the answers, the standing instruction, the odds of a read ---------- */
const okAns = a => !!D.READ[a];
/* 0 Wary, 1 Curious; Trusting springs the trap, so it is never a resting stage. Nothing stored = Wary. */
Q.captureTrust = id => rec().trust[id] === 1 ? 1 : 0;
/* true = it wants this answer at this stage, false = it does not, undefined = not known yet. Two wrong ones name the third. */
Q.readKnown = (id, st, ans) => { const r = (rec().reads[id] || {})[st] || {}; if (ans in r) return !!r[ans];
  if (D.READS.some(x => r[x.id])) return false; return D.READS.every(x => x.id === ans || r[x.id] === 0) ? true : undefined; };
Q.readLearned = (id, st) => { const hit = D.READS.find(x => Q.readKnown(id, st, x.id) === true); return hit ? hit.id : null; };
Q.capturePlan = id => { const p = rec().plan[id]; return [0, 1].map(st => p && okAns(p[st]) ? p[st] : 'calm'); };
Q.setCapturePlan = (id, st, ans) => { if (!myth(id) || !okAns(ans) || (st !== 0 && st !== 1)) return false; const p = Q.capturePlan(id); p[st] = ans; rec().plan[id] = p; return true; };
/* the answer the running try will give: one given live for this try at this stage, else the standing instruction */
Q.captureAnswer = (a = Q.act) => { if (!a || a.kind !== 'capture') return null; const st = Q.captureTrust(a.id);
  return a.live && a.live.st === st && okAns(a.live.ans) ? a.live.ans : Q.capturePlan(a.id)[st]; };
/* a read works with the square root of the old capture chance when the answer is right (two in a row = the old
   chance), and half that when it is wrong: low, never zero */
Q.readChance = (id, right = true) => { const c = Q.captureChance(id); return c ? Math.sqrt(c) * (right ? 1 : .5) : 0; };
Q.captureTell = id => { const m = myth(id); return m ? D.CAPTURE_TELLS[m.kind][m.reads[Q.captureTrust(id)]] : ''; };
/* what you have learned about a species, in one short line for its card, tooltip and field-guide page */
Q.captureReadLine = id => { const m = myth(id); if (!m) return ''; const part = st => { const a = Q.readLearned(id, st); if (a) return `${D.READ[a].name} when ${D.TRUST[st].toLowerCase()}`;
    const no = D.READS.filter(x => Q.readKnown(id, st, x.id) === false).map(x => x.name.toLowerCase()); return no.length ? `not ${no.join(' or ')} when ${D.TRUST[st].toLowerCase()}` : ''; };
  const out = [part(0), part(1)].filter(Boolean).join(', '); return out ? out[0].toUpperCase() + out.slice(1) : ''; };
const rawDur = id => { const m = myth(id); return m ? 8000 + m.bl * 90 : 8000; };
Q.captureXp = (id, ok) => { const m = myth(id); if (!m) return 0; const L = Q.lvl('beastmastery');
  return Math.max(1, Math.round(8 * (5 + .35 * L) * (rawDur(id) / 8000) * (1 + m.bl / 100) / .75 * (ok ? 1 : .3))); };
Q.captureXpShown = (id, ok) => Math.max(1, Math.round(Q.captureXp(id, ok) * (Q.xpMult ? Q.xpMult('beastmastery') : 1) * (Q.catchUp ? Q.catchUp('beastmastery') : 1)));
Q.captureStep = (a = Q.act) => { if (!a || a.kind !== 'capture') return null; const p = Math.min(1, Math.max(0, (Date.now() - a.t0) / (a.dur || 1)));
  let acc = 0; for (const s of D.CAPTURE_STEPS) { acc += s[1]; if (p < acc) return s; } return D.CAPTURE_STEPS[D.CAPTURE_STEPS.length - 1]; };
/* what stands between you and a capture, as one short reason, or '' */
Q.captureNeed = id => { const m = myth(id); if (!m) return 'Choose a beast';
  if (Q.lvl('beastmastery') < m.bl) return `Needs Beastmastery ${m.bl}`;
  const K = Q.captureKit(id); if (!Q.have(K.tool)) return `Needs ${D.ITEMS[K.tool].name}`; if (!Q.have(K.bait)) return `Needs ${D.ITEMS[K.bait].name}`; return ''; };
const named = id => Q.mythSeen(id) ? myth(id).name.toLowerCase() : 'beast';
const event = (kind, id, text) => { if (Q.forecasting) return; const p = S().pets; p.events = Array.isArray(p.events) ? p.events : []; p.events.push({ kind, id, text, t: Date.now() }); if (p.events.length > 40) p.events.splice(0, p.events.length - 40); if (Q.journal) Q.journal('beast', text, 'paw'); };
Q.KIND_EXT.capture = {
  valid: id => !!myth(id),
  skill: 'beastmastery', page: 'beastmastery', skillFor: () => 'beastmastery', pageFor: () => 'beastmastery',
  label: a => { const m = myth(a.id), s = Q.captureStep(a); return m ? `${s ? s[0] : 'Capturing'}: ${named(a.id)}` : 'Capturing'; },
  dur: id => rawDur(id),
  check: id => { if (!myth(id)) return 'Choose a beast'; if (!Q.skillUnlocked('beastmastery')) return 'Learn Beastmastery first'; return Q.captureNeed(id); },
  done: a => {
    const m = myth(a.id); if (!m) return Q.stopAct(false, 'That beast is not here.');
    const K = Q.captureKit(a.id), C = rec(), st = Q.captureTrust(m.id), ans = Q.captureAnswer(a), right = ans === m.reads[st];
    const good = Q.chance(Q.readChance(a.id, right)), ok = good && st === 1, had = owned(m.id), keep = ok && !had && !Q.forecasting;
    delete a.live;
    if (Q.have(K.bait)) Q.take(K.bait, 1);
    Q.addXp('beastmastery', Q.captureXp(a.id, ok));
    const first = !(C.tries[m.id] > 0); C.tries[m.id] = (C.tries[m.id] || 0) + 1;
    /* what the answer was worth is learned after the roll, never before; the stage moves; its kind stays Curious after a capture */
    const reveal = !Q.forecasting && Q.readKnown(m.id, st, ans) === undefined, st1 = good ? st + 1 : Math.max(0, st - 1);
    if (!Q.forecasting) { if (reveal) { const R = C.reads[m.id] = C.reads[m.id] || {}; (R[st] = R[st] || {})[ans] = right ? 1 : 0; }
      if (Math.min(1, st1) === 1) C.trust[m.id] = 1; else delete C.trust[m.id]; }
    const res = { id: m.id, c: ok ? 1 : 0, r: good ? 1 : 0, k: keep ? 1 : 0, s0: st, s1: st1, ans, right: right ? 1 : 0, reveal: reveal ? 1 : 0, t: Date.now() }; C.recent = [...C.recent, { c: res.c, r: res.r, k: res.k }].slice(-12); a.lastCapture = res;
    const stopIfOut = () => { const need = Q.captureNeed(a.id); if (need && Q.act === a && !Q.supplyOut(a)) Q.stopAct(false, `${need} to keep capturing.`); };
    if (!Q.sim.on && !Q.forecasting) Q.emit('captureresult', res, m);
    if (first && !Q.sim.on && !Q.forecasting) Q.log(`You have found the tracks of ${Q.aN(m.name.toLowerCase())}.`, 'good');
    if (reveal && !Q.sim.on) { const an = D.READ[ans].name, when = D.TRUST[st].toLowerCase(), text = right ? `${an} is what the ${m.name.toLowerCase()} wants when it is ${when}.` : `${an} is not what the ${m.name.toLowerCase()} wants when it is ${when}. Try another answer.`;
      Q.log(text, right ? 'good' : 'warn'); Q.notify({ kind: 'info', key: 'read:' + m.id + ':' + st + ':' + ans, icon: 'paw', col: right ? '#9be07a' : '#d9a066', title: right ? `${an} works when ${when}` : `Not ${an.toLowerCase()} when ${when}`, text, sound: false, ttl: 7000 }); }
    Q.eggDrop('action');
    if (!ok) { if (!good) C.escaped = (C.escaped || 0) + 1;
      if (!Q.sim.on && !Q.forecasting) Q.log(good ? `The ${named(m.id)} comes closer. Curious now.` : `The ${named(m.id)} ${st ? 'backs off. Wary again' : 'shies and stays wary'}. It’s still there.`);
      stopIfOut(); return; }
    a.count++; Q.qev('trapspring', m.id);
    if (keep) {
      Q.take(K.tool, 1);
      Q.awardPet(pid(m.id), { hatched: true, quiet: true, via: 'caught' }); if (S().pets.owned[pid(m.id)]) S().pets.owned[pid(m.id)].caught = Date.now(); if (Q.migrateBeasts) Q.migrateBeasts(S());
      C.kept = (C.kept || 0) + 1; S().stats.captures = (S().stats.captures || 0) + 1; Q.qev('capture', m.id);
      const p = D.PET[pid(m.id)], text = `You caught ${DQ.aN(m.name.toLowerCase())} alive in your ${D.ITEMS[K.tool].name.toLowerCase()}. It is in your pens.`;
      event('capture', pid(m.id), text);
      if (!Q.sim.on) { Q.log(text, 'quest'); Q.sfx && Q.sfx('gem');
        Q.notify({ kind: 'unlock', key: 'capture:' + m.id, art: { kind: 'creature', id: m.id }, icon: 'paw', col: p ? p.col : '#d08a5a', title: `Caught: ${m.name}`, text: `In your pens. As your companion, ${p ? p.text.charAt(0).toLowerCase() + p.text.slice(1) : 'it gives a small bonus'}.`, sound: false, burst: true, ttl: 9000,
          action: S().pets.active === pid(m.id) ? { label: 'See the ranch', fn: () => { UI.beastMode = 'beasts'; Q.go('beastmastery'); } } : { label: 'Make companion', fn: () => Q.setPet(pid(m.id)) } });
        Q.emit('pets'); Q.emit('capturekept', m); }
    } else if (!Q.forecasting) {
      C.released = (C.released || 0) + 1;
      if (!Q.sim.on) Q.log(`The ${m.name.toLowerCase()} walks into the trap. You check it over and let it go: you already have one.`);
    }
    stopIfOut();
  }
};
/* capture shares the trap-line district; its field-guide topic is Captures (guide_materials.js), counted per success */
const du0 = Q.districtUrl; if (du0) Q.districtUrl = (town, kind, ...r) => du0(town, kind === 'capture' ? 'train' : kind, ...r);
const verb0 = Q.mastVerb; if (verb0) Q.mastVerb = (kind, id) => kind === 'capture' ? 'Capture' : verb0(kind, id);
const name0 = Q.mastName; if (name0) Q.mastName = (kind, id) => kind === 'capture' ? (myth(id) ? Q.mythName(id) : id) : name0(kind, id);

/* ---------- the companions of the beasts, and none from ordinary animals ---------- */
/* beastmastery_data.js made a companion for each beast (wild_<id>); the hunting ground's animals had one too from
   hunting.js's every-creature rule, and the animals that left the game took theirs with them: those go */
/* companions are mythical only (owner, 28 Nov 2026): the hidden companions of combat creatures that are ordinary
   animals (rats, wolves, bats, spiders, a leech, a hound) go too; none could be earned since 21 Nov */
const REAL = new Set(['rat', 'wolf', 'bat', 'icewolf', 'dire_wolf', 'thicket_spider', 'mossback_spider', 'giant_leech', 'hound']);
const animalPet = p => p && String(p.id).startsWith('wild_') && !p.myth && (!p.mon || !D.MON[p.mon] || (D.MON[p.mon].hl > 0) || REAL.has(p.mon));
for (let i = D.PETS.length - 1; i >= 0; i--) if (animalPet(D.PETS[i])) { delete D.PET[D.PETS[i].id]; D.PETS.splice(i, 1); }
/* an old save keeps every companion that still exists; one caught from an ordinary animal is let go, its egg too */
const prep0 = Q.prepareBeastSave;
Q.prepareBeastSave = o => { const before = o && o.pets && o.pets.owned ? Object.keys(o.pets.owned).filter(k => !D.PET[k]).length : 0;
  const out = prep0 ? prep0(o) : o; if (!out || !out.pets) return out;
  if (Array.isArray(out.pets.eggs)) out.pets.eggs = out.pets.eggs.filter(e => e && D.PET[e.id]);
  if (before) out.pets.letGo = (out.pets.letGo || 0) + before;
  return out; };
const resume0 = Q.resumeAfterLoad;
Q.resumeAfterLoad = (...args) => { const r = resume0 ? resume0(...args) : undefined; const n = S().pets && S().pets.letGo;
  if (n && Q.log) { Q.log(`${n} companion${n > 1 ? 's' : ''} caught from ordinary animals ${n > 1 ? 'were' : 'was'} let go: Beastmastery keeps mythical beasts now, and the animals went back to the hunting ground.`, 'warn'); delete S().pets.letGo; }
  return r; };

/* ---------- expeditions are retired: nothing new can be sent; one already out still resolves (beastmastery.js) ---------- */
Q.beastTrapReason = () => 'The Trapper has retired: capture beasts instead';
Q.sendBeastTrap = () => false;
/* why you need a capture tool or bait now (item_uses.js): the beasts it catches, from the live save */
const toolBeasts = id => D.MYTHS.filter(m => Q.captureKit(m.id).tool === id);
const baitBeasts = id => D.MYTHS.filter(m => Q.captureKit(m.id).bait === id);
const uses0 = Q.usesOf;
if (uses0) Q.usesOf = id => { const out = uses0(id), it = D.ITEMS[id]; if (!it) return out;
  const list = it.captureTool ? toolBeasts(id) : D.CAPTURE_BAIT.includes(id) ? baitBeasts(id) : null; if (!list || !list.length) return out;
  const L = Q.lvl('beastmastery'), ready = list.filter(m => L >= m.bl), next = list.find(m => L < m.bl), seen = list.filter(m => Q.mythSeen(m.id)).map(m => m.name);
  const lo = Math.min(...list.map(m => m.bl)), hi = Math.max(...list.map(m => m.bl));
  const what = it.captureTool ? `Catches ${list.length} ${list.length > 1 ? 'beasts' : 'beast'} (Beastmastery ${lo}${hi > lo ? '–' + hi : ''}); used up when you keep one` : `Bait for ${list.length} beasts (Beastmastery ${lo}–${hi}); one per try`;
  const now = ready.length ? `${ready.length} in reach now${seen.length ? ': ' + seen.slice(0, 2).join(', ') : ''}` : next ? `first at Beastmastery ${next.bl}` : '';
  const tier = Math.max(0, D.HUNT_TIERS.findIndex(t => lo <= t.hi));
  return [{ k: 'capture', text: `${what}${now ? ', ' + now : ''}`, go: { do: 'capturetier', a: String(tier), label: 'Beastmastery' } }, ...out].slice(0, 3); };

/* ---------- eggs as lucky finds ---------- */
/* the four bond beasts first; then (owner, 29 Nov 2026: eggs never dry up) any mythical beast you could already catch:
   its town visited and your Beastmastery at its level, so an egg is a lucky shortcut, never a skip ahead */
Q.eggPool = () => { const bond = Object.entries(D.BEAST_SPECIES || {}).filter(([id, s]) => D.PET[id] && !S().pets.owned[id] && !(Q.eggOf && Q.eggOf(id)) && Q.advLvl() >= s.hero && !!(S().towns[s.town] && S().towns[s.town].visited)).map(([id]) => id);
  if (bond.length || !Q.skillUnlocked('beastmastery')) return bond;
  return (D.MYTHS || []).filter(m => { const id = 'wild_' + m.id; return D.PET[id] && !S().pets.owned[id] && !(Q.eggOf && Q.eggOf(id)) && Q.lvl('beastmastery') >= m.bl && !!(S().towns[m.town] && S().towns[m.town].visited); }).map(m => 'wild_' + m.id); };
Q.eggDrop = kind => {
  if (Q.forecasting || !Q.S || !S().pets) return false;
  const pool = Q.eggPool(), p = D.EGG_DROP[kind] || 0; if (!pool.length || !p || !Q.chance(p)) return false;
  return Q.awardPet(pool[Math.floor(Math.random() * pool.length)]);
};
const roll0 = Q.petRoll; Q.petRoll = (type, key) => { const r = roll0(type, key); if (type === 'skill' || type === 'harvest') Q.eggDrop('action'); return r; };
(Q.killHooks = Q.killHooks || []).push(() => Q.eggDrop('kill'));
for (const k of ['train', 'drill']) { const ext = Q.KIND_EXT[k]; if (!ext || ext._eggs) continue; const done0 = ext.done; ext.done = a => { const before = a.count; const r = done0(a); if (a.count > before || k === 'drill') Q.eggDrop('action'); return r; }; ext._eggs = true; }
/* each region's signature beast (fieldwork's wooden traps can leave its egg): four of them are mythical beasts now */
const sig0 = Q.signatureOf;
if (sig0) Q.signatureOf = town => sig0(town) || D.PETS.find(p => p.myth && p.signature && p.town === town) || null;
/* egg sources and odds, truthfully */
const src0 = Q.eggSource; if (src0) Q.eggSource = id => { const p = D.PET[id] || {}, s = p.src || {}; if (s.type === 'beasttrap') return 'A lucky find'; if (s.type === 'capture') return p.signature ? `From the wooden traps of ${D.TOWN[p.town].name}` : 'Caught alive in Beastmastery'; return src0(id); };
const odds0 = Q.petOdds;
if (odds0) Q.petOdds = id => { const p = D.PET[id], s = (p && p.src) || {}, spec = (D.BEAST_SPECIES || {})[id];
  if (spec) { const pool = Q.eggPool(), n = Math.max(1, pool.length), here = pool.includes(id);
    return { where: here ? `Lucky find, one of ${n}` : `Lucky find, from Hero ${spec.hero} in ${D.TOWN[spec.town].name}`, luck: true, p: here ? D.EGG_DROP.action / n : 0, per: 'action', tries: 0, go: 'beastmastery', kill: D.EGG_DROP.kill / n }; }
  if (s.type === 'capture') { const m = myth(s.myth), open = m && Q.lvl('beastmastery') >= m.bl;
    return { where: `Capture, Beastmastery ${m ? m.bl : '?'}${open ? '' : ' (not yet)'}`, p: open ? Q.captureChance(m.id) : 0, per: 'try', tries: rec().tries[s.myth] || 0, unit: 'tries', go: 'beastmastery' }; }
  return odds0(id); };

/* a caught beast's journey starts with the catch, not an egg (eggs.js UI.beastJourney) */
const journey0 = UI.beastJourney;
if (journey0) UI.beastJourney = id => { const h = journey0(id), o = S().pets.owned[id]; if (!h || !o || !o.caught) return h;
  const day = new Date(o.caught).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return h.replace(/<li class="on"[^>]*>[\s\S]*?<\/li>/, `<li class="on" data-tip="text:Caught alive, ${esc(day)}"><span class="bj-ic">${ico('paw')}</span><small>Caught</small></li>`)
    .replace(/(<li class="on"[^>]*><span class="bj-ic">[\s\S]*?<\/span><small>)Hatched(<\/small>)/, '$1In your pens$2'); };

/* ---------- the Capture tab ---------- */
const tierList = i => D.MYTHS.filter(m => m.tier === i);
const defaultTier = () => { const L = Q.lvl('beastmastery'); let t = 0; D.HUNT_TIERS.forEach((T, i) => { if (L >= T.lo) t = i; }); return t; };
UI.DO.capturetier = i => { UI.captureTier = Math.max(0, Math.min(4, +i || 0)); UI.beastMode = 'capture'; UI.view === 'beastmastery' ? UI.render(false) : Q.go('beastmastery'); };
UI.DO.capturepick = id => { const m = myth(id); if (!m) return; UI.beastMode = 'capture'; UI.captureTier = m.tier; UI.taskChoice.beastmastery = id; UI.view === 'beastmastery' ? UI.render(false) : Q.go('beastmastery'); };
const nowAct0 = UI.DO.nowactivity; UI.DO.nowactivity = (...a) => Q.act && Q.act.kind === 'capture' ? UI.DO.capturepick(Q.act.id) : nowAct0(...a);
/* the kit reads as the game's need tiles (owner, 19 Dec 2026): held / 1, a route only to a source you can work now */
const part = id => UI.needTile ? UI.needTile(id, 1, { live: true, compact: true }) : '';
const kitLine = K => `<div class="hunt-kit"><span class="k">Kit</span>${part(K.tool)}${part(K.bait)}<small class="dim">Each try uses one bait. The ${esc(D.ITEMS[K.tool].name.toLowerCase())} is used up when you keep the beast.</small></div>`;
/* the standing instruction: what to answer at each stage, three buttons a stage with what you have learned (♥ ✗ ?) */
UI.DO.captureplan = v => { const [id, st, ans] = String(v).split('|'); if (Q.setCapturePlan(id, +st, ans)) { Q.save && Q.save(); UI.render(false); } };
UI.DO.captureworked = id => { let n = 0; for (const st of [0, 1]) { const a = Q.readLearned(id, st); if (a && Q.capturePlan(id)[st] !== a) n += Q.setCapturePlan(id, st, a) ? 1 : 0; } if (n) { Q.save && Q.save(); UI.render(false); } };
/* an answer given by hand for the running try only; the standing instruction is untouched */
UI.DO.captureanswer = ans => { const a = Q.act; if (!a || a.kind !== 'capture' || !D.READ[ans]) return; a.live = { st: Q.captureTrust(a.id), ans }; Q.emit('ui'); };
const planBlock = id => { const plan = Q.capturePlan(id), pr = Math.round(Q.readChance(id, true) * 100), pw = Math.round(Q.readChance(id, false) * 100);
  const row = st => `<div class="capture-plan-row"><span class="cp-stage">When ${D.TRUST[st].toLowerCase()}</span>${D.READS.map(r => { const k = Q.readKnown(id, st, r.id), on = plan[st] === r.id, say = k === true ? `what it wants, ${pr}%` : k === false ? `not what it wants, ${pw}%` : 'not tried yet';
    return `<button type="button" class="btn sm hunt-lure capture-ans ${on ? 'on' : ''} lk-${k === true ? 'yes' : k === false ? 'no' : 'unk'}" data-do="captureplan" data-a="${id}|${st}|${r.id}" aria-pressed="${on}" data-tip="text:${esc(r.name)}: ${esc(r.does.toLowerCase())}, ${say}" aria-label="When ${D.TRUST[st].toLowerCase()}, ${esc(r.name)}: ${say}"><span class="hl-name">${esc(r.name)}</span><i aria-hidden="true">${k === true ? '♥' : k === false ? '✗' : '?'}</i></button>`; }).join('')}</div>`;
  const better = [0, 1].some(st => { const a = Q.readLearned(id, st); return a && a !== plan[st]; });
  return `<div class="capture-plan"><span class="k">Standing instruction</span>${row(0)}${row(1)}${better ? `<button type="button" class="btn sm capture-worked" data-do="captureworked" data-a="${id}">${ico('check')}Use what worked</button>` : ''}<small class="dim">What you answer on every try, here or away. The right answer works ${pr}% of the time, a wrong one ${pw}%.</small></div>`; };
const trustChips = id => { const st = Q.captureTrust(id); return `<div class="hunt-steps capture-trust" aria-label="Trust: ${D.TRUST[st]}">${D.TRUST.map((t, i) => `<span class="${i === st ? 'now' : i < st ? 'done' : ''}">${t}</span>`).join('<i aria-hidden="true">→</i>')}</div>`; };
const expeditionLine = () => { const j = S().pets.expedition; if (!j || !D.PET[j.species]) return '';
  return `<span class="capture-old-trap">${ico('clock')}Old trap out for ${esc(D.PET[j.species].name)}, <span data-beast-due="${j.due}">${Q.fmtTime(Math.max(0, j.due - Date.now()))}</span></span>`; };
UI.captureView = () => {
  if (UI.captureTier === undefined) UI.captureTier = defaultTier();
  const T = D.HUNT_TIERS[UI.captureTier], L = Q.lvl('beastmastery'), C = rec();
  const mine = D.MYTHS.filter(m => S().pets.owned[pid(m.id)]).length;
  /* how many you have caught (and the last reads), at the foot of the tier column */
  const sum = `<span class="capture-sum" data-tip="text:Mythical beasts caught alive and kept. Higher Beastmastery, better reads."><span class="k">Caught alive</span><b class="mono">${mine}/${D.MYTHS.length}</b></span>${C.recent.length ? `<span class="hunt-recent" aria-label="Last reads"><span class="k">Last ${C.recent.length} reads</span>${C.recent.map(r => { const good = r.c || r.r; return `<i class="${good ? 'ok' : 'fail'}" title="${r.c ? (r.k ? 'Kept' : 'Let go') : r.r ? 'Came closer' : 'Backed off'}"></i>`; }).join('')}<b class="mono">${C.recent.filter(r => r.c || r.r).length}/${C.recent.length}</b></span>` : ''}${expeditionLine()}`;
  /* left to right like Hunting (owner, 11 Dec 2026: "crack on with Sailing, Capture and Fieldwork"): the tiers in a
     column, then that tier's beasts, then the one you picked; the scene only while a try runs */
  const nav = `<nav class="hunt-tiers lr-cats panel" role="tablist" aria-label="Tiers"><div class="phead"><h2>Tiers</h2></div>${D.HUNT_TIERS.map((t, i) => {
    const ms = tierList(i), kept = ms.filter(m => owned(m.id)).length, open = L >= t.lo, on = i === UI.captureTier, here = Q.act && Q.act.kind === 'capture' && ms.some(m => m.id === Q.act.id);
    return `<button type="button" class="lr-cat ${on ? 'on' : ''} ${open ? '' : 'locked'}" role="tab" aria-selected="${on}" data-do="capturetier" data-a="${i}"${open ? '' : ` data-tip="text:Opens at Beastmastery ${t.lo}"`}>
      <span class="lr-c-name">${open ? '' : ico('lock')}${esc(t.name)}${here ? '<i class="lr-dot" aria-label="Capturing here"></i>' : ''}</span>
      <small class="mono">Level ${t.lo}–${t.hi}</small><small class="lr-c-count" data-tip="text:${kept} of ${ms.length} kept">${kept}/${ms.length}</small><span class="bar"><i style="width:${ms.length ? Math.round(kept / ms.length * 100) : 0}%"></i></span></button>`; }).join('')}<span class="lr-push"></span><div class="capture-head lr-sum">${sum}</div></nav>`;
  const head = '';
  const choices = tierList(UI.captureTier).map(m => { const id = m.id, open = L >= m.bl, seen = Q.mythSeen(id), mineNow = owned(id), need = open ? Q.captureNeed(id) : '', trust = D.TRUST[Q.captureTrust(id)], p = D.PET[pid(id)], K = Q.captureKit(id), learned = seen ? Q.captureReadLine(id) : '';
    return { id, name: seen ? m.name : '???', artKind: 'creature', artId: id, yieldId: null, locked: !open, revealed: false, blocked: !open || !!need, reason: open ? need : `Needs Beastmastery ${m.bl}`, short: open ? '' : `Level ${m.bl}`,
      caption: mineNow ? 'In your pens' : `${D.CAPTURE_KINDS[m.kind]}, Level ${m.bl}`, stateText: need ? need.replace(/^Needs /, 'No ') : mineNow ? `${trust}, tag & release` : trust,
      tip: learned ? `${m.name}: ${learned}` : '',
      info: `${kitLine(K)}${trustChips(id)}${open ? planBlock(id) : ''}<p class="dim">Each try, read it and answer. A right answer brings it a stage closer, a wrong one sets it back. At Trusting the ${esc(D.ITEMS[K.tool].name.toLowerCase())} springs. ${Q.captureXpShown(id, true)} Beastmastery XP a capture, ${Q.captureXpShown(id, false)} a try without one.</p>${learned ? `<p class="capture-learned">${ico('book')}${esc(learned)}</p>` : ''}${seen ? `<p class="capture-note">${esc(m.note)}</p>` : ''}<p class="capture-gives">${mineNow ? `${ico('paw')} Already yours: a capture is let go again, for the XP.` : `${ico('paw')} Caught, it goes to your pens. As your companion, ${esc(p ? p.text.charAt(0).toLowerCase() + p.text.slice(1) : 'it gives a small bonus')}.`}</p>` }; });
  if (!choices.length) return head + `<div class="activity-workspace task-panel lr-flow">${nav}${UI.emptyState('lens', 'Not a hoofprint.', `No ${esc(T.name.toLowerCase())} beasts.`)}</div>`;
  const h = UI.taskPanel('beastmastery', `Capture: ${T.name}`, 'capture', choices, 'Capture')
    .replace(`>${D.TOWN[S().town].name}</small>`, `>Beastmastery ${T.lo}–${T.hi}</small>`).replace('activity-scene capture ', 'activity-scene capture hunt ')
    .replace('<h2>Choose your spot</h2>', `<h2>${esc(T.name)}</h2><small class="mono">Level ${T.lo}–${T.hi}</small>`)
    .replace('activity-workspace task-panel lr-flow lr-list">', `activity-workspace task-panel lr-flow">${nav}`);
  /* a beast's card tooltip names what you have learned about it */
  return head + choices.reduce((out, c) => c.tip && !c.locked ? out.replace(`data-task-id="${c.id}" class="illustrated-card`, `data-tip="text:${esc(c.tip)}" data-task-id="${c.id}" class="illustrated-card`) : out, h);
};

/* ---------- the stage: the three trust stages, the running try and its tell, how the last read went ---------- */
let showing = null, showTimer = 0;
const stripHtml = () => `<div class="hunt-track capture-track" role="status" aria-live="polite"><ol class="hunt-track-steps">${D.TRUST.map((t, i) => `<li data-i="${i}"><span class="ht-name">${t}</span><span class="ht-mark" aria-hidden="true"></span></li>`).join('')}</ol><div class="hunt-track-out"></div><div class="capture-answer" hidden><span class="k">Answer</span>${D.READS.map(r => `<button type="button" class="btn sm" data-do="captureanswer" data-a="${r.id}" data-tip="text:${esc(r.does)}. This try only; the standing instruction stays as it is.">${esc(r.name)}</button>`).join('')}</div></div>`;
const resultText = r => { const an = D.READ[r.ans] ? D.READ[r.ans].name : 'That';
  if (r.c) return r.k ? 'Trusting. The trap springs: it’s yours.' : 'Trusting. Caught, checked over and let go.';
  if (r.r) return r.right ? `${an} was right. Curious now.` : `${an} was not what it wanted, but it came closer. Curious now.`;
  const where = r.s0 ? 'Wary again' : 'Still wary'; return r.right ? `${an} was right, but it shied. ${where}.` : `${an} was not what it wanted. ${where}.`; };
const paint = () => {
  if (UI.view !== 'beastmastery' || UI.beastMode !== 'capture') return;
  const stage = document.querySelector('#view .activity-stage'), sc = stage && stage.querySelector('.activity-scene.capture'); if (!sc) return;
  const a0 = Q.act && Q.act.kind === 'capture' ? Q.act : null, a = a0 && sc.dataset.task === a0.id ? a0 : null;
  if (!a && !(showing && sc.dataset.task === showing.id)) { stage.querySelector('.hunt-track')?.remove(); sc.querySelector('.hunt-steptag')?.remove(); delete sc.dataset.step; return; }
  let el = stage.querySelector('.hunt-track');
  if (!el) { const after = stage.querySelector('.activity-progress'); if (!after) return; after.insertAdjacentHTML('afterend', stripHtml()); el = stage.querySelector('.hunt-track'); }
  const lis = el.querySelectorAll('.hunt-track-steps li'), out = el.querySelector('.hunt-track-out'), answer = el.querySelector('.capture-answer');
  const mark = (li, st, ch) => { if (li.dataset.st !== st) { li.dataset.st = st; li.querySelector('.ht-mark').textContent = ch; } };
  if (showing) {
    /* after the roll: where it was, where it is now, and what the answer turned out to be worth */
    const at = showing.r ? Math.min(2, showing.s1 ?? 2) : showing.s0 ?? 0;
    lis.forEach((li, i) => { const st = showing.r ? (i <= at ? 'ok' : 'next') : i === at ? 'fail' : i < at ? 'done' : 'next'; mark(li, st, st === 'ok' || st === 'done' ? '✓' : st === 'fail' ? '✗' : ''); });
    const txt = resultText(showing); if (out.textContent !== txt) { out.textContent = txt; out.dataset.r = showing.r ? 'ok' : 'fail'; }
    if (answer && !answer.hidden) answer.hidden = true;
  } else {
    const S0 = Q.huntingStageState ? Q.huntingStageState('capture') : null, trust = S0 ? S0.current : Q.captureTrust(a.id), s = Q.captureStep(a), step = D.CAPTURE_STEPS.indexOf(s);
    lis.forEach((li, i) => { const st = i < trust ? 'done' : i === trust ? 'now' : 'next'; mark(li, st, st === 'done' ? '✓' : ''); });
    const txt = step === 1 ? Q.captureTell(a.id) : `${s[0]}…`; if (out.textContent !== txt) { out.textContent = txt; out.dataset.r = ''; }
    if (answer) { if (answer.hidden) answer.hidden = false; const cur = Q.captureAnswer(a); answer.querySelectorAll('button').forEach(b => { const on = b.dataset.a === cur; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } }); }
    const k = String(step); if (sc.dataset.step !== k) sc.dataset.step = k;
    let t = sc.querySelector('.hunt-steptag'); if (!t) { sc.insertAdjacentHTML('beforeend', '<span class="hunt-steptag"></span>'); t = sc.querySelector('.hunt-steptag'); }
    if (t.dataset.s !== s[0]) { t.dataset.s = s[0]; t.innerHTML = `${ico(s[2])}${s[0]}`; }
  }
  if (!sc.querySelector('.hunt-trap')) { const K = Q.captureKit(sc.dataset.task), id = K && K.tool; if (id && D.ITEMS[id]) sc.insertAdjacentHTML('beforeend', `<span class="hunt-trap" aria-hidden="true">${Q.itemIco(D.ITEMS[id])}</span>`); }
};
Q.on('ui', paint);
Q.on('captureresult', res => {
  showing = res; clearTimeout(showTimer);
  const sc = document.querySelector('#view .activity-scene.capture'); if (sc) { sc.dataset.result = res.c ? (res.k ? 'kept' : 'caught') : res.r ? 'closer' : 'shied'; sc.dataset.step = '1'; if (Q.floatAt) Q.floatAt(sc, res.c ? (res.k ? 'Caught alive!' : 'Let it go') : res.r ? 'Closer' : 'It backs off', res.c || res.r ? '#f3d58a' : '#d9a066'); }
  /* the card's stage and the learned marks are on the page: redraw them once the result has been read */
  paint(); showTimer = setTimeout(() => { showing = null; const s2 = document.querySelector('#view .activity-scene.capture'); if (s2) delete s2.dataset.result; if (UI.view === 'beastmastery' && UI.beastMode === 'capture' && !res.k && (res.reveal || res.s0 !== Math.min(1, res.s1))) UI.render(false); paint(); }, 1600);
});
/* a capture that keeps the beast redraws the tab, so the card says "In your pens" */
Q.on('capturekept', () => { if (UI.view === 'beastmastery' && UI.beastMode === 'capture') setTimeout(() => UI.render(false), 1700); });
})();
