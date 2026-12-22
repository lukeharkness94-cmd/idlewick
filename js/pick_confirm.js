/* Idlewick: pick, then confirm (owner, 11 Dec 2026: "selecting only highlights, with a clear confirm step before
   committing ... make it evident what each choice does before the player commits"). Every quest decision (a working
   quest's twist, the choice of two rewards, a side story's approach, a story scene's decision) is drawn with
   UI.pickConfirm: clicking an option only highlights it, each option says what it does, and one Confirm button names
   the highlighted option and commits it through the decision's own action, UI.DO[act](a, id). The highlight lives in
   memory only (UI.pcSel); nothing is saved or changed until Confirm. A highlight left on a twist is what its minute's
   timer takes (js/quest_choices.js reads UI.pickHint). */
(() => {
const Q = window.DQ, UI = Q && Q.ui; if (!UI) return;
const esc = Q.esc || (s => String(s));
UI.pcSel = UI.pcSel || {};
/* the highlighted option of a group, if the player picked one */
UI.pickHint = key => UI.pcSel[key] || null;
/* o = { key, act, a, opts: [{ id, label, sub, disabled, why, art: the picture of what it gives, as html }], def, confirm: verb, cls, note: a plain line under the confirm } */
UI.pickConfirm = o => {
  const ok = o.opts.filter(x => !x.disabled), sel = [UI.pcSel[o.key], o.def].find(id => ok.some(x => x.id === id)) || null, cur = ok.find(x => x.id === sel);
  const verb = o.confirm || 'Confirm', short = l => String(l).split(/: | \(/)[0];
  return `<div class="pick-confirm ${o.cls || ''}" data-pc="${esc(o.key)}" data-act="${esc(o.act)}" data-pa="${esc(o.a)}" data-verb="${esc(verb)}">
    <div class="pc-opts" role="radiogroup" aria-label="${esc(o.label || 'Choose one')}">${o.opts.map(x => `<button type="button" class="btn pc-opt ${x.id === sel ? 'on' : ''}" role="radio" aria-checked="${x.id === sel}" data-do="pcpick" data-a="${esc(o.key)}" data-pick="${esc(x.id)}" data-label="${esc(short(x.label))}" ${x.disabled ? 'disabled' : ''}>${x.art ? `<span class="pc-art">${x.art}</span>` : ''}<b>${esc(x.label)}</b>${x.sub || x.why ? `<small>${esc(x.disabled && x.why ? x.why : x.sub)}</small>` : ''}</button>`).join('')}</div>
    <button type="button" class="btn primary pc-go" data-do="pcgo" data-a="${esc(o.key)}" ${cur ? '' : 'disabled'}>${esc(cur ? `${verb}: ${short(cur.label)}` : `Pick one to ${verb.toLowerCase()}`)}</button>${o.note ? `<small class="pc-note">${esc(o.note)}</small>` : ''}</div>`;
};
UI.DO = UI.DO || {};
/* highlight only: the page is not redrawn, so nothing moves and nothing is committed */
/* the option's id is data-pick, never data-b: data-b marks a bound figure the page rewrites */
UI.DO.pcpick = (key, _b, el) => {
  const id = el && el.dataset && el.dataset.pick; if (id == null) return;
  UI.pcSel[key] = id;
  for (const box of document.querySelectorAll(`.pick-confirm[data-pc="${CSS.escape(key)}"]`)) {
    let label = '';
    for (const b of box.querySelectorAll('.pc-opt')) { const on = b.dataset.pick === id; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); if (b.dataset.uiRole) b.dataset.uiSelected = on; if (on) label = b.dataset.label; }
    const go = box.querySelector('.pc-go'); if (go) { go.disabled = !label; go.textContent = label ? `${box.dataset.verb}: ${label}` : go.textContent; }
  }
  Q.sfx && Q.sfx('page');
};
UI.DO.pcgo = (key, _b, el) => {
  const box = (el && el.closest && el.closest('.pick-confirm')) || document.querySelector(`.pick-confirm[data-pc="${CSS.escape(key)}"]`); if (!box) return;
  const on = box.querySelector('.pc-opt.on:not(:disabled)'), fn = UI.DO[box.dataset.act]; if (!on || !fn) return;
  const id = on.dataset.pick; delete UI.pcSel[key];
  fn(box.dataset.pa, id, el);
};
})();
