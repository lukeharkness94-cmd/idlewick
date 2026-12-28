/* Polish sweep decision 30 (owner, 21 Dec 2026: "One Finish tab, two rows", "Same slot, better piece"): a weapon's forge
   card has two tabs, Blade and Finish, and Finish holds the handle's woods and, under a Masterwork label, the finish
   tiers; the anvil's lower half opens it; tools keep Head, Handle and Oil. A refit is offered only onto a worn piece for
   the same slot that needs a higher level than the enchanted one (js/enchantment.js Q.refitBetter). */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { const Q = DQ, UI = Q.ui, S = Q.S, out = {}, wait = ms => new Promise(f => setTimeout(f, ms)); Q.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) Q.closeModal();
      S.unlocked.smithing = true; Q.addXp('smithing', 5000); Q.give('bar_bronze', 5); Q.give('plank_oak', 4);
      Q.go('smithing'); await wait(200); document.querySelector('#pagebar [data-b="forge"]').click(); await wait(200);
      UI.DO.forgekind('sword'); await wait(80);
      const tabs = () => [...document.querySelectorAll('.forge-tab')].map(t => t.textContent.trim());
      out.tabs = tabs().join(',');
      document.querySelector('.forge-hit-bot').click(); await wait(120);
      const subs = [...document.querySelectorAll('.forge-opts .forge-sub:not(.forge-note)')].map(x => x.textContent.trim());
      out.finish = [document.querySelector('.forge-tab.on')?.textContent.trim(), subs.join(','), !!document.querySelector('[data-do="forgewood"][data-a="oak"]'), !!document.querySelector('[data-do="forgefinish"][data-a="1"]')];
      UI.DO.forgekind('pick'); await wait(80); out.toolTabs = tabs().join(',');
      /* refits */
      const D = Q.data, ids = o => (Q.refitOptions() || []).map(x => x.from + '>' + x.to).sort().join(' ');
      S.enchants = { bronze_sword: 2, bronze_helm: 3 }; Q.give('bronze_sword', 1); Q.give('bronze_helm', 1);
      S.equip.weapon = 'iron_sword'; S.equip.head = 'bronze_helm';
      out.refit1 = ids();
      S.equip.weapon = 'bronze_dagger'; out.refit2 = ids();
      /* the lines under the name (26 Dec 2026): the handle and finish, then the enchantment, once each */
      Q.ensureBuild('iron_sword__oak__mw'); S.equip.weapon = 'iron_sword__oak__mw'; S.enchants = { iron_sword: 2 }; S.attune = { iron_sword: ['fire'] }; const t = document.createElement('div'); t.innerHTML = Q.tipCard('item', 'iron_sword__oak__mw', Q.tips.item('iron_sword__oak__mw'), document.body); out.tip = [...t.querySelectorAll('.tc-made')].map(x => x.textContent.trim());
      out.name = t.textContent.includes('Iron sword') && !/\(oak handle\)/.test(t.textContent);
      return out; });
    assert.equal(r.tabs, 'Blade,Finish', 'a weapon has two tabs');
    assert.deepEqual(r.finish, ['Finish', 'Handle,Masterwork', true, true], 'the lower half opens Finish: handles, then masterwork');
    assert.equal(r.toolTabs, 'Head,Handle,Oil', 'tools keep their three');
    assert.equal(r.refit1, 'bronze_sword>iron_sword', 'only the same slot and a better piece: not the sword onto the helm');
    assert.equal(r.refit2, '', 'not onto a piece no better');
    assert.deepEqual([r.tip, r.name], [['Oak handle, Masterwork', '+2, fire'], true], 'the tooltip says the finish and the enchantment under the name');
    assert.deepEqual(errors, []); console.log('PASS finish step: 6 checks');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
