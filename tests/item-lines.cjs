/* Item lines (writing pass, owner 13 Dec 2026: "Keep it short", one short line says what a thing is or does, nothing
   said twice). Checked in the real page for every item:
   1  the tooltip names what kind of thing it is beside its rarity (raw meat is not "Raw fish"), in its own case
   2  the item's own line (its sub or desc, a charm's effect, or what a raw catch cooks into) is in the tooltip, once
   3  lines stay short (105 characters at most) and never carry the old padding or retired systems
   4  worth reads as words: "1 coin", "Worth nothing to a shop", or a keepsake that can't be sold
   5  a charm's comparison has no empty table or stat verdict; a gear item's details don't repeat what the comparison
      above them already shows, and its flavour line appears once */
const { chromium } = require('playwright'), assert = require('node:assert/strict'), fs = require('node:fs');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForTimeout(900);
    const r = await p.evaluate(() => {
      const D = DQ.data, S = DQ.S; S.settings.muted = true; S.tut.hidden = true; for (let i = 0; i < 8; i++) DQ.closeModal();
      const text = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.textContent.replace(/\s+/g, ' '); };
      const bad = { kind: [], line: [], twice: [], long: [], padding: [], worth: [] };
      for (const [id, it] of Object.entries(D.ITEMS)) {
        const h = DQ.tips.item(id), t = text(h), em = (h.match(/<em>([\s\S]*?)<\/em>/) || [])[1] || '', kind = DQ.itemKind(id);
        if (!kind || !text(em).toLowerCase().includes(kind.toLowerCase())) bad.kind.push(id); /* read as one phrase, "Common raw fish" (22 Dec 2026) */
        if (it.type === 'raw' && kind === 'Raw fish' && !(D.NODES.fish || []).some(n => n.item === id)) bad.kind.push(id + ' (meat as fish)');
        const line = DQ.purposeOf(id);
        if (line && !t.includes(line)) bad.line.push(id);
        if (line && t.split(line).length > 2) bad.twice.push(id);
        for (const k of ['sub', 'desc', 'flavour']) if (typeof it[k] === 'string' && it[k].length > 105) bad.long.push(id + '.' + k + ' ' + it[k].length);
        if (/Compare the effect and stats|egg expedition|ship screen|Kept permanently|percentage points|Deliberate /.test(t + ' ' + (DQ.usesOf(id) || []).map(u => u.text).join(' '))) bad.padding.push(id);
        if (/Worth 1 coins|Worth 0 coins/.test(t)) bad.worth.push(id);
      }
      const worth = { one: DQ.worthText('raw_shrimp'), none: DQ.worthText('burnt'), keep: DQ.worthText('star_shard') };
      const meat = DQ.itemKind('raw_chicken'), lure = DQ.itemKind('grain_mash'), charm = text(DQ.tips.item('flint_charm'));
      DQ.give('flint_charm', 1); DQ.give('barnacle_cutlass', 1); DQ.give('bronze_sword', 1);
      const cmp = DQ.ui.compareHtml('flint_charm');
      const info = id => { const d = document.createElement('div'); d.innerHTML = DQ.ui.detail(id, 'pack'); return { all: d.textContent, info: (d.querySelector('.detail-info') || {}).textContent || '' }; };
      const cut = info('barnacle_cutlass'), sword = info('bronze_sword');
      return { bad, worth, meat, lure, charm, cmp, cut, sword, flav: D.ITEMS.barnacle_cutlass.flavour, swordFlav: D.ITEMS.bronze_sword.flavour, fx: D.ITEMS.barnacle_cutlass.unique.name, n: Object.keys(D.ITEMS).length };
    });
    for (const [k, list] of Object.entries(r.bad)) assert.deepEqual(list, [], `${k}: ${list.slice(0, 12).join(', ')}`);
    assert.equal(r.worth.one, 'Worth 1 coin'); assert.equal(r.worth.none, 'Worth nothing to a shop'); assert.equal(r.worth.keep, 'Can’t be sold');
    assert.equal(r.meat, 'Raw meat'); assert.equal(r.lure, 'Hunting lure');
    assert.match(r.charm, /While worn: Woodcutting \d+% faster/, 'a charm says what it does');
    assert.doesNotMatch(r.cmp, /<table|Higher total stats/, 'a charm has no empty stat table or verdict');
    assert.equal(r.cut.all.split(r.flav).length, 2, 'the flavour line appears once in the details');
    assert.equal(r.sword.all.split(r.swordFlav).length - 1 <= 1, true, 'flavour once for an ordinary weapon too');
    assert.ok(!r.cut.info.includes(r.fx), 'the effect is not repeated below the comparison');
    assert.match(r.cut.info, /weapon, Melee/); assert.match(r.cut.info, /Worth 1,200 coins/);
    assert.deepEqual(errors, []);
    console.log(`item-lines: ${r.n} items: kind, own line once, short lines, worth in words, gear details without repeats; ok`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
