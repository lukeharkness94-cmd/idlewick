/* A fresh Bow hero. Cooking level and supplies are granted to exercise the seasoning controls. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await page.locator('#t-new').click();
    await page.locator('.lw-tick[data-kit="bow"]').click();
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const shot = name => page.screenshot({ path: path.join(process.env.SHOT_DIR || '/tmp', name + '.png') });
    await page.evaluate(() => {
      DQ.paused = true;
      Object.assign(DQ.S.settings, { muted: true, notify: false, storyScenes: false });
      DQ.S.tut.hidden = true;
      DQ.S.tut.prepareCombat = false;
      for (let i = 0; i < 8; i++) DQ.closeModal();
      DQ.go('shop');
    });
    await page.locator('#topnav [data-a="town"]').click();
    assert.equal(await page.evaluate(() => DQ.ui.view), 'projects');
    await page.getByRole('button', { name: 'Backpack', exact: true }).click();
    assert.equal(await page.evaluate(() => DQ.ui.view), 'character');
    await shot('idlewick-backpack');

    await page.evaluate(() => {
      DQ.go('fishing');
      DQ.ui.taskChoice.fishing = 'shrimp';
      DQ.startAct('fish', 'shrimp', { quiet: true });
      DQ.ui.render(false);
    });
    await page.waitForFunction(() => DQ.workRig.live?.sc.dataset.kind === 'fish');
    const frames = await page.evaluate(async () => {
      const seen = new Set();
      const end = performance.now() + 6000;
      while (seen.size <= 3 && performance.now() < end) {
        await new Promise(requestAnimationFrame);
        const frame = DQ.workRig.live?.frame;
        if (frame >= 0) seen.add(frame);
      }
      return seen.size;
    });
    assert.ok(frames > 3, 'Fishing displays moving work frames');
    /* in the water the shrimp is its own drawing at its true length (owner, 26 Dec 2026; js/hand_swim_1.js); its card keeps the 64 × 64 */
    const inWater = await page.locator('.activity-scene.fish .scene-target img').getAttribute('src');
    assert.equal(inWater, await page.evaluate(() => DQ.pixelArt.swimUrl('shrimp')), 'the shrimp in the water is its swimming drawing');
    const fishing = await page.locator('[data-do="taskselect"][data-b="shrimp"] img').first().getAttribute('src');
    await shot('idlewick-fishing-work');
    await page.evaluate(() => { DQ.stopAct(true); DQ.ui.guideTopic = 'fish'; DQ.go('bestiary'); });
    await page.locator('[data-do="guidepick"][data-a="shrimp"]').click();
    const guide = await page.locator('.gp-art[data-key="shrimp"] img').evaluate(async img => {
      await img.decode();
      return [img.getAttribute('src'), img.naturalWidth, img.naturalHeight];
    });
    assert.deepEqual(guide, [fishing, 64, 64], 'the guide and the Fishing card use the exact same 64 × 64 shrimp');
    await shot('idlewick-shrimp-guide');

    await page.evaluate(() => {
      DQ.S.unlocked.cooking = true;
      DQ.S.xp.cooking = DQ.data.XPF[10];
      DQ.grant('raw_shrimp', 8);
      DQ.ui.focusTask('cooking', 'cook_shrimp');
    });
    const cookingAction = page.locator('.activity-caption .task-primary');
    await cookingAction.waitFor({ state: 'visible' }); /* on a busy machine the page had not drawn the button yet */
    const actionBefore = await cookingAction.boundingBox();
    await page.locator('.dp-season .lw-dd-btn').click();
    const icons = await page.locator('.dp-season .lw-dd-opt img').evaluateAll(imgs => imgs.map(img => img.src));
    assert.equal(new Set(icons).size, 3, 'every seasoning uses its own icon');
    /* the list unfolds over 0.15 s (UI.ddMotion, 18 Dec 2026): read it once the unfold has finished */
    await page.waitForFunction(() => { const el = document.querySelector('.dp-season .lw-dd-list'); return el && getComputedStyle(el).opacity === '1'; }, null, { timeout: 3000 }).catch(() => {});
    const dropdown = await page.locator('.dp-season .lw-dd-list').evaluate(el => {
      const r = el.getBoundingClientRect();
      return { opaque: getComputedStyle(el).opacity === '1', inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight };
    });
    assert.deepEqual(dropdown, { opaque: true, inside: true });
    assert.equal(await cookingAction.isHidden(), true, 'open preparation menu masks the action row');
    await shot('idlewick-seasoning');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.dp-season .lw-dd-list').isHidden(), true);
    assert.deepEqual(await cookingAction.boundingBox(), actionBefore, 'the Cook button stays in place');
    await page.evaluate(() => { DQ.go('magic'); });
    const help = page.getByRole('button', { name: 'How to use Magic' });
    await help.waitFor();
    assert.ok(await help.evaluate(button => !!button.closest('#hud') && !button.closest('#view')), 'Help is in the top bar, clear of the spell list');
    await shot('idlewick-magic-help');

    await page.evaluate(() => {
      DQ.go('combat');
      DQ.startAct('fight', 'chicken', { quiet: true });
      DQ.fight.tracking = 0;
      DQ.ui.render(false);
    });
    await page.waitForFunction(() => document.querySelectorAll('.cm-fighter.cm-ready').length === 2);
    await page.waitForTimeout(900);
    const hit = await page.evaluate(async () => {
      const M = DQ.combatMotion;
      const hero = document.querySelector('.cm-hero .cm-px');
      const foe = document.querySelector('.cm-foe');
      DQ.fight.hp = 0;
      DQ.splat('foe', 2, 'hit', 0);
      DQ.emit('slain');
      DQ.ui.updateEncounter();
      const impact = M.lastHeroImpact;
      let before = 0, hidden = false, sawDeath = false;
      const end = impact + 700;
      while (performance.now() < end) {
        await new Promise(requestAnimationFrame);
        if (performance.now() < impact - 20) {
          before++;
          hidden ||= !foe.isConnected || foe.classList.contains('cm-gone') || ['death','dead'].includes(M.state('foe'));
        } else sawDeath ||= ['death','dead'].includes(M.state('foe'));
      }
      return { before, hidden, sawDeath, width: hero.width, shown: hero.offsetWidth };
    });
    assert.ok(hit.before > 0 && !hit.hidden && hit.sawDeath, JSON.stringify(hit));
    /* one art pixel per design pixel (5 Dec 2026): the hero and their gear are drawn at the stage's own scale, a whole
       multiple of the 112-pixel rig and at least the old twice-detail (224), shown at 1x or 2x of it */
    assert.ok(hit.width % 112 === 0 && hit.width >= 224 && [hit.width, 2 * hit.width].includes(hit.shown), 'combat renders the hero and equipment at the stage\'s own detail, shown at 1x or 2x (laptops fight at 2x, owner 5 Dec) ' + JSON.stringify(hit));
    await page.evaluate(() => DQ.combatMotion.show('hero', 'attack', .35));
    await shot('idlewick-bow-draw');
    assert.deepEqual(errors, []);
    console.log('PASS Town and Backpack routes, Fishing motion, shared shrimp art, distinct seasoning icons, and defeat after bow impact');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
