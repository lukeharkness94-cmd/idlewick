/* How the hero fights, in words (owner, 13 Dec 2026, the writing pass, area 4: abilities, techniques and spells).
   The rules the pass settled, checked on the whole game in Node (tests/page-harness.cjs):
     - an ability's line says when it acts, then what it does, in the RPG form ("Every 4th attack: 2× damage",
       "Specials: damage taken −50%"), one short line, no "Boss specials", "Normal attacks" or "cooldown";
     - a technique reads "<what> +N%" and its unlock sentence has no bare tokens left; an art that costs something says
       so with "but" ("Accuracy +8%, but damage −6%");
     - the words match the engine: Overcharge counts attacks, a bow's bursts count shots, Shield Bash and Arcane Ward
       stop a special, the boss special row counts with the right ordinal;
     - a spell or art not learned yet is never named (damage-type sources, the weakness advice), and the advice for an
       elemental weakness readies a spell beside any weapon instead of sending the hero for a staff;
     - the board, ladders and defeat notes use today's words ("Attack abilities", "a ranged weapon", "Next time: ..."). */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage());
const Q = ctx.DQ, D = Q.data, UI = Q.ui, S = Q.S;
assert.deepEqual(loadErrors, [], 'the game loads');
const done = [];
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const known = sk => { S.unlocked = S.unlocked || {}; if (Array.isArray(S.unlocked)) { if (!S.unlocked.includes(sk)) S.unlocked.push(sk); } else S.unlocked[sk] = true; };
const setLvl = (sk, l) => { S.xp[sk] = D.XPF[l]; Q.fxDirty && Q.fxDirty(); };

/* 1. abilities: one short line, the RPG form, no old tokens */
for (const a of D.ABIL) {
  assert.ok(a.text.length <= 70, `${a.name}: one short line (${a.text.length}): ${a.text}`);
  assert.doesNotMatch(a.text, /^[+−-]\d/, `${a.name}: says when or what first, not a bare number: ${a.text}`);
  assert.doesNotMatch(a.text, /Boss specials|Normal attacks|cooldown|fatal|max \+/i, `${a.name}: today's words: ${a.text}`);
}
assert.match(D.AB.overcharge.text, /^Every 5th attack:/, 'Overcharge counts attacks, as the engine does (f.pa % 5)');
assert.match(D.AB.bash.text, /^Stops a special/); assert.match(D.AB.ward.text, /^Stops a special/);
assert.match(D.AB.brace.text, /^Specials: damage taken −50%$/);
done.push('abilities: one short line each, when then what, engine words');

/* 2. techniques and arts */
for (const t of D.TECHNIQUES) {
  assert.doesNotMatch(t.text, /^[+−-]\d|free (shot|cast)|Boss specials/, `${t.name}: "<what> +N%": ${t.text}`);
  const say = Q.perkSay(`Technique: ${t.name} (${t.text})`, t.skill);
  assert.doesNotMatch(say, /[+−]\d|: [A-Z][a-z]+ (damage|accuracy)/, `${t.name}: its unlock sentence is plain: ${say}`);
}
assert.match(D.TECHNIQUES.find(t => t.name === 'Clear Mind').text, /[Ss]taff and wand accuracy/, 'Clear Mind sharpens the staff and wand, not spells');
for (const [st, list] of Object.entries(D.ARTS)) for (const a of list) {
  assert.doesNotMatch(a.text, /^[+−-]\d/, `${a.name}: what first: ${a.text}`);
  if ((a.fx && (a.fx.dmg < 0 || a.fx.acc < 0)) || a.dmg < 0 || a.acc < 0 || /−/.test(a.text)) assert.match(a.text, /, but |others/, `${a.name}: a cost says "but": ${a.text}`);
}
done.push('techniques "<what> +N%" with plain unlock sentences; arts say their cost with "but"');

/* 3. trigger names count what the burst counts */
S.settings.boardAuto = false; S.abilities = ['power', 'aimed']; S.settings.abilTrig = { power: 'every', aimed: 'every' };
assert.equal(Q.trigShort('power'), 'Every 4th attack'); assert.equal(Q.trigShort('aimed'), 'Every 3rd shot');
S.settings.abilTrig = { power: 'first', aimed: 'first' };
assert.equal(Q.trigShort('power'), 'First blow, then every 4th'); assert.equal(Q.trigShort('aimed'), 'First shot, then every 3rd');
S.settings.abilTrig = {}; S.abilities = [];
done.push('a bow\'s bursts count shots, the rest count attacks');

