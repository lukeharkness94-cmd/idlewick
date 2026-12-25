/* Idlewick: the world map. The picture is one hand-drawn sheet on a table (js/hand_map.js, A.HANDMADE.MAP), two map units
   to an art pixel, with the towns, the live labels and the hero's marker laid over it. The map is 980 x 500 units; the
   svg is shown at a whole or half step of that (art pixels stay whole) and the table fills the rest of the panel. The sea
   is known on a 196 x 100 grid, one cell per 5 map units (UI.mapCells), for js/life.js. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { esc } = DQ;
const W = 196, H = 100, CELL = 5, INK = '#2a1f1c';
const hand = () => DQ.pixelArt && DQ.pixelArt.HANDMADE && DQ.pixelArt.HANDMADE.MAP;
/* a drawing's picture, one canvas pixel to an art pixel */
const picture = g => { const cv = document.createElement('canvas'); cv.width = g.w; cv.height = g.h; const x = cv.getContext('2d'), im = x.createImageData(g.w, g.h), d = im.data; for (let i = 0; i < g.d.length; i++) { const c = g.d[i]; if (!c) continue; const n = parseInt(c.slice(1), 16), o = i * 4; d[o] = n >> 16; d[o + 1] = n >> 8 & 255; d[o + 2] = n & 255; d[o + 3] = 255; } x.putImageData(im, 0, 0); return cv; };
UI.mapPicture = picture;
/* which cells are open sea, and which touch the shore: where js/life.js lets the sea glint and moors a boat */
function seaCells() {
  const x = document.createElement('canvas').getContext('2d'), M = hand(), land = M ? new Path2D('M' + M.coast.map(p => p.join(' ')).join('L') + 'Z') : new Path2D(UI.MAP_LAND);
  const isLand = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) isLand[j * W + i] = x.isPointInPath(land, (i + .5) * CELL, (j + .5) * CELL) ? 1 : 0;
  const L = (i, j) => isLand[j * W + i], sea = [], shore = [];
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (!L(i, j)) (L(i + 1, j) || L(i - 1, j) || L(i, j + 1) || L(i, j - 1) ? shore : sea).push([i, j]);
  UI.mapCells = { W, H, CELL, sea, shore };
}
const cache = {}, towns = {};
function mapImage() {
  if (!UI.mapCells) seaCells(); const M = hand(); if (!M) return null;
  const key = DQ.sheetKey(); return cache[key] || (cache[key] = UI.mapSheet().toDataURL());
}
/* the sheet as a canvas, for a town's own piece of it (js/chart_page.js); it changes when a road opens */
DQ.sheetKey = () => D.TOWNS.map(t => DQ.townUnlocked(t.id) ? 1 : 0).join('');
let sheetCv = null; UI.mapSheet = () => { const M = hand(); if (!M) return null; const key = DQ.sheetKey(); if (!sheetCv || sheetCv.key !== key) sheetCv = { key, cv: picture(M.sheet(id => DQ.townUnlocked(id))) }; return sheetCv.cv; };
const townPic = id => { const M = hand(), g = M && M.town(id); return g ? (towns[id] || (towns[id] = picture(g).toDataURL())) : null; };
UI.mapSVG = sel => {
  const cur = DQ.S.town, ct = D.TOWN[cur], L = DQ.S.look, eq = DQ.S.equip, I = D.ITEMS;
  const segs = D.TOWNS.slice(0, -1).map((t, i) => { const b = D.TOWNS[i + 1], dx = (b.x - t.x) * .55; return `<path id="seg${i}" d="M${t.x} ${t.y}C${t.x + dx} ${t.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}" fill="none" stroke="none"/>`; }).join('');
  const marks = D.TOWNS.map(t => {
    const open = DQ.townUnlocked(t.id), isSel = t.id === sel, isCur = t.id === cur;
    const own = townPic(t.id), pic = own ? `<image href="${own}" x="-32" y="-38" width="64" height="52" class="pxsvg ${open ? '' : 'dimmed'}"/>` : `<image href="${DQ.spr24Url('town_' + t.id)}" x="-24" y="-34" width="48" height="48" class="pxsvg ${open ? '' : 'dimmed'}"/>`;
    return `<g class="mt ${open ? '' : 'locked'} ${isSel ? 'sel' : ''}" transform="translate(${t.x} ${t.y})" data-do="mapsel" data-a="${t.id}" tabindex="0" role="button" aria-label="${open ? esc(t.name) : 'Unknown road'}${open ? '' : ', locked'}">
      <rect x="-26" y="-26" width="52" height="52" fill="transparent"/>
      ${isSel ? `<g class="selbr" fill="#f3d58a" stroke="${INK}" stroke-width="2" paint-order="stroke"><path d="M-38 -44h14v4h-10v10h-4zM38 -44h-14v4h10v10h4zM-38 20h14v-4h-10v-10h-4zM38 20h-14v-4h10v-10h4z"/></g>` : ''}
      ${pic}
      ${open ? '' : `<g style="color:#f3e6c0"><use href="#i-lock" x="-9" y="-6" width="18" height="18"/></g>`}
      <text x="${open ? Math.min(0, 972 - t.x - t.name.length * 5.4).toFixed(0) : 0}" y="${open && t.x + t.name.length * 5.4 > 972 ? 62 : 44}" text-anchor="middle" class="ml">${open ? esc(t.name) : '???'}</text>
      ${isCur ? `<rect x="-24" y="22" width="48" height="4" fill="#f3d58a" stroke="${INK}" stroke-width="2" paint-order="stroke" class="curbar"/>` : ''}</g>`;
  }).join('');
  const hero = DQ.heroUrl(L, eq.body ? I[eq.body].col : L.tunic, eq.head ? I[eq.head].col : undefined);
  /* the svg's own box is a whole number of half maps wide (980, 1470, 1960...) so an art pixel is a whole number of page
     pixels, or the panel's width when that is less; the drawing runs on past the map's edge and the panel cuts it */
  const M = hand(), url = mapImage(), pic = url ? `<image href="${url}" x="${-M.ox * 2}" y="${-M.oy * 2}" width="${M.w * 2}" height="${M.h * 2}" preserveAspectRatio="none" class="pxsvg"/>` : '';
  /* what the hero's walks have found and the long walks they've taken (js/chart_page.js), and their name at Exploration 99 */
  const routes = UI.mapRoutes ? UI.mapRoutes() : '', finds = (UI.mapMarks ? UI.mapMarks() : []).map(m => `<image href="${m.url}" x="${Math.round(m.x) * 2 - m.w}" y="${(Math.round(m.y) - m.h) * 2}" width="${m.w * 2}" height="${m.h * 2}" class="pxsvg found-mark" data-tip="text:${esc(m.name)}. ${esc(m.say)}"/>`).join('');
  /* the herd, wherever it's got to (js/herd.js) */
  const herd = UI.herdMark ? UI.herdMark() : '';
  const named = DQ.mapNamed && DQ.mapNamed() ? `<text x="212" y="4" text-anchor="middle" class="ml signed">Mapped by ${esc(DQ.S.name || 'Adventurer')}</text>` : '';
  return `<div class="map-table" style="flex:1 1 auto;min-height:0;display:flex;justify-content:center;overflow:hidden;border-radius:8px;background:${M ? M.table : '#5c4033'}"><svg class="map pxmap" style="flex:none;height:100%;overflow:visible;background:none;border-radius:0;width:min(100%,980px);width:max(min(100%,980px),round(down,100%,490px))" viewBox="0 0 980 500" role="group" aria-label="World map">${pic}${segs}${routes ? `<image href="${routes}" x="0" y="0" width="980" height="500" class="pxsvg"/>` : ''}${finds}${marks}${herd}${named}
    <g id="hero-pin" transform="translate(${ct.x} ${ct.y - 40})" class="pin"><image href="${hero}" x="-24" y="-40" width="48" height="48" class="pxsvg bobsvg"/></g></svg></div>`;
};
})();
