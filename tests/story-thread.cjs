/* The bells run through the main line (owner, 13 Dec 2026: "does the main quest line follow one overall story?";
   js/adventures.js D.QUEST_CLUES): every boss quest of the main line ends its closing words with a bell clue; after a
   who-twist the twist's line keeps its place and the clue follows it, on the hand-in and the finished card
   (DQ.questThanks), and the Journal keeps the whole clue; Wynn points to The Silent Bells until it begins; Hrod has
   Ilsa's page once the chapel bell rings; Mother Silt's line has nothing left to ask; The Bells Below the Tide counts a
   Barnacle win from before it (no second fight); Hettie's lesson no longer sits in the main order between Morwenna and
   Pyrrhax; the victory notes speak in their own voice.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/story-thread.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.save = () => true;
      for (const t of Object.keys(S.towns)) { S.towns[t].unlocked = true; S.towns[t].visited = true; }
      const ids = ['chiefs_end', 'king_of_the_wood', 'frostmaw_hunt', 'witchs_bane', 'wyrm_slayer', 'storm_breaker', 'crownfall'];
      out.clues = ids.every(id => DQ.questClue(D.QM[id]).length > 20 && D.QM[id].thanks.endsWith(DQ.questClue(D.QM[id])));
      out.chain = DQ.mainQuestChain();
      /* a who-twist's line, then the clue */
      const w = D.QM.witchs_bane, TW = D.QUEST_TWISTS; S.q.witchs_bane = { s: 'ready', p: [1] }; DQ.questTwistSettle(); DQ.questTwistChoose('witchs_bane', 'a');
      out.twistThenClue = DQ.questThanks(w) === `${TW.witchs_bane.a.thanks} ${DQ.questClue(w)}` && /faceless crown/.test(DQ.questThanks(w));
      /* the Journal keeps the whole clue */
      DQ.claimQuest('witchs_bane'); const j = (S.journal || []).map(e => e.text || e.t || e[1] || '').join('\n');
      out.journal = /Witch.s Bane/.test(j) && j.includes('I found a letter in her hut, sealed with a faceless crown. Somebody was telling her to do it.');
      /* Wynn points to the bells until the chapel story begins */
      out.pointer = /chapel bell/.test(DQ.questClue(D.QM.king_of_the_wood)); S.q.bl_silence = { s: 'active', p: [0, 0] }; out.pointerGone = DQ.questClue(D.QM.king_of_the_wood) === '';
      /* the ledger's buyer reaches Cold Edge */
      out.hrodBefore = !/page from the ledger/.test(D.QM.trollbane.blurb);
      for (const id of ['bl_silence', 'bl_road', 'bl_ledger', 'bl_orrin', 'bl_tide', 'bl_ring']) S.q[id] = { s: 'done', p: [] }; S.choices = S.choices || {}; S.choices.bl_ledger = 'ilsa';
      out.hrodAfter = /page from the ledger/.test(D.QM.trollbane.blurb) && /pale man in the ledger/.test(DQ.questClue(D.QM.frostmaw_hunt));
      S.choices.bl_ledger = 'silt'; out.silt = !/Ask her/.test(D.QM.bl_ring.thanks) && /voidstone/.test(D.QM.bl_ring.thanks) && !/page from the ledger/.test(D.QM.trollbane.blurb);
      /* Barnacle once is enough */
      delete S.q.bl_tide; const bt = D.MON.barnacle.town; S.towns[bt] = Object.assign(S.towns[bt] || {}, { boss: false }); out.tideFresh = DQ.objProg(D.QM.bl_tide, { s: 'active', p: [0] }, 0) === 0; S.towns[bt] = Object.assign(S.towns[bt] || {}, { unlocked: true, visited: true, boss: true }); S.q.bl_tide = { s: 'active', p: [0] }; S.q.goblin_menace = { s: 'active', p: [0] }; DQ.qev('kill', 'goblin'); out.tide = DQ.questState(D.QM.bl_tide);
      /* victory notes in their own voice */
      out.voices = Object.values(D.BOSS_VOICES).every(([who, , later]) => !later.startsWith(who.split(' ').pop() + ' '));
      return out; });
    assert.equal(r.clues, true, 'each main boss quest ends with its bell clue');
    assert.ok(r.chain.indexOf('mq_crafting') < 0 || r.chain.indexOf('mq_crafting') > r.chain.indexOf('crownfall'), 'Hettie’s lesson is not a chapter between Morwenna and Pyrrhax');
    assert.ok(r.chain.indexOf('witchs_bane') + 1 === r.chain.indexOf('drakehide_deal'), 'Smeltham follows Mucklefen');
    assert.equal(r.twistThenClue, true, 'the twist line keeps its place and the clue follows it');
    assert.equal(r.journal, true, 'the Journal keeps the whole clue');
    assert.equal(r.pointer, true, 'Wynn points to The Silent Bells'); assert.equal(r.pointerGone, true, 'and stops once it begins');
    assert.equal(r.hrodBefore, true); assert.equal(r.hrodAfter, true, 'Hrod has Ilsa’s page once the bell rings');
    assert.equal(r.silt, true, 'Mother Silt’s branch leaves nothing to ask');
    assert.equal(r.tideFresh, true, 'without a win the fight is still asked for'); assert.equal(r.tide, 'ready', 'a Barnacle win from before counts for The Bells Below the Tide');
    assert.equal(r.voices, true, 'victory notes are not narrated under their speaker’s name');
    assert.deepEqual(errors, []);
    console.log('PASS story-thread');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
