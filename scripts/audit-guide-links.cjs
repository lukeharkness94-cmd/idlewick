#!/usr/bin/env node
/* Field guide links audit (owner, 6 Dec 2026: "in the field guide, on a chicken it still says 'fight it' and takes you
   to the combat even though a chicken isn't something to fight anymore. Run an audit of the field guide and check all
   the links take you to the right place").

   Every topic and every entry of the field guide is enumerated on a well-travelled test hero (every skill at 60, every
   town visited, a boat, seeds). For each entry it checks:
     - the route (DQ.guideRoute) goes to the page where that kind of thing is done: hunting-ground animals to Hunting,
       creatures to Combat, mythical beasts to Beastmastery's Capture, livestock and crops to the farm, recipes to their
       skill's page (Herbalism's to the Brewery), fish/trees/ore/marks to their skill, voyages to Sailing, trap lines to
       Hunting's Fieldwork, drills to their style, courses to Athleticism;
     - its label says what it does ("Hunt it", "Fight it", "Catch it" or "Go there");
     - a creature's full page (UI.openGuide) never offers "Fight it" or "Prepare for it" for a hunting animal, and offers
       "Hunt it" instead;
     - following the route really lands there: the view is the expected page and the entry itself is the selected
       choice on it (the selected task's action button, the seed, the livestock row, the potion's Brew button).
   Following a route renders a page, so by default three entries per topic are followed (first, middle, last);
   ALL=1 follows every entry (several minutes).

   Usage: node scripts/audit-guide-links.cjs            (needs a preview: IDLEWICK_URL, default http://127.0.0.1:8765/)
          ALL=1 node scripts/audit-guide-links.cjs
   Also used by tests/guide-links.cjs. Exit code 1 when any entry is wrong. */
const { chromium } = require('playwright');

const setup = async p => {
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
  await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data;
    for (const k of Object.keys(D.SK)) { S.unlocked[k] = true; S.xp[k] = D.XPF[60]; }
    for (const t of D.TOWNS) { S.towns[t.id] = S.towns[t.id] || {}; S.towns[t.id].visited = true; S.towns[t.id].unlocked = true; }
    if (D.ITEMS.boat_skiff) DQ.give('boat_skiff', 1);
    for (const c of D.CROPS.slice(0, 4)) DQ.give('seed_' + c.id, 3);
    /* meet the first creature and the first animal so named entries are covered too */
    const mon = D.MONLIST.find(m => m.town === 'willowbrook' && !m.hl && !m.boss && !m.mini); if (mon) S.beast.kills[mon.id] = 1;
    S.beast.kills.chicken = 1; });
};

