/* Lettering: one lettering for the whole game (owner, 29 Nov 2026: "get rid of all of the lettering choices in settings -
   there should be only one option!"). Pixel labels and headings in Jersey 15, the sentences you read in Vollkorn
   (css/fonts.css, css/hearthside.css). There is no lettering setting, picker or Settings card; an old save's choice
   (Terminal, Classic, Storybook, Adventurer, Original, Pixel) is dropped on load. All fonts are local and embedded by the
   standalone packager. */
(() => {
const DQ = window.DQ, UI = DQ.ui, root = document.documentElement;
const OLD = ['terminal', 'classic', 'storybook', 'adventurer', 'original', 'pixel'];
const apply = () => { const st = DQ.S && DQ.S.settings; if (st) st.lettering = 'hearthside';
  root.classList.add('type-hearthside'); for (const k of OLD) root.classList.remove('type-' + k); };
DQ.applyLettering = apply; apply();
/* the save arrives after this file runs: settle its lettering whenever the game renders */
const render0 = UI.render; UI.render = (...a) => { apply(); return render0(...a); };
})();
