/* node tests/joinery.cjs: joinery beside the restored buildings and furniture from the bench (owner, 24 Dec 2026,
   programme step 5; js/joinery_data.js, js/joinery.js). Node only, on the whole game.
   1 every restored building offers its gateposts and two swaps, no swap repeats what the building does, every kind of
     swap is offered at the same number of buildings and every bonus is one the game applies;
   2 a piece is refused without the level, the planks or the restoration, costs its planks once and saves with them, a
     failed save gives them back, and after that it goes up and down for nothing, one at a time;
   3 the bonus follows what is up: stronger, swapped or its own, nothing while the building is damaged, and no swap makes
     a hero harder to kill; the cards say what is really given;
   4 a damaged record is cleaned as a save loads, and a forecast fits nothing;
   5 furniture made at the bench is owned like bought decor, once, whichever way it came;
   6 every piece is drawn, in its town's wood, and no two alike. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, U = Q.ui, A = Q.pixelArt; U.render = U.renderHud = () => {}; Q.toast = () => {};
let saves = true; Q.save = () => saves; let n = 0; const pass = m => { n++; console.log('PASS ' + m); }, J = v => JSON.parse(JSON.stringify(v));
const hero = (L = 99) => { const S = Q.S = Q.newState('Sam'); S.settings.notify = false; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.unlocked.carpentry = true; S.xp.carpentry = D.XPF[L]; Q.fxDirty(); return S; };
const real = Object.keys(D.PROJECTS).filter(id => !D.PROJECTS[id].relic), fxOf = () => { Q.fxDirty(); return Q.fx(); }, get = (f, k) => (k.startsWith('xp_') ? f.xp[k.slice(3)] : k.startsWith('speed_') ? f.speed[k.slice(6)] : f[k]) || 0;

{ hero(); assert.deepEqual(J(Object.keys(D.JOINERY)).sort(), J(real).sort(), 'every restored building, and only those'); assert.equal(real.length, 48); const times = {};
  for (const id of real) { const ks = Q.joineryKinds(id), own = Object.keys(D.PROJECTS[id].fx || {}); assert.equal(new Set(ks).size, 3, id); assert.equal(ks[0], 'posts'); assert.ok(own.length, id + ' has a bonus to work on');
    for (const k of ks.slice(1)) { times[k] = (times[k] || 0) + 1; assert.ok(D.JOINERY_KINDS[k], k); for (const f of Object.keys(D.JOINERY_KINDS[k].fx)) if (f !== 'regen') assert.ok(!own.includes(f), `${id}: ${k} would only repeat it`); } }
  assert.deepEqual([...new Set(Object.values(times))], [4], 'four buildings for each kind: ' + JSON.stringify(times)); assert.equal(Object.keys(times).length, 24);
  for (const [k, K] of Object.entries(D.JOINERY_KINDS)) if (!K.own) for (const f of Object.keys(K.fx)) { if (f.startsWith('xp_')) assert.ok(D.SK[f.slice(3)], f); assert.ok(!/^(dr|heal|dmg)$/.test(f), k + ' must not make fights easier'); assert.ok(Q.joinerySay(K.fx).length > 8, k); }
  for (const t of D.TOWNS) { const T = D.JOINERY_TOWNS[t.id]; assert.ok(D.ITEMS['plank_' + T.wood] && D.ITEMS['plank_' + T.best], t.id); const saw = D.RECIPES['saw_' + T.wood]; assert.ok(saw.lvl <= T.lvl, `${t.id}: its planks can be sawn by the time its joinery opens`); }
  pass('48 buildings, three pieces each, 24 swaps at four buildings apiece'); }

{ const S = hero(3); S.inv.plank_normal = 30; assert.equal(Q.joineryWhy('forge', 'rack'), 'locked', 'not restored'); S.projects.forge = 1; assert.equal(Q.joineryWhy('forge', 'rack'), 'level'); S.xp.carpentry = D.XPF[4]; assert.equal(Q.joineryWhy('forge', 'loom'), 'locked', 'the forge does not offer a loom');
  S.inv.plank_normal = 7; assert.equal(Q.joineryWhy('forge', 'rack'), 'short'); S.inv.plank_normal = 20; saves = false; assert.equal(Q.fitJoinery('forge', 'rack'), false); saves = true; assert.equal(Q.have('plank_normal'), 20, 'a failed save gives the planks back'); assert.equal(Q.joineryUp('forge'), null);
  const x0 = S.xp.carpentry; assert.ok(Q.fitJoinery('forge', 'rack')); assert.equal(Q.have('plank_normal'), 12); assert.ok(S.xp.carpentry > x0, 'making one teaches you something'); assert.equal(Q.fitJoinery('forge', 'rack'), false, 'it is up already');
  assert.ok(Q.fitJoinery('forge', 'sieve')); assert.equal(Q.have('plank_normal'), 4); const x1 = S.xp.carpentry; assert.ok(Q.fitJoinery('forge', 'rack'), 'one you have made goes back up'); assert.equal(Q.have('plank_normal'), 4, 'for nothing'); assert.equal(S.xp.carpentry, x1, 'and teaches nothing twice');
  assert.deepEqual(J(Q.joineryShown('willowbrook')), { forge: 'rack' }, 'one at a time'); S.damaged = { forge: 1 }; assert.deepEqual(J(Q.joineryShown('willowbrook')), {}); assert.equal(Q.joineryWhy('forge', 'sieve'), 'broken'); S.damaged = {}; assert.ok(Q.joineryDown('forge')); assert.equal(Q.joineryUp('forge'), null); assert.ok(Q.joineryMade('forge', 'rack'));
  pass('level, planks and restoration asked for; paid once with the save; up and down for nothing'); }

{ const S = hero(); for (const id of real) S.projects[id] = 1; for (const w of ['normal', 'oak', 'willow', 'maple', 'yew', 'magic', 'elder', 'wraithbark']) S.inv['plank_' + w] = 999; const base = J(fxOf());
  for (const id of real) { const own = D.PROJECTS[id].fx; for (const k of Q.joineryKinds(id)) { assert.ok(Q.fitJoinery(id, k), id + ' ' + k); const f = fxOf(), want = Q.joineryFx(id, k);
      for (const key of new Set([...Object.keys(own), ...Object.keys(want)])) assert.ok(Math.abs(get(f, key) - get(base, key) - ((want[key] || 0) - (own[key] || 0))) < 1e-9, `${id} ${k}: ${key}`);
      if (k === 'posts') for (const key in own) assert.ok(want[key] > own[key] && want[key] <= own[key] * 1.5 + 1e-9, `${id}: ${key} ${own[key]} to ${want[key]}`);
      assert.equal(Q.projectGain(id), Q.joinerySay(want)); } Q.joineryDown(id); assert.equal(Q.projectGain(id), D.PROJECTS[id].reward); }
  assert.ok(Math.abs(fxOf().dr - base.dr) < 1e-9); for (const id of real) Q.fitJoinery(id, 'posts'); const all = fxOf(); assert.ok(all.dr - base.dr < .045 && all.heal - base.heal < .08, `gateposts everywhere: damage −${((all.dr - base.dr) * 100).toFixed(1)} points, food +${((all.heal - base.heal) * 100).toFixed(1)}`);
  /* the words of the buildings themselves are the words the joinery uses */
  for (const id of real) assert.equal(Q.joinerySay(D.PROJECTS[id].fx), D.PROJECTS[id].reward, id);
  S.damaged = { inn: 1 }; assert.ok(fxOf().heal < all.heal, 'a damaged building gives nothing, gateposts or not'); S.damaged = {};
  pass(`the bonus is the one that is up (all gateposts: ${((all.dr - base.dr) * 100).toFixed(1)} points less damage, food +${((all.heal - base.heal) * 100).toFixed(1)})`); }

