/* People talk to you (owner, 24 Dec 2026: "the quest giver doesn't introduce himself and starts with what seems like a very
   AI sentence ... these NEED to read like someone is having a conversation with me, not some cryptic message").
   Everybody says who they are the first time, every quest is said to you and asks you for something, and what it asks for is
   in the words. Node only. */
const assert = require('node:assert/strict');
const { loadPage, compilePage } = require('./page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data;
Q.S = Q.newState('Sam');
const givers = [...new Set(D.QUESTS.map(q => q.giver))], bad = [];

for (const g of givers) { if (g === 'Elder Peg') continue; /* her letter and the opening introduce her */
  const f = Q.folkOf(g), hello = D.FOLK_HELLO[f.id];
  if (!hello) { bad.push(`${g} never says who they are`); continue; }
  const name = g.replace(/^(The Last|Old|Brother|Warden|Granny|Foreman|Smith|Seamstress|Hunter|Chef|Archivist|Harbourmaster|Hearthkeeper|Boatwright|Quartermaster|Coach|Fletcher|Fencing-master|Abbot) /, '').replace(/ the .*/, '');
  if (!hello.includes(name) || !/I’m|I am|calls? me/.test(hello)) bad.push(`${g}: "${hello}" doesn't give the name`);
  const all = D.QUESTS.filter(q => q.giver === g), first = all[0];
  Q.S = Q.newState('Sam');
  assert.ok(all.every(q => Q.questVoice(q).startsWith(hello)), g + ' introduces themselves before you have done anything for them');
  Q.S.q[first.id] = { s: 'active', p: first.obj.map(() => 0) };
  assert.ok(Q.questVoice(first).startsWith(hello), g + ' keeps the hello on the first job while it runs');
  if (all[1]) assert.ok(!Q.questVoice(all[1]).startsWith(hello), g + ' does not introduce themselves twice'); }

/* said to you, asked of you, and long enough to follow; the tallies the card counts are not all repeated */
Q.S = Q.newState('Sam'); Q.S.q = Object.fromEntries(D.QUESTS.map(q => [q.id, { s: 'done', p: [] }]));
const ASK = /\?|\bI(’d| would) (like|want|need)|\b(I|we)(’ll)? (need|want)\b|(You|you)(’d| would) (need|have to)|\b([Bb]ring|[Cc]ross|[Mm]ake|[Dd]o|[Dd]ig|[Bb]eat|[Cc]hoose|[Tt]ry|[Ww]in|[Pp]ick|[Ff]ish|[Bb]eaten) |ask (is|for)|two (more )?things/;
for (const q of D.QUESTS) { const t = Q.questVoice(q);
  if (!/\byou/i.test(t)) bad.push(`${q.id}: never speaks to you`);
  if (!ASK.test(t)) bad.push(`${q.id}: never asks for anything`);
  const n = t.split(/\s+/).length; if (n < 25 || n > 100) bad.push(`${q.id}: ${n} words`);
  /* no telegrams: a sentence of one or two words only as an answer or an aside, never three in a row */
  const short = t.split(/(?<=[.!?])\s+/).map(s => s.split(/\s+/).length <= 3);
  if (short.some((s, i) => s && short[i + 1] && short[i + 2])) bad.push(`${q.id}: reads like a telegram`);
  const said = Q.questThanks(q); if (!said || said.split(/\s+/).length < 8) bad.push(`${q.id}: thanks is too short to be a person talking`); }

/* Rook says his name on the first warrant and asks like anybody else */
Q.S = Q.newState('Sam');
for (const w of D.WARRANTS) { const t = Q.warrantLine(w); if (!t.startsWith('I’m Rook.')) bad.push(w.id + ': Rook does not say who he is'); if (!t.includes(String(w.n))) bad.push(w.id + ': no count'); }
/* a card says it once (owner, 24 Dec 2026: "why is the quest text copied twice in this quest?"): the hello made the speech
   differ from the plain text under it, so both were shown */
const A = Q.pixelArt; for (const k of ['url', 'fineUrl', 'districtFor', 'districtSide', 'sceneTop']) if (A[k]) A[k] = () => 'data:,'; /* only the words matter here */
let cards = 0; const UI = Q.ui, plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&#39;|&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/[“”"]/g, '').replace(/\s+/g, ' ');
for (const known of [false, true]) for (const q of D.QUESTS) { Q.S = Q.newState('Sam'); Q.S.q = { [q.id]: { s: 'active', p: q.obj.map(() => 0) } };
  const other = known && D.QUESTS.find(o => o !== q && o.giver === q.giver); if (other) Q.S.q[other.id] = { s: 'done', p: [] };
  UI.questTab = 'current'; UI.tab.questSelected = q.id; const html = UI.V.quests(), at = html.indexOf(`id="quest-story-${q.id}"`); if (at < 0) { bad.push(q.id + ': no card'); continue; }
  cards++; const text = plain(html.slice(at)), twice = plain(Q.questVoice(q)).match(/[^.!?]+[.!?]+/g).map(x => x.trim()).find(x => x.length > 25 && text.split(x).length > 2); if (twice) bad.push(`${q.id}: the card says "${twice}" twice`); }
assert.deepEqual(bad, []);
console.log(`PASS ${givers.length} people introduce themselves once, and ${D.QUESTS.length} quests and ${D.WARRANTS.length} warrants talk to you and ask for something; ${cards} cards say it once.`);
process.exit(0);
