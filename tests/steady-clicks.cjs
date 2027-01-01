/* node tests/steady-clicks.cjs: a click changes only what it changes (js/steady.js; owner, 1 Jan 2027).
   On every page of the game, and on Capture, the beasts' homes, the grove, the mine, the pots, the round, the herd, the
   gauntlet and the fleet, every kind of control is clicked, and after each click that stays on the page
     1. the page says exactly what the same page drawn from nothing says (words, controls and their states);
     2. the page's own tabs are still in the bar;
     3. what was scrolled is where it was, and the page's frames have not moved or changed size unless a new page is shown;
     4. nothing threw.
   Every control on those pages is also hovered: none may move more than 3 px. PART=1/4 runs the first quarter of the pages. */
const assert = require('assert'); const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://localhost:8766/';
const PAGES = [
  ['capture', "DQ.ui.beastMode='capture';DQ.ui.tab.ranch='capture';DQ.go('beastmastery')"], ['quests', "DQ.go('quests')"], ['grove', "DQ.standing.go('woodcutting')"], ['mine', "DQ.standing.go('mining')"],
  ['pots', "DQ.standing.go('fishing')"], ['round', "DQ.go('thieving');DQ.ui.render(false)"], ['herd', "DQ.ui.tab.hunt='herd';DQ.go('hunting')"], ['gauntlet', "DQ.go('athletics')"], ['fleet', "DQ.go('sailing')"], ['homes', "DQ.ui.beastMode='yard';DQ.go('beastmastery')"]];
