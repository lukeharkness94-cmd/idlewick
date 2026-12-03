/* Earned discovery uses the existing Field Guide, quests and legendary grants. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
(Q.saveChecks ||= []).push(state => {
  const depth = state.depth;
  if (!depth || typeof depth !== 'object') return;
  for (const key of ['rareProgress','legendLeads']) {
    if (!depth[key] || typeof depth[key] !== 'object' || Array.isArray(depth[key])) depth[key] = {};
  }
  for (const [id,n] of Object.entries(depth.rareProgress)) {
    if (!D.DEPTH_RARE[id]) delete depth.rareProgress[id];
    else depth.rareProgress[id] = Math.max(0,Math.min(4000,Math.floor(Number(n)||0)));
  }
  for (const [sk,r] of Object.entries(depth.legendLeads)) {
    if (!D.DEPTH_CFG[sk]?.legend || !r || typeof r !== 'object') { delete depth.legendLeads[sk]; continue; }
    for (const [key,cap] of [['notes',50],['proof',50],['search',250]]) r[key] = Math.max(0,Math.min(cap,Math.floor(Number(r[key])||0)));
  }
});
const lead = sk => {
  const records = Q.depthState().legendLeads ||= {};
  return records[sk] ||= { notes:0, proof:0, search:0 };
};
const step = sk => (sk === 'sailing' ? D.SAILING_REWARDS : D.DEPTH[sk])?.find(s => s.kind === 'legend');
Q.legendLeadTick = (sk, key) => {
  const gate = step(sk); if (!gate || Q.lvl(sk) < gate.lvl - 10 || !D.DEPTH_CFG[sk]?.legend) return;
  const r = lead(sk), L = D.DEPTH_CFG[sk].legend;
  let event;
  if (r.notes < 50) { r.notes++; event = 'legend_work'; }
  else if (r.proof < 50 && Q.depthMethod(sk).id === L.method) { r.proof++; event = 'legend_method'; }
  else if (r.proof >= 50 && Q.depthLegendOk(sk, key)) r.search = Math.min(250, r.search + 1);
  if (event) Q.qev(event, sk);
};
Q.legendEarned = sk => lead(sk).search >= 250;
for (const [sk, config] of Object.entries(D.DEPTH_CFG)) {
  if (!config.legend || !step(sk)) continue;
  const title = D.DEPTH_SKILL_NAME(sk), method = D.DEPTH_METHODS[sk]?.find(m => m.id === config.legend.method)?.name || 'the legendary method';
  const quest = { id:'legend_lead_' + sk, name:'A legend in ' + title, town:'willowbrook', giver:'Elder Wren', adv:1, main:false, legendSkill:sk, spoken:true,
    blurb:`There is a story in the old records, pet. ${config.legend.text} Bring together fifty field notes, test ${method.toLowerCase()} fifty times, then follow the trail in the right weather or hour. You might stumble across it early. If you keep following the signs, you will find it.`,
    thanks:'I knew there was something in those old stories. You have given the next person something better than a rumour to follow.',
    obj:[{ev:'legend_work',key:sk,n:50,label:'Gather 50 field notes through your usual work'}, {ev:'legend_method',key:sk,n:50,label:`Test ${method.toLowerCase()} 50 times after gathering the notes`}, {ev:'legend_find',key:sk,n:1,label:'Follow the trail and find the legend'}], reward:{xp:{[sk]:250}} };
  D.QUESTS.push(quest); D.QM[quest.id] = quest;
}
const unlocked = Q.questUnlocked;
Q.questUnlocked = quest => unlocked(quest) && (!quest.legendSkill || Q.skillUnlocked(quest.legendSkill) && Q.lvl(quest.legendSkill) >= step(quest.legendSkill).lvl);
const hidden = Q.questHidden;
Q.questHidden = quest => !!hidden?.(quest) || !!(quest.legendSkill && !S().q[quest.id] && Q.lvl(quest.legendSkill) < step(quest.legendSkill).lvl);
const blockers = Q.questBlockers;
Q.questBlockers = quest => {
  const result = blockers(quest), sk = quest.legendSkill;
  if (sk && (!Q.skillUnlocked(sk) || Q.lvl(sk) < step(sk).lvl)) result.push(`${D.DEPTH_SKILL_NAME(sk)} ${step(sk).lvl} opens this legend.`);
  return result;
};
const progress = Q.objProg;
Q.objProg = (quest, state, index) => {
  if (!quest.legendSkill || !state) return progress(quest,state,index);
  const sk = quest.legendSkill, r = lead(sk);
  if (Q.depthState().found[D.DEPTH_CFG[sk].legend.id]) return quest.obj[index].n;
  return [r.notes,r.proof,0][index];
};
const page = Q.objPage;
Q.objPage = (quest, objective) => quest.legendSkill ? D.SK[quest.legendSkill].page : page(quest,objective);
UI.rareProgressHtml = (kind, id) => {
  const key = (kind === 'creature' && Q.isAnimal?.(id) ? 'hunt' : kind) + ':' + id;
  const rare = Object.values(D.DEPTH_RARE).find(r => r.spot === key);
  if (!rare) return '';
  const z = Q.depthState(), got = z.found[rare.item], n = Math.min(D.DEPTH_RARE_GUARANTEE, Number(z.rareProgress?.[rare.item]) || 0);
  return `<div class="muse-discovery"><b>${got ? 'Rare find recorded' : 'A rare find is waiting here'}</b><p>${got ? Q.esc(D.ITEMS[rare.item].name) : `${Q.fmt(n)} / ${Q.fmt(D.DEPTH_RARE_GUARANTEE)} successful actions · may appear early`}</p>${!got ? `<span class="bar"><i style="width:${n / D.DEPTH_RARE_GUARANTEE * 100}%"></i></span><small>Progress continues while you are away.</small>` : ''}</div>`;
};
const block = UI.depthBlock;
UI.depthBlock = (sk,key,opts) => {
  const html = block(sk,key,opts), gate = step(sk);
  if (!html || !gate || Q.lvl(sk) < gate.lvl || !D.DEPTH_CFG[sk]?.legend) return html;
  const r = lead(sk), found = Q.depthState().found[D.DEPTH_CFG[sk].legend.id];
  return html + `<button class="btn sm" data-do="openquest" data-a="legend_lead_${sk}">${Q.ico('book')}${found ? 'Legend found' : r.notes < 50 ? `Field notes ${r.notes}/50` : r.proof < 50 ? `Test the lead ${r.proof}/50` : `Follow the trail ${r.search}/250`}</button>`;
};
})();
