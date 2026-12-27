/* node tests/shape-rule.cjs: the frame rule (owner, 7 Dec 2026: the Open journal, AGENTS.md section 2; replaces the
   29 Nov storybook shapes, which replaced the 28 Nov bevelled pixel frames). Controls are 8px with one ink line;
   navigation (rail rows, top-bar places, tabs) has no chrome. Checked on every page, in a fight and in the common
   pop-ups, in the dark theme at 1440 x 900. Needs the preview server.
   S1  anything you can click (button, [data-do], [role=button], [role=tab], [role=switch], a[href], text fields) wider
       than 20px has the rounded corner (--r-act, 8px, all four corners), no CSS outline and no border lines, and carries
       its frame: an inked ring (primary and choice tiers) or an inset outline (secondary); a disabled control may sit
       flat. Navigation (NAV and the oak sub-tab strips) has no chrome and no frame, but the same 8px corners
   S2  only panels are framed (.panel, the rail, the top bar, the tooltip card, the oak strips, the page ribbon and the
       slot cells framed by rarity: a rim drawn with box-shadow); anything else you
       can't click (labels, chips, badges, counts, tags) draws no line round itself: no border on three or more sides,
       no outline, no box-shadow ring; the same for ::before and ::after
   S3  inside a control, the control's frame is the only line: no ring round a dot, frame round a portrait or dashed
       label inside it
   S4  no square corners in the interface (owner, 7 Dec 2026: "I don't want 90 degree corners on ANYTHING", the
       interface only): every visible box with a fill, a ring or two borders that meet, and every scene picture, is
       rounded at least 4px (or half its short side when that is smaller). Sprites (img, canvas, svg, the 16px icons,
       the Stop button's square glyph) stay as drawn; a layer the size of the window has no corner to show
   ALLOW lists the few genuine exceptions; keep it short and say why.
   VERBOSE=1 prints every offender; PAGES=a,b limits the pages. */
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
/* Exceptions (selectors matched with Element.closest):
   - .site-spot / .tc-room / svg: hotspots drawn on the pixel scenes (Village town scene, the tower cutaway, the SVG map);
     they glow or tint when chosen instead of floating, so the art stays as drawn
   - #av-foe in the combat stage: the creature itself is the hotspot; a box round it would frame the fight
   - .work-atmosphere / .tower-cutaway / .combat-projectile: drawn scene art and
     effects, whose dark edges are the pixel-art outline, not a frame
   Text fields count as clickable: they take the same 8px outlined shape. */
/* - .sk-goal: the skill detail's "Next · Lv N" chip is a flat label you can click to track the perk (7 Dec 2026, 2046d09:
     "the Next chip is a flat label"); it showed on no fixture page until Carpentry's next unlock became a perk (13 Dec 2026) */
/* the approved Project Tracker (owner, 14 Dec 2026) draws these to its own reference sheet (css/project_tracker.css):
   6px flat list controls, muted locked rows, the Now card's ring and the skill progress and Uses cards */
/* - .skill-route: source and return navigation is shadowed skill art with its destination's label, no frame (approved
     visual rollout, 16 Dec 2026; css/control_language.css, its first section)
   - .need-link: a requirement's own name is its route, read inline in its row (owner, 18 Dec 2026; js/needs.js)
   - .ys-hit: the ship screen's parts are hotspots on the drawn ship that glow when picked (owner, 20 Dec 2026) */
