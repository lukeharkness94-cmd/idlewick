/* Desktop scaling with a readability floor.
   The game is designed at 1920 × 1080. Larger desktops add useful layout room after a modest 115% zoom cap, never more than
   height / 1080 (so an ultrawide screen gains width rather than giant text; height never shrinks a 1920 screen), times the player's Interface size
   (Settings: 90%, 100%, 115%, 130%; js/uiscale_setting.js) so the layout and pixel
   art fill the screen. Narrower desktops zoom down only as far as MIN_ZOOM; below that the page stays at MIN_ZOOM and
   the layout itself adapts (wrapping columns, compact rows) instead of shrinking text and controls further.
   At 85% the 18px reading text renders at 15.3px, a control's 18px pixel lettering at 15.3px and the 14px tags at 11.9px
   screen px; Interface size above 100% raises every one of them, up to the smallest page the layout holds (1176 x 736
   design px): Largest is the full 130% at 1920 x 1080 and stops at 104% zoom (1309 x 736) on a 1366 x 768 laptop.
   Phones and small tablets (≤ 860px) use the responsive layout at 100%.
   CSS zoom does not rescale vh/vw units, so --vh / --vh100 / --vw100 carry the scaled viewport for the stylesheet,
   and DQ.toPage() converts screen coordinates (getBoundingClientRect, mouse events) into page pixels for anything
   placed by script. Classes on <html>: scaled (desktop), short (page height under 1000px), mid-h (1000-1060), lw-1800 / lw-1600 / lw-1300 (page
   width under 1800 / 1600 / 1300 page pixels: layouts drop to fewer columns), lw-wide (over 2300 page pixels: ultrawide). */
(() => {
  const DQ = window.DQ, root = document.documentElement, BASE = 1920, BASE_H = 1080, MIN_ZOOM = 0.85,
    /* the smallest page the desktop layout holds (a 1280 x 720 laptop at Larger; the top bar from a 1000px window at 85%):
       a larger Interface size stops growing there instead of pushing the rail and the combat column off the window */
    MIN_PAGE_W = 1176, MIN_PAGE_H = 736;
  DQ.zoom = 1;
  DQ.toPage = v => v / DQ.zoom;
  /* the zoom a given Interface size step gives on this window (Settings greys out a step that changes nothing) */
  const zoomFor = pref => { if (innerWidth <= 860) return 1;
    /* Beyond115% devote pixels to information instead of repeatedly enlarging1080p. */
    const fit = Math.max(MIN_ZOOM, Math.min(1.15, innerWidth / BASE, Math.max(1, innerHeight / BASE_H)));
    const room = Math.max(fit, Math.min(innerWidth / MIN_PAGE_W, innerHeight / MIN_PAGE_H));
    return Math.max(MIN_ZOOM, Math.min(fit * pref, pref > 1 ? room : Infinity)); };
  DQ.zoomFor = zoomFor;
  const apply = () => {
    /* Fit laptops, cap default enlargement at115%, then respect Interface size.
       Larger windows expose useful additional layout space instead of only increasing zoom. */
    const pref = DQ.S && DQ.S.settings && +DQ.S.settings.uiScale || 1;
    const desk = innerWidth > 860;
    const z = zoomFor(pref);
    DQ.zoom = z; root.style.zoom = z === 1 ? '' : String(z);
    const h = innerHeight / z, w = innerWidth / z;
    root.style.setProperty('--vh', h / 100 + 'px'); root.style.setProperty('--vh100', h + 'px'); root.style.setProperty('--vw100', w + 'px');
    root.classList.toggle('density-roomy', desk && w >= 2100 && h >= 1150);
    root.classList.toggle('density-expansive', desk && w >= 2800 && h >= 1400);
    root.classList.toggle('scaled', desk); root.classList.toggle('short', desk && h < 1000);
    root.classList.toggle('ui-enlarged', desk && pref > 1); root.classList.toggle('ui-largest', desk && pref >= 1.3);
    /* between short and the full 1080 (a 1536 x 864 laptop at the 85% floor, a maximised browser at 1920): the combat
       column's paper doll gives up its slot labels so Abilities stays inside the window */
    root.classList.toggle('mid-h', desk && h >= 1000 && h < 1060);
    /* 17 skills: the left column uses its compact rows on any window under 1180 page pixels tall */
    root.classList.toggle('rail-tight', desk && h < 1180);
    root.classList.toggle('lw-1800', desk && w < 1800); root.classList.toggle('lw-1600', desk && w < 1600); root.classList.toggle('lw-1300', desk && w < 1300); root.classList.toggle('lw-wide', desk && w > 2300);
  };
  DQ.applyScale = apply;
  apply(); addEventListener('resize', apply);
})();
