/* Beastmastery's pictures: which drawing each companion is shown with once its bond is full, and the rune trap. */
(() => {
const Q=window.DQ,A=Q.pixelArt,D=Q.data;if(!A)return;
const {Spr,ramp,R}=A;
/* The four bond species (mythical since 28 Nov 2026; owner: companions are mythical, no animal in both skills) are drawn
   by hand in js/hand_myths_3.js, front and side; asked for as one picture, each is its front view. */
for(const id of Object.keys(D.BEAST_SPECIES))A.PET_SPECS[id]=()=>{const f=A.VIEWS&&A.VIEWS.front[id];return f&&f.hand?f():Spr(32,32);};
/* A full bond is 'evolved:<id>', drawn by hand in js/hand_bonded_1.js and _2.js for every companion a hero can own. One
   without a drawing of its own there (companions made from ordinary creatures, which can't be owned any more) keeps the
   picture it has. */
Q.registerBondArt=()=>{for(const p of D.PETS){const id=p.id,key='evolved:'+id;if(!A.PET_SPECS[key])A.PET_SPECS[key]=()=>A.creatureSprite(A.hasCreature(id)?id:p.mon);}};Q.registerBondArt();
const item0=A.itemSprite;
A.itemSprite=id=>{if(id!=='rune_trap')return item0(id);const s=Spr(16,16),iron=ramp('#708c9b'),blue=ramp('#6ad2d5');s.poly([[2,7],[7,3],[14,7],[14,13],[7,15],[2,12]],iron);for(const x of [4,7,10,13])s.line(x,7,x,12,blue);s.poly([[5,2],[8,0],[11,2],[8,5]],blue);s.fix(8,2,'#fff3cf');s.line(2,8,13,8,null,R.gold.base);return s;};
A.itemUrl=id=>A.url('item:'+id,()=>A.itemSprite(id));
})();
