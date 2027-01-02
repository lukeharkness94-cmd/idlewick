const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
    await page.locator('#t-new').click();
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await page.evaluate(() => {
      DQ.paused = true;
      DQ.S.settings.notify = false;
      DQ.S.settings.storyScenes = false;
      DQ.S.tut.hidden = true;
      for (let i = 0; i < 5; i++) DQ.closeModal();
    });
    const board = page.locator('.home-next');
    assert.equal(await board.getByText('Goal Board').count(), 0);
    await page.evaluate(() => DQ.ui.DO.openingchoice());
    await page.getByRole('button', { name: /Help Mabel feed/ }).waitFor();
    await page.getByRole('button', { name: /Help Peg repair/ }).waitFor();
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-first-steps-1440x900.png') });
    await page.getByRole('button', { name: /Help Peg repair/ }).click();
    await page.evaluate(() => {
      const Q = DQ;
      Q.startAct('wood', 'normal', { quiet: true });
      Q.simulate(30000);
      Q.stopAct(true);
      Q.go('overview');
      Q.ui.render(false);
    });
    const logs = await page.evaluate(() => DQ.have('log_normal'));
    /* the title names the job and the button says the act (owner, 22 Dec 2026: the step's title always shows) */
    assert.match(await board.innerText(), /Make Peg’s stool/);
    await board.getByRole('button', { name: 'Make the stool' }).click();
    assert.equal(await page.evaluate(() => DQ.have('log_normal')), logs - 5);
    assert.equal(await page.evaluate(() => DQ.S.q.first_steps.s), 'ready');
    await page.evaluate(() => {
      const Q = DQ;
      Q.claimQuest('first_steps');
      Q.S.q.first_steps = { s: 'done', p: [5, 5] };
      Q.S.towns.willowbrook.boss = true;
      Q.S.towns.mossbarrow = { visited: false, boss: false };
      Q.S.pinnedProject = 'well';
      Q.S.beast.kills.grubnash = 1;
      Q.museumScan({ quiet: true });
      Q.go('overview');
      Q.ui.render(false);
    });
    /* one concrete step heads the board (owner, 19 Dec 2026): a label, the step, why it matters, then the tracks */
    await board.getByText('Next step').waitFor();
    /* the pinned restoration has its own strip under the quest row (owner, 22 Dec 2026: one home per thing) */
    await page.locator('#rw-strip').getByText('Restore the village well', { exact: true }).first().waitFor();
    assert.equal(await board.getByText('Restore the village well', { exact: true }).count(), 0);
    /* the pinned quest has its own row under the menu, so the board no longer repeats it (owner, 22 Dec 2026) */
    assert.match(await board.innerText(), /Next step.*Restore Withy Green/is); assert.doesNotMatch(await board.innerText(), /Pinned/);
    const fit = await board.boundingBox();
    assert.ok(fit.x >= 0 && fit.x + fit.width <= 1440 && fit.y + fit.height <= 900, JSON.stringify(fit));
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-goal-board-1440x900.png') });
    /* the long-term slot is the player's pick (review A4, 13 Dec 2026), saved, its live count opens its page; until the
       town is restored it defaults to restoring it (owner, 19 Dec 2026), then to Trophy Hall */
    assert.equal(await page.evaluate(() => DQ.goalLong()), 'restore');
    await board.locator('[data-dd="goal-long"] .lw-dd-btn').click();
    await page.locator('[data-dd="goal-long"] .lw-dd-opt[data-value="achievements"]').click();
    const long = await page.evaluate(() => ({ saved: JSON.parse(DQ.storage.getItem('dashboard-quest-save-v2')).goalLong,
      count: document.querySelector('.home-long [data-do="go"]')?.textContent.trim(), page: document.querySelector('.home-long [data-do="go"]')?.dataset.a,
      want: DQ.data.ACH.filter(a => DQ.S.ach?.[a.id]).length + ' / ' + DQ.data.ACH.length }));
    assert.deepEqual([long.saved, long.page, long.count], ['achievements', 'achievements', long.want]);
    await page.evaluate(() => DQ.ui.DO.goallong('', 'trophies'));
    /* Something else swaps to the other way forward, never to nothing (owner, 19 Dec 2026) */
    const step0 = await board.locator('.home-sugg .btn.primary').innerText();
    await board.getByRole('button', { name: 'Something else' }).click();
    const step1 = await board.locator('.home-sugg .btn.primary').innerText();
    assert.notEqual(step1, step0, 'a different step: ' + step0 + ' / ' + step1);
    assert.equal(await page.evaluate(() => JSON.parse(DQ.storage.getItem('dashboard-quest-save-v2')).homeAlt), true);
    await board.getByRole('button', { name: 'Something else' }).click();
    assert.equal(await board.locator('.home-sugg .btn.primary').innerText(), step0, 'and back');

    // No quest cutscenes (owner, 11 Dec 2026): a main quest's chapter opens no scene and asks nothing.
    assert.ok(await page.evaluate(() => DQ.openStory('willowbrook_promise')));
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.story-modal').count(), 0);
    assert.equal(await page.evaluate(() => DQ.S.choices?.story_willowbrook ?? null), null);
    await page.evaluate(() => { DQ.closeModal(); DQ.ui.DO.tactics(); });
    assert.match(await page.locator('.modal .m-body').innerText(), /Careful[\s\S]*40%[\s\S]*Steady[\s\S]*25%[\s\S]*Push[\s\S]*15%/ /* 4 Dec 2026: the tactics pop-up is the board sheet; each pace states its retreat floor */);
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-tactics-1440x900.png'), animations: 'disabled' });

    const readiness = await page.evaluate(() => {
      const Q = DQ, D = Q.data;
      Q.closeModal();
      const original = Q.S;
      const awards = [];
      for (const [style, starter, weapon] of [['melee', 'sword', 'iron_sword'], ['ranged', 'bow', 'bow_oak'], ['magic', 'staff', 'staff_oak']]) {
        Q.S = Q.newState('Mossbarrow test', undefined, starter);
        Q.S.towns.willowbrook.boss = true;
        Q.S.towns.mossbarrow = { visited: true, boss: false };
        Q.S.town = 'mossbarrow';
        Q.S.q.boar_hunt = { s: 'ready', p: D.QM.boar_hunt.obj.map(objective => objective.n) };
        Q.S.xp[style] = D.XPF[10];
        Q.fxDirty();
        /* 4 Dec 2026: the patrol now pays one of two rewards; the weapon comes with either, once, when the choice is made */
        const offered = Q.questReward(D.QM.boar_hunt); const preview = (offered.items || offered.choice[1].items)[weapon];
        Q.claimQuest('boar_hunt');
        Q.claimQuest('boar_hunt');
        if (Q.questPay) { Q.questPay('boar_hunt', 'b'); Q.questPay('boar_hunt', 'a'); }
        awards.push({ style, preview, copies: Q.have(weapon), usable: Q.canEquip(weapon).ok });
      }
      Q.S.settings.storyScenes = false;
      Q.S.unlocked.cooking = true;
      Q.S.xp.cooking = D.XPF[5];
      Q.give('bread', 1);
      Q.give('sardine', 1);
      const r = D.RECIPES.cook_market_stew;
      const output = D.ITEMS.market_stew.heal;
      const usable = Q.recipeDiscovered(r) && Q.canMake(r);
      Q.S = original;
      Q.fxDirty();
      return { awards, usable, output };
    });
    for (const award of readiness.awards) {
      assert.equal(award.preview, 1, award.style);
      assert.equal(award.copies, 1, award.style);
      assert.ok(award.usable, award.style);
    }
    assert.ok(readiness.usable);
    assert.equal(readiness.output, 14);
    await page.evaluate(() => {
      const Q = DQ;
      Q.S.town = 'mossbarrow';
      Q.S.towns.mossbarrow.visited = true;
      Q.S.q.boar_hunt = { s: 'ready', p: Q.data.QM.boar_hunt.obj.map(objective => objective.n) };
      Q.ui.DO.openquest('boar_hunt');
    });
    const weapon = page.locator('#q-boar_hunt .rewards').getByText('Iron sword', { exact: true });
    await weapon.scrollIntoViewIfNeeded();
    await weapon.waitFor();
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-old-tusk-preparation-1440x900.png'), animations: 'disabled' });


    const data = await page.evaluate(() => {
      const { data: D } = DQ;
      return {
        broken: Object.values(D.RECIPES).flatMap(recipe => [...Object.keys(recipe.in), ...Object.keys(recipe.out)].filter(id => !D.ITEMS[id])),
        scent: Object.values(D.RECIPES).filter(recipe => recipe.out.trap_blend).map(recipe => recipe.id).sort(),
        honeyCake: D.RECIPES.lure_honey_cake?.lvl ?? Object.values(D.RECIPES).find(recipe => recipe.out.honey_cake)?.lvl,
        /* every creature the field guide shows, towers, hunting animals, mini-bosses and bosses included, has its own
           note and a legend that is not the note again (owner, 13 Dec 2026); the beasts on the capture page a note */
        loreGaps: D.MONLIST.filter(monster => { const L = D.LORE[monster.id]; return !L || !L.note || !L.legend || L.legend === L.note; }).map(monster => monster.id),
        loreCount: D.MONLIST.filter(monster => { const L = D.LORE[monster.id]; return L && L.note && L.legend && L.legend !== L.note; }).length,
        monCount: D.MONLIST.length,
        mythGaps: (D.MYTHS || []).filter(beast => !D.LORE[beast.id]?.note).map(beast => beast.id)
      };
    });
    assert.deepEqual(data.loreGaps, [], 'every creature needs a field note and its own legend');
    assert.equal(data.loreCount, data.monCount, 'lore coverage equals the creature count');
    assert.deepEqual(data.mythGaps, [], 'every beast on the capture page needs a note');
    /* an unearned legend reads Undiscovered; an earned one shows its story */
    const legendText = async kills => page.evaluate(n => {
      DQ.S.beast.kills.lanternmoth = n; DQ.ui.openGuide('lanternmoth');
      const box = [...document.querySelectorAll('.modal .fguide .gsec')].find(sec => /Legend/.test(sec.querySelector('.gh b')?.textContent || ''));
      const text = box?.querySelector('.legend')?.textContent || ''; DQ.closeModal(); return text;
    }, kills);
    assert.equal(await legendText(1), 'Undiscovered');
    /* an entry opened early through Understanding reads Unlocked on its chip, and the count still leads to the Legend */
    const early = await page.evaluate(() => {
      const D = DQ.data, m = D.MON.snowcoil, S = DQ.S, T = DQ.researchAt(m);
      S.beast.kills.snowcoil = T[3] + 3; for (let i = 0; i < 5; i++) DQ.closeModal();
      const r = DQ.research(m), u = DQ.understanding(m); DQ.ui.openGuide('snowcoil');
      const chips = [...document.querySelectorAll('.modal .gladder li')].map(li => ({ name: li.querySelector('b').textContent, on: li.classList.contains('on'), text: li.querySelector('small').textContent }));
      const notes = [...document.querySelectorAll('.modal .fguide .gsec')].find(sec => /Field notes/.test(sec.querySelector('.gh b')?.textContent || ''));
      const out = { rank: r.rank, done: u.done, chips, notesOpen: !notes.classList.contains('locked'), next: document.querySelector('.modal .gprog small.mono:last-child')?.textContent, legendNeed: T[5] - r.kills };
      DQ.closeModal(); return out;
    });
    assert.ok(early.done && early.rank === 5, 'Understanding opens Field notes a step early: ' + JSON.stringify(early));
    assert.ok(early.notesOpen, 'the field notes show');
    assert.deepEqual(early.chips.map(c => c.on), [true, true, true, true, true, false], JSON.stringify(early.chips));
    assert.equal(early.chips[4].text, 'Unlocked');
    assert.equal(early.next, `Legend in ${early.legendNeed} more`);
    assert.equal(await legendText(5000), (await page.evaluate(() => DQ.data.LORE.lanternmoth.legend)));
    assert.deepEqual(data.broken, []);
    assert.deepEqual(data.scent, ['blend_studied_scent', 'blend_trail_scent']);
    assert.equal(data.honeyCake, 46);
    assert.deepEqual(errors, []);
    console.log(`PASS goal board, story deadline, recipe identifiers, lure paths and lore for all ${data.monCount} creatures.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
