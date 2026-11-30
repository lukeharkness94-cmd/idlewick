/* Record observed tricks, without attributing ordinary loot or passive bonuses to them. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui;
let lastMoment = -Infinity;
Q.companionContribution = key => {
  if (Q.forecasting || !Q.S) return;
  const id = Q.S.pets.active, pet = D.PET[id], trick = D.TRICKS[id];
  if (!pet || !trick || !Q.S.pets.owned[id] || trick.key !== key.replace(/^trick/, '')) return;
  if (Q.sim?.on) {
    const rows = Q.sim.companionWork ||= {};
    const row = rows[id] ||= { tricks: {} };
    row.tricks[trick.name] = (row.tricks[trick.name] || 0) + 1;
    return;
  }
  const now = Q.S.gameTime || 0;
  if (now - lastMoment < 90000 || document.hidden || Q.S.settings.reduceFx || document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lastMoment = now;
  const where = document.querySelector('.scene-pet,.hud-pet,.nowp');
  const lines = {
    bellows: 'fans the embers, then inspects the extra metal with obvious pride.',
    school: 'points insistently at a ripple you nearly missed.',
    fetch: 'returns with a little more than you asked for.',
    heckle: 'has apparently said something deeply insulting.',
    cold: 'steps between you and the worst of the blow.',
    echo: 'looks very pleased with having done that twice.'
  };
  if (where) { where.classList.add('muse-pet-moment'); setTimeout(() => where.classList.remove('muse-pet-moment'), 900); }
  Q.log(`${pet.name} ${lines[trick.key] || 'gives you a satisfied look. A little help goes a long way.'}`, 'good');
};
Q.companionActivity = (activity, count) => {
  if (Q.forecasting || !Q.sim?.on || count <= 0) return;
  for (const id of [Q.S.pets.active,Q.secondPet?.()].filter((id,index,all)=>id && all.indexOf(id)===index && D.PET[id] && Q.S.pets.owned[id])) {
    const row = (Q.sim.companionWork ||= {})[id] ||= {tricks:{}};
    row.actions = (row.actions || 0) + count;
  }
};
const support = Q.beastAttack;
if (support) Q.beastAttack = (...args) => {
  const damage = support(...args), id = Q.S.pets.active;
  if (damage > 0 && Q.sim?.on && !Q.forecasting && D.PET[id]) {
    const row = (Q.sim.companionWork ||= {})[id] ||= {tricks:{}};
    row.damage = (row.damage || 0) + damage;
  }
  return damage;
};
UI.companionWorkHtml = sum => {
  const rows = Object.entries(sum.companionWork || {}).filter(([id]) => D.PET[id]);
  if (!rows.length) return '';
  return `<section class="wb-sec muse-companions"><h3>Your companions helped</h3>${rows.map(([id, work]) => `<div class="muse-companion-row">${Q.petSprite(D.PET[id],48)}<div><b>${Q.esc(D.PET[id].name)}</b>${work.damage ? `<p>${Q.fmt(work.damage)} support damage dealt.</p>` : ''}${work.actions ? `<p>Worked alongside you for ${Q.fmt(work.actions)} completed action${work.actions === 1 ? '' : 's'}.</p>` : ''}${!Object.keys(work.tricks || {}).length && !work.damage ? `<small>${Q.esc(Q.beastPassiveText ? Q.beastPassiveText(id) : D.PET[id].text)}</small>` : ''}${Object.entries(work.tricks || {}).map(([name,n]) => `<p>${Q.esc(name)} triggered ${Q.fmt(n)} time${n === 1 ? '' : 's'}.</p>`).join('')}</div></div>`).join('')}</section>`;
};
const welcome = UI.welcomeBody;
UI.welcomeBody = (sum, gap) => welcome(sum, gap).replace('<div class="wb-activities">', UI.companionWorkHtml(sum) + '<div class="wb-activities">');
})();
