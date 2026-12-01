/* Unattended methods keep their output trade-offs without adding injuries or equipment damage. */
(() => {
const Q = window.DQ, UI = Q.ui;
Q.unattended = () => !!Q.sim?.on || !!Q.worldIdle?.();
const block = UI.depthBlock;
UI.depthBlock = (skill, key, opts) => {
  const html = block(skill, key, opts);
  if (opts?.part === 'choices') return html;
  if (!html || !['mining','thieving','hunting','fishing'].includes(skill)) return html;
  return html + `<span class="muse-idle-note" data-tip="text:Tasks and spot events resolve automatically. While unattended, failed pickpockets cause no injury or notoriety, shoring cannot collapse and field traps do not break.">${Q.ico('shield')}Safe to leave running</span>`;
};
})();
