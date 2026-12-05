/* Settings → Interface size: 90% to 130%, on top of the automatic fit (js/scale.js). Desktop only. The larger steps
   (owner, 5 Dec 2026: legibility) zoom the whole interface, text, controls and pixel art together; 130% is as far as the
   layout holds at 1920 x 1080 and 1366 x 768 without two-line labels, clipping or overflow (it leaves a page about
   1480 x 830 design px, the same room a 1280 x 720 laptop has at the 85% floor). */
(() => {
  const DQ = window.DQ, UI = DQ.ui;
  const OPTS = [[0.9, 'Smaller'], [1, 'Standard'], [1.15, 'Larger'], [1.3, 'Largest']];
  UI.DO.uiscale = v => { DQ.S.settings.uiScale = +v; DQ.applyScale && DQ.applyScale(); UI.fitDock?.(); DQ.save && DQ.save(); UI.render(false); };
  const settings0 = UI.V.settings;
  if (settings0) UI.V.settings = () => { const cur = +(DQ.S.settings.uiScale || 1);
    return settings0() + `<section class="panel ui-size"><div class="phead"><h2>Interface size</h2><small>Desktop · fits your screen automatically, then this</small></div><div class="btnrow wrap">${OPTS.map(([v, n]) => `<button class="btn ${Math.abs(cur - v) < .01 ? 'on' : ''}" data-do="uiscale" data-a="${v}" aria-pressed="${Math.abs(cur - v) < .01}" data-tip="text:${Math.round(v * 100)}% of the size that fits your screen">${n}</button>`).join('')}</div></section>`; };
})();
