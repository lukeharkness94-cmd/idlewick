/* A finished item at a bench only moves a few counts (26 Dec 2026, review stage 3): cooking a shrimp drew the whole Cooking
   page again, a freeze of 0.2 to 0.4 s every two seconds. The page's own text is now built and compared with what was
   last drawn. Where only words and tooltips differ, those are changed where they stand; anything else (a recipe that ran
   out, a new row, another state) is drawn afresh as before. Loaded after every script that dresses UI.V.recipes. */
(() => {
const DQ = window.DQ, UI = DQ.ui, drawn = { view: null, html: null };
const WORDS = ['data-tip', 'aria-label', 'title'];
const base = UI.V.recipes; let drawing = 0;
UI.V.recipes = sk => { const html = base(sk); if (drawing) { drawn.view = sk; drawn.html = html; } return html; };
const render0 = UI.render;
UI.render = (...a) => { drawing++; if (UI.view !== drawn.view) drawn.html = null; try { return render0(...a); } finally { drawing--; } };
const box = document.createElement('textarea'), plain = s => { box.innerHTML = s; return box.value; };
const attrs = tag => { const m = new Map(); for (const [, k, v] of tag.matchAll(/\s([\w-]+)="([^"]*)"/g)) m.set(k, v); return m; };
/* a bar that grew: the same piece, found by everything about it except its style */
const css = s => new Map((s || '').split(';').filter(Boolean).map(d => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }));
const bar = (tag, x, to) => { const a = css(x.get('style')), b = css(to), set = []; if (a.size !== b.size) return null; for (const [k, v] of b) if (a.get(k) !== v) { if (!/%$/.test(v) || !a.has(k)) return null; set.push([k, a.get(k), v]); }
  const data = [...x].filter(([k]) => k.startsWith('data-')), cls = (x.get('class') || '').trim().split(/\s+/).filter(Boolean);
  return { bar: tag.match(/^<(\w+)/)[1] + cls.map(c => '.' + CSS.escape(c)).join('') + data.map(([k, v]) => `[${k}="${CSS.escape(plain(v))}"]`).join(''), set, many: data.length > 0 }; };
/* what would have to change: [{ attr, from, to } | { from, to }], or null when it is more than words */
const compare = (a, b) => {
  const A = a.split(/(<[^>]*>)/), B = b.split(/(<[^>]*>)/), out = []; if (A.length !== B.length) return null;
  let live = false; /* a figure bound with data-b looks after itself (UI.upd) */
  for (let i = 0; i < A.length; i++) {
    const tag = A[i][0] === '<';
    if (A[i] !== B[i]) {
      if (!tag) { if (!live) out.push({ from: plain(A[i]), to: plain(B[i]) }); }
      else { const x = attrs(A[i]), y = attrs(B[i]); if (B[i][0] !== '<' || x.size !== y.size || A[i].match(/^<\/?\w+/)[0] !== (B[i].match(/^<\/?\w+/) || [])[0]) return null;
        for (const [k, v] of y) if (x.get(k) !== v) { if (WORDS.includes(k)) out.push({ attr: k, from: plain(x.get(k) || ''), to: plain(v) }); else if (k !== 'style') return null; else if (!x.has('data-b')) { const c = bar(A[i], x, v); if (!c) return null; out.push(c); } } }
    }
    if (tag && A[i][1] !== '/') live = / data-b="\w+[:"]/.test(A[i]) && !/ data-do=/.test(A[i]); else if (tag) live = false;
  }
  return out;
};
const apply = list => {
  const view = document.getElementById('view'), todo = [];
  for (const c of list) { let hit = 0, there = false; /* some lines keep themselves up to date (the field guide's) and already say it */
    if (c.bar) { for (const el of view.querySelectorAll(c.bar)) { const now = k => el.style.getPropertyValue(k).trim(); if (el.dataset.b) continue; if (c.set.every(([k, , v]) => now(k) === v)) { there = true; continue; } if (!c.set.every(([k, was]) => now(k) === was)) continue; hit++; todo.push(() => c.set.forEach(([k, , v]) => el.style.setProperty(k, v))); } if (hit > 1 && !c.many) return false; }
    else if (c.attr) { for (const el of view.querySelectorAll(`[${c.attr}]`)) if (el.getAttribute(c.attr) === c.to) there = true; else if (el.getAttribute(c.attr) === c.from) { hit++; todo.push(() => el.setAttribute(c.attr, c.to)); } }
    else { const want = c.from.trim(), next = c.to.trim(), w = document.createTreeWalker(view, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (n.nodeValue.trim() === next) there = true; else if (n.nodeValue.trim() === want) { hit++; todo.push(() => { n.nodeValue = c.to; }); } if (hit > 1) return false; }
    if (!hit && !there) return false; }
  todo.forEach(f => f()); return true;
};
/* true when the page now says what a fresh one would */
UI.patchCounts = () => {
  const sk = drawn.view; if (!drawn.html || UI.view !== sk || UI._rt || !UI.V.recipes) return false;
  let html; try { html = DQ.withDrawMemory ? DQ.withDrawMemory(() => base(sk)) : base(sk); } catch (e) { return false; }
  if (UI.freshUses && !UI.freshUses()) return false; /* why you want it now, added after the page is drawn (js/item_uses.js) */
  if (html === drawn.html) return true;
  const list = compare(drawn.html, html); if (!list || list.length > 24 || !apply(list)) return false;
  drawn.html = html; UI.countPatches = (UI.countPatches || 0) + 1; return true;
};
})();
