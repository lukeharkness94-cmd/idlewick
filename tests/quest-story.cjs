/* The Story quests (owner, 4 Dec 2026, quest rewrite stage 3; js/quest_story.js): the eight town closers ask for cosy
   work (a restoration, a meal, a visitor at the hearth), never a fight, and each leaves something kept: two titles,
   two recipes, a restoration done for you, a lamp to wear, a companion's trick and a fitting for the house; hosting
   takes the meal and is atomic; the Story quests keep a who-twist that is never asked (18 Dec 2026); the Questmaster needs every tiered quest
   and opens The Wick at Rest; an older hero keeps what a finished closer now gives and a closer in progress starts
   its new objectives from nothing.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/quest-story.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.save = () => true;
      for (const t of Object.keys(S.towns)) { S.towns[t].unlocked = true; S.towns[t].visited = true; }
      const closers = ['wb_granary', 'mb_bellhares', 'sm_fleet', 'ip_longnight', 'gf_wraithlight', 'ef_furnace', 'sr_hermit', 'hc_bloom'], L = D.QUEST_LASTING;
      out.cosy = closers.every(id => D.QM[id].obj.every(o => ['restored', 'deliver', 'host', 'harvest', 'cook', 'smith'].includes(o.ev)) && D.QM[id].rtype === 'lasting' && D.QM[id].tier === 'story');
      out.kinds = closers.map(id => L[id].kind).sort().join(' ');
      out.realThings = closers.every(id => D.QM[id].obj.every(o => o.ev === 'restored' ? !!D.TOWN[o.key] : o.ev === 'host' ? !!(D.QM[id].host && D.ITEMS[D.QM[id].host.item] && D.QM[id].host.lines.length) : o.ev === 'smith' ? true : !!(D.ITEMS[o.key] || D.ITEMS['crop_' + o.key] || D.CROP[o.key])));
      out.problems = DQ.questRewardProblems();
      out.twists = ['mq_smithing', 'mq_thieving', 'mq_crafting', 'mq_ranged', 'mq_magic', 'crownfall', ...closers].every(id => { const t = DQ.questTwist(id); return t && t.kind === 'who' && t.a.thanks && t.b.thanks; });
      /* a restoration objective reads the town; hosting takes the meal */
      const q = D.QM.hc_bloom; S.q.hc_bloom = { s: 'active', p: [0, 0], cosy: 1 }; out.restored0 = DQ.objProg(q, S.q.hc_bloom, 0);
      const hollow = Object.entries(D.PROJECTS).filter(([id, pr]) => pr.town === 'hollow' && !pr.relic).map(e => e[0]); S.projects[hollow[0]] = true; S.projects[hollow[1]] = true; out.restored2 = DQ.objProg(q, S.q.hc_bloom, 0);
      out.noMeal = DQ.hostWhy('hc_bloom'); out.noHost = DQ.hostVisitor('hc_bloom');
      DQ.give(q.host.item, q.host.n); DQ.forecasting = true; out.forecast = DQ.hostVisitor('hc_bloom'); DQ.forecasting = false;
      out.hosted = DQ.hostVisitor('hc_bloom'); out.mealGone = DQ.have(q.host.item); out.ready = S.q.hc_bloom.s; out.twice = DQ.hostVisitor('hc_bloom');
      out.before = DQ.questFittings().length; DQ.claimQuest('hc_bloom'); out.fitting = DQ.questFittings().map(f => f.id); out.kept = DQ.questKept('hc_bloom');
      out.shelf = DQ.hearthKeep ? DQ.hearthKeep().some(e => e.key === 'fitting:bloom') : null;
      /* a title, earned and worn */
      out.noTitle = DQ.questTitleEarned('wb_granary'); S.q.wb_granary = { s: 'done', p: [1, 5], cosy: 1 }; DQ.setTitle('quest:wb_granary'); out.title = DQ.heroTitle();
      DQ.setTitle('quest:sr_hermit'); out.unearned = S.title;
      /* a recipe */
      S.q.mb_bellhares = { s: 'ready', p: [10, 1], cosy: 1, tw: { at: 0, pick: 'a' } }; out.recipeBefore = DQ.recipeKnown('hare_moon_cake'); DQ.claimQuest('mb_bellhares'); out.recipe = DQ.recipeKnown('hare_moon_cake') && !!D.RECIPES.secret_hare_moon_cake;
      /* a restoration done for you */
      const salt = Object.entries(D.PROJECTS).filter(([id, pr]) => pr.town === 'saltmere' && !pr.relic).map(e => e[0]); S.projects[salt[0]] = true; DQ.give('bar_iron', 10);
      S.q.sm_fleet = { s: 'ready', p: [0, 0], cosy: 1, tw: { at: 0, pick: 'a' } }; const n0 = salt.filter(id => S.projects[id]).length; DQ.claimQuest('sm_fleet'); out.built = salt.filter(id => S.projects[id]).length - n0; out.fleetDone = S.q.sm_fleet.s;
      /* the lamp */
      DQ.give('swordfish', 10); S.q.ip_longnight = { s: 'ready', p: [0, 1], cosy: 1, tw: { at: 0, pick: 'a' } }; DQ.claimQuest('ip_longnight'); out.lamp = DQ.have('watch_lamp'); out.lampWorn = D.ITEMS.watch_lamp.slot;
      /* the companion's trick */
      const x0 = DQ.extraXp('fishing'); S.q.gf_wraithlight = { s: 'done', p: [15, 10, 1], cosy: 1 }; const x1 = DQ.extraXp('fishing'); S.pets.active = Object.keys(D.PET)[0]; S.pets.owned[S.pets.active] = S.pets.owned[S.pets.active] || { lvl: 1, xp: 0 }; DQ.fxDirty && DQ.fxDirty();
      const x2 = DQ.extraXp('fishing'); S.q.gf_wraithlight.s = 'active'; const x3 = DQ.extraXp('fishing'); out.trick = [x1 === x0, Math.round((x2 - x3) * 1000)]; S.pets.active = null; DQ.fxDirty && DQ.fxDirty();
      /* older heroes: a finished closer gives what it now gives; one in progress starts again */
      const st = JSON.parse(JSON.stringify(S)); st.q.ef_furnace = { s: 'done', p: [15, 10, 10] }; st.q.sr_hermit = { s: 'ready', p: [10, 20, 40] }; if (st.recipes) delete st.recipes.known.furnace_heart; delete st.q.ip_longnight.kept; st.inv.watch_lamp = 0;
      for (const f of DQ.saveChecks) f(st); out.old = [!!st.recipes.known.furnace_heart, st.inv.watch_lamp, st.q.sr_hermit.s, st.q.sr_hermit.p.length];
      /* Questmaster and the last chain */
      out.goal = DQ.questmasterGoal(); out.qmCoins = D.ACH.find(a => a.name === 'Questmaster').coins; out.wickLocked = DQ.questState(D.QM.wick_supper); out.blocker = DQ.questBlockers(D.QM.wick_supper)[0];
      for (const qq of D.QUESTS) if (qq.tier && !qq.wick) S.q[qq.id] = Object.assign({ p: qq.obj.map(() => 1) }, S.q[qq.id], { s: 'done' });
      out.master = DQ.questmaster(); out.wickOpen = DQ.questState(D.QM.wick_supper); out.ach = D.ACH.find(a => a.name === 'Questmaster').val() >= D.ACH.find(a => a.name === 'Questmaster').goal;
      DQ.setTitle('quest:questmaster'); out.mTitle = DQ.heroTitle(); out.cup = DQ.questFittings().some(f => f.id === 'questmaster');
      out.chain = ['wick_supper', 'wick_table', 'wick_rest'].map(id => [D.QM[id].req || '', D.QM[id].rtype, D.QM[id].giver]);
      DQ.startQuest('wick_supper'); DQ.give('bread', 3); out.wickHost = DQ.hostVisitor('wick_supper'); out.wickReady = S.q.wick_supper.s;
      return out; });
    assert.ok(r.cosy, 'the eight closers ask for restorations, meals and visitors, never a fight');
    assert.equal(r.kinds, 'fitting item project recipe recipe title title trick', 'two titles, two recipes, a project, an item, a trick and a fitting');
    assert.ok(r.realThings, 'every closer objective names a real town, item or crop'); assert.deepEqual(r.problems, [], 'the reward check passes');
    assert.ok(r.twists, 'the main quests, Crownfall and the closers keep both endings (only the first is said now, 18 Dec 2026)');
    assert.deepEqual([r.restored0, r.restored2], [0, 2], 'a restoration objective reads the town’s finished buildings');
    assert.match(r.noMeal, /You need/, 'hosting needs the meal'); assert.equal(r.noHost, false); assert.equal(r.forecast, false, 'never in a forecast');
    assert.ok(r.hosted && r.mealGone === 0 && r.ready === 'ready' && r.twice === false, 'hosting takes the meal once and readies the quest');
    assert.deepEqual([r.before, r.fitting, r.kept, r.shelf], [0, ['bloom'], true, true], 'the bloom is kept and stands on the hearth’s shelf');
    assert.equal(r.noTitle, false); assert.equal(r.title, 'Keeper of the Granary', 'a quest title can be worn'); assert.equal(r.unearned, null, 'an unearned one cannot');
    assert.ok(!r.recipeBefore && r.recipe, 'the Hare Moon cake is learned on hand-in');
    assert.deepEqual([r.built, r.fleetDone], [1, 'done'], 'Tolla’s crew restores one Saltmere building');
    assert.equal(r.lamp, 1); assert.equal(r.lampWorn, 'amulet', 'the watch-lamp is worn');
    assert.deepEqual(r.trick, [true, 10], 'the wraithlight adds 1% XP only with a companion at your side');
    assert.deepEqual(r.old, [true, 1, 'active', 2], 'an older hero gets the recipe and the lamp; a closer in progress starts its new objectives');
    assert.equal(r.goal, 80, 'the Questmaster counts the 71 and the nine relic chapters (seven late quests added 21 Dec 2026)'); assert.equal(r.qmCoins, 25000, 'the Questmaster pays its 25,000 coins in full (owner, 21 Dec 2026)'); assert.equal(r.wickLocked, 'locked'); assert.match(r.blocker, /Finish every other quest/);
    assert.ok(r.master && r.wickOpen === 'new' && r.ach && r.cup, 'every quest done opens The Wick at Rest, fills the achievement and sets the cup on the shelf');
    assert.equal(r.mTitle, 'Questmaster of Idlewick');
    assert.deepEqual(r.chain, [['', 'plain', 'Elder Wren'], ['wick_supper', 'plain', 'Mabel the Cook'], ['wick_table', 'lasting', 'Elder Wren']]);
    assert.ok(r.wickHost && r.wickReady === 'ready', 'the last chain’s first quest is a supper');
    /* the card: the host button, what you will keep, the title to wear */
    const ui = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, out = {}; S.q.sr_hermit = { s: 'active', p: [10, 0], cosy: 1 }; DQ.give('honey_roast', 1);
      DQ.ui.questTab = 'current'; DQ.ui.tab.questSelected = 'sr_hermit'; DQ.go('quests'); await new Promise(r => setTimeout(r, 300));
      out.host = !!document.querySelector('.quest-host [data-do="qhost"]:not([disabled])'); out.keep = (document.querySelector('.quest-keep') || {}).textContent || '';
      document.querySelector('.quest-host [data-do="qhost"]').click(); await new Promise(r => setTimeout(r, 400));
      out.scene = (document.querySelector('.host-scene') || {}).textContent || ''; DQ.closeModal(); return out; });
    assert.ok(ui.host, 'the card has the host button'); assert.match(ui.keep, /Answerer of Riddles/); assert.match(ui.scene, /riddle/, 'hosting plays its scene');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS quest-story');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
