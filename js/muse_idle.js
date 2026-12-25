/* Unattended methods keep their output trade-offs without adding injuries or equipment damage. */
(() => {
const Q = window.DQ, UI = Q.ui;
Q.unattended = () => !!Q.sim?.on || !!Q.worldIdle?.();
/* what leaving it running means for this skill, and nothing about the others (writing pass, 13 Dec 2026) */
const IDLE_TIP = {
  thieving: 'Keeps lifting while you’re away. A slip then costs no health, and nobody gets any warier.',
  hunting: 'Keeps hunting while you’re away, and field traps don’t break then.'
};
const block = UI.depthBlock;
UI.depthBlock = (skill, key, opts) => {
  const html = block(skill, key, opts);
  if (opts?.part === 'choices') return html;
  if (!html || !IDLE_TIP[skill]) return html;
  return html.replace(/<\/div>$/, '') + `<span class="muse-idle-note" data-tip="text:${IDLE_TIP[skill]}">${Q.ico('shield')}Safe to leave running</span></div>`;
};
})();
