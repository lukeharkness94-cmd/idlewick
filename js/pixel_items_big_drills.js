/* Idlewick pixel art: where the practice yards' targets come from (owner, 12 Dec 2026: "Own 64x64 drawings"). Melee's
   training yard (straw dummy, oak post, iron man on his spring, runed dummy) and Ranged's archery range (hay-bale butts,
   swinging target, the long range, the windy one) are drawn by hand (docs/hand-art.md): each target's 64 x 64 card in
   js/hand_land_2.js (A.NODE_BIG, 'drill:<style>:<target>') and its larger drawing for the yard itself in
   js/hand_work_2.js (A.HANDMADE.yard), a dummy a little under a man's height, the butts chest high. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.NODE_BIG) return;
const grid = g => (g && g.d ? { w: g.w, h: g.h, hand: true, render: () => g.d } : null);
/* the practice target as the yard shows it, at the scene's own pixel size. A canvas, cached; null for an unknown drill or
   when its drawing is not there */
const scenes = new Map();
A.drillScene = id => { if (!scenes.has(id)) { const H = A.HANDMADE, s = grid(H && H.yard && H.yard(id)); scenes.set(id, s ? A.toCanvas(s) : null); } return scenes.get(id); };
/* the same as a picture for the scene before work starts: { url, w, h } */
const sceneUrls = new Map();
A.drillSceneUrl = id => { if (!sceneUrls.has(id)) { const c = A.drillScene(id); sceneUrls.set(id, c ? { url: c.toDataURL(), w: c.width, h: c.height } : null); } return sceneUrls.get(id); };
/* small chips (the field guide's Next up): a 32 x 32 window of the card around the thing you strike */
const CROP = { 'melee:straw': [32, 18], 'melee:oak': [32, 20], 'melee:iron': [34, 18], 'melee:runed': [32, 18], 'ranged:butts': [32, 34], 'ranged:swing': [41, 40], 'ranged:long': [34, 31], 'ranged:wind': [38, 31] };
A.drillCardUrl = id => { const f = CROP[id] && A.NODE_BIG['drill:' + id]; if (!f) return null; return A.url('drillcard:' + id, () => { const g = f.G ? f.G() : null, cols = g ? g.d : f().render(), [cx, cy] = CROP[id], x0 = Math.max(0, Math.min(32, cx - 16)), y0 = Math.max(0, Math.min(32, cy - 16)), out = new Array(32 * 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) out[y * 32 + x] = cols[(y + y0) * 64 + x + x0]; return { w: 32, h: 32, hand: true, render: () => out }; }); };
})();