{ const S = hero(); S.projects.inn = 1; S.inv.plank_normal = 50; Q.forecasting = true; assert.equal(Q.fitJoinery('inn', 'table'), false); Q.forecasting = false; assert.equal(S.joinery, undefined);
  for (const [bad, want] of [[{ inn: { up: 'loom', made: ['loom', 'table', 'table'] }, nowhere: { up: 'posts', made: ['posts'] }, well: 7, forge: { up: 'rack', made: [] } }, { inn: { up: null, made: ['table'] } }], [[1, 2], {}], ['x', {}]]) { const st = { joinery: bad }; Q.saveChecks.forEach(f => { try { f(st); } catch (e) { /* the other checks want a whole save */ } }); assert.deepEqual(J(st.joinery), want); }
  for (const id of ['inn', 'library']) { U.tab['cross:carpentry'] = 'joinery'; U.tab.joinTown = 'willowbrook'; U.tab.joinSite = id; const h = U.V.carpentry(); assert.match(h, /lr-join/); assert.equal((h.match(/data-do="joinpick"/g) || []).length, 3); assert.ok(id === 'inn' ? /data-do="joinfit"[^>]*>Make carved gateposts/.test(h) : /joinfit[^>]*disabled>Restore the building first/.test(h), id); }
  U.tab['cross:carpentry'] = 'recipes'; assert.ok(!/lr-join/.test(U.V.carpentry())); pass('forecasts fit nothing, a damaged record is cleaned, and the page says what is missing'); }

