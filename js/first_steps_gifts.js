/* Idlewick: what First Steps leaves you with (owner, 4 Dec 2026: "First Steps fork rewards"). The two routes already
   teach two different jobs; each now ends with something kept. Mabel's kitchen route: her apron (Cooking XP +5%) and
   her fish stew (a hidden recipe: three cooked shrimp in one bowl). Wren's timber route: her hand axe (Woodcutting 5%
   faster). Both are shown in full on the choice. They are things kept (S.fork), not pack items, so they cannot be sold
   or lost. From Mossbarrow the one you did not choose is offered once in Decisions waiting for 2,500 coins. A hero who
   finished First Steps before this rule gets their route's gift on load. Nothing here runs in a forecast. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, { esc } = Q;
D.FORK_GIFTS = {
  kitchen: { id: 'apron', name: 'Mabel’s apron', giver: 'Mabel the Cook', skill: 'cooking', xp: .05, recipe: 'mabels_stew',
    text: 'Cooking XP +5%', also: 'Mabel’s fish stew recipe', line: 'It has been washed so often the stripes are a rumour.' },
  timber: { id: 'axe', name: 'Wren’s hand axe', giver: 'Elder Wren', skill: 'woodcutting', speed: .05,
    text: 'Woodcutting 5% faster', line: 'Small, old and sharper than it has any right to be.' }
};
D.FORK_PRICE = 2500; D.FORK_TOWN = 'mossbarrow';
const G = D.FORK_GIFTS, byId = Object.fromEntries(Object.values(G).map(g => [g.id, g]));
const Z = () => { const s = S(); if (!s) return {}; if (!s.fork || typeof s.fork !== 'object' || Array.isArray(s.fork)) s.fork = {}; return s.fork; };
Q.forkHas = id => !!(S() && Z()[id]);
Q.forkGifts = () => Object.values(G).filter(g => Q.forkHas(g.id));
const learn = (g, st) => { if (!g.recipe) return; const r = st.recipes = st.recipes || { known: {}, heard: {} }; r.known = r.known || {}; r.heard = r.heard || {}; if (!r.known[g.recipe]) r.known[g.recipe] = r.heard[g.recipe] = Date.now(); };
const grant = (g, st = S()) => { if (!st.fork || typeof st.fork !== 'object') st.fork = {}; st.fork[g.id] = true; learn(g, st); };
Q.forkGrant = id => { const g = byId[id]; if (!g || Q.forecasting) return false; grant(g); return true; };
/* the effects, through the two hooks every perk uses */
{ const x0 = Q.extraXp; Q.extraXp = sk => (x0 ? x0(sk) : 1) + (sk === 'cooking' && Q.forkHas('apron') ? G.kitchen.xp : 0); }
{ const s0 = Q.extraSpeed; Q.extraSpeed = sk => (s0 ? s0(sk) : 0) + (sk === 'woodcutting' && Q.forkHas('axe') ? G.timber.speed : 0); }
/* handing in First Steps gives the route's gift */
const routeOf = st => { const r = st.q && st.q.first_steps; return r && r.s === 'done' ? (r.openingRoute || (st.choices && st.choices.openingPriority)) : null; };
{ const c0 = Q.claimQuest; Q.claimQuest = (id, ...rest) => { const was = id === 'first_steps' && S().q[id] && S().q[id].s; const out = c0(id, ...rest);
    if (id === 'first_steps' && was === 'ready' && S().q[id] && S().q[id].s === 'done' && !Q.forecasting) { const g = G[routeOf(S())];
      if (g && !Q.forkHas(g.id)) { grant(g); Q.log && Q.log(`${g.giver} gives you ${g.name}: ${g.text}${g.also ? ', and ' + g.also : ''}.`, 'good'); Q.save && Q.save(); } }
    return out; }; }
