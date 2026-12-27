/* Idlewick: your flask (Herbalism 45; programme step 10c, owner, 25 Dec 2026: "A flask you sip from"). Two necks, three from
   75, each filled from one kind of brew. While the hero does a job a brew helps with, live or away, they sip it: half as
   strong as drinking a bottle, and a bottle lasts twice as long, by the time that job really takes. It stops when the bottles
   run out and never buys or brews more. A brew drunk by hand is used first. An opened bottle is remembered by its kind, so
   swapping necks loses nothing. Healing draughts stay out of it: they are for the fight (js/engine.js).
   Saved in S.flask ({ n: [id, id, id], open: { id: { left, fx } } }); nothing in a forecast. tests/making-skills.cjs */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.depthSys) return;
const MIN = 60000, sk = 'herbalism', recipe = a => (a.kind === 'recipe' ? D.RECIPES[a.id] || {} : {});
/* what each kind of help is for, and how it's said once it's halved */
const HELP = {
  slow: { on: () => true, say: p => `Everything you do is ${p}% quicker.` },
  xp: { on: () => true, say: p => `You get ${p}% more XP from everything.` },
  weak: { on: a => a.kind === 'fight', wait: 'a fight', say: p => `You hit ${p}% harder.` },
  luck: { on: a => a.kind === 'fight' || a.kind === 'hunt', wait: 'a fight or a hunt', say: p => `Creatures drop things ${p}% more often.` },
  specialGuard: { on: a => a.kind === 'fight', wait: 'a fight', say: p => `Boss specials hurt you ${p}% less.` },
  oreDouble: { on: a => a.kind === 'mine', wait: 'some mining', say: p => `Now and then a second ore, ${p}% of the time.` },
  catchDouble: { on: a => a.kind === 'fish', wait: 'some fishing', say: p => `Now and then a second fish, ${p}% of the time.` },
  chopSpeed: { on: a => a.kind === 'wood', wait: 'some chopping', say: p => `You chop ${p}% faster.` },
  burnGuard: { on: a => !!recipe(a).burn, wait: 'some cooking', say: p => `Food burns ${p}% less often.` },
  roadSpeed: { on: a => a.kind === 'sail' || recipe(a).skill === 'exploration', wait: 'a voyage or a walk', say: p => `Voyages and walks go ${p}% faster.` }
};
const F = D.FLASK = { lvl: [45, 45, 75], half: .5, longer: 2, neck: ['First neck', 'Second neck', 'Third neck'],
  brews: ['potion_haste', 'potion_might', 'potion_fortune', 'potion_scholar', 'field_ward', ...(D.HERB_DRAUGHTS || []).map(d => d.id)].filter(id => D.ITEMS[id] && D.ITEMS[id].drink && HELP[typeOf(id)]) };
function typeOf(id) { const d = D.ITEMS[id].drink; return d.buff || Object.keys(d.effects || {})[0]; }
const lasts = Q.flaskLasts = id => D.ITEMS[id].drink.mins * F.longer * MIN;
const on = () => !!S() && Q.skillUnlocked(sk) && Q.depthSys(sk, 'flask');
const box = () => { const s = S(); if (!s.flask) s.flask = { n: ['', '', ''], open: {} }; return s.flask; };
Q.flaskNecks = () => (on() ? F.lvl.filter(l => Q.lvl(sk) >= l).length : 0);
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.flask; if (!z) return; if (typeof z !== 'object' || Array.isArray(z)) { delete st.flask; return; }
  const seen = {}; z.n = F.lvl.map((_, i) => { const id = Array.isArray(z.n) ? z.n[i] : ''; if (!F.brews.includes(id) || seen[id]) return ''; seen[id] = 1; return id; });
  const o = {}; for (const id of F.brews) { const b = z.open && z.open[id], left = b && +b.left, fx = b && +b.fx; if (left > 0 && fx > 0 && Number.isFinite(fx) && fx < 3) o[id] = { left: Math.min(left, lasts(id)), fx }; } z.open = o; });
