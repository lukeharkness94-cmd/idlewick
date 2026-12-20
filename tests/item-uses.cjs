/* Every item has a use (owner, 29 Nov 2026: "I want no item in this game to not be useable in at least one way").
   In the real page, every item in DQ.data.ITEMS must be worn, eaten, drunk, planted, opened or hatched, or appear as an
   input somewhere: a recipe, a building, furniture, a restoration, a study, a quest objective, a capture tool or bait, a
   lure, a boat or trap a skill uses. A new item without a use fails here. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.waitForFunction(() => window.DQ && DQ.data && DQ.data.ITEMS);
    const r = await p.evaluate(() => { const D = DQ.data, used = new Set();
      for (const rec of Object.values(D.RECIPES)) for (const k of Object.keys(rec.in || {})) used.add(k);
      /* the tables that take items from the player (costs, deliveries, requirements, lures, bait, tools a skill spends);
         drop tables, shops and gathering spots are sources, not uses */
      const USES = ['ROOMS', 'FURN', 'BUILD', 'PROJECTS', 'QUESTS', 'QM', 'WINGS', 'CAPTURE_TOOLS', 'CAPTURE_BAIT', 'FIELD_TRAPS', 'BEAST_TRAPS', 'HUNT_LURE', 'HUNT_LURES', 'BOATS', 'MASTERY_GUILDS', 'SMITH_GEAR', 'TOOL_UPGRADES', 'SKILL_COMMISSIONS', 'DEPTH_RARE', 'DEPTH_USES', 'SUBSTITUTE'];
      const seen = new Set(), walk = (o, depth) => { if (!o || depth > 7 || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
        for (const [k, v] of Object.entries(o)) { if (D.ITEMS[k] && typeof v === 'number') used.add(k); if (typeof v === 'string' && D.ITEMS[v]) used.add(v); walk(v, depth + 1); } };
      for (const k of USES) walk(D[k], 0);
      for (const q of D.QUESTS || []) for (const o of q.obj || []) if (o.key) used.add(o.key);
      const self = (id, it) => it.slot || it.type === 'tool' || it.toolSkill || it.heal > 0 || it.drink || /^seed_/.test(id) || (it.type === 'container' && DQ.opensFrom && DQ.opensFrom(id)) || /egg/.test(id) || it.unique || it.relic || it.charm;
      return Object.entries(D.ITEMS).filter(([id, it]) => !used.has(id) && !self(id, it)).map(([id, it]) => `${id} (${it.name})`); });
    assert.deepEqual(r, [], 'items with no use but selling');
    assert.deepEqual(errors, []);
    console.log('PASS item uses: every item is worn, eaten, planted, opened, hatched or used as an input somewhere');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
