/* Owner decision, 30 Nov 2026. Prepared work continues within the 24-hour time budget.
   Levels still gate new activities, recipes, regions and equipment. Supplies, queue rules and combat retreats can
   still stop the running task. Existing high skill levels never stop an otherwise legal offline action. */
(() => {
const Q = window.DQ;
Q.progressCeiling = () => null;
Q.CEILING_SKILLS = [];
Q.checkCeiling = () => false;
// Old return reports may still name a previous regional stop.
Q.ceilingText = (skill, level) => `${Q.data.SK[skill]?.name || skill} previously stopped at level ${level}. Prepared tasks can now continue within the 24-hour offline allowance.`;
const policy = Q.offlinePolicy;
Q.offlinePolicy = () => policy() + ' Prepared tasks continue while supplies and their normal requirements allow.';
})();