const ALLOW_CLICK = ['.site-spot', '.tc-room', '.hearth-spot', 'svg', '.encounter-arena #av-foe', '.task-summary .sk-goal', '.rw-search', '.rw-skillname', '.lr-flow .illustrated-card.locked', '.rw-uses', '.skill-route', '.need-link', '.ys-hit'];
/* - .bar: progress bars are drawn pixel GUI pieces (a trough with brass end caps, owner's reference GUI, 28 Nov 2026) */
const ALLOW_FLAT = ['.bar', 'svg', '.tc-room', '.work-atmosphere', '.tower-cutaway', '.combat-projectile', '#title', '#nowcard .now', '.rw-progress', '.rw-uses'];
/* the menus you navigate with keep their outline (css/hearthside.css lists the same) */
const NAV = '#topnav .tnav,#pagebar button,#pagebar [data-do],#combatnav button,#combatnav [data-do],#skilldock .dk,#dock .dk,.cg-tile,#hud .iconb,[role=tab],.tab,.stab,[data-do=hub],[data-do=shopcategory],[data-do=shoptab],[data-do=settingsgroup],[data-do=estatesection],[data-do=toolfamily]';
const problems = [];
/* panels carry the pixel frame (a rim and bevel in box-shadow) */
/* the tooltip is a parchment card in its own dark rim, framed like a panel (Materials by role, 28 Nov 2026) */
/* Open journal (7 Dec 2026): the oak sub-tab strips and #pagebar are frame, the page title wears the leather ribbon, the
   hunting tiers sit on a desk strip, and slot cells are framed by the item's rarity */
const FRAMED = '.panel,.sidebar,#hud,#tip,#pagebar,.page-ribbon,.um-ribbon,' + /* the big moments wear the pages' slate ribbon (owner, 22 Dec 2026: all slate, boss red) */
  '.style-page-tabs,.cross-tabs,.hunt-mode-tabs,.ranch-tabs,.sail-tabs,.thief-tabs,.hunt-tiers,.slot,.eq,.need-tile,.ingredient,.qrv-tile,' +
  /* things you read are cream cards in an ink outline */
  '.journal-reading,.detail-info,.help-read,.guide-ladder,' +
  /* the fighter's edge drawer (16 Dec 2026) is a panel over the stage */
  '.combat-targets';
/* later approved pieces drawn with their own one-line border, checked inside as usual: the persistent quest row
   (16 Dec 2026), Scholarship's active-slot desk (16 Dec 2026), the inline first-visit guide (18 Dec 2026) and the ship
   screen's slipway and part card, drawn like the forge's (owner, 20 Dec 2026) */
const OWN_FRAME = '#quest-strip,.study-slots,.fv-tip,.yard-slip,.yard-picker';
/* the rail's Now card buttons are rail rows: they sit on the oak frame without chrome */
const STRIP = '.now-go,.now-plan,.now-stop,.style-page-tabs>.btn,.cross-tabs>.btn,.hunt-mode-tabs>.btn,.ranch-tabs>.btn,.sail-tabs>.btn,.thief-tabs>.btn';