/* the whole audit, run in the page: route descriptors for every entry, then a followed sample */
const audit = async (p, { all = false } = {}) => p.evaluate(async all => {
  const D = DQ.data, UI = DQ.ui, out = [], bad = [];
  const NODE_SK = { fish: 'fishing', wood: 'woodcutting', mine: 'mining', thieve: 'thieving' };
  const expectPage = (kind, key) => {
    if (kind === 'creature') return D.MON[key].hl ? 'hunting' : 'combat';
    if (NODE_SK[kind]) return D.SK[NODE_SK[kind]].page;
    if (kind === 'recipe') { const sk = D.RECIPES[key].skill; return D.SK[sk].page || sk; }
    return { crop: 'farming', animal: 'farming', brew: 'brewery', sail: 'sailing', train: 'hunting', capture: 'beastmastery', course: 'athletics' }[kind] || (kind === 'drill' ? String(key).split(':')[0] : null);
  };
  const expectLabel = (kind, key) => kind === 'creature' ? (D.MON[key].hl ? 'Hunt it' : 'Fight it') : kind === 'capture' ? 'Catch it' : 'Go there';
  const wait = () => new Promise(r => setTimeout(r, 30));
  /* is the entry the selected thing on the page we landed on? */
  const selected = (kind, key, r) => {
    const q = s => document.querySelector(s), cssId = CSS.escape(key);
    if (kind === 'creature' && r.page === 'hunting') return !!q(`#view [data-do="act"][data-a="hunt"][data-b="${cssId}"]`);
    if (kind === 'creature') return UI.taskChoice.combat === key;
    /* a crop you hold seeds for is the chosen seed; one you don't is shown as the farm's route target */
    if (kind === 'crop') return !!q(`#view .seed-choice.on[data-a="${cssId}"]`) || !!q(`#view [data-farm-target="${cssId}"]`);
    if (kind === 'animal') { const row = q(`#view #buy-${cssId}`); return !!row && !row.hidden && !row.closest('[hidden]'); }
    if (kind === 'brew') return !!q(`#view [data-do="brew"][data-a="${cssId}"]`);
    /* Exploration has one row a town (24 Dec 2026): a walk round a town you haven't charted lands on that town's chart, which comes first */
    const x = kind === 'recipe' && D.RECIPES[key], town = x && x.skill === 'exploration' && !x.long && (x.walk || x.town);
    if (town && !DQ.surveyKnown(town)) return !!q(`#view [data-do="act"][data-b="survey_${CSS.escape(town)}"]`);
    return !!q(`#view [data-do="act"][data-b="${cssId}"]`);
  };
  const T = DQ.guideTopics();
  for (const t of T) {
    /* only what the page offers a button for: every creature, and the material entries that are open (a locked one
       shows only its requirement) */
    const items = t.items(), live = items.filter(e => e.kind === 'creature' || !e.locked);
    const pick = all ? live : [...new Set([live[0], live[Math.floor(live.length / 2)], live[live.length - 1], live.find(e => e.kind === 'creature' && !e.known)].filter(Boolean))];
    for (const e of items) {
      const r = DQ.guideRoute(e.kind, e.key), want = expectPage(e.kind, e.key), row = { topic: t.id, key: e.key, kind: e.kind, name: e.name, page: r && r.page, want, label: r && r.label };
      const why = [];
      if (!r) why.push('no route');
      else { if (r.page !== want) why.push(`route goes to ${r.page}, should be ${want}`); if (r.label !== expectLabel(e.kind, e.key)) why.push(`label "${r.label}", should be "${expectLabel(e.kind, e.key)}"`); }
      /* the creature's full page */
      if (e.kind === 'creature') {
        const m = D.MON[e.key], here = DQ.S.town; DQ.S.town = m.town;
        UI.openGuide(e.key); const labels = [...document.querySelectorAll('.modal .actions button, .modal footer button, .modal button')].map(b => b.textContent.trim());
        DQ.closeModal(); DQ.S.town = here;
        row.full = labels.filter(l => /it$/.test(l));
        if (m.hl && labels.some(l => /^(Fight it|Prepare for it)$/.test(l))) why.push('full page offers a fight for a hunting animal');
        if (m.hl && !labels.includes('Hunt it')) why.push('full page has no Hunt it');
        if (!m.hl && !labels.includes('Fight it')) why.push('full page has no Fight it in its own town');
        /* a creature you fight is somewhere to fight it: one of its town's combat areas, or a boss/mini-boss challenge */
        if (!m.hl && !m.boss && !m.mini && D.AREAS && !(D.AREAS[m.town] || []).some(a => !a.hunt && (a.monsters || []).some(x => x.id === m.id))) why.push(`not in any ${m.town} combat area`);
        /* a locked (never met) animal stays unnamed in the album */
        if (m.hl && !(DQ.S.beast.kills[m.id] > 0) && e.name !== '???') why.push('unmet animal is named');
      }
      if (r && pick.includes(e)) {
        const here = DQ.S.town; if (e.kind === 'creature' && !D.MON[e.key].hl) DQ.S.town = D.MON[e.key].town;
        try { r.go(); } catch (err) { why.push('route threw: ' + err.message); }
        for (let i = 0; i < 50 && !(UI.view === want && selected(e.kind, e.key, r)); i++) await wait();   /* pages draw after a short delay */
        row.view = UI.view; row.followed = true;
        if (UI.view !== want) why.push(`landed on ${UI.view}, should be ${want}`);
        else if (!selected(e.kind, e.key, r)) why.push('landed on the page but the entry is not selected');
        DQ.S.town = here;
      }
      row.ok = !why.length; row.why = why; out.push(row); if (why.length) bad.push(row);
    }
  }
  DQ.go('bestiary');
  return { n: out.length, followed: out.filter(r => r.followed).length, topics: T.map(t => t.id), bad, rows: out.map(r => ({ topic: r.topic, key: r.key, page: r.page, label: r.label })) };
}, all);

module.exports = { setup, audit };

if (require.main === module) (async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', e => errors.push(e.message));
    await setup(p);
    const r = await audit(p, { all: !!process.env.ALL });
    const byTopic = {}; for (const x of r.rows) { const k = `${x.topic} → ${x.page} (${x.label})`; byTopic[k] = (byTopic[k] || 0) + 1; }
    for (const [k, n] of Object.entries(byTopic)) console.log(`${String(n).padStart(4)}  ${k}`);
    console.log(`\n${r.n} entries in ${r.topics.length} topics; ${r.followed} routes followed into their page.`);
    if (r.bad.length) { console.log(`\n${r.bad.length} wrong:`); for (const x of r.bad) console.log(`  ${x.topic} ${x.key} (${x.name}): ${x.why.join('; ')}`); }
    else console.log('Every entry routes to the right place.');
    if (errors.length) console.log('page errors:', errors.slice(0, 5));
    process.exitCode = r.bad.length || errors.length ? 1 : 0;
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
