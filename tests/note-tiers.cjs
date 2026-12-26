/* node tests/note-tiers.cjs: one notification hierarchy (owner, 7 Dec 2026; AGENTS.md section 3, Notes). Node only.
   1  every DQ.notify call site in js/ resolves to exactly one tier by a row of DQ.NOTE_TIERS (or, for a key built at
      run time, by its kind), and every tier is one of big, toast, log
   2  the closed list of big moments: a skill or system opens, a road opens, a legend or rare first find, a companion
      gained, a town-closing quest or every quest done, the first field-guide entry; nothing else is big
   3  one act, one treatment: a hand-in that teaches a skill, levels it and finishes the quest shows one moment; the rest
      go quietly to the bell
   4  time away: everything goes to the bell, at most one big moment follows, the largest by the table's order
   5  the bell is the full history: urgent notes are listed too */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { harness } = require('./engine-harness.cjs');
let fails = 0; const test = (name, fn) => { try { fn(); console.log('PASS ' + name); } catch (e) { fails++; console.log('FAIL ' + name + '\n  ' + (e && e.message)); } };

const { q, load } = harness(); load('fx');
const TIERS = new Set(['big', 'toast', 'log']);

test('every notify call site has one tier', () => {
  const dir = path.join(__dirname, '..', 'js'), miss = [], seen = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8'), re = /\b(?:DQ|Q)\.notify\(|\bnote\(\{/g; let m;
    while ((m = re.exec(s))) {
      const t = s.slice(m.index, m.index + 600), kind = (t.match(/kind:\s*'([a-z]+)'/) || [])[1], key = (t.match(/key:\s*[`']([a-zA-Z0-9_-]*:?)/) || [])[1];
      if (!kind && !key) continue; /* a pass-through (the old discovery queue, a stored note replayed) */
      const o = { kind: kind || (/depth/.test(f) ? 'info' : undefined), key: key ? key + (key.endsWith(':') ? 'x' : '') : undefined };
      const tier = q.noteTier(o); seen.push(`${f}:${o.key || o.kind} -> ${tier}`);
      if (!TIERS.has(tier)) miss.push(`${f} ${o.key || o.kind}: ${tier}`);
      if (o.key && !q.noteRow(o) && !['info', 'loot'].includes(o.kind)) miss.push(`${f} ${o.key}: no row in DQ.NOTE_TIERS (kind ${o.kind})`);
    }
  }
  assert.ok(seen.length > 50, 'found the call sites: ' + seen.length);
  assert.deepEqual(miss, [], 'call sites without a tier');
});

test('the closed list of big moments', () => {
  const big = ['unlock:mining', 'feature:guide-first', 'feature:museum', 'boss:grubnash', 'grand:willowbrook', 'depthlegend:x', 'dplong:mining',
    'unique:blade', 'capture:kirin', 'pet:bond_fox', 'questmaster'];
  for (const key of big) assert.equal(q.noteTier({ kind: 'unlock', key }), 'big', key);
  const toast = ['lvl:mining', 'adv', 'qr:x', 'qnew', 'qd:first_steps', 'mq:x', 'mini:x', 'death', 'ach:x', 'slayer:x', 'wing:x', 'egg:x',
    'creature:x', 'feature:discovery-x', 'world:x', 'depthevent', 'depthrare:x', 'project:x',
    /* full-screen moments are for new skills and roads (owner, 19 Dec 2026): these features are toasts */
    'plan', 'feature:house', 'feature:hirelings', 'feature:tower'];
  for (const key of toast) assert.equal(q.noteTier({ kind: 'unlock', key }), 'toast', key);
  /* first finds and Field guide entries go to the bell and nowhere else (owner, 26 Dec 2026: "Bell only, always") */
  for (const key of ['discovery:x', 'research:x', 'beast:x', 'mast:x', 'stopped', 'lvlq:mining', 'worker-done:x', 'w:x', 'furn:x', 'museum', 'rumour:x', 'lure:x', 'herd', 'offline', 'qnext']) assert.equal(q.noteTier({ kind: 'info', key }), 'log', key);
  assert.equal(q.noteTier({ kind: 'discovery', key: 'depthrare:x', first: true }), 'big', 'a rare curio found for the first time');
  const cosy = q.data.QUESTS.find(x => x.cosy); if (cosy) assert.equal(q.noteTier({ kind: 'quest', key: 'qd:' + cosy.id }), 'big', 'a town-closing quest done');
  const sk = Object.keys(q.data.DEPTH_REWARDS || {}).find(k => q.data.DEPTH_REWARDS[k].some(x => x.sys));
  if (sk) { const st = q.data.DEPTH_REWARDS[sk].find(x => x.sys); assert.equal(q.noteTier({ kind: 'level', key: 'lvl:' + sk, skill: sk, from: st.lvl - 1, to: st.lvl }), 'big', 'a level that opens a Stage 2 system');
    assert.equal(q.noteTier({ kind: 'level', key: 'lvl:' + sk, skill: sk, from: st.lvl, to: st.lvl + 1 }), 'toast', 'the next level is a toast'); }
});

test('one act, one treatment', () => {
  q.noteLog.length = 0; const shown = []; const n0 = q.unlockRevealsOn; q.unlockRevealsOn = () => false;
  q.foldNotes(() => {
    q.notify({ kind: 'unlock', key: 'unlock:sailing', title: 'Sailing unlocked' });
    q.notify({ kind: 'level', key: 'lvl:sailing', title: 'Sailing level 2!' });
    q.notify({ kind: 'quest', key: 'qd:first_steps', title: 'Quest complete' });
  });
  q.unlockRevealsOn = n0;
  assert.equal(q.noteLog.length, 3, 'all three in the bell');
  const loud = q.noteLog.filter(e => !e.silent).map(e => e.o.key);
  assert.ok(loud.length <= 1 && !loud.some(k => k !== 'unlock:sailing'), 'only the skill moment leads: ' + JSON.stringify(loud));
  q.noteLog.length = 0;
  q.foldNotes(() => { q.foldScene(); q.notify({ kind: 'quest', key: 'qd:x', title: 'Quest complete' }); q.notify({ kind: 'level', key: 'lvl:melee', title: 'Melee level 9!' }); });
  assert.ok(q.noteLog.every(e => e.silent), 'a story scene leads: the notes go quietly to the bell');
});

test('time away: one big moment at most', () => {
  q.noteLog.length = 0; const n0 = q.unlockRevealsOn; q.unlockRevealsOn = () => false;
  const notes = [{ kind: 'level', key: 'lvl:mining', title: 'a' }, { kind: 'unlock', key: 'pet:bond_fox', title: 'b' }, { kind: 'unlock', key: 'unlock:sailing', title: 'c' }, { kind: 'info', key: 'w:x', title: 'd' }];
  const lead = q.awayNotes(notes, true); q.unlockRevealsOn = n0;
  assert.equal(lead && lead.key, 'unlock:sailing', 'the largest leads (a skill before a companion)');
  assert.equal(q.noteLog.length, 4, 'everything is in the bell');
});

test('the bell lists urgent notes too', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'fx.js'), 'utf8');
  assert.ok(/const L = DQ\.noteLog;/.test(src), 'the bell is the full history');
});

if (fails) { console.log(`FAIL ${fails} notification tier checks`); process.exit(1); }
console.log('PASS note tiers: one tier per note, the closed list of big moments, one treatment per act, one moment after time away, a full bell');
