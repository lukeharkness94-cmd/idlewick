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
  fishing: ['The Fish Nobody Landed', 'Have you heard about the old carp, pet? The Pinder family have been trying to catch her for three generations, and all they’ve got to show for it is one scale. I think you could do better. Keep notes while you’re fishing and try the harpoon, and see if you can find her.', 'That’s her scale! That’s bigger than the Pinders’ one. Oh, don’t tell them it’s bigger, pet.'],
  woodcutting: ['The Middle of the Tree', 'My uncle always said he’d cut down a tree that was warm in the middle, pet. Nobody believed him, and he never told us where it was. Would you look for another one? Keep notes while you’re cutting, and try the old-growth trees, because it was a very old one.', 'It is warm. Well, I owe my uncle an apology, and he’s been dead since I was twelve.'],
  mining: ['What Fell on the Hill', 'Something fell out of the sky the year I was married, pet. It landed on the hill and went straight into the ground, and nobody’s ever dug it up. Would you like to try? Keep notes while you’re mining, and do some prospecting first, because it’ll be a long way down by now.', 'So that’s it, is it? It broke every window in the lane when it came down, and I could carry it home in my apron.'],
  thieving: ['The Ring in the Dresser', 'Did you know there’s a guild of thieves, pet? My mother used to do the washing for the man in charge of it. He had a ring he was very proud of, and she always said he’d lose it down the back of a dresser one day. Keep notes while you’re out, wear a disguise, and see if you can find it.', 'Put that away before somebody sees it. Is it real? My mother said it was only plate.'],
  farming: ['Somebody’s Seed Tin', 'When I was small, pet, there was a tin of seeds that went from house to house. You took a pinch out and you put a pinch back. It got lost the year of the floods, and I’d love to see it again. Keep notes while you’re farming and try rotating your crops. I’m sure it’s in somebody’s field.', 'There’s my gran’s writing, look. “Beans, good.” I’ll put some in by the wall and see.'],
  hunting: ['The White Stag', 'I saw a white stag once, pet, when I was seven. Nobody believed me, because the week before I’d said I’d seen a mermaid. Would you look for it? Keep notes while you’re hunting, and sit still in a blind, because it’s very shy. It must drop its antlers somewhere.', 'Oh. That’s it. That’s exactly it. I’m going to go and tell my sister.'],
  cooking: ['The Letter with Gravy On', 'Mabel’s aunt wrote her best recipe down in a letter, pet, and then she lost the letter. Nobody’s been able to make it since. I’d love to find it for Mabel. Keep notes while you’re cooking, and try simmering things slowly, because that’s how her aunt did everything.', '“More butter”, three times. That’s her. Shall we tell Mabel now, or shall we have a go at it first?'],
  smithing: ['E.D.', 'Smith Edda had a little stamp with her initials on it, pet, and she only used it when she was really pleased with something. That was four times in her whole life. Nobody’s seen the stamp since she left. Keep notes while you’re smithing, and take care over the tempering, because she always did. I think it’s still here somewhere. Would you look out for it?', 'E.D. Well, fancy that. She did my gate hinges, you know, pet, and she never signed them. I’ll have to have a word with her.'],
  crafting: ['Three Pieces', 'My cousin had a necklace that got broken in the raid, pet. Three people picked up a piece each, and we’ve never had them all back together. Would you try and mend it for her? Keep notes while you’re crafting, and practise your careful stitching, because the pieces are tiny.', 'I can’t see where it was broken. No, I can feel it. Don’t tell her, she’ll only look for it.'],
  carpentry: ['A Bit of an Offcut', 'Somebody in Saltmere carved a little wooden figure of the harbourmaster, pet, and it was so like her that they had to hide it. Would you try and find it? I’d love to see it. Keep notes while you’re at the bench and get used to seasoned wood, because that’s what they carved it from.', 'Oh, that’s wicked. That’s her exactly, that’s how she stands. Put it somewhere she won’t go.'],
  herbalism: ['Nine Drops', 'We had a bottle of medicine in the house when I was little, pet, and you got one drop if you were really ill. My brother had some. He’s ninety-one now and he still goes up ladders. Could you find out what was in it? I only know that it was steeped cold. Keep notes while you’re brewing.', 'Is that all there is? Well, it always was a small bottle. Keep it for somebody who needs it, not for a cough.'],
  enchanting: ['Half a Shopping List', 'They say the very first enchanter wrote her notes on the back of a shopping list, pet, because it was the only paper in the house. Half of it’s supposed to be about somewhere. Would you look for it? Keep notes while you’re enchanting, and do your inking slowly, the way she did.', '“Eggs, thread, lamp.” It really is a shopping list, pet. I’ve got one just like it at home.'],
  sailing: ['The Bell at Midnight', 'People keep telling me they’ve heard a ship’s bell out at sea at night, pet, and there’s no ship there. Would you go and look? Keep notes while you’re sailing, and steer by the stars, because it only rings at midnight.', 'It’s just gone off in my hand. No, I’ll hold it. Ilsa won’t like this at all.'],
  exploration: ['Every Town Spelled Wrong', 'The first person who ever walked this road drew a map of it, pet, and they couldn’t spell. We’re down as Whitey Grin. It’s supposed to be buried somewhere along the way. Keep notes while you’re exploring and take a spade with you, and see if you can dig it up.', 'There we are, “Whitey Grin”. Do you know, pet, I think I like it.']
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
  return `<div class="muse-discovery"><b>${got ? 'Rare find recorded' : 'A rare find is waiting here'}</b><p>${got ? Q.esc(D.ITEMS[rare.item].name) : `${Q.fmt(n)} / ${Q.fmt(D.DEPTH_RARE_GUARANTEE)} successful actions, may appear early`}</p>${!got ? `<span class="bar"><i style="width:${n / D.DEPTH_RARE_GUARANTEE * 100}%"></i></span><small>Time away counts too.</small>` : ''}</div>`;
};
const block = UI.depthBlock;
UI.depthBlock = (sk,key,opts) => {
  const html = block(sk,key,opts), gate = step(sk);
  if (!html || opts?.part === 'choices' || !gate || Q.lvl(sk) < gate.lvl || !D.DEPTH_CFG[sk]?.legend) return html;
  const r = lead(sk), found = Q.depthState().found[D.DEPTH_CFG[sk].legend.id];
  return html.replace(/<\/div>$/, '') + `<button class="btn sm" data-do="openquest" data-a="legend_lead_${sk}">${Q.ico('book')}${found ? 'Legend found' : r.notes < 50 ? `Field notes ${r.notes}/50` : r.proof < 50 ? `Test the lead ${r.proof}/50` : `Follow the trail ${r.search}/250`}</button></div>`;
};
})();
