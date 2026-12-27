/* Settings → Interface size: 90% to 150%, on top of the automatic fit (js/scale.js). Desktop only. The larger steps
   (owner, 5 Dec 2026: legibility) zoom the whole interface, text, controls and pixel art together, as far as the layout
   holds: js/scale.js never lets a step leave a page smaller than 1360 x 804 design px. Larger is the full 130% at
   1920 x 1080 and Largest the full 150% from 2560 x 1440 up; a step within 5% of the one before it is greyed out. */
(() => {
  const DQ = window.DQ, UI = DQ.ui;
  const OPTS = [[0.9, 'Smaller'], [1, 'Standard'], [1.15, 'Large'], [1.3, 'Larger'], [1.5, 'Largest']];
  UI.DO.uiscale = v => { DQ.S.settings.uiScale = +v; DQ.applyScale && DQ.applyScale(); UI.fitDock?.(); DQ.save && DQ.save(); UI.render(false); };
  const settings0 = UI.V.settings;
  if (settings0) UI.V.settings = () => { const cur = +(DQ.S.settings.uiScale || 1);
    return settings0() + `<section class="panel ui-size"><div class="phead"><h2>Interface size</h2><small>Fits your screen automatically, then this</small></div><div class="btnrow wrap">${OPTS.map(([v, n], i) => { const on = Math.abs(cur - v) < .01, same = !on && DQ.zoomFor && OPTS.some(([w], j) => j !== i && Math.abs(DQ.zoomFor(w) - DQ.zoomFor(v)) < .05 && (v > 1 ? w < v : w > v));
      return `<button class="btn ${on ? 'on' : ''}" data-do="uiscale" data-a="${v}" aria-pressed="${on}" ${same ? 'disabled' : ''} data-tip="text:${same ? 'This window is too small for the interface to get any bigger' : `${Math.round(v * 100)}% of the size that fits your screen`}">${n}</button>`; }).join('')}</div>${OPTS.some(([v]) => v > 1 && DQ.zoomFor && Math.abs(DQ.zoomFor(v) - DQ.zoomFor(OPTS.filter(o => o[0] < v).pop()[0])) < .05) ? '<small class="dim">Greyed steps would look the same on this window.</small>' : ''}</section>`; };
})();