{ const S = hero(60); S.house.owned = true; S.coins = 1e6; const F = Object.keys(D.FURNITURE); assert.ok(F.length >= 15); for (const id of F) { const d = D.DECOR[id], r = D.RECIPES['furnish_' + id]; assert.ok(d && r, id); assert.equal(D.ITEMS['made_' + id].name, d.name, 'called the same in both places'); assert.ok(!d.made || Q.decorBuyWhy(id), id + ' is never sold'); }
  S.inv.plank_oak = 40; S.inv.wool = 9; S.inv.log_oak = 1; assert.equal(Q.decorOwned('footstool'), false); assert.ok(Q.startAct('recipe', 'furnish_footstool', { quiet: true })); Q.simulate(120000); assert.ok(Q.decorOwned('footstool'), 'made, so it is in the cupboard'); assert.equal(Q.have('plank_oak'), 34, 'once, with six planks'); assert.equal(Q.decorBuy('footstool'), false); assert.ok(Q.recipeGate(D.RECIPES.furnish_footstool));
  assert.ok(Q.decorBuy('bread_bin')); assert.match(Q.recipeGate(D.RECIPES.furnish_bread_bin), /already have/); const st = J(S); Q.saveChecks.forEach(f => { try { f(st); } catch (e) { /* as above */ } }); assert.ok(st.decor.owned.footstool);
  pass(`${F.length} pieces of furniture, made once or bought once`); }

{ const H = A.HANDMADE, seen = new Map(); for (const k of Object.keys(D.JOINERY_KINDS)) { const g = H.JOINERY[k]('oak'); assert.ok(g && g.d.filter(Boolean).length > 150, k); const key = g.d.join(); assert.ok(!seen.has(key), `${k} is ${seen.get(key)}`); seen.set(key, k); assert.notEqual(H.JOINERY[k]('yew').d.join(), key, k + ' is cut from the town’s wood'); if (k !== 'posts') assert.ok(g.d.slice(31 * 32).some(Boolean), k + ' stands on the ground'); }
  for (const w of new Set(Object.values(D.JOINERY_TOWNS).flatMap(t => [t.wood, t.best]))) assert.ok(H.JOINER_WOOD[w], w); for (const id of [...Object.keys(D.FURNITURE).map(i => 'made_' + i), 'plank_wraithbark']) assert.ok(H.made.item[id], id + ' is drawn'); pass('25 pieces drawn, each its own, in the wood of its town'); }
console.log(`joinery: ${n} checks passed`); process.exit(0);