/* 4. locked spells and arts are never named */
known('magic'); known('ranged'); setLvl('magic', 1); setLvl('ranged', 1);
const unknownSpells = D.SPELLS.filter(sp => sp.lvl > 1).map(sp => sp.name);
for (const dt of Object.keys(D.DTYPES)) { const t = Q.dtypeSources(dt);
  for (const n of unknownSpells) assert.ok(!t.includes(n), `${dt}: names the unlearned ${n}: ${t}`);
  for (const a of D.ARTS.ranged.filter(a => a.lvl > 1)) assert.ok(!t.includes(a.name), `${dt}: names the unlearned art ${a.name}: ${t}`); }
assert.match(Q.dtypeSources('bolt'), /Staves/, 'a staff\'s plural is Staves');
setLvl('magic', 99); setLvl('ranged', 99);
assert.match(Q.dtypeSources('fire'), /Fire Surge \(spell\)/); assert.match(Q.dtypeSources('fire'), /Fire Arrows \(shot\)/);
done.push('damage-type sources name only what you have learned');

/* 5. an elemental weakness readies a spell beside any weapon; an unknown spell is not named */
S.town = 'ironpeak'; S.towns.ironpeak = { visited: true, boss: false }; S.equip.weapon = 'iron_sword'; S.spellOn = false; S.settings.boardAuto = false;
setLvl('magic', 1); let w = Q.prepAdvice('frostmaw').filter(x => x.key === 'weak');
for (const x of w) { assert.doesNotMatch(`${x.title} ${x.text}`, /staff to cast|Equip your .* and cast/i, 'no staff needed for a spell: ' + x.title);
  for (const n of unknownSpells) assert.ok(!x.title.includes(n) && !x.text.includes(n), `advice names the unlearned ${n}: ${x.title}`); }
assert.ok(w.some(x => /^Train Magic to \d+ for a fire spell$/.test(x.title)), 'the advice says how far Magic has to go: ' + JSON.stringify(w.map(x => x.title)));
setLvl('magic', 99); S.inv.rune = 5000;
w = Q.prepAdvice('frostmaw').filter(x => x.key === 'weak');
const ready = w.find(x => /^Ready /.test(x.title));
assert.ok(ready && ready.action === 'boardspell' && D.SPELL_EL[ready.a] === 'fire', 'the advice readies a known fire spell: ' + JSON.stringify(w));
S.spell = ready.a; S.spellOn = true;
assert.ok(!Q.prepAdvice('frostmaw').some(x => x.key === 'weak' && /^Ready /.test(x.title)), 'a readied spell of the right element needs no advice');
S.spellOn = false; delete S.inv.rune;
done.push('a weakness readies a known spell beside any weapon; unknown ones stay unnamed');

/* 6. the boss card's special row and the type rule */
const card = strip(UI.bossReadiness(D.MON.frostmaw));
assert.doesNotMatch(card, /\b(1|2|3)th\b|softens/, 'the special row: ' + card);
assert.match(card, /Every 4th attack lands in full|Brace halves it|stops it/);
for (const m of [D.MON.boar, D.MON.oldtusk]) { const t = Q.typeRuleText(m); assert.doesNotMatch(t, /for spells/, 'Elemental Focus helps every weak hit: ' + t); assert.ok(t.length < 120, t); }
assert.match(D.BOSSMECH.zephyrion.text, /pinned/); assert.doesNotMatch(D.BOSSMECH.frostmaw.text, /fight with fire/);
done.push('boss card: right ordinal, Brace halves and Bash or Ward stops; the type rule is two short facts');

/* 7. the board, the ladders and the defeat notes */
const sheet = strip(UI.boardSheet(true));
assert.doesNotMatch(sheet, /Bursts/, 'the board says "Attack abilities": ' + sheet); assert.match(sheet, /Attack abilities on their usual rhythm/);
assert.equal(D.TRIALS.ranged.weapon, 'a ranged weapon'); assert.match(D.TRIALS.magic.warm, /wand/); assert.doesNotMatch(D.TRIALS.ranged.how, /arrows/);
S.equip.weapon = 'iron_sword'; const tip = Q.mostUsefulChange('frostmaw');
assert.ok(!tip || /^Next time: /.test(tip), 'a defeat says what to change next time: ' + tip);
done.push('board, ladders and defeat notes use today\'s words');

console.log('ability-lines: ' + done.length + ' checks passed\n  ' + done.join('\n  '));
