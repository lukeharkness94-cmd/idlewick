/* Ordinary inventory counts remain authoritative. Only inscribed pieces carry
   an identity, so existing recipes, combat stats and quest ownership use the
   original item IDs, including after a save round-trip. */
(() => {
  const Q = window.DQ, D = Q.data, U = Q.ui;
  const effects = {
    homeward: { name: 'Homeward', text: 'Returns this piece to your bank when you take it off.' },
    ward: { name: 'Merchant’s ward', text: 'Protects this piece from bulk sales. You can still sell it individually.' }
  };
  Q.validateGearInscriptions = state => {
    if (state.gearInscriptions === undefined) return;
    if (!Array.isArray(state.gearInscriptions)) throw Error('Invalid gear inscriptions');
    const seen = new Set(), counts = new Map();
    for (const p of state.gearInscriptions) {
      if (!p || !Number.isSafeInteger(p.serial) || p.serial<1 || seen.has(p.serial) ||
          !Object.hasOwn(effects,p.effect) || D.ITEMS[p.item]?.type!=='gear' ||
          !['pack','bank','worn'].includes(p.place)) throw Error('Invalid inscribed piece');
      seen.add(p.serial);
      const key = p.place+'/'+p.item;
      const count = (counts.get(key)||0)+1;
      const available = p.place==='worn' ? Number(state.equip[D.ITEMS[p.item].slot]===p.item) :
        (p.place==='pack' ? state.inv : state.bank)[p.item] || 0;
      if (count>available) throw Error('Missing inscribed piece');
      counts.set(key,count);
      if (!Number.isSafeInteger(state.nextInscription) || state.nextInscription<p.serial) throw Error('Invalid inscription serial');
    }
  };
  const store = place => place === 'pack' ? Q.S.inv : Q.S.bank;
  const pieces = (id, place) => (Q.S.gearInscriptions || []).filter(p => p.item === id && p.place === place);
  const worn = id => pieces(id, 'worn')[0];
  Q.wornInscription = id => effects[worn(id)?.effect]?.name || '';

  // A quantity action always takes ordinary copies first within its source.
  function moving(id, place, count) {
    const marked = pieces(id,place);
    const ordinary = (store(place)[id] || 0) - marked.length;
    return marked.slice(0,Math.max(0,count-ordinary));
  }
  Q.moveInscriptions = (id, from, to, count) => {
    if (!Q.S.gearInscriptions || !count) return;
    const moved = moving(id,from,count);
    if (to) moved.forEach(p => { p.place = to; });
    else if (moved.length) Q.S.gearInscriptions = Q.S.gearInscriptions.filter(p => !moved.includes(p));
  };
  Q.wardedSale = (id, count, from, bulk) => {
    if ((!bulk && count <= 1) || !Q.S.gearInscriptions) return false;
    const pack = Math.min(count,Q.pack(id));
    const moved = from ? moving(id,from,count) : [...moving(id,'pack',pack), ...moving(id,'bank',count-pack)];
    return moved.some(p => p.effect === 'ward');
  };
  Q.putAwayPiece = id => {
    const piece = worn(id);
    if (!piece) return Q.give(id,1);
    if (piece.effect === 'homeward') {
      Q.S.bank[id] = (Q.S.bank[id] || 0)+1;
      piece.place = 'bank';
    } else {
      const before = Q.pack(id);
      Q.give(id,1);
      piece.place = Q.pack(id)>before ? 'pack' : 'bank';
    }
    Q.invDirty = true;
  };
  // Called only when this item has an inscription in storage. Keep the usual
  // equip path for all other items, including ammo and unique boss equipment.
  Q.equipStoredPiece = (id, from, serial) => {
    const it = D.ITEMS[id], slot = it?.slot;
    if (Q.forecasting || !slot || slot==='ammo' || !['bank','pack'].includes(from)) return {ok:false,why:'Choose a gear piece.'};
    const marked = pieces(id,from);
    const piece = marked.find(p => p.serial === serial);
    const held = store(from)[id] || 0;
    if (serial ? !piece : held <= marked.length) return {ok:false,why:'That copy has moved.'};
    const allowed = Q.canEquip(id);
    if (!allowed.ok && !allowed.equipped) return allowed;
    const old = Q.S.equip[slot];
    if (--store(from)[id] === 0) delete store(from)[id];
    if (old) Q.putAwayPiece(old);
    if (piece) piece.place = 'worn';
    Q.S.equip[slot] = id;
    Q.S.stats.equipped++;
    Q.invDirty = true;
    return {ok:true};
  };
  Q.defaultInscribedCopy = id => {
    for (const place of ['pack','bank']) {
      if (store(place)[id]) {
        const marked = pieces(id,place);
        return {place, serial:store(place)[id] > marked.length ? 0 : marked[0].serial};
      }
    }
  };
  Q.hasStoredInscription = id => Q.S.gearInscriptions?.some(p => p.item===id && p.place!=='worn');
  Q.inscribePiece = (id,key) => {
    const effect = Object.hasOwn(effects,key) && effects[key], it = D.ITEMS[id];
    if (!effect || Q.forecasting || it?.type!=='gear' || Q.S.equip[it.slot]!==id ||
        !Q.skillUnlocked('enchanting') || worn(id) || Q.have('rune')<5 || !Q.have('gem_sapphire')) return false;
    const before = JSON.parse(JSON.stringify(Q.S));
    Q.take('rune',5);
    Q.take('gem_sapphire',1);
    Q.S.nextInscription = (Q.S.nextInscription || 0)+1;
    (Q.S.gearInscriptions ||= []).push({item:id,effect:key,serial:Q.S.nextInscription,place:'worn'});
    if (!Q.save()) { Q.S=before; Q.xpAliases?.(before); Q.fxDirty(); return false; }
    Q.invDirty = true;
    return true;
  };

  const render = U.V.enchanting;
  U.V.enchanting = () => {
    let html = render();
    if (!Q.skillUnlocked('enchanting') || U.tab['cross:enchanting']==='inscribe') return html;
    const ids = Object.values(Q.S.equip).filter(id => D.ITEMS[id]?.type==='gear');
    if (!ids.length) return html;
    const id = ids.includes(U.tab.inscriptionItem) ? U.tab.inscriptionItem : ids[0];
    const name = Q.esc(D.ITEMS[id].name), current = Q.wornInscription(id);
    const ready = Q.have('rune')>=5 && Q.have('gem_sapphire')>=1;
    const tabs = ids.map(i => '<button class="btn sm '+(i===id?'on':'')+'" data-do="inscriptionitem" data-a="'+i+'">'+Q.itemIco(D.ITEMS[i])+Q.esc(D.ITEMS[i].name)+'</button>').join('');
    const choices = Object.entries(effects).map(([key,e]) => '<div><b>'+e.name+'</b><p>'+e.text+'</p><button class="btn sm" data-do="inscribepiece" data-a="'+id+'" data-b="'+key+'" '+(ready?'':'disabled')+'>Inscribe '+e.name+'</button></div>').join('');
    const panel = '<section class="panel inscription-panel"><h3>Inscribe a worn piece</h3><nav class="btnrow wrap">'+tabs+'</nav>'+(current?'<p>'+name+' · '+current+'. This piece already bears an inscription.</p>':'<p>Choose one permanent effect for this '+name+'.</p>'+U.needTiles({rune:5,gem_sapphire:1})+'<div class="btnrow wrap">'+choices+'</div>')+'</section>';
    const start = html.indexOf('<section',html.indexOf('Enchant equipped gear')+1);
    return start<0 ? html+panel : html.slice(0,start)+panel+html.slice(start);
  };
  U.DO.inscriptionitem = id => { U.tab.inscriptionItem=id; U.render(false); };
  U.DO.inscribepiece = (id,key) => { if (Q.inscribePiece(id,key)) U.render(false); };
  U.copyOptions = (id, sources) => {
    if (!Q.hasStoredInscription(id) && !worn(id)) return '';
    return sources.flatMap(place => {
      const list = pieces(id,place), ordinary = (store(place)[id]||0)-list.length;
      const opts = list.map(p => [p.serial,effects[p.effect].name]);
      if (ordinary) opts.unshift([0,'Ordinary']);
      return opts.map(([serial,label]) => '<button class="btn sm" data-do="equipcopy" data-a="'+id+'" data-b="'+place+','+serial+'">Equip '+label+' · '+place+'</button>');
    }).join('');
  };
  U.DO.equipcopy = (id,arg) => {
    const [place,serial] = arg.split(',');
    const before = JSON.parse(JSON.stringify(Q.S));
    const result = Q.equipStoredPiece(id,place,Number(serial));
    if (!result.ok) return Q.toast(result.why,true);
    Q.fxDirty();
    if (!Q.save()) { Q.S=before; Q.xpAliases?.(before); Q.fxDirty(); }
    U.render(false); U.renderHud();
    if (document.querySelector('.combat-gear')) { Q.closeModal(); U.DO.combatgearpick(D.ITEMS[id].slot); }
  };
  const bar = U.selbarHtml;
  U.selbarHtml = (id,from) => bar(id,from)+(id?U.copyOptions(id,[from==='bank'?'bank':'pack']):'');
  const tip = Q.tips.item;
  Q.tips.item = id => {
    const h = tip(id);
    if (!h || !Q.S?.gearInscriptions) return h;
    return h + ['worn','pack','bank'].flatMap(place => pieces(id,place).map(p=>'<div>'+effects[p.effect].name+' · '+place+'</div>')).join('');
  };
})();
