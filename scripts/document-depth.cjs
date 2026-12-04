// Read the same packed game as a player. The combat sections have a separate owner.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage();
    await page.route('http://idlewick.test/',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(root,'Play Idlewick.html'))}));
    await page.goto('http://idlewick.test/');
    const skills = await page.evaluate(() => Object.entries(DQ.data.NONCOMBAT_LADDERS).map(([id,rows]) => ({
      name:DQ.data.SK[id].name, rows, rewards:DQ.data.DEPTH_REWARDS[id].map(s=>s.lvl+' '+s.name)
    })));
    const file = path.join(root,'docs/skill-depth.md');
    let doc = fs.readFileSync(file,'utf8');
    doc = '# Skill depth\n\nThe sixteen non-combat skills and the fighting skills (Melee, Ranged, Magic, Athleticism) each have eight visible milestones in the perk reference. Gold edges mark the three decisions that give each skill its character. Recipes, materials and rewards can unlock between milestones. Regenerate the reference tables from the packaged game with `node scripts/document-depth.cjs`.\n\n'+doc.slice(doc.indexOf('## The layers'));
    for (const {name,rows,rewards} of skills) {
      const heading = '### '+name+'\n';
      const at = doc.indexOf(heading), end = doc.indexOf('\n### ',at+heading.length);
      if (at<0 || end<0) throw Error('Missing section for '+name);
      const table = rows.map(r=>'| '+[r.lvl,r.name,r.bespoke?'Skill decision':'Shared',r.text].join(' | ')+' |');
      doc = doc.slice(0,at)+[heading,'| Lv | Milestone | Type | What you can do |','|---|---|---|---|',...table,'','Reward checkpoints in unlock order: '+rewards.join(' · ')+'.',''].join('\n')+doc.slice(end);
    }
    fs.writeFileSync(file,doc);
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
