/* Idlewick: music follows the mood, the wiring (polish stage 6; js/mood_rules.js holds the timings and decisions, the
   music itself is in js/audio.js). This file only says what is on screen for the reading dip, as plain data the rules
   read (DQ.MOOD.readingKind): the conversation screen, a letter, the selected quest's detail on the Quests page, and a
   tooltip (how long its text is and how long it has stayed up), with the seconds since the last click or key. A few
   lookups by id and class, asked for by the music's own tick (a quarter of a second apart, only while music plays):
   no loop of its own, nothing searched across the page, nothing changed, nothing saved. */
(() => {
const DQ = window.DQ;
if (typeof document === 'undefined' || !document.addEventListener) return;
let lastInput = performance.now(), tipText = '', tipSince = 0;
const mark = () => { lastInput = performance.now(); };
document.addEventListener('pointerdown', mark, { passive: true, capture: true });
document.addEventListener('keydown', mark, { passive: true, capture: true });
const readInputs = () => {
  const now = performance.now(), UI = DQ.ui || {}, open = document.querySelectorAll('body > .modal'), top = open[open.length - 1];
  const tip = document.getElementById('tip'), on = !!(tip && tip.classList.contains('on')), text = on ? tip.textContent : '';
  if (text !== tipText) { tipText = text; tipSince = now; }
  return {
    story: !!(top && top.classList.contains('story-modal')),
    letter: !!(top && top.querySelector('.letter-paper')),
    quest: UI.view === 'quests' && !!document.querySelector('.qdetail .quest'),
    sinceInput: (now - lastInput) / 1000,
    tipChars: text.trim().length,
    tipFor: on ? (now - tipSince) / 1000 : 0
  };
};
DQ.mood = { readInputs };
})();
