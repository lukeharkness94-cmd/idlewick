/* Unattended methods keep their output trade-offs without adding injuries or equipment damage. */
(() => {
const Q = window.DQ, UI = Q.ui;
/* is anyone there? a hidden window, or no input for five minutes */
let lastInput = Date.now(); const IDLE = 5 * 60000;
Q.playerInput = () => { lastInput = Date.now(); };
if (typeof addEventListener === 'function') for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(t, Q.playerInput, { passive: true, capture: true });
Q.playerIdle = () => (typeof document !== 'undefined' && document.hidden) || Date.now() - lastInput > IDLE;
Q.unattended = () => !!Q.sim?.on || Q.playerIdle();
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
