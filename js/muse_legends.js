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
const step = sk => D.DEPTH_REWARDS[sk]?.find(s => s.kind === 'legend');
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
/* the story Elder Peg tells for each legend: the quest's name, how she asks, what she says when you bring it */
const TELL = {
  fishing: ['The Fish Nobody Landed', 'There’s a carp, pet, and she’s older than I am. The Pinders have been after her for three generations and all they’ve got is a scale. Have a go with the harpoon, and mind which way the wind is.', 'That’s her scale! That’s bigger than the Pinders’ one. Oh, don’t tell them it’s bigger, pet.'],
  woodcutting: ['The Middle of the Tree', 'My uncle cut down a tree once and the middle was warm. He put it straight back in the ground, would you believe, and he never told us where. If you’re out with the old trees, have a feel.', 'It is warm. Well, I owe my uncle an apology, and he’s been dead since I was twelve.'],
  mining: ['What Fell on the Hill', 'Something came down on the hill the year I was married, pet, and it went straight in and kept going. It’ll be a long way down by now. Go slowly and tap first.', 'That’s it, is it? It broke every window in the lane, that did, and I could put it in my apron.'],
  thieving: ['The Ring in the Dresser', 'There’s a guild of them, you know, pet, with a master and a ring and everything. My mother did his washing. She always said he’d lose that ring one day and blame the dresser.', 'Put that away before somebody sees it. Is it real? My mother said it was only plate.'],
  farming: ['Somebody’s Seed Tin', 'There was a tin of seeds, pet, that went from house to house when I was small. You took a pinch and you put a pinch back. It went missing the year of the floods. I think about the beans.', 'There’s my gran’s writing, look. “Beans, good.” She never could say much about a bean.'],
  hunting: ['The White Stag', 'I saw it once, pet. I was seven and nobody believed me, because I’d also said I’d seen a mermaid. All white, and it dropped an antler every spring like the rest of them. Get yourself a blind and sit still.', 'Oh. That’s it. That’s exactly it. I’m going to go and tell my sister.'],
  cooking: ['The Letter with Gravy On', 'Mabel’s aunt wrote her best recipe down in a letter and then lost it, pet, and they’ve not spoken of it since. It wants doing slowly, whatever it is. I’d try simmering.', '“More butter”, three times. That’s her. Shall we tell Mabel now, or shall we have a go at it first?'],
  smithing: ['E.D.', 'Smith Edda had a little punch, pet, with her letters on it, and she only used it when she was pleased. She used it four times. It’ll have rolled under something. Take your time over the tempering, she always did.', 'E.D. Fancy that. She did my gate hinges, you know. She didn’t sign them.'],
  crafting: ['Three Pieces', 'There was a necklace broken in the raid, my cousin’s it was, and it went three ways in three pockets. If you’re stitching small and careful, pet, you’ll be the one to put it right.', 'I can’t see where it was broken. No, I can feel it. Don’t tell her, she’ll only look for it.'],
  carpentry: ['A Bit of an Offcut', 'Somebody down in Saltmere carved a figure out of a bit of scrap, pet, and it’s that like the harbourmaster that it had to be hidden. Use seasoned wood, it doesn’t split when you do the nose.', 'Oh, that’s wicked. That’s her exactly, that’s how she stands. Put it somewhere she won’t go.'],
  herbalism: ['Nine Drops', 'There was a bottle, pet, when I was little, and you got one drop if you were really bad. My brother had one. He’s ninety-one and he’s up a ladder as we speak. It’s steeped cold, I know that much.', 'Is that all there is? Well, it always was a small bottle. Keep it for somebody who needs it, not for a cough.'],
  enchanting: ['Half a Shopping List', 'They say the first enchanter wrote everything down on the back of something else, pet. I can believe it. My husband did our wedding on the back of a coal bill. Ink it slowly.', '“Eggs, thread, lamp.” That’s a shopping list, pet. That’s somebody’s Tuesday.'],
  sailing: ['The Bell at Midnight', 'There’s a ship’s bell somewhere out there that rings by itself, pet, and it isn’t one of ours, I asked. You’d want to go at night and steer by the stars.', 'It’s just gone off in my hand. No, I’ll hold it. Ilsa won’t like this at all.'],
  exploration: ['Every Town Spelled Wrong', 'The first person who ever walked this road drew it, pet, and couldn’t spell. We were Whitey Grin. The map’s buried somewhere along the way, so you’ll want a spade.', '“Whitey Grin.” There it is. Do you know, I think I like it.']
};
for (const [sk, config] of Object.entries(D.DEPTH_CFG)) {
  if (!config.legend || !step(sk)) continue;
  const title = D.DEPTH_SKILL_NAME(sk), method = D.DEPTH_METHODS[sk]?.find(m => m.id === config.legend.method)?.name || 'the legendary method';
  const tell = TELL[sk] || ['A legend in ' + title, 'There’s an old story about this one, pet. Have a look.', 'Well, I never.'];
  const quest = { id:'legend_lead_' + sk, name:tell[0], town:'willowbrook', giver:'Elder Peg', adv:1, main:false, legendSkill:sk, spoken:true, rtype:'legend',
    blurb:tell[1], thanks:tell[2],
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
  return `<div class="muse-discovery"><b>${got ? 'Rare find recorded' : 'A rare find is waiting here'}</b><p>${got ? Q.esc(D.ITEMS[rare.item].name) : `${Q.fmt(n)} / ${Q.fmt(D.DEPTH_RARE_GUARANTEE)} successful actions, may appear early`}</p>${!got ? `<span class="bar"><i style="width:${n / D.DEPTH_RARE_GUARANTEE * 100}%"></i></span><small>Progress continues while you are away.</small>` : ''}</div>`;
};
const block = UI.depthBlock;
UI.depthBlock = (sk,key,opts) => {
  const html = block(sk,key,opts), gate = step(sk);
  if (!html || opts?.part === 'choices' || !gate || Q.lvl(sk) < gate.lvl || !D.DEPTH_CFG[sk]?.legend) return html;
  const r = lead(sk), found = Q.depthState().found[D.DEPTH_CFG[sk].legend.id];
  return html.replace(/<\/div>$/, '') + `<button class="btn sm" data-do="openquest" data-a="legend_lead_${sk}">${Q.ico('book')}${found ? 'Legend found' : r.notes < 50 ? `Field notes ${r.notes}/50` : r.proof < 50 ? `Test the lead ${r.proof}/50` : `Follow the trail ${r.search}/250`}</button></div>`;
};
})();
