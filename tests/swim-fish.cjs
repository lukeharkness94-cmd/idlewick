/* The fish in the water (js/hand_swim_1.js, owner 26 Dec 2026: true size): every fish has a drawing of its own at its real
   length beside the hero, no two the same; in the scene its mouth is at the hook when it is caught and it stays in the
   picture, on a desktop and on a laptop. */
const assert = require('node:assert/strict'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const art = await p.evaluate(() => { const A = DQ.pixelArt, Q = DQ; return Q.data.NODES.fish.map(n => { const z = A.SWIM[n.id]; if (!z) return { id: n.id }; const g = z.G(); let a = 1e9, c = -1; g.d.forEach((v, i) => { if (v) { a = Math.min(a, i % g.w); c = Math.max(c, i % g.w); } }); return { id: n.id, w: c - a + 1, want: Q.realSize('fish', n.id).l * 93 / Q.REAL_SIZE.HERO_H, shape: g.d.map(v => (v ? 1 : 0)).join('') + g.w }; }); });
    assert.equal(art.length, 30);
    for (const f of art) { assert.ok(f.w, f.id + ' has a drawing for the water'); if (f.want >= 19) assert.ok(Math.abs(f.w - f.want) <= Math.max(2, f.want * .05), `${f.id} is ${f.w} px long, ${f.want.toFixed(1)} for its real length`); else assert.ok(f.w >= f.want && f.w <= 20, `${f.id}, a small one, is ${f.w} px`); }
    assert.equal(new Set(art.map(f => f.shape)).size, art.length, 'no two fish share a shape');
    const by = [...art].sort((x, y) => x.want - y.want); for (let i = 1; i < by.length; i++) assert.ok(by[i].w >= by[i - 1].w - 3, `${by[i].id} looks no smaller than ${by[i - 1].id}`);
    await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; S.settings.notify = false; S.tut.hidden = true; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, unlocked: true, boss: false }; for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[99]; } for (let i = 0; i < 9; i++) Q.closeModal(); });
    for (const [w, h] of [[1920, 1080], [1440, 900]]) { await p.setViewportSize({ width: w, height: h });
      for (const id of ['minnow', 'trout', 'anglerfish', 'tuna', 'swordfish', 'shark']) {
        /* held at fixed moments of one cast (rig.freeze), so a slow machine changes nothing */
        const r = await p.evaluate(async id => { const Q = DQ, rig = Q.workRig, out = { low: -1e9 }; Q.stopAct(true); Q.ui.taskChoice.fishing = id; Q.go('fishing'); Q.startAct('fish', id, { quiet: true }); Q.ui.render(true);
          const frame = () => new Promise(requestAnimationFrame), g0 = () => document.querySelector('.activity-scene.fish .scene-target');
          for (let i = 0; i < 600 && !(rig.live && rig.live.act.id === id && rig.live.catchSprite); i++) await frame();
          for (const t of [.05, .2, .35, .5, .65, .78, .85, .9, .98]) { rig.freeze = t; await frame(); await frame(); g0().getAnimations().forEach(a => a.finish && a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity && a.finish()); /* a glide between two moments is let finish */ const sc = document.querySelector('.activity-scene.fish'), g = sc.querySelector('.scene-target'), im = g.querySelector('img'), s = sc.getBoundingClientRect(), z = s.width / sc.offsetWidth, q = im.getBoundingClientRect();
            out.w = q.width / z; out.low = Math.max(out.low, (q.bottom - s.bottom) / z);
            if (g.dataset.hooked === 'yes') { const m = g.style.transform.match(/50% ([+-]) (\d+)px/); out.mouth = (q.left - s.left) / z - sc.offsetWidth / 2; out.top = Math.min(out.top ?? 1e9, (q.top - s.top) / z); out.hook = (m[1] === '-' ? -m[2] : +m[2]) - g.dataset.reach; } }
          rig.freeze = null; return out; }, id);
        assert.ok(r.mouth != null, `${id} is caught at ${w}`); assert.ok(Math.abs(r.w - art.find(f => f.id === id).w) <= 8, `${id} is shown at its drawn size: ${r.w}`);
        assert.ok(Math.abs(r.mouth - r.hook) <= 6, `${id}'s mouth is at the hook at ${w}: ${r.mouth.toFixed(0)} and ${r.hook}`); assert.ok(r.low <= 1 && r.top >= 0, `${id} stays in the picture at ${w}: ${JSON.stringify(r)}`);
      } }
    assert.deepEqual(errs, []); console.log('swim fish OK');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
