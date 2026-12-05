/* Settings → Interface size: 90% to 130%, on top of the automatic fit (js/scale.js). Desktop only. The larger steps
   (owner, 5 Dec 2026: legibility) zoom the whole interface, text, controls and pixel art together, as far as the layout
   holds: js/scale.js never lets a step leave a page smaller than 1176 x 736 design px, so Largest is the full 130% at
   1920 x 1080 and stops at 104% zoom (122% of the fitted size) on a 1366 x 768 laptop. */
(() => {
  const DQ = window.DQ, UI = DQ.ui;
  const OPTS = [[0.9, 'Smaller'], [1, 'Standard'], [1.15, 'Larger'], [1.3, 'Largest']];
  UI.DO.uiscale = v => { DQ.S.settings.uiScale = +v; DQ.applyScale && DQ.applyScale(); UI.fitDock?.(); DQ.save && DQ.save(); UI.render(false); };
  const settings0 = UI.V.settings;
  if (settings0) UI.V.settings = () => { const cur = +(DQ.S.settings.uiScale || 1);
    return settings0() + `<section class="panel ui-size"><div class="phead"><h2>Interface size</h2><small>Desktop · fits your screen automatically, then this</small></div><div class="btnrow wrap">${OPTS.map(([v, n]) => `<button class="btn ${Math.abs(cur - v) < .01 ? 'on' : ''}" data-do="uiscale" data-a="${v}" aria-pressed="${Math.abs(cur - v) < .01}" data-tip="text:${Math.round(v * 100)}% of the size that fits your screen">${n}</button>`).join('')}</div></section>`; };
})();
