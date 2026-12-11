const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const url = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
const shotDir = process.env.SHOT_DIR || '/tmp';
const kits = { sword: 'bronze_sword', bow: 'bow_normal', staff: 'staff_normal' };
const saveKey = 'dashboard-quest-save-v2';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  try {
    for (const [width, height] of [[1280, 720], [390, 844], [320, 568]]) {
      for (const [kit, weapon] of Object.entries(kits)) {
        const context = await browser.newContext({ viewport: { width, height }, reducedMotion: width <= 390 ? 'reduce' : 'no-preference' });
        await context.addInitScript(() => localStorage.setItem('idlewick.intro', '1'));
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.stack));
        await page.goto(url);
        await page.locator('#t-new').click();
        /* a new hero watches the opening up to Wren's letter (Escape jumps to it) and writes back from there */
        await page.locator('#intro').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('#letter-reply').waitFor();
        assert.match(await page.getByRole('article', { name: 'Wren’s letter' }).innerText(), /The well is broken/);
        assert.equal(await page.locator('#crname').count(), 0);
        assert.equal(await page.evaluate(key => localStorage.getItem(key), saveKey), null);
        if (width === 1280 && kit === 'bow') {
          await page.screenshot({ path: path.join(shotDir, 'idlewick-wren-letter.png') });
        }
        await page.getByRole('button', { name: 'Write back' }).click();
        await page.getByRole('textbox', { name: 'Your name' }).fill('Tamsin');
        await page.getByRole('radio', { name: 'Copper' }).click();
        /* the hair styles and the three figures (owner, 6 Dec 2026) are picked on the mirror and written into the letter */
        await page.getByRole('radio', { name: 'Female', exact: true }).click();
        await page.getByRole('radio', { name: 'Long', exact: true }).click();
        assert.equal(await page.locator('#cr-hair-word').textContent(), 'copper and long');
        await page.getByRole('radio', { name: 'Short', exact: true }).click();
        await page.getByRole('radio', { name: 'Green' }).click();
        await page.locator(`.lw-tick[data-kit="${kit}"]`).click();
        assert.equal(await page.locator(`.lw-tick[data-kit="${kit}"]`).getAttribute('aria-checked'), 'true');
        assert.deepEqual([await page.locator('#cr-hair-word').textContent(), await page.locator('#cr-tunic-word').textContent()], ['copper and short', 'green']);
        assert.equal(await page.locator('#cr-signature').textContent(), 'Tamsin');
        if (kit === 'bow') assert.match(await page.locator('#cr-pack').innerText(), /300 arrows/);
        if (kit === 'staff') assert.match(await page.locator('#cr-pack').innerText(), /300 runes/);
        assert.ok(await page.locator('.cr-reply').evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'reply has no horizontal overflow');
        if (kit === 'bow' && width !== 320) {
          await page.screenshot({ path: path.join(shotDir, 'idlewick-wren-reply-' + width + '.png') });
          await page.getByRole('button', { name: 'Reread Wren’s letter' }).click();
          await page.locator('#letter-reply').click();
          assert.equal(await page.locator('#crname').inputValue(), 'Tamsin');
          assert.equal(await page.locator('.lw-tick[data-kit="bow"]').getAttribute('aria-checked'), 'true');
        }
        await page.getByRole('button', { name: 'Seal and send' }).click();
        await page.waitForFunction(() => DQ.introState()?.beat === 'road');
        assert.deepEqual(await page.evaluate(() => DQ.introState().reached), ['road']);
        if (kit === 'bow') {
          await page.evaluate(() => DQ.introJump('home'));
          await page.locator('.op-arrival .story-choices').waitFor();
          if (width === 1280) {
            await page.waitForTimeout(9500);
            assert.equal(await page.locator('.op-arrival .story-choices').isVisible(), true, 'the old timeout has passed and the choices remain');
            await page.screenshot({ path: path.join(shotDir, 'idlewick-wren-arrival.png') });
          }
          if (width === 390) await page.getByRole('button', { name: 'Decide later' }).click();
          else {
            await page.locator('.op-arrival .pc-opt[data-pick="boots"]').click(); await page.locator('.op-arrival .pc-go').click(); /* pick, then confirm (11 Dec 2026) */
            assert.equal(await page.evaluate(() => DQ.S.choices.story_opening), 'boots');
            await page.getByRole('button', { name: 'Enter Willowbrook' }).click();
          }
        } else await page.keyboard.press('Escape');
        await page.locator('#intro').waitFor({ state: 'detached' });
        assert.equal(await page.locator('.op-title').count(), 0);
        assert.equal(await page.locator('#app').isVisible(), true);
        const state = await page.evaluate(() => ({
          name: DQ.S.name, look: DQ.S.look, weapon: DQ.S.equip.weapon, ammo: DQ.S.ammo,
          runes: DQ.have('rune'), spell: DQ.S.spell, coins: DQ.S.coins, bread: DQ.have('bread'), firstSteps: DQ.questState(DQ.data.QUESTS.find(q => q.id === 'first_steps'))
        }));
        assert.equal(state.name, 'Tamsin');
        assert.deepEqual([state.look.gender, state.look.style], ['f', 'short'], 'the figure and hair style are saved with the hero');
        assert.equal(state.look.hair, '#c24a2a');
        assert.equal(state.look.tunic, '#4a9a6a');
        assert.equal(state.weapon, weapon);
        assert.equal(state.firstSteps, 'new');
        if (kit === 'bow') assert.deepEqual(state.ammo, { id: 'arrow_bronze', n: 300 });
        if (kit === 'staff') assert.deepEqual([state.runes, state.spell], [300, 'spark']);
        assert.deepEqual([state.coins, state.bread], [25, 5]);
        await page.reload();
        assert.match(await page.locator('#t-cont').innerText(), /Tamsin/);
        if (kit === 'bow' && width === 1280) {
          const stored = await page.evaluate(key => localStorage.getItem(key), saveKey);
          await page.locator('#t-new').click();
          await page.locator('#intro').waitFor(); await page.keyboard.press('Escape');
          await page.locator('#letter-back').click();
          assert.match(await page.locator('#t-cont').innerText(), /Tamsin/);
          await page.locator('#t-new').click();
          await page.locator('#intro').waitFor(); await page.keyboard.press('Escape');
          await page.locator('#letter-reply').click();
          await page.locator('#crname').fill('Different hero');
          await page.locator('#cr-go').click();
          await page.getByRole('button', { name: 'Keep existing hero' }).click();
          await page.evaluate(() => { DQ.backup = () => false; });
          await page.locator('#cr-go').click();
          await page.getByRole('button', { name: 'Begin new hero' }).click();
          assert.match(await page.locator('#cr-save-status').innerText(), /Could not back up/);
          await page.locator('#cr-back').click();
          assert.equal(await page.evaluate(key => localStorage.getItem(key), saveKey), stored);
          assert.match(await page.locator('#t-cont').innerText(), /Tamsin/);
        }
        assert.deepEqual(errors, []);
        await context.close();
      }
    }
    console.log('PASS Wren’s letter before creation, inline reply, nine viewport and kit combinations, persistent arrival choices, and save protection');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
