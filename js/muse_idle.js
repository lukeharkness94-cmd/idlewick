/* Unattended methods keep their output trade-offs without adding injuries or equipment damage. */
(() => {
const Q = window.DQ, UI = Q.ui;
Q.unattended = () => !!Q.sim?.on || !!Q.worldIdle?.();
/* what leaving it running means for this skill, and nothing about the others (writing pass, 13 Dec 2026) */
const IDLE_TIP = {
  fishing: 'Keeps fishing while you’re away. A shoal or a frenzy plays out by itself.',
  mining: 'Keeps mining while you’re away, and the shoring never gives way then.',
  thieving: 'Keeps lifting while you’re away. A slip then costs no health and no notoriety.',
  hunting: 'Keeps hunting while you’re away, and field traps don’t break then.'
};
const block = UI.depthBlock;
UI.depthBlock = (skill, key, opts) => {
  const html = block(skill, key, opts);
  if (opts?.part === 'choices') return html;
  if (!html || !['mining','thieving','hunting','fishing'].includes(skill)) return html;
  return html.replace(/<\/div>$/, '') + `<span class="muse-idle-note" data-tip="text:${IDLE_TIP[skill]}">${Q.ico('shield')}Safe to leave running</span></div>`;
};
})();