/* half of what the bottle does, at the strength it was brewed */
const halved = id => { const d = (Q.brewedEffect && Q.brewedEffect(id)) || D.ITEMS[id].drink, m = d.mult || (d.effects || {})[typeOf(id)] || 1; return 1 + (m - 1) * F.half; };
const byHand = id => { const d = D.ITEMS[id].drink; return Q.buffs().some(b => b.name === d.name); };
const helps = (a, id) => !!a && HELP[typeOf(id)].on(a);
const filled = () => (on() ? box().n.slice(0, Q.flaskNecks()).filter(Boolean) : []);
/* a fresh bottle, when there's one to open and something to use it on */
const opened = id => { const z = box(), b = z.open[id]; if (b && b.left > 0) return b; if (Q.forecasting) return Q.have(id) > 0 ? { left: 1, fx: halved(id) } : null;
  if (Q.have(id) < 1) return null; const fx = halved(id); if (!Q.take(id, 1)) return null; return (z.open[id] = { left: lasts(id), fx }); };
Q.flaskSips = (a = Q.act) => (a && S() && S().flask ? filled().filter(id => helps(a, id) && !byHand(id) && (Q.have(id) > 0 || (S().flask.open[id] || {}).left > 0)) : []);
const ready = a => { if (!a || Q.forecasting || !S().flask) return; for (const id of Q.flaskSips(a)) opened(id); };
{ const b0 = Q.buffMult; Q.buffMult = type => { let m = b0(type); if (!Q.act || !S() || !S().flask) return m; for (const id of filled()) if (typeOf(id) === type && helps(Q.act, id) && !byHand(id)) { const b = S().flask.open[id]; if (b && b.left > 0) m *= b.fx; else if (Q.forecasting && Q.have(id) > 0) m *= halved(id); } return m; }; }
{ const d0 = Q.actDur; Q.actDur = a => { if (a && a === Q.act) ready(a); return d0(a); }; } /* only the job being done opens a bottle, never a forecast of another */
/* one finished go, of this job, this long: every brew that helped goes down by that much */
Q.flaskSip = (a, ms) => { if (Q.forecasting || !(ms > 0) || !S().flask) return; const z = box();
  for (const id of filled()) { if (!helps(a, id) || byHand(id)) continue; let b = opened(id); if (!b) continue; b.left -= ms;
    while (b && b.left <= 0) { const over = b.left; delete z.open[id]; b = opened(id); if (b) b.left += over; }
    if (!b) ST.note({ key: 'flaskout:' + id, title: 'A neck of your flask is empty', text: `You’ve finished the last ${D.ITEMS[id].name.toLowerCase()}.`, art: { kind: 'item', id } }); } };
{ const c0 = Q.depthCycle; Q.depthCycle = (a, ...r) => { const x = c0(a, ...r); if (a) Q.flaskSip(a, a.dur || 0); return x; }; }
Q.setFlask = (i, id) => { i = +i; id = id === 'none' ? '' : id; if (Q.forecasting || !(i < Q.flaskNecks()) || id && (!F.brews.includes(id) || box().n.some((x, j) => x === id && j !== i))) return false;
  const was = box().n[i]; box().n[i] = id; if (id) Q.depthUse && Q.depthUse(sk, 'flask'); ready(Q.act); if (Q.save && Q.save(false) === false) { box().n[i] = was; Q.toast && Q.toast('That couldn’t be saved, so nothing has changed.', true); return false; } return true; };