const MODALS = {
  unlock: () => { localStorage.setItem('idlewick.reveals', '1'); const n = DQ.S.settings.notify; DQ.S.settings.notify = true; DQ.S.playtime = 10 * 60000; DQ.go('sailing'); DQ.ui.render(true); DQ.notify({ kind: 'unlock', key: 'unlock:sailing', title: 'Sailing unlocked', text: 'Boats await.' }); DQ.S.settings.notify = n; localStorage.removeItem('idlewick.reveals'); },
  item: () => DQ.ui.DO.showitem('bread'),
  help: () => { DQ.go('mining'); DQ.ui.render(true); DQ.ui.DO.pagehelp(); },
  bell: () => DQ.openBell(),
  event: () => { DQ.worldInput && DQ.worldInput(); DQ.worldFire(null); },
  story: () => DQ.openStory('story_willowbrook'),
  welcome: () => { const Q = DQ; Q.startAct('fish', 'shrimp', { quiet: true }); const sum = Q.simulate(3600e3, 3600e3, { report: true }); Q.emit('welcome', sum, 3600e3); },
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const errs = [];
  try {
    for (const theme of ['dark']) {
      const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
      p.on('pageerror', e => errs.push(e.message));
      await p.goto(URL);
      await p.locator('#t-new').click(); await p.locator('#cr-go').click();
      await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
      await p.evaluate(t => {
        for (let i = 0; i < 12; i++) DQ.closeModal();
        const S = DQ.S, D = DQ.data; S.settings.notify = false; S.settings.storyScenes = false; S.tut.prepareCombat = false; DQ.paused = true;
        for (const s of D.SKILLS) { S.unlocked[s.id] = true; S.xp[s.id] = D.XPF[30]; }
        for (const t of ['willowbrook', 'mossbarrow']) S.towns[t] = Object.assign(S.towns[t] || {}, { visited: true, boss: true });
        Object.assign(S.inv, { log_normal: 40, ore_copper: 20, bar_bronze: 6, trout: 10, bread: 10 });
        S.coins = 30000; DQ.applyTheme();
      }, theme);
      const check = async label => {
        await p.evaluate(() => document.querySelectorAll('#notes > *').forEach(e => e.remove()));
        const out = await p.evaluate(({ AC, AF, NAV, FRAMED, STRIP, OWN_FRAME }) => {
          const R_ACT = getComputedStyle(document.documentElement).getPropertyValue('--r-act').trim() || '3px';
          const CLICK = 'button,[data-do],[role=button],[role=tab],[role=switch],a[href],input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]),textarea';
          const sig = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + [...e.classList].slice(0, 3).map(c => '.' + c).join('');
          const where = e => { const a = e.parentElement && e.parentElement.closest('[id],[class]'); return a ? sig(a) : ''; };
          const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && +cs.opacity > 0.05 && !e.closest('[hidden],[aria-hidden=true]'); };
          const alpha = c => { if (!c || c === 'transparent') return 0; const m = c.match(/\(([^)]+)\)/); if (!m) return 1; const v = m[1].split(/[ ,/]+/).filter(Boolean); const a = c.startsWith('color(') ? v[4] : v[3]; return a === undefined ? 1 : parseFloat(a); };
          const sides = cs => ['Top', 'Right', 'Bottom', 'Left'].filter(s => parseFloat(cs[`border${s}Width`]) > 0.5 && !/none|hidden/.test(cs[`border${s}Style`]) && alpha(cs[`border${s}Color`]) > 0.12).length;
          const ring = cs => cs.boxShadow !== 'none' && cs.boxShadow.split(/,(?![^(]*\))/).some(sh => { const col = (sh.match(/(rgba?|color)\([^)]*\)/) || ['rgb(0,0,0)'])[0]; const n = sh.replace(col, '').match(/-?[\d.]+px/g) || []; const [, , blur = 0, spread = 0] = n.map(parseFloat); return spread >= 0.9 && blur <= 3 && alpha(col) > 0.15; });
          const outline = cs => parseFloat(cs.outlineWidth) >= 1 && cs.outlineStyle !== 'none' && alpha(cs.outlineColor) > 0.12;
          const lined = (cs, w, h) => { const sd = sides(cs), rad = parseFloat(cs.borderTopLeftRadius) || 0, round = /%/.test(cs.borderTopLeftRadius) ? parseFloat(cs.borderTopLeftRadius) >= 40 : rad >= Math.min(w, h) / 2 - 1;
            return [sd >= 3 && 'border', round && sd >= 1 && sd < 3 && 'round border', outline(cs) && 'outline', ring(cs) && 'ring'].filter(Boolean).join('+'); };
          const r = { click: [], flat: [], inner: [], square: [] };
          /* S4: a box the eye reads as a box (fill, ring, two borders meeting) or a scene picture */
          for (const e of document.querySelectorAll('body *:not(script):not(style)')) {
            if (!vis(e) || e.closest('svg')) continue;
            const scene = e.matches('img.scene,img.pxscene');
            if (!scene && (e.matches('img,canvas,i.ic,.pxi,.stop-sq') || AC.some(s => e.closest(s)) || e.closest('.tower-cutaway,.tc-interior'))) continue; /* the tower cutaway is drawn scene art */
            const box = e.getBoundingClientRect(); if (box.width < 4 || box.height < 4 || (box.width >= innerWidth - 2 && box.height >= innerHeight - 2)) continue;
            const cs = getComputedStyle(e);
            const fill = alpha(cs.backgroundColor) > 0.05 || cs.backgroundImage !== 'none';
            const side = k => parseFloat(cs[`border${k}Width`]) > 0.5 && !/none|hidden/.test(cs[`border${k}Style`]) && alpha(cs[`border${k}Color`]) > 0.12;
            const meet = (side('Top') || side('Bottom')) && (side('Left') || side('Right'));
            if (!scene && !fill && !meet && !ring(cs) && !outline(cs)) continue;
            const need = Math.min(4, Math.min(box.width, box.height) / 2) - 0.01;
            const rad = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => parseFloat(cs[`border${k}Radius`]) || 0);
            const clip = /round [1-9]/.test(cs.clipPath);
            /* the two halves of one framed page meet on a straight seam: only the frame's outer corners are corners (owner, 27 Dec 2026: Quests) */
            const seam = e.matches('.quest-journal-layout>.qlist') ? [1, 2] : e.matches('.quest-journal-layout>.qdetail>.quest-journal') ? [0, 3] : [];
            seam.forEach(i => { rad[i] = need; });
            if (rad.some(v => v < need) && !clip) r.square.push(sig(e) + ' < ' + where(e) + ' radius=' + rad.join('/'));
          }
          const clicks = new Set(document.querySelectorAll(CLICK));
          for (const e of clicks) {
            if (!vis(e) || AC.some(s => e.closest(s))) continue;
            const box = e.getBoundingClientRect(); if (box.width <= 20) continue;
            /* an inner clickable filling its clickable parent is one control: judge the outer one */
            const outer = e.parentElement && e.parentElement.closest(CLICK);
            if (outer) { const o = outer.getBoundingClientRect(); if (Math.abs(o.width - box.width) < 6 && Math.abs(o.height - box.height) < 6) continue; }
            const cs = getComputedStyle(e);
            const rad = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => cs[`border${k}Radius`]);
            /* the desktop top bar is one joined signboard (owner, 28 Nov 2026, style A): its segments touch, square where
               they meet and rounded 4px only on the sign's outer ends */
            const nav = e.matches(NAV) || e.matches(STRIP);
            const okR = rad.every(v => v === R_ACT); /* navigation too: no square places or tabs (owner, 7 Dec 2026) */
            let okB, why;
            if (e.dataset.uiRole) { okB = e.disabled || e.closest('#pagebar') || sides(cs) > 0 || cs.boxShadow !== 'none'; why = ' semantic control without its approved frame'; }
            else if (nav) { okB = !(sides(cs) > 0 || outline(cs)); why = ' border or outline lines'; } else { /* navigation floats too (owner, 27 Nov 2026: "get rid of all the borders around the menu items") */
              /* the control's frame (owner, 29 Nov 2026, oak and parchment with storybook shapes): an inked outline drawn
                 as a box-shadow ring with a solid drop below it, or a lit or shaded inset edge where a bevel remains */
              const lined = sides(cs) > 0 || outline(cs);
              const frame = /inset/.test(cs.boxShadow) || /\b0px 0px 0px [1-4]px/.test(cs.boxShadow) || e.disabled || e.matches('input,textarea');
              okB = !lined && frame; why = lined ? ' border or outline lines' : ' no frame';
            }
            if (!okR || !okB) r.click.push(sig(e) + ' < ' + where(e) + (okR ? '' : ' radius=' + [...new Set(rad)].join('/')) + (okB ? '' : why));
          }
          for (const e of document.querySelectorAll('body *:not(script):not(style)')) {
            if (clicks.has(e) || !vis(e) || AF.some(s => e.closest(s))) continue;
            const cs = getComputedStyle(e);
            /* the pointing hand of the quill pointer (js/ui_feel.js, 27 Nov 2026) reads as an image cursor ending in "pointer" */
            const hand = c => c === 'pointer' || / pointer$/.test(c);
            if (hand(cs.cursor) && !e.closest(CLICK) && !(e.parentElement && hand(getComputedStyle(e.parentElement).cursor))) continue; /* a script-driven control */
            const host = e.closest(CLICK), list = host ? r.inner : r.flat, rect = e.getBoundingClientRect();
            let self = lined(cs, rect.width, rect.height); if (!host && e.matches(FRAMED)) self = self.split('+').filter(x => x !== 'ring').join('+'); if (!host && e.matches(OWN_FRAME)) self = self.split('+').filter(x => x !== 'ring' && x !== 'border').join('+');
            if (self) list.push(sig(e) + ' [' + self + '] < ' + where(e));
            for (const ps of ['::before', '::after']) { const pc = getComputedStyle(e, ps); if (pc.content === 'none' || pc.display === 'none' || pc.visibility === 'hidden' || +pc.opacity < 0.05) continue; const w = parseFloat(pc.width) || rect.width, h = parseFloat(pc.height) || rect.height; if (w < 3 || h < 3) continue; const l = lined(pc, w, h); if (l) list.push(sig(e) + ps + ' [' + l + '] < ' + where(e)); }
          }
          return r;
        }, { AC: ALLOW_CLICK, AF: ALLOW_FLAT, NAV, FRAMED, STRIP, OWN_FRAME });
        const tally = a => { const m = new Map(); a.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return [...m].map(([k, n]) => n > 1 ? `${k} x${n}` : k); };
        for (const x of tally(out.click)) problems.push(`S1 ${theme}/${label}: ${x}`);
        for (const x of tally(out.flat)) problems.push(`S2 ${theme}/${label}: ${x}`);
        for (const x of tally(out.inner)) problems.push(`S3 ${theme}/${label}: ${x}`);
        for (const x of tally(out.square)) problems.push(`S4 ${theme}/${label}: ${x}`);
      };
      const pages = process.env.PAGES ? process.env.PAGES.split(',') : await p.evaluate(() => Object.keys(DQ.ui.V));
      for (const pg of pages) {
        await p.evaluate(v => { for (let i = 0; i < 6; i++) DQ.closeModal(); DQ.go(v); DQ.ui.render(true); }, pg); await p.waitForTimeout(250);
        await p.evaluate(() => { for (let i = 0; i < 6; i++) if (document.querySelector('.modal')) DQ.closeModal(); document.querySelectorAll('#worldcard').forEach(e => e.remove()); });
        await check(pg);
      }
      if (!process.env.PAGES) {
        /* a running fight: the stage, the foe card, the floats and the defeat caption */
        await p.evaluate(() => { const S = DQ.S; S.hp = DQ.maxHp(); S.town = 'willowbrook'; DQ.go('combat'); DQ.startAct('fight', 'goblin', { quiet: true }); DQ.paused = false; DQ.ui.render(true); window.__k = S.stats.kill || 0; });
        await p.waitForFunction(() => (DQ.S.stats.kill || 0) > window.__k, null, { timeout: 20000 }).catch(() => {});
        await p.waitForTimeout(200); await check('fight');
        await p.evaluate(() => { DQ.stopAct(true); DQ.paused = true; });
        for (const [label, fn] of Object.entries(MODALS)) {
          await p.evaluate(fn); await p.waitForTimeout(600); await check('pop-up:' + label);
          await p.evaluate(() => { DQ.stopAct && DQ.stopAct(true); DQ.paused = true; for (let i = 0; i < 8; i++) DQ.closeModal(); document.querySelectorAll('.story-screen,#story').forEach(e => e.hidden = true); });
        }
      }
      await p.close();
    }
  } finally { await b.close(); }
  errs.forEach(e => problems.push('ERR ' + e));
  const n = k => problems.filter(x => x.startsWith(k)).length;
  if (problems.length) {
    const show = process.env.VERBOSE ? problems : problems.slice(0, 60);
    console.log(show.join('\n')); if (show.length < problems.length) console.log(`... ${problems.length - show.length} more (VERBOSE=1)`);
  }
  console.log(`shape-rule: pages, a fight and pop-ups (dark theme); S1 clickable shape problems ${n('S1')}, S2 lines round non-clickables ${n('S2')}, S3 lines inside controls ${n('S3')}, S4 square corners ${n('S4')}, errors ${errs.length}`);
  if (problems.length) process.exit(1);
  console.log('shape-rule: ok');
})().catch(e => { console.error(e); process.exit(1); });
