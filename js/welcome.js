/* One offline report, using the same quest progress as Home. */
(() => {
  const Q = window.DQ, D = Q.data, UI = Q.ui;
  const { esc, fmt } = Q;
  const total = values => Object.values(values).reduce((sum, n) => sum + n, 0);
  const list = (items, label) => items.length ? `<ul aria-label="${label}">${items.map(s => `<li>${s}</li>`).join('')}</ul>` : '';

  function activityCard(activity) {
    const xp = Object.entries(activity.xp).map(([id, n]) => `${fmt(n)} ${esc(D.SK[id].name)} XP`);
    const levels = Object.entries(activity.levels).filter(([, level]) => level.to > level.from)
      .map(([id, level]) => `${esc(D.SK[id].name)} ${level.from} → ${level.to}`);
    const items = Object.entries(activity.items).map(([id, n]) => `${fmt(n)} × ${esc(D.ITEMS[id].name)}`);
    /* kept short (owner, 6 Dec 2026): the hourly rate goes in the heading's tooltip, and a lone task's XP is the total above */
    const rate = activity.worked ? ` data-tip="text:${fmt(total(activity.xp) * 3600000 / activity.worked)} XP per hour"` : '';
    return `<article class="wb-activity"><h3${rate}>${esc(activity.label)}</h3>${activity.only ? '' : list(xp, 'Experience earned')}${list(levels, 'Levels gained')}${list(items, 'Items found')}</article>`;
  }

  function outsideActivities(sum, activities) {
    const residual = name => {
      const map = { ...sum[name] };
      for (const activity of activities) {
        for (const [id, n] of Object.entries(activity[name])) map[id] -= n;
      }
      return Object.fromEntries(Object.entries(map).filter(([, n]) => n > .01));
    };
    return { label: 'Town and other progress', xp: residual('xp'), items: residual('items'), levels: {} };
  }

  /* a few lines from the hero's diary (owner, 27 Nov 2026: a journal-style Welcome back), written from the real report:
     the hour and weather in town now, what kept them busy, the level it brought, and who kept the fire. Then the totals. */
  function diary(sum, activities) {
    const town = Q.S.town, tn = D.TOWN[town] ? D.TOWN[town].name : 'town', h = Q.townHour ? Q.townHour() : new Date().getHours();
    const phase = Q.townLight ? Q.townLight(h).phase : 'day', when = phase === 'night' ? 'Late' : phase === 'dawn' ? 'Early morning' : phase === 'dusk' ? 'Evening' : h < 12 ? 'Morning' : 'Afternoon';
    const wx = Q.townWeather ? Q.townWeather(town) : 'clear', weather = { rain: ', and raining', snow: ', and snowing', mist: ', and misty', cloud: ', under a low cloud' }[wx] || '';
    const top = activities.filter(a => a.label !== 'Town and other progress').sort((a, b) => total(b.xp) - total(a.xp))[0];
    const item = top && Object.entries(top.items).sort((a, b) => b[1] - a[1])[0];
    const lv = top && Object.entries(top.levels).find(([, l]) => l.to > l.from);
    const did = top ? `Kept at ${esc(top.label.charAt(0).toLowerCase() + top.label.slice(1))}${item && D.ITEMS[item[0]] ? `: ${fmt(item[1])} ${esc(Q.countName ? Q.countName(item[1], D.ITEMS[item[0]].name.toLowerCase()) : D.ITEMS[item[0]].name.toLowerCase())}` : ''}${lv ? `, and ${esc(D.SK[lv[0]].name)} went from ${lv[1].from} to ${lv[1].to}` : ''}.` : 'Didn’t get much done. Had a sit down.';
    const pet = Q.S.pets && Q.S.pets.active && D.PET[Q.S.pets.active], keeper = pet ? `${esc(pet.name)} kept the fire company the whole time.` : 'The fire was still in when I got back.';
    return `<p class="wb-diary"><span>${when} in ${esc(tn)}${weather}.</span> ${did} ${keeper}</p>`;
  }

  /* who noticed (owner's check-in plan, 7 Dec 2026: diary, then who noticed, then the numbers): the news earned while
     away (sum.awayNotes, js/engine.js), people and places first; levels and finds are already in the cards below */
  const NEWS_SKIP = /^(lvl:|adv|perk:|mastery|mast:|creature:|drop:|rare:|discovery:|depthrare:|tech:)/;
  const news = (icon, title, html, col) => `<li style="--c:${col}">${Q.ico(icon)}<span><b>${title}</b> ${html}</span></li>`;
  /* places discovered, finished studies and what the beasts gained (owner, 22 Dec 2026: back in this list, a line each) */
  function moreNews(sum) {
    const finds = (Q.awayFinds || []).splice(0).filter(id => D.DISCOVERIES && D.DISCOVERIES[id]), done = sum.research || Q.awayDone || [], out = [];
    if (finds.length) out.push(news('star', 'Discovered:', finds.map(id => `<button class="linkish" data-do="returnpick" data-a="discovery" data-b="${esc(id)}">${esc(D.DISCOVERIES[id].name)}</button>`).join(' '), '#8fc7ff'));
    /* pages of notes are one entry with their count */
    const count = {}; for (const n of done) count[n] = (count[n] || 0) + 1;
    if (done.length) out.push(news('rune', 'Research finished:', Object.entries(count).map(([n, k]) => esc(n) + (k > 1 ? ` ×${k}` : '')).join(', '), '#b9a2e0'));
    /* what the ships on a route brought back (js/fleet.js) */
    const f = sum.fleet; if (f && f.n) { const { coins, ...got } = f.got, best = Object.entries(got).filter(([id]) => D.ITEMS[id]).sort((a, b) => b[1] * (D.ITEMS[b[0]].val || 1) - a[1] * (D.ITEMS[a[0]].val || 1)), said = best.slice(0, 3).map(([id, n]) => `${fmt(n)} ${esc(Q.countName ? Q.countName(n, D.ITEMS[id].name.toLowerCase()) : D.ITEMS[id].name.toLowerCase())}`); if (coins) said.push(`${fmt(coins)} coins`); if (best.length > 3) said.push('a few other things');
      out.push(news('sailing', 'Your ships:', `${f.n === 1 ? 'one trip' : fmt(f.n) + ' trips'}, home with ${said.length > 1 ? said.slice(0, -1).join(', ') + ' and ' + said[said.length - 1] : said[0] || 'nothing worth writing down'}.`, '#8fc7ff')); }
    const beasts = Object.entries(sum.beasts || {}).filter(([, b]) => b.xp >= 1).map(([id, b]) => `${esc(D.PET[id]?.name || id)} +${fmt(b.xp)} bond XP${b.to > b.from ? `, bond ${b.from} to ${b.to}` : ''}`);
    /* an evolution or a bond milestone has its own words; a capture already has its own note */
    const events = (sum.beastEvents || []).filter(e => ['evolution', 'milestone'].includes(e.kind)).map(e => esc(e.text));
    /* what the ones that go out have waiting (js/beast_homes.js) */
    const wait = Q.homesReady ? Q.homesReady() : 0;
    if (beasts.length || events.length || wait) out.push(news('paw', 'Your beasts:', [beasts.join(', '), wait ? `${wait === 1 ? 'One thing' : fmt(wait) + ' things'} to collect in the yard` : '', ...events].filter(Boolean).join('. ') + (events.length ? '' : '.'), '#9cc48a'));
    return out;
  }
  function noticed(sum) {
    const L = (sum.awayNotes || []).filter(o => o && o.title && !NEWS_SKIP.test(o.key || '') && Q.noteTier && Q.noteTier(o) !== 'log');
    const more = moreNews(sum);
    if (!L.length && !more.length) return '';
    const big = o => Q.noteTier(o) === 'big' ? 0 : 1, same = {}, rows = [];
    /* three of the same news are one line with a count */
    for (const o of L.slice().sort((a, b) => big(a) - big(b))) { const k = o.title + '|' + (o.text || ''); if (same[k]) same[k].n++; else rows.push(same[k] = { o, n: 1 }); }
    const shown = rows.slice(0, 4), hidden = rows.slice(4).reduce((n, r) => n + r.n, 0);
    const line = ({ o, n }) => `<li style="--c:${esc(o.col || '#d8a64a')}">${o.icon ? Q.ico(o.icon) : ''}<span><b>${esc(String(o.title).replace(/<[^>]+>/g, ''))}</b>${o.text ? ` ${esc(String(o.text).replace(/<[^>]+>/g, ''))}` : ''}${n > 1 ? ` <b>×${n}</b>` : ''}</span></li>`;
    return `<section class="wb-noticed" aria-label="While you were away"><ul>${shown.map(line).join('')}${more.join('')}</ul>${hidden ? `<p class="wb-more">${hidden} more in the bell</p>` : ''}</section>`;
  }

  UI.awayNews = noticed;

  /* the biggest news is the way on (owner, 22 Dec 2026): a reward to claim, then a building to finish, then the farm;
     null when there is none, and Carry on is the main button. Each is the thing's own action or its own page. */
  UI.returnNews = () => {
    const ready = D.QUESTS.filter(q => Q.questState(q) === 'ready'), tracked = UI.trackedQuestId && UI.trackedQuestId();
    const quest = ready.find(q => q.main) || ready.find(q => q.id === tracked) || ready[0];
    if (quest) return { kind: 'quest', id: quest.id, label: `Claim reward: ${quest.name}`, fn: () => UI.DO.qclaim(quest.id) };
    const site = (Q.actionTargets('projects') || [])[0], place = site && D.PROJECTS[site.id];
    if (place) return { kind: 'project', id: site.id, label: `Finish ${Q.siteName(site.id)}`, fn: () => UI.DO.openproject(site.id) };
    const farm = Q.actionTargets('farming') || [];
    if (farm.length) return { kind: 'farm', label: farm.some(t => t.kind === 'crop') ? 'Pick your crops' : 'Collect from your animals', fn: () => Q.go('farming') };
    if (Q.homesReady && Q.homesReady()) return { kind: 'beasts', label: 'Collect from your beasts', fn: () => UI.DO.homego(D.HOMES.map(h => h.id).sort((a, b) => Q.homeReady(b) - Q.homeReady(a))[0]) };
    return null;
  };
  /* raw fish and meat brought home can go straight on the fire, after the task that is running */
  function cookNext(sum) {
    if (!Q.skillUnlocked('cooking') || Q.act && !(Q.planUnlocked && Q.planUnlocked() && (Q.S.queue || []).length < Q.queueSlots())) return '';
    const best = Object.keys(sum.items || {}).filter(id => id.startsWith('raw_') && Q.have(id)).sort((a, b) => Q.have(b) - Q.have(a))
      .map(id => [id, D.RECIPES['cook_' + id.slice(4)]]).find(([, r]) => r && Q.lvl('cooking') >= r.lvl && !(Q.act && Q.act.id === r.id) && !(Q.S.queue || []).some(t => t.id === r.id));
    if (!best) return '';
    const what = `${fmt(Q.have(best[0]))} ${esc(D.ITEMS[best[0]].name.toLowerCase())}`;
    return `<button class="btn sm wb-cook" data-do="qquick" data-a="recipe" data-b="${esc(best[1].id)}">${Q.ico('cooking')}${Q.act ? `Cook ${what} next` : `Cook ${what}`}</button>`;
  }

  UI.welcomeBody = (sum, gap) => {
    const effective = sum.awayStart === undefined ? Q.offlineEff(gap) : sum.ms, quest = Q.mainQuestProgress?.();
    const activities = Object.values(sum.activities || {}).filter(a => total(a.xp) || total(a.items));
    const other = outsideActivities(sum, activities);
    if (total(other.xp) || total(other.items)) activities.push(other);
    if (activities.length === 1) activities[0] = { ...activities[0], only: true };
    const running = Q.act ? Q.act.fetch ? `${esc(Q.actLabel())}, then back to ${esc(Q.actLabel(Q.act.fetch.back).toLowerCase())}` : `${esc(Q.actLabel())}, still going` : sum.label ? 'Your previous task has ended.' : 'Nothing was running.';
    const updates = (sum.stops || []).map(stop => `<p class="wb-status ${stop.done ? '' : 'warn'}">${stop.done ? 'Finished' : 'Stopped'} after ${Q.fmtTime(stop.after)}: ${esc(stop.label)}. ${esc(stop.reason)}</p>`);
    const purchases = Q.tripLines(sum.trip).map(line => `<p class="wb-status">${esc(line)}</p>`);
    const recovery = Q.S.recoveryLeft > 0 ? `<p class="wb-status warn">Recovering from a defeat, no fighting for ${Q.fmtTime(Q.S.recoveryLeft)}, other work at half speed.</p>` : '';
    const pending = (Q.S.inbox || []).length;
    const lead = UI.returnNews(), project = lead?.kind === 'project' ? null : Q.returnChoices?.().find(choice => choice.art?.startsWith('project:'));
    /* the button already says it */
    const next = quest && quest.state !== 'new' && !(lead?.kind === 'quest' && quest.name === D.QM[lead.id].name) ? `<section class="wb-sec wb-main-quest"><h3>${esc(quest.name)}</h3><p>${esc(quest.label)}: <b>${quest.have} / ${quest.need}</b></p></section>` : '';
    return `<div class="wb wb-digest">
      ${diary(sum, activities)}
      ${noticed(sum)}
      <div class="wb-banner"><div class="wb-hello"><div class="wb-time">${Q.fmtTime(gap)} <small>away</small></div>
      ${Math.abs(effective - gap) >= 60000 ? `<p data-tip="text:${esc(Q.offlinePolicy())}">${Q.fmtTime(effective)} of work credited</p>` : ''}</div><span class="wb-status">${running}</span></div>
      <div class="wb-totals"><b>${fmt(total(sum.xp || {}))} XP</b><b>${fmt(sum.coins || 0)} coins${sum.achCoins ? ` <small class="wb-ach-coins">(${fmt(sum.achCoins)} from achievements)</small>` : ''}</b></div>
      ${updates.join('')}${purchases.join('')}${recovery}${next}
      <div class="wb-activities">${activities.map(activityCard).join('')}</div>
      ${project ? `<p class="wb-restoration">${esc(project.title)}: ${esc(project.text)}</p>` : ''}
      ${pending ? `<button class="btn sm wb-encounter-count" data-do="returnpick" data-a="go" data-b="activity">${pending} decision${pending === 1 ? '' : 's'} waiting. View</button>` : ''}
      ${cookNext(sum)}
      ${Q.doorNote ? Q.doorNote(gap) : ''}
    </div>`;
  };
})();