/* ---------- the page: a category of its own on Herbalism's bench ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.cat) return;
const esc = Q.esc, ico = n => (Q.ico ? Q.ico(n) : ''), nm = id => D.ITEMS[id].name, pct = x => String(+(Math.abs(x - 1) * 100).toFixed(1));
const flaskPic = n => { const H = Q.pixelArt && Q.pixelArt.HANDMADE, g = H && H.made && H.made.item && H.made.item['flask_' + n]; const p = g && ST.pic('card:flask_' + n, g.G, 1); return p ? ST.img(p.url, 192, 192, 'flask-big') : ''; };
const neck = i => { const L = F.lvl[i], z = box(), id = z.n[i], open = Q.lvl(sk) >= L;
  if (!open) return `<div class="flask-neck off"><span class="stand-art">${ico('lock')}</span><div class="flask-words"><b>${F.neck[i]}</b><p>Opens at Herbalism ${L}.</p></div></div>`;
  const taken = z.n.filter((x, j) => x && j !== i), opts = F.brews.filter(x => !taken.includes(x) && (Q.have(x) > 0 || x === id)).map(x => ({ value: x, label: nm(x), icon: Q.itemIco(D.ITEMS[x]), note: `${Q.fmt(Q.have(x))} bottle${Q.have(x) === 1 ? '' : 's'}` }));
  /* nothing to choose from is said, not offered as a list of one */
  const pick = !id && !opts.length ? `<b>${F.neck[i]}</b>` : UI.dropdown({ id: 'flask' + i, label: F.neck[i], value: id || 'none', act: { do: 'flaskbrew', a: String(i) }, options: [...opts, { value: 'none', label: 'Nothing' }] });
  if (!id) return `<div class="flask-neck"><span class="flask-pic"></span><div class="flask-words">${pick}<p>${opts.length ? 'Pick a brew you’ve got.' : taken.length ? 'You haven’t got another kind of brew to put in the flask yet.' : 'You haven’t got a brew to put in the flask yet. Potions, wards and work draughts all go in.'}</p></div></div>`;
  const b = z.open[id], left = (b ? b.left : 0) + Q.have(id) * lasts(id), fx = b ? b.fx : halved(id), h = HELP[typeOf(id)], sip = Q.act && Q.flaskSips().includes(id);
  const state = left <= 0 ? 'This brew has run out.' : byHand(id) && helps(Q.act, id) ? 'You’ve just drunk a bottle, so the flask waits.' : sip ? 'You’re sipping this brew now.' : h.wait ? `This brew is waiting for ${h.wait}.` : '';
  return `<div class="flask-neck">${Q.artImage('item', id, 64, 'stand-art', '')}<div class="flask-words">${pick}<p>${h.say(pct(fx))}${state ? ` <span class="${left <= 0 ? 'flask-dry' : sip ? 'flask-now' : 'dim'}">${state}</span>` : ''}</p></div><div class="flask-left">${Q.fmt(Q.have(id))} left</div></div>`; };
/* how long it goes before you'd be filling it again: the neck that empties first */
const runsFor = () => { const t = box().n.map((id, i) => id && i < Q.flaskNecks() ? ((box().open[id] || {}).left || 0) + Q.have(id) * lasts(id) : 0).filter(x => x > 0); return t.length ? `<p class="flask-runs">That’s about ${ST.span(Math.min(...t))} of work before ${t.length > 1 ? 'the first brew runs' : 'the brew runs'} out.</p>` : ''; };
const page = () => `<section class="panel flask-page"><div class="phead"><h2>Your flask</h2></div><p class="flask-line">You sip from it while you work, at home and away, and only from a brew that helps with the job you’re doing. Sipped like this a brew is half as strong and lasts twice as long.</p><div class="flask-body"><div class="flask-art">${flaskPic(Q.lvl(sk) >= F.lvl[2] ? 3 : 2)}</div><div class="flask-necks">${F.lvl.map((_, i) => neck(i)).join('')}${runsFor()}</div></div></section>`;
ST.cat({ skill: sk, id: 'flask', label: 'Your flask', icon: () => { const p = Q.pixelArt && Q.pixelArt.HANDMADE && Q.pixelArt.HANDMADE.made.item.flask_2; const im = p && ST.pic('card:flask_s', p.G, .5); return im ? ST.img(im.url, im.w, im.h) : ico('bottle'); },
  lock: () => { if (on()) return ''; const st = Q.depthSysState && Q.depthSysState(sk, 'flask'); return st === 'next' ? 'Brew some Goodtrail first' : `Opens at Herbalism ${F.lvl[0]}`; }, page });
UI.DO.flaskbrew = (i, id) => { if (Q.setFlask(i, id)) { Q.sfx && Q.sfx('mat_potion'); UI.render(false); } };
})();
