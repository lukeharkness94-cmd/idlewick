/* The late quests (owner, 21 Dec 2026, polish sweep decision 28: "Highstairs 3, Hollow 4", "Yes, tiered like the rest",
   "Town trades", "The one lit inn", "Hester, the innkeeper"): Highstairs' teahouse, apiary and flags and the Hollow
   Crown's inn, all tiered and counted by the Questmaster; Hester has a portrait, notes, a voice and a letter; each
   objective counts from the event its work raises; Hester comes round to your hearth for a cinder roast. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S, out = {}; Q.paused = true; S.settings.notify = false; for (let i = 0; i < 12; i++) Q.closeModal();
      const ids = ['sr_tea', 'sr_apiary', 'sr_silk', 'hc_soup', 'hc_rooms', 'hc_ledgers', 'hc_lamps'];
      out.tiers = ids.map(id => D.QM[id] && D.QM[id].tier + ':' + D.QM[id].town).join(' ');
      out.problems = Q.questRewardProblems();
      out.goal = Q.questmasterGoal ? Q.questmasterGoal() : 0;
      out.twists = ['sr_apiary', 'sr_silk', 'hc_rooms', 'hc_ledgers'].every(id => Q.questTwist(id) && Q.questTwist(id).kind === 'alt');
      out.silk = D.QM.sr_silk.obj.map(o => o.ev + ':' + o.key).join(' ');
      const f = Q.folkOf('Hester'); out.hester = [!!f, f && f.town, !!(f && /^data:image/.test(Q.folkUrl(f))), !!(D.FOLK_LETTERS && D.FOLK_LETTERS.hester), !!(f && f.notes && f.notes.length >= 3)];
      out.faces = new Set(['Hester', 'The Last Herald', 'Abbot Tull'].map(n => Q.folkUrl(Q.folkOf(n)))).size;
      /* each objective counts from its own event */
      const go = (id, ev, key, n) => { S.q[id] = { s: 'active', p: D.QM[id].obj.map(() => 0) }; Q.qev(ev, key, n); return Q.objProg(D.QM[id], S.q[id], 0); };
      out.counts = [go('sr_silk', 'sail', 'cloud_shoal', 2), go('hc_ledgers', 'thieve', 'vault', 3), go('sr_apiary', 'carve', 'plank_magic', 5), go('hc_soup', 'chop', 'gloomwood', 4)];
      /* Hester at the hearth */
      const q = D.QM.hc_lamps; S.q.hc_lamps = { s: 'active', p: [5, 0] }; out.noMeal = !!Q.hostWhy('hc_lamps');
      Q.give(q.host.item, 1); out.hosted = Q.hostVisitor('hc_lamps'); out.after = [Q.have(q.host.item), S.q.hc_lamps.s];
      return out; });
    assert.equal(r.tiers, 'errand:skyreach working:skyreach working:skyreach errand:hollow working:hollow working:hollow story:hollow');
    assert.deepEqual(r.problems, []); assert.equal(r.goal, 80, 'the Questmaster counts all 80');
    assert.ok(r.twists, 'the four Working quests have a second way');
    assert.equal(r.silk, 'sail:cloud_shoal deliver:cloud_silk', 'the flags want cloud silk from Cloud Shoal');
    assert.deepEqual(r.hester, [true, 'hollow', true, true, true], 'Hester: portrait, notes and a letter'); assert.equal(r.faces, 3, 'her own face');
    assert.deepEqual(r.counts, [2, 3, 5, 4], 'voyages, vault rooms, planks and logs count');
    assert.ok(r.noMeal, 'no roast, no visit'); assert.ok(r.hosted, 'she comes round'); assert.deepEqual(r.after, [0, 'ready'], 'the roast is eaten and the quest is ready');
    assert.deepEqual(errors, []); console.log('PASS late quests: 9 checks');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