/* the other one, from the second town: one row in Decisions waiting, bought through the inbox's atomic resolver */
const other = () => { const mine = G[routeOf(S())]; return mine ? Object.values(G).find(g => g !== mine) : null; };
const ROW = 'forkgift';
const offer = () => { const s = S(); if (!s || Q.forecasting || (Q.sim && Q.sim.on)) return; const g = other(); if (!g || Q.forkHas(g.id) || Z().declined || !Q.townUnlocked(D.FORK_TOWN)) return;
  const L = s.inbox || (s.inbox = []); if (L.some(e => e && e.id === ROW)) return;
  L.push({ id: ROW, type: 'forkgift', at: Date.now(), title: `${g.giver} has something for you`, ic: 'quest', col: '#f3d58a',
    text: `${g.name}: ${g.text}${g.also ? ', and ' + g.also : ''}. You helped the other one first, so this one is not free, but it is yours if you want it.`,
    opts: [['buy', `Buy for ${Number(D.FORK_PRICE).toLocaleString('en-GB')} coins`, `${g.text}${g.also ? ' · ' + g.also : ''}`], ['no', 'No thanks', 'The offer ends']] });
  Q.emit && Q.emit('inbox'); };
Q.forkOffer = offer;
(Q.inboxKinds = Q.inboxKinds || {}).forkgift = { resolve: (e, opt) => { const g = other(); if (!g) return 'Already settled.';
  if (opt === 'no') { Z().declined = true; return `${g.giver} shrugs. No hard feelings.`; }
  if (Q.forkHas(g.id)) return 'Already yours.';
  if (S().coins < D.FORK_PRICE) return null;
  S().coins -= D.FORK_PRICE; grant(g); return `${g.giver} hands it over: ${g.name}. ${g.text}.`; } };
Q.on && Q.on('ui', offer);
/* saves: only known gifts; an older hero who finished First Steps keeps their route's gift; a stale row goes */
(Q.saveChecks = Q.saveChecks || []).push(st => { if (!st) return; const f = st.fork && typeof st.fork === 'object' && !Array.isArray(st.fork) ? st.fork : (st.fork = {});
  for (const k of Object.keys(f)) if (!(byId[k] || k === 'declined')) delete f[k]; else f[k] = !!f[k];
  const g = G[routeOf(st)]; if (g && !f[g.id]) grant(g, st);
  for (const x of Object.values(G)) if (f[x.id]) learn(x, st);
  if (Array.isArray(st.inbox)) st.inbox = st.inbox.filter(e => !e || e.type !== 'forkgift' || (e.id === ROW && Array.isArray(e.opts) && !Object.values(G).every(x => f[x.id]) && !f.declined)); });
/* the choice shows both rewards in full */
Q.forkRewardHtml = route => { const g = G[route]; return g ? `<small class="fork-gift">Keeps: <b>${esc(g.name)}</b> (${esc(g.text)})${g.also ? ` and ${esc(g.also)}` : ''}</small>` : ''; };
/* the gift shows on its skill's page, beside the method */
{ const b0 = UI.depthBlock; if (b0) UI.depthBlock = (skill, key, opts) => { const html = b0(skill, key, opts); if (opts && opts.part === 'choices') return html; const g = Object.values(G).find(x => x.skill === skill && Q.forkHas(x.id));
    return g && html ? html + `<span class="muse-idle-note fork-kept" data-tip="text:${esc(g.line)}">${Q.ico(g.id === 'axe' ? 'woodcutting' : 'cooking')}${esc(g.name)} · ${esc(g.text)}</span>` : html; }; }
/* where kept things are told: the skill page's XP chip tooltip is fed by extraXp already; the Hero page lists them */
Q.forkKeptHtml = () => Q.forkGifts().map(g => `<span class="chip" data-tip="text:${esc(g.line)} ${esc(g.text)}${g.also ? '. ' + esc(g.also) + '.' : '.'}">${esc(g.name)} · ${esc(g.text)}</span>`).join('');
})();
