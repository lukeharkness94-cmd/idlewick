/* Idlewick: the shop's frame (owner, 11 Dec 2026: "categories down the left, then a skills list like the rail").
   Every shelf (shop_upgrades.js, shop_skill_updates.js, smith_workshop.js, local_standing.js, shops.js) still draws its
   own cards and detail; this wraps the finished page: the header keeps the shop's name, town and market tag, a column of
   categories replaces the two rows of tabs (Buy: Skill upgrades, Equipment, Food, Supplies, Local supplies, Rare wares;
   Barber, Tailor; Sell: Sell, Buy back), and on Skill upgrades a second column lists the skills in the rail's groups and order, each with
   its level (or lock) and how many upgrades it can buy now. Loaded after every shop wrapper. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico } = Q;
const toolFams = D.TOOLS.map(([key, sk]) => ({ key, sk, ids: D.TOOL_ORDER.map(t => 'tool_' + key + '_' + t).filter(id => D.ITEMS[id]) }));
const famOf = sk => toolFams.find(f => f.sk === sk);
/* the skills that sell something, each with its shelf key and the number it can buy now */
const shelfSkills = () => {
  const ids = ['melee', 'ranged', 'magic', ...UI.DOCK_GROUPS.flatMap(g => g[1])];
  return ids.filter(sk => D.SK[sk] && (!UI.shelfSkill || UI.shelfSkill(sk)) && (famOf(sk) || (D.SKILL_COMMISSIONS || {})[sk])).map(sk => {
    const f = famOf(sk), ready = f ? f.ids.filter(id => Q.shopUpgradeState(id).ready).length
      : sk === 'smithing' && Q.smithGear ? ['anvil', 'hammer'].filter(k => Q.smithGear(k).ready).length
      : Number(!!Q.skillCommission(sk).ready);
    return { sk, key: f ? f.key : sk, ready, open: Q.skillUnlocked(sk) };
  });
};
const groupOf = sk => ['melee', 'ranged', 'magic'].includes(sk) ? 'Combat' : (UI.DOCK_GROUPS.find(g => g[1].includes(sk)) || ['Other'])[0];
const currentKey = () => UI.skillCommissionSelected || UI.shopToolFamily;
const readyTotal = () => shelfSkills().reduce((n, s) => n + (s.open ? s.ready : 0), 0);
const catBtn = (on, act, a, art, name, count) => `<button class="lr-cat shop-cat ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-do="${act}" data-a="${a}"><span class="lr-c-name">${art}<span>${esc(name)}</span></span>${count ? `<small class="lr-c-count">${count}</small>` : ''}</button>`;
const catsNav = () => {
  const tab = UI.shopTab, buy = tab === 'buy', cat = UI.shopCategory, n = readyTotal();
  return `<nav class="lr-cats panel shop-cats" role="tablist" aria-label="Shop"><span class="lr-label">Buy</span>`
    + catBtn(buy && cat === 'tools', 'shopcategory', 'tools', ico('mining'), 'Skill upgrades', n ? n + ' ready' : '')
    + catBtn(buy && cat === 'equipment', 'shopcategory', 'equipment', ico('shield'), 'Equipment')
    + catBtn(buy && cat === 'food', 'shopcategory', 'food', ico('food'), 'Food')
    + catBtn(buy && cat === 'supplies', 'shopcategory', 'supplies', ico('bag'), 'Supplies')
    + catBtn(tab === 'local', 'shoptab', 'local', ico('town'), 'Local supplies')
    + catBtn(tab === 'rare', 'shoptab', 'rare', ico('star'), 'Rare wares')
    + catBtn(tab === 'barber', 'shoptab', 'barber', ico('barber'), 'Barber')
    + catBtn(tab === 'tailor', 'shoptab', 'tailor', ico('tailor'), 'Tailor')
    + `<span class="lr-label">Sell</span>`
    + catBtn(tab === 'sell', 'shoptab', 'sell', ico('coin'), 'Sell')
    + catBtn(tab === 'recovery', 'shoprecovery', '', ico('bag'), 'Buy back')
    + `</nav>`;
};
const skillsNav = () => {
  const cur = currentKey(); let html = '', last = null;
  for (const s of shelfSkills()) {
    const g = groupOf(s.sk); if (g !== last) { html += `<span class="lr-label">${g}</span>`; last = g; }
    /* the rail beside it already shows each level, so a row is the skill, what it can buy now, or its lock */
    const on = s.key === cur, lvl = s.open ? '' : `<small class="mono" aria-label="Not learned yet">${ico('lock')}</small>`;
    html += `<button class="lr-cat shop-skill ${on ? 'on' : ''} ${s.open ? '' : 'locked'}" role="tab" aria-selected="${on}" data-do="shopskill" data-a="${s.key}" style="--c:${D.SK[s.sk].col}"><span class="lr-c-name">${UI.activityIcon(s.sk)}<span>${esc(D.SK[s.sk].name)}</span></span>${lvl}${s.open && s.ready ? `<small class="lr-c-count">${s.ready} ready</small>` : ''}</button>`;
  }
  return `<nav class="lr-cats panel shop-skills" role="tablist" aria-label="Skill upgrades">${html}</nav>`;
};
UI.DO.shopskill = key => {
  const f = toolFams.find(f => f.key === key), sk = f ? f.sk : key; if (!D.SK[sk]) return;
  UI.skillCommissionRank = null;
  if (f) UI.DO.toolfamily(key); else UI.DO.skillcommission(key);
};
const shop0 = UI.V.shop;
UI.V.shop = () => {
  /* a route to an item opens the shelf it is on (bread is Food, arrows Equipment) */
  if (UI.shopTab === 'buy' && UI.shopCategory !== 'tools') { const id = UI.shopSelected && UI.shopSelected.buy, c = id && UI.shopCatOf && UI.shopCatOf(id); if (c && c !== 'tools' && c !== UI.shopCategory) UI.shopCategory = c; }
  const t = document.createElement('template'); t.innerHTML = shop0();
  const head = t.content.querySelector('.shop-upgrade-header');
  if (head) { head.querySelector('.shop-categories')?.remove(); head.querySelector('.shop-shelf-actions')?.remove(); head.remove(); }
  t.content.querySelectorAll('.shop-skill-browser, .shop-stock > .tabs, .shop-stock > .phead').forEach(e => e.remove());
  const skills = UI.shopTab === 'buy' && UI.shopCategory === 'tools';
  /* the rank and gear shelves carry their skill's name as a heading; the skills column already says it */
  if (skills) t.content.querySelectorAll('.shop-stock > h2').forEach(e => e.remove());
  return `${head ? head.outerHTML : ''}<div class="shop-shell ${skills ? 'with-skills' : ''}">${catsNav()}${skills ? skillsNav() : ''}<div class="shop-main">${t.innerHTML}</div></div>`;
};
})();
