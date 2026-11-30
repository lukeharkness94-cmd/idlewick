/* Each quarry remembers its own method, alongside its existing lure choice. */
(() => {
const Q=window.DQ, D=Q.data, UI=Q.ui;
const selected = () => UI.taskChoice.hunting;
const method = Q.depthMethod;
Q.depthMethod = skill => {
  if (skill !== 'hunting' || !Q.S) return method(skill);
  const id = Q.act?.kind === 'hunt' ? Q.act.id : selected();
  const saved = Q.S.hunt?.quarryMethods?.[id];
  const m = D.DEPTH_METHODS.hunting.find(x=>x.id===saved);
  return m && Q.depthMethodOpen(skill,m) ? m : saved === 'standard' ? Q.depthMethods(skill).find(x=>x.id==='standard') : method(skill);
};
const choose = UI.DO.depthmethod;
UI.DO.depthmethod = (skill,id) => {
  if (skill !== 'hunting' || !Q.isAnimal?.(selected())) return choose(skill,id);
  const m=D.DEPTH_METHODS.hunting.find(x=>x.id===id);
  if (id !== 'standard' && (!m || !Q.depthMethodOpen(skill,m))) return;
  Q.S.hunt ||= {};
  const methods=Q.S.hunt.quarryMethods ||= {}, quarry=selected(), before=methods[quarry];
  methods[quarry]=id;
  if (!Q.save()) {if(before===undefined)delete methods[quarry];else methods[quarry]=before;return;}
  if (Q.act?.kind==='hunt')Q.act.dur=Q.actDur(Q.act);
  UI.render(false);
};
})();