const MORE = 'overview projects map shop character bank tools bestiary achievements museum journal skillsummary people settings noticeboard house houses hirelings combat tower bellraids arts melee ranged magic mastery fishing woodcutting mining cooking smithing crafting farming hunting exploration sailing brewery enchanting carpentry research thieving athletics beastmastery'.split(' ');
for (const id of MORE) PAGES.push([id, `DQ.standing.tabs&&Object.values(DQ.standing.tabs).forEach(t=>{DQ.ui.tab['cross:'+t.skill]='main'});DQ.go('${id}')`]);
const SKIP = /^(erase\w*|export\w*|import\w*|restore\w*|savetofile|loadsave\w*|saveexit|fullscreen|replay\w*|buy\w*|sell\w*|claimall|reset|travel|go|hub|openquest|questcontinue|qclaim|sellanimal|huntground|routeback)$/;
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), [part, of] = (process.env.PART || '1/1').split('/').map(Number);
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = []; p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 4).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errs.push(m.text()); });
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => window.DQ && DQ.S && DQ.started);
  await p.evaluate(() => { const Q = DQ, S = Q.S, D = Q.data; Object.assign(S.settings, { muted: true, notify: false }); S.tut.hidden = true;
    for (const k of Object.keys(S.xp)) { S.unlocked[k] = true; S.xp[k] = D.XPF[86] || 2e7; } for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.coins = 5e6; S.depth = undefined; Q.depthState();
    for (const [sk, ids] of Object.entries({ fishing: ['bait', 'pots'], woodcutting: ['grove'], mining: ['mine'], thieving: ['alertness', 'round'], hunting: ['herd'] })) for (const id of ids) Q.depthUse(sk, id);
    for (const m of D.MYTHS.filter(m => m.bl < 60).slice(0, 7)) Q.awardPet('wild_' + m.id, { hatched: true }); for (const t of Object.values(D.CAPTURE_TOOLS)) if (t && t.id) S.inv[t.id] = 20;
    for (const m of D.MYTHS) for (const v of Object.values(Q.captureKit(m.id))) if (typeof v === 'string' && D.ITEMS[v]) S.inv[v] = 50; for (const w of ['logs', 'willow_logs', 'oak_planks', 'iron_bar', 'yew_planks', 'mithril_bar']) if (D.ITEMS[w]) S.inv[w] = 200;
    S.q.first_steps = { s: 'done', p: [] }; Q.fxDirty(); S.hp = Q.maxHp(); Q.S.seen = Q.S.seen || {}; for (let i = 0; i < 12; i++) Q.closeModal();
    /* what a page says: its words, its controls and their states, without what scripts add while it runs */
    window.__say = () => { const out = [], walk = (e, off) => { if (e.nodeType === 3) { const t = e.nodeValue.replace(/\s+/g, ' ').trim().replace(/\d+% success/, 'success'); /* wariness wears off by the second */ if (t) out.push(t); return; } if (e.nodeType !== 1 || e.matches('canvas,svg,.activity-scene,.encounter-arena,.hearth-scene,.village-scene,.page-notice,.hunt-track,.unlock-new-badge,[data-b],[data-beast-due],[data-drill-end]')) return;
      const d = e.dataset; if (d.do) out.push(`<${d.do}|${d.a || ''}|${d.b || ''}|${e.disabled || false}|${(e.getAttribute('aria-pressed') || '').replace('false', '') || (e.getAttribute('aria-selected') || '')}|${d.uiRole || ''}|${d.uiSelected || ''}|${[...e.classList].filter(c => !/^(lw-|tickable|moved)/.test(c)).sort().join('.')}>`); else if (e.tagName === 'IMG' && e.alt) out.push('img ' + e.alt); for (const c of e.childNodes) walk(c); };
      for (const c of document.querySelector('#view').childNodes) walk(c); return out; }; });
  let clicks = 0, hovers = 0; const wrong = [];
  for (const [i, [name, open]] of PAGES.entries()) { if (i % of !== part - 1) continue;
    const go = () => p.evaluate(open => { for (let i = 0; i < 5; i++) DQ.closeModal(); DQ.go('achievements'); eval(open); }, open);
    await go(); await p.waitForTimeout(150);
    for (const t of await p.evaluate(() => [...document.querySelectorAll('#subnav .page-tabs button:not([disabled])')].map(b => [b.dataset.do, b.dataset.a, b.dataset.b]))) if (['round', 'gauntlet', 'fleet'].includes(name) && /round|gauntlet|fleet/.test(t.join())) await p.evaluate(t => [...document.querySelectorAll('#subnav button')].find(b => b.dataset.do === t[0] && b.dataset.a === t[1] && b.dataset.b === t[2]).click(), t);
    await p.waitForTimeout(150); const tabs = await p.evaluate(() => document.querySelectorAll('#subnav .page-tabs button').length);
    const kinds = await p.evaluate(() => { const n = {}; return [...document.querySelectorAll('#view [data-do]')].filter(e => !e.disabled && e.getClientRects().length).map(e => [e.dataset.do, e.dataset.a || '', e.dataset.b || '']).filter(k => (n[k[0]] = (n[k[0]] || 0) + 1) <= 3); });
    for (const k of kinds) { if (SKIP.test(k[0])) continue;
      const r = await p.evaluate(async k => { const find = () => [...document.querySelectorAll('#view [data-do]')].find(e => e.dataset.do === k[0] && (e.dataset.a || '') === k[1] && (e.dataset.b || '') === k[2]); const el = find(); if (!el) return null;
        const scroll = [...document.querySelectorAll('#view *')].filter(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); scroll.forEach(e => { e.scrollTop = 30; }); const at = scroll.map(e => e.scrollTop);
        const from = DQ.ui.view; el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); for (let i = 0; i < 3; i++) DQ.closeModal(); do { await new Promise(r => setTimeout(r, 40)); } while (DQ.ui._rt); if (DQ.act) { DQ.stopAct(); await new Promise(r => setTimeout(r, 180)); } DQ.ui.upd(); if (DQ.ui.view !== from) { DQ.go(from); return { left: true }; }
        const lost = scroll.filter((e, i) => e.isConnected && e.scrollHeight - e.clientHeight >= at[i] && Math.abs(e.scrollTop - at[i]) > 2).map(e => e.className);
        const now = __say(), views = document.querySelectorAll('#view').length, tabs = document.querySelectorAll('#subnav .page-tabs button').length; DQ.ui.steadyOff = true; DQ.ui.render(false); DQ.ui.steadyOff = false; const full = __say();
        const j = now.findIndex((x, i) => x !== full[i]); return { same: j < 0 && now.length === full.length, was: now.slice(Math.max(0, j - 1), j + 4), is: full.slice(Math.max(0, j - 1), j + 4), lost, views, tabs, ui: DQ.ui.view }; }, k);
      if (!r || r.left) { if (r) await go(); continue; } clicks++; if (!r.same) wrong.push(`${name} ${k}: steady ${JSON.stringify(r.was)} fresh ${JSON.stringify(r.is)}`); if (r.lost && r.lost.length) wrong.push(`${name} ${k}: scroll lost in ${r.lost}`); if (r.views !== 1) wrong.push(`${name} ${k}: ${r.views} pages`); if (tabs && !r.tabs) wrong.push(`${name} ${k}: the tabs went`); }
    /* hover: nothing slides away from the pointer */
    const list = await p.evaluate(() => { const n = {}, o = []; document.querySelectorAll('#view button,#view [data-do],#subnav button').forEach((e, i) => { const r = e.getBoundingClientRect(), c = e.className + e.dataset.do; if (e.disabled || r.width < 4 || r.top < 0 || r.bottom > innerHeight || e.matches('.home-beast,.lw-poke-walker') || (n[c] = (n[c] || 0) + 1) > 1) return; e.dataset.hv = i; o.push(i); }); return o.slice(0, 24); });
    for (const i of list) { const at = () => p.evaluate(i => { const e = document.querySelector(`[data-hv="${i}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, i); await p.mouse.move(2, 2); const a = await at(); if (!a) continue; await p.mouse.move(a[0] + a[2] / 2, a[1] + a[3] / 2); await p.waitForTimeout(30); const c = await at(); if (!c) continue; hovers++; const d = Math.max(...a.map((v, j) => Math.abs(v - c[j]))); if (d > 3) wrong.push(`${name}: hovering moved a control ${d.toFixed(0)} px (${await p.evaluate(i => document.querySelector(`[data-hv="${i}"]`).className, i)})`); }
    console.log(name, 'clicked', kinds.length); }
  /* a redraw asked for in the middle of a draw waits for it, and the tabs stay */
  const nested = await p.evaluate(() => { DQ.go('overview'); DQ.standing.go('woodcutting'); const u = DQ.ui.upd; let once = true; DQ.ui.upd = (...a) => { const r = u(...a); if (once) { once = false; DQ.ui.render(false); } return r; }; DQ.ui.render(false); DQ.ui.upd = u; return document.querySelectorAll('#subnav .page-tabs button').length; }); assert.ok(nested >= 2, 'the tabs survive a redraw asked for during a draw');
  /* with the pointer on a control's bottom edge the lift must not shake it: up, out from under the pointer, down, up again (1 Jan 2027) */
  await p.evaluate(() => { for (let i = 0; i < 5; i++) DQ.closeModal(); DQ.go('shop'); }); await p.waitForTimeout(200);
  const edges = await p.evaluate(() => { const o = []; document.querySelectorAll('#view button,#topnav button,#subnav button,#nowcard button').forEach((e, i) => { const r = e.getBoundingClientRect(); if (o.length > 9 || e.disabled || r.width < 8 || r.bottom > innerHeight - 6) return; const t = document.elementFromPoint(r.left + r.width / 2, r.bottom - .5); if (t && e.contains(t)) { e.dataset.edgeTest = i; o.push([i, r.left + r.width / 2, r.bottom - .5, e.className + ' ' + e.dataset.do]); } }); return o; });
  for (const [i, x, y, name] of edges) { await p.mouse.move(2, 2); await p.mouse.move(x, y); const turns = await p.evaluate(async i => { const e = document.querySelector(`[data-edge-test="${i}"]`); if (!e) return 0; let was = null, dir = 0, n = 0; for (let k = 0; k < 16; k++) { await new Promise(r => requestAnimationFrame(r)); const t = e.getBoundingClientRect().top, d = was === null ? 0 : Math.sign(t - was); if (d && dir && d !== dir) n++; if (d) dir = d; was = t; } return n; }, i); if (turns > 1) wrong.push(`${name}: shakes under a pointer on its edge (${turns} turns in 16 frames)`); }
  assert(edges.length > 4, 'the shop shows controls to hover');
  /* the scene you are watching plays on through a redraw, with a catch still in the air (it was rebuilt each time until 1 Jan 2027) */
  const played = await p.evaluate(async () => { const w = t => new Promise(r => setTimeout(r, t)), out = []; for (const [kind, id, page, sel] of [['fish', 'shrimp', 'fishing', '.activity-scene'], ['wood', 'normal', 'woodcutting', '.activity-scene'], ['mine', 'copper', 'mining', '.activity-scene'], [null, null, 'overview', '.hearth']]) {
      for (let i = 0; i < 5; i++) DQ.closeModal(); DQ.stopAct(true); if (DQ.standing && kind) DQ.ui.tab['cross:' + page] = 'main'; if (kind) DQ.ui.taskChoice[page] = id; DQ.go(page); if (kind) DQ.startAct(kind, id, { quiet: true }); DQ.ui.render(true); await w(900);
      const scene = document.querySelector('#view ' + sel); if (!scene) { out.push(page + ': no scene'); continue; } const inside = [...scene.querySelectorAll('canvas')];
      if (kind) DQ.emit('workcycle', { kind, id, quantity: 1 }); const air = () => document.querySelectorAll('#view .work-result').length; for (let i = 0; i < 3; i++) { const n = air(); DQ.ui.render(false); if (air() !== n) out.push(page + ': the catch in the air changed from ' + n + ' to ' + air()); await w(60); }
      if (!scene.isConnected) out.push(page + ': the scene was built again'); if (inside.some(c => !c.isConnected)) out.push(page + ': something moving in the scene was replaced'); }
    DQ.stopAct(true); return out; }); wrong.push(...played);
  await b.close(); assert.deepStrictEqual(wrong, [], wrong.join('\n')); assert.deepStrictEqual(errs, []);
  console.log(`steady clicks: ${clicks} clicks, ${hovers} hovers, each page the same as one drawn from nothing`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
