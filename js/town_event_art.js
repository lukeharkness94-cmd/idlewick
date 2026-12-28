/* Idlewick: the great events in the towns, painted into their scenes (owner, 28 Dec 2026: "big world-changing events",
   "All three", "Permanent"; the rules are js/town_events.js, the other five towns' drawings js/town_event_art_2.js). Withy Green's stream comes over its banks and stays a river, a
   ship runs aground at Saltmere, and the hill behind Mossbarrow turns out to be a giant.

   Every drawing is by hand (docs/hand-art.md) on the scene's own 1280 x 720 pixels, two to a scene pixel. extras.event says
   which one to paint: 's1' and 's2' the small signs beforehand, 'night' the hour it happens, 'on' the town ever after.
     A.TOWN_EVENT_ART.plan(town, P, ev)   the town's plan with what the event moved: boats berthed further along, no trees or
                                          hens under the water, the cottage gone from its plot
     .stand(K, ev, place)                 paints it, called by js/town_scene.js
     .cull(META, ev)                      takes out lit windows, smoke and lamps the event now stands in front of
     .walks(town, list, ev)               the walks people can still use
     .spot[town]                          where to click it, in scene pixels */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.HANDMADE || !A.HANDMADE.G) return;
const {G,P,rim,pal}=A.HANDMADE;
const cv=(p,n=8)=>{const o=[],L=p.length,at=i=>p[(i+L)%L];for(let i=0;i<L;i++){const b=at(i),c=at(i+1),a=b[2]?b:at(i-1),d=c[2]?c:at(i+2);for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v)));}}return o;};
const q=(...a)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o;};
const lay=(g,pals,f)=>{const h=new G(g.w,g.h);f(h);h.outline(rim(pals.map(p=>[p])));g.lay(h);};
const thick=(h,pts,w,c)=>{for(let i=0;i+1<pts.length;i++){const[a,b]=pts[i],[x,y]=pts[i+1],l=Math.hypot(x-a,y-b)||1,nx=-(y-b)/l*w/2,ny=(x-a)/l*w/2;h.poly([[a+nx,b+ny],[x+nx,y+ny],[x-nx,y-ny],[a-nx,b-ny]],c);}};
const W={h:'#8fc3cf',l:'#3a7094',m:'#2c5a7e',d:'#234a6c',x:'#16304a'};
const waves=(g,list)=>{for(const[x,y,w]of list)g.line([[x,y+1],[x+w*.25,y],[x+w*.7,y],[x+w,y+1]],W.h);};
const person=(g,x,y,top,hair,o={})=>{const s=P.skin;lay(g,[top,hair,s,P.wood],h=>{h.poly(q(x-4,y-9,x+4,y-9,x+5,y-2,x-5,y-2),top.m);h.poly(q(x-4,y-9,x-1,y-9,x-2,y-2,x-5,y-2),top.l);h.poly(q(x-3,y-2,x-1,y-2,x-1,y,x-3,y),P.wood.d);h.poly(q(x+1,y-2,x+3,y-2,x+3,y,x+1,y),P.wood.d);h.ell(x,y-14,5,5,s.m);h.poly(q(x-5,y-15,x-4,y-19,x,y-20,x+4,y-19,x+5,y-15),hair.m);if(!o.back){h.dots(q(x-2,y-13,x+2,y-13),s.x);}else h.ell(x,y-15,5,5,hair.m);if(o.up)h.poly(q(x+4,y-9,x+8,y-16,x+10,y-15,x+6,y-7),s.l);});};
const gull=(g,x,y)=>lay(g,[P.white,P.slate,P.orange],h=>{h.poly(q(x-6,y-4,x-2,y-6,x+3,y-6,x+5,y-3,x+2,y,x-3,y),P.white.l);h.poly(q(x-8,y-4,x-2,y-5,x+1,y-3,x-4,y-1),P.slate.l);h.ell(x+5,y-7,2.5,2.5,P.white.h);h.dots(q(x+8,y-7,x+9,y-7),P.orange.m);h.dots(q(x+5,y-8),P.black.d);});
/* ---------- 1. the wreck at Saltmere ---------- */
const HU=pal('#a07a54','#835c3e','#66452f','#4a3125','#291a17'),TR=pal('#d2a25a','#b07f3e','#8a5c30','#613e27','#2f1e18'),SA=pal('#f0e3c4','#dccba6','#b8a482','#8b7a64','#4a4038'),NEW=pal('#e6c58e','#cda269','#a87d4c','#7a5836','#3c291d'),GL=pal('#fbe7a0','#f4cf6c','#d89a42','#8a5a30','#3a261c');
const win=(h,x,y,w=9,t=11)=>{h.poly(q(x-1.99,y-2,x+w+2,y-2,x+w+2,y+t+2,x-2,y+t+2),HU.x);h.poly(q(x,y,x+w,y,x+w,y+t,x,y+t),GL.m);h.poly(q(x,y,x+w,y,x+w,y+t*.5,x,y+t*.6),GL.l);h.line([[x+(w>>1),y],[x+(w>>1),y+t-1]],HU.d);h.line([[x,y+(t>>1)],[x+w-1,y+(t>>1)]],HU.d);};
const wreck=(g,after)=>{
 /* it lies over to the right a little: deck rises to the bow */
 const mast=(x0,y0,x1,y1,w)=>lay(g,[HU],h=>{thick(h,[[x0,y0],[x1,y1]],w,HU.m);thick(h,[[x0-w*.25,y0],[x1-w*.25,y1]],w*.4,HU.l);});
 mast(268,590,286,402,11);mast(398,580,410,478,11);
 lay(g,[HU],h=>{h.poly(q(404,480,408,468,411,474,414,464,416,482),HU.h);});
 /* yard and what is left of the big sail */
 lay(g,[HU],h=>{thick(h,[[206,444],[352,426]],7,HU.m);thick(h,[[206,442],[352,424]],2,HU.l);});
 lay(g,[SA],h=>{h.poly(cv([[214,448,1],[280,441],[346,431,1],[350,470],[338,512,1],[322,492,1],[314,526,1],[296,502,1],[276,538,1],[262,506,1],[240,528,1],[236,496,1],[218,508,1],[210,478]]),SA.l);h.poly(cv([[300,438,1],[346,431,1],[350,470],[338,512,1],[322,492,1],[314,526,1],[304,508,1],[318,474]]),SA.m,SA);h.line(q(262,446,258,476,264,500),SA.d,SA);h.line(q(238,450,232,472),SA.d,SA);h.poly(cv([[284,462,1],[298,458],[300,474],[288,478]]),after?P.blue.l:SA.d,SA);});
 if(after)g.line(q(284,462,298,458,300,474,288,478,284,462),SA.x);
 /* mast top: a basket */
 lay(g,[HU],h=>{h.poly(q(272,410,300,407,297,424,277,426),HU.d);h.poly(q(272,410,300,407,300,411,272,414),HU.l);});
 /* hull */
 lay(g,[HU,TR],h=>{h.poly(cv([[104,502,1],[214,514,1],[218,566,1],[330,580],[440,572],[520,548],[566,520,1],[576,526,1],[556,588],[520,650],[486,704,1],[160,704,1],[128,664],[112,590]]),HU.m);
  h.poly(cv([[104,502,1],[214,514,1],[218,566,1],[330,580],[440,572],[520,548],[566,520,1],[566,536,1],[520,566],[440,592],[330,600],[216,588],[110,560,1]]),HU.l,HU);
  h.poly(cv([[122,640,1],[230,660],[400,662],[530,630,1],[486,704,1],[160,704,1]]),HU.d,HU);
  for(const off of[18,34,52,72,92])h.line(cv([[112,560+off*.9],[218,582+off],[330,592+off],[440,584+off],[540,552+off*.9],[540,552+off*.9,1]]).slice(0,36),HU.d,HU);
  /* rails, gilded a long time ago */
  thick(h,[[102,503],[216,515]],6,TR.m);thick(h,[[102,501],[216,513]],2,TR.l);thick(h,[[108,556],[218,570],[330,582],[440,574],[520,550],[570,522]],6,TR.m);thick(h,[[108,554],[218,568],[330,580],[440,572],[520,548],[570,520]],2,TR.l);
  thick(h,[[112,604],[218,628],[330,636],[440,628],[540,592]],4,HU.x);});
 /* the figurehead: a goose, wings back, neck out */
 lay(g,[P.white,P.orange],h=>{h.poly(cv([[556,524,1],[572,516],[584,498],[594,486],[606,484],[612,492],[604,498],[598,512],[590,532],[572,546],[558,542,1]]),P.white.m);h.poly(cv([[572,516,1],[584,498],[594,486],[606,484],[602,492],[592,504],[582,522]]),P.white.h,P.white);h.poly(q(610,488,626,492,612,497),P.orange.m);h.dots(q(604,489,605,489,604,490),P.black.d);h.poly(q(560,530,576,524,584,530,570,546,558,542),P.white.d,P.white);});
 /* stern windows and gun ports */
 lay(g,[HU,GL],h=>{if(after){for(const[x,y]of[[124,524],[150,527],[176,530]])win(h,x,y,13,16);for(const[x,y]of[[240,606],[300,611],[360,611],[420,606]])win(h,x,y,12,11);win(h,132,580,11,13);win(h,168,587,11,13);}else{for(const[x,y]of[[124,524],[150,527],[176,530]])h.poly(q(x,y,x+13,y+1,x+13,y+17,x,y+16),HU.x);for(const[x,y]of[[240,606],[300,611],[360,611],[420,606],[132,580],[168,587]])h.poly(q(x,y,x+12,y,x+12,y+11,x,y+11),HU.x);}});
 /* the hole the rocks made */
 lay(g,[HU],h=>{h.poly(q(452,630,470,618,482,624,500,612,508,628,498,640,504,656,484,660,470,672,462,656,448,650),'#1b1214');});
 if(after){lay(g,[NEW],h=>{h.poly(q(442,622,512,602,514,613,444,634),NEW.m);h.poly(q(444,638,516,620,514,632,446,650),NEW.l);h.poly(q(448,654,506,640,502,652,452,666),NEW.m);h.dots(q(448,628,507,609,449,644,508,627,454,660,499,647),NEW.x);h.line(q(462,622,480,617),NEW.d);h.line(q(470,638,494,631),NEW.d);});
  /* stove pipe with smoke, washing, awning, gangway, ladder, tubs */
  lay(g,[P.iron],h=>{h.poly(q(342,548,350,548,350,584,342,584),P.iron.m);h.poly(q(342,548,345,548,345,584,342,584),P.iron.l);h.poly(q(338,542,354,542,350,549,342,549),P.iron.d);});
  for(const[x,y,r]of[[348,530,5],[354,518,7],[350,502,8],[360,486,9]])g.ell(x,y,r,r*.75,'#b9b4ae');for(const[x,y,r]of[[346,528,3],[351,515,4],[347,499,5],[356,483,6]])g.ell(x,y,r,r*.7,'#d3cec5');
  g.line(cv([[404,500],[440,522],[480,530],[530,532],[530,532,1]]).slice(0,32),P.rope.l);
  const cl=(x,y,c,w,t)=>lay(g,[c],h=>{h.poly(q(x,y,x+w,y+1,x+w-1,y+t,x+1,y+t-1),c.m);h.poly(q(x,y,x+w*.5,y,x+w*.4,y+t,x+1,y+t-1),c.l);});cl(424,514,P.red,11,15);cl(440,522,P.linen,16,13);cl(461,527,P.blue,9,15);cl(476,530,P.yellow,13,11);cl(496,532,P.linen,10,13);
  lay(g,[P.red,P.white],h=>{h.poly(q(224,540,300,546,308,564,218,557),P.red.m);for(const x of[236,260,284])h.poly(q(x,541+(x-224)*.08,x+12,542+(x-224)*.08,x+13,563,x-1,561),P.white.m);});
  lay(g,[P.oak],h=>{h.poly(q(219,556,223,556,223,584,219,584),P.oak.d);h.poly(q(304,562,308,562,308,588,304,588),P.oak.d);});
  for(const[x,y]of[[122,546],[174,552]])lay(g,[P.oak,P.green,P.red],h=>{h.poly(q(x,y,x+20,y+1,x+19,y+8,x+1,y+7),P.oak.m);h.poly(q(x,y,x+2,y-5,x+7,y-3,x+10,y-6,x+15,y-3,x+20,y-4,x+20,y+1),P.green.m);h.dots(q(x+4,y-3,x+5,y-3,x+11,y-4,x+12,y-4,x+17,y-2),P.red.l);});
  /* a sign with an anchor-ish mark, hung from the stern */
  lay(g,[HU],h=>{thick(h,[[86,532],[112,532]],4,HU.m);});lay(g,[P.teal,P.paper],h=>{h.poly(q(82,540,104,540,104,562,93,567,82,562),P.teal.m);h.poly(q(82,540,93,540,92,566,82,562),P.teal.l);h.poly(cv([[88,556],[87,550],[92,548],[98,549],[100,554],[95,559]]),P.paper.l);h.poly(q(98,550,103,547,103,556),P.paper.l);});g.line(q(84,540,84,534),HU.x);g.line(q(102,540,102,534),HU.x);
  /* landing raft and ladder */
  lay(g,[NEW],h=>{h.poly(q(196,690,300,690,310,704,190,704),NEW.m);h.poly(q(196,690,300,690,302,693,195,693),NEW.l);for(const x of[214,238,262,286])h.line(q(x,692,x-1,703),NEW.d);});
  lay(g,[P.rope],h=>{thick(h,[[270,592],[268,690]],2,P.rope.l);thick(h,[[284,593],[284,690]],2,P.rope.l);for(let y=600;y<690;y+=9)thick(h,[[269,y],[284,y]],2,P.rope.m);});
  person(g,226,690,P.yellow,P.brown);person(g,320,578,P.red,P.orange,{up:1});person(g,386,576,P.green,P.black);person(g,160,503,P.purple,P.white);
  gull(g,288,405);gull(g,540,536);}
 else{/* the night of it: rope and spars in the water */lay(g,[HU],h=>{thick(h,[[590,660],[668,682]],7,HU.m);thick(h,[[590,658],[668,680]],2,HU.l);});lay(g,[SA],h=>{h.poly(cv([[620,676,1],[650,690],[640,702],[610,698]]),SA.m);});person(g,436,602-20,P.blue,P.brown,{up:1});person(g,330,582,P.red,P.brown,{up:1});}
 /* water over her bottom, foam, rocks */
 g.poly(cv([[90,694],[140,686],[200,692],[280,694],[380,690],[470,694],[530,686],[590,694],[600,722,1],[80,722,1]]),W.m);g.poly(cv([[120,704],[230,700],[360,704],[480,701],[540,708],[420,714],[220,713]]),W.d);
 g.line(cv([[92,694],[140,686],[200,692],[280,694],[380,690],[470,694],[530,686],[590,694],[590,694,1]]).slice(0,64),W.h);
 for(const[x,y,s]of[[540,690,1],[108,696,.8],[506,702,.6]])lay(g,[P.slate],h=>{h.poly(q(x-22*s,y+6,x-16*s,y-14*s,x-2*s,y-22*s,x+12*s,y-12*s,x+22*s,y+6),P.slate.m);h.poly(q(x-16*s,y-14*s,x-2*s,y-22*s,x+2*s,y-8*s,x-12*s,y+2),P.slate.l);});
 if(after)lay(g,[NEW],h=>{h.poly(q(196,690,300,690,308,700,192,700),NEW.m);h.poly(q(196,690,300,690,302,693,195,693),NEW.l);}),person(g,226,691,P.yellow,P.brown);
 waves(g,[[150,712,34],[330,711,40],[470,714,26],[620,708,30]]);};
/* ---------- 2. the river at Withy Green ---------- */
const BK=pal('#8a6a48','#6e5038','#523a2b','#3c2a22','#231814');
const river=(g,after)=>{
 const top=[[-10,640],[60,630],[150,634],[250,622],[330,628],[430,620],[540,628],[640,620],[740,630],[840,622],[930,630],[1010,616],[1100,612],[1200,606],[1290,600]];
 const path=t=>cv([[top[0][0],top[0][1]+t,1],...top.slice(1,-1).map(([x,y])=>[x,y+t]),[1290,600+t,1],[1290,730,1],[-10,730,1]]);
 g.poly(path(-6),BK.x);g.poly(path(-4),BK.m);g.poly(path(3),BK.d);g.poly(path(7),W.m);
 for(const p of[[[40,664],[180,652],[330,662],[250,674],[110,676]],[[420,650],[560,644],[700,654],[600,664],[470,662]],[[800,652],[960,648],[1120,632],[1270,626],[1290,640],[1100,656],[930,668]],[[300,700],[520,690],[720,700],[560,712],[380,712]]])g.poly(cv(p),W.l);
 for(const p of[[[60,700],[200,692],[260,704],[140,714]],[[760,696],[930,690],[1060,704],[900,714]]])g.poly(cv(p),W.d);
 waves(g,[[70,656,30],[205,682,34],[352,652,28],[470,682,36],[610,640,30],[700,712,34],[846,664,32],[958,704,30],[1090,672,36],[1206,628,30],[1216,700,32],[24,690,22],[560,706,24]]);
 const reeds=(x,y)=>lay(g,[P.green,P.brown],h=>{for(const[d,t,l]of[[-7,-14,-3],[-3,-22,-1],[1,-18,2],[5,-24,3],[9,-13,5]])h.line([[x+d*.5,y],[x+d*.7+l*.5,y+t*.6],[x+d+l*.4,y+t]],P.green.l);h.poly(q(x-4,y-24,x-2,y-24,x-2,y-17,x-4,y-17),P.brown.d);h.poly(q(x+5,y-27,x+7,y-27,x+7,y-20,x+5,y-20),P.brown.d);});
  
 if(!after){/* the night: hay, hen house, a gate and a bathtub going past */
  lay(g,[P.yellow],h=>{h.poly(cv([[300,672],[312,652],[332,644],[350,654],[360,674]]),P.yellow.m);h.poly(cv([[304,668],[316,652],[332,646],[326,662]]),P.yellow.l);});
  lay(g,[P.red,P.oak],h=>{h.poly(q(560,676,600,682,597,656,565,650),P.oak.m);h.poly(q(556,652,580,632,606,656,602,662,580,642,560,658),P.red.m);h.poly(q(576,662,586,663,585,680,575,679),P.oak.x);});
  lay(g,[P.white,P.red],h=>{h.ell(581,628,6,5,P.white.m);h.poly(q(584,626,590,620,592,626,588,630),P.white.l);h.dots(q(590,618,591,618,592,619),P.red.m);});
  lay(g,[P.oak],h=>{h.poly(q(730,684,790,694,790,698,730,688),P.oak.l);h.poly(q(732,672,792,682,792,686,732,676),P.oak.l);h.line(q(736,672,788,696),P.oak.d);});
  lay(g,[P.white],h=>{h.poly(q(430,668,480,668,474,688,438,688),P.white.m);h.poly(q(428,665,482,665,482,670,428,670),P.white.h);});person(g,455,672,P.blue,P.white,{up:1});
  waves(g,[[296,675,70],[556,684,54],[430,690,56],[728,700,66]]);}
 else{/* an island, and the cottage that floated there and stayed */
  lay(g,[BK,P.green],h=>{h.poly(cv([[560,690],[580,676],[640,668],[720,670],[770,682],[778,694],[740,704],[640,708],[580,702]]),BK.m);h.poly(cv([[560,686],[580,674],[640,666],[720,668],[770,680],[776,688],[730,694],[640,698],[584,694]]),'#2f5a38');h.poly(cv([[586,682],[620,672],[700,670],[660,678]]),'#3c6b42');});
  /* where it used to stand: the hearth, a doorstep and a row of beans */
  lay(g,[BK,P.stone],h=>{h.poly(cv([[946,448],[966,436],[1004,436],[1024,450],[1014,464],[958,466]]),BK.l);h.poly(q(990,446,990,428,994,424,1004,424,1008,430,1008,446),P.stone.m);h.poly(q(990,446,990,428,994,424,997,424,996,446),P.stone.l);h.poly(q(995,446,995,436,1003,436,1003,446),P.stone.x);h.poly(q(960,462,978,461,979,466,961,467),P.stone.l);});
  lay(g,[NEW],h=>{h.poly(q(716,686,744,684,748,720,720,720),NEW.m);h.poly(q(716,686,744,684,744,687,716,689),NEW.l);for(const y of[694,702,711])h.line(q(718,y,746,y-1),NEW.d);});
  /* wooden footbridge from the green */
  lay(g,[NEW],h=>{h.poly(cv([[424,630,1],[470,652],[520,668],[572,684,1],[570,694,1],[516,680],[464,664],[420,642,1]]),NEW.m);h.line(q(430,634,474,655,522,671,570,686),NEW.l);for(const[x,y]of[[436,640],[466,654],[498,666],[532,676],[560,684]]){h.poly(q(x,y-20,x+3,y-20,x+3,y+4,x,y+4),NEW.d);}h.line(q(437,622,468,636,500,648,534,658,562,666),NEW.l);h.line(q(437,623,468,637,500,649,534,659,562,667),NEW.d);});
  for(const[x,y]of[[466,662],[498,674],[532,684]])lay(g,[P.wood],h=>h.poly(q(x,y,x+4,y,x+4,y+16,x,y+16),P.wood.d));
  /* ferry punt, a rowing boat, a boathouse */
  const boat=(x,y,c)=>lay(g,[c],h=>{h.poly(cv([[x-32,y-9,1],[x-22,y-6],[x+20,y-6],[x+32,y-11,1],[x+24,y+4],[x-22,y+5]]),c.m);h.poly(cv([[x-32,y-9,1],[x-22,y-6],[x+20,y-6],[x+32,y-11,1],[x+28,y-5],[x-26,y-3]]),c.l,c);h.poly(q(x-20,y-7,x+18,y-7,x+16,y-5,x-18,y-5),c.x);});
  person(g,250,672,P.red,P.orange);boat(256,678,P.oak);lay(g,[P.oak],h=>thick(h,[[246,646],[284,694]],3,P.oak.l));waves(g,[[222,684,66]]);
  person(g,1000,690,P.green,P.wool);boat(1004,696,P.teal);lay(g,[P.oak],h=>thick(h,[[1008,680],[1046,656]],2,P.oak.l));g.line(q(1046,656,1058,690),P.rope.h);waves(g,[[972,702,66]]);
  lay(g,[NEW],h=>{h.poly(q(330,624,396,624,400,642,326,642),NEW.m);h.poly(q(330,624,396,624,397,628,329,628),NEW.l);for(const x of[346,362,378])h.line(q(x,629,x,641),NEW.d);h.poly(q(330,642,335,642,335,660,330,660),NEW.d);h.poly(q(390,642,395,642,395,660,390,660),NEW.d);});person(g,350,632,P.purple,P.black);person(g,378,632,P.yellow,P.brown);
  /* ducks */
  for(const[x,y]of[[150,664],[170,670],[188,667],[812,650],[830,655]])lay(g,[P.white,P.orange],h=>{h.poly(cv([[x-6,y-2],[x-2,y-5],[x+4,y-4],[x+5,y],[x-3,y+1]]),P.white.l);h.ell(x+5,y-6,2.5,2.5,P.white.h);h.dots(q(x+8,y-6,x+9,y-6),P.orange.m);});
  for(const[x,y]of[[20,650],[128,648],[540,640],[786,646],[1180,640],[1140,712],[552,700]])reeds(x,y);}
 return g;};
/* ---------- 3. the giant at Mossbarrow ---------- */
const SK=pal('#b3b48c','#93966f','#737756','#535841','#2b3027'),MO=pal('#93ad58','#6f9046','#54753a','#3d5a31','#22341f');
const sheep=(g,x,y,f=1)=>lay(g,[P.wool,P.black],h=>{h.poly(q(x-5,y-3,x-3,y-3,x-3,y+2,x-5,y+2),P.black.m);h.poly(q(x+3,y-3,x+5,y-3,x+5,y+2,x+3,y+2),P.black.m);h.poly(cv([[x-8,y-6],[x-5,y-11],[x,y-10],[x+5,y-11],[x+8,y-6],[x+5,y-2],[x-5,y-2]]),P.wool.l);h.ell(x+8*f,y-8,3,3,P.black.m);});
const giant=(g,after)=>{const X=905;
 if(!after){/* the hill sits up at dawn: only the eyes and the top of the head have come out */}
 /* his back, still a hill */
 lay(g,[MO,SK],h=>{h.poly(cv([[742,186,1],[752,128],[778,84],[826,50],[880,58],[960,50],[1022,72],[1062,112],[1082,186,1]]),MO.m);h.poly(cv([[752,150],[766,104],[800,66],[836,52],[852,60],[812,88],[786,130],[770,184,1],[744,184,1]]),MO.l,MO);h.poly(cv([[1000,62],[1040,84],[1066,122],[1082,186,1],[1040,186,1],[1030,130]]),MO.d,MO);
  h.poly(cv([[770,130],[784,112],[790,126],[782,150]]),SK.m,MO);h.poly(cv([[1034,128],[1050,134],[1056,156],[1042,152]]),SK.d,MO);});
 const dy=after?14:30;
 /* head */
 lay(g,[SK,MO],h=>{h.poly(cv([[836,96+dy],[838,54+dy],[856,24+dy],[892,10+dy],[930,12+dy],[962,30+dy],[976,62+dy],[978,100+dy],[968,140+dy],[940,162+dy],[900,166+dy],[862,156+dy],[842,130+dy]]),SK.m);
  h.poly(cv([[838,96+dy],[842,56+dy],[860,30+dy],[890,18+dy],[904,40+dy],[880,62+dy],[868,96+dy],[862,130+dy],[848,128+dy]]),SK.l,SK);h.poly(cv([[958,40+dy],[976,66+dy],[978,104+dy],[966,142+dy],[938,164+dy],[900,166+dy],[934,142+dy],[952,112+dy]]),SK.d,SK);
  /* ears */
  h.poly(cv([[840,84+dy],[826,76+dy],[818,88+dy],[822,106+dy],[836,116+dy],[846,108+dy]]),SK.m);h.poly(cv([[836,90+dy],[827,86+dy],[825,96+dy],[834,106+dy]]),SK.d,SK);h.poly(cv([[974,84+dy],[990,78+dy],[998,90+dy],[992,108+dy],[978,114+dy],[972,104+dy]]),SK.d);
  /* moss for hair */
  h.poly(cv([[832,72+dy],[840,40+dy],[862,14+dy],[898,2+dy],[936,4+dy],[968,22+dy],[984,56+dy],[980,72+dy],[964,50+dy],[950,56+dy],[934,38+dy],[914,46+dy],[896,34+dy],[876,46+dy],[862,42+dy],[850,64+dy],[842,62+dy]]),MO.m);h.poly(cv([[842,44+dy],[862,18+dy],[896,6+dy],[922,8+dy],[900,20+dy],[872,32+dy],[852,52+dy]]),MO.l,MO);});
 /* face */
 const ey=92+dy;
 lay(g,[SK,P.white,MO],h=>{for(const x of[880,932]){h.poly(cv([[x-14,ey],[x-6,ey-9],[x+6,ey-9],[x+14,ey],[x+6,ey+8],[x-6,ey+8]]),P.white.m);h.poly(q(x-15,ey-1,x-8,ey-11,x+8,ey-11,x+15,ey-1,x+7,ey-4,x-7,ey-4),SK.d);}
  h.poly(cv([[862,72+dy],[880,66+dy],[898,74+dy],[896,81+dy],[880,75+dy],[864,80+dy]]),MO.d);h.poly(cv([[916,74+dy],[934,65+dy],[952,71+dy],[951,79+dy],[934,74+dy],[918,81+dy]]),MO.d);});
 for(const x of[880,932]){g.ell(x-1,ey+3,5,5,'#6b4a2c');g.ell(x-1,ey+4,2.6,2.6,P.black.x);g.px(x-3,ey+1,P.white.h);}
 lay(g,[SK],h=>{h.poly(cv([[900,92+dy],[912,90+dy],[918,112+dy],[928,122+dy],[922,134+dy],[902,136+dy],[890,128+dy],[894,116+dy]]),SK.m);h.poly(cv([[901,94+dy],[907,93+dy],[907,114+dy],[900,126+dy],[892,126+dy],[896,114+dy]]),SK.h);h.poly(cv([[912,130+dy],[926,122+dy],[922,134+dy],[906,136+dy]]),SK.d,SK);});
 /* mossy moustache or, waking, the mouth open in a yawn */
 g.line(cv([[876,146+dy],[890,151+dy],[908,150+dy],[930,144+dy],[938,139+dy],[938,139+dy,1]]).slice(0,40),SK.x);g.line(cv([[878,147+dy],[891,152+dy],[909,151+dy],[930,145+dy],[930,145+dy,1]]).slice(0,32),SK.x);
 g.line(q(864,112+dy,870,116+dy),SK.d);g.line(q(948,110+dy,954,105+dy),SK.x);
 if(after){/* a tree in his hair, a nest behind the ear */
  lay(g,[P.wood,MO],h=>{h.poly(q(935,28,935,16,939,16,940,28),P.wood.d);h.poly(cv([[921,14],[925,5],[935,2],[948,4],[955,12],[948,19],[928,19]]),'#2f6a4a');h.poly(cv([[923,13],[927,6],[937,4],[941,9],[932,15]]),'#3f8258',['#2f6a4a']);});
  lay(g,[P.rope,P.white],h=>{h.poly(cv([[846,34],[858,38],[874,33],[870,43],[852,45]]),P.rope.d);h.ell(860,32,5,5,P.white.l);h.dots(q(858,31),P.black.x);h.poly(q(853,32,848,34,853,34),P.orange.m);});
  sheep(g,790,90);sheep(g,1036,92,-1);sheep(g,768,122,-1);
  /* arms folded on the hedge */
  lay(g,[SK,MO],h=>{h.poly(cv([[752,186],[748,160],[772,142],[830,146],[900,160],[974,150],[1034,142],[1070,154],[1078,180],[1050,198],[980,196],[920,198],[830,200],[776,200]]),SK.m);h.poly(cv([[754,168],[774,146],[830,150],[900,164],[968,156],[940,172],[860,176],[790,166],[766,180]]),SK.l,SK);h.poly(cv([[776,200],[830,190],[920,190],[1000,186],[1076,176],[1050,198],[980,197],[920,199],[830,201]]),SK.d,SK);
   h.poly(cv([[748,166],[770,140],[812,143],[800,154],[784,156],[776,172],[766,166],[758,180]]),MO.m);h.poly(cv([[1034,142],[1070,152],[1080,180],[1068,172],[1058,176],[1050,160],[1030,156]]),MO.d);});
  lay(g,[SK],h=>{for(const[x,y]of[[828,186],[848,190],[868,191],[887,189]]){h.poly(cv([[x-10,y-14],[x,y-18],[x+9,y-13],[x+10,y+5],[x,y+11],[x-9,y+5]]),SK.m);h.poly(cv([[x-9,y-13],[x-2,y-17],[x+2,y-8],[x-5,y+4]]),SK.l,SK);}});
  person(g,1006,152,P.red,P.orange,{up:1});person(g,980,158,P.blue,P.black);
  lay(g,[P.oak],h=>{thick(h,[[1088,206],[1070,150]],2,P.oak.l);thick(h,[[1098,203],[1080,148]],2,P.oak.l);for(let k=.1;k<1;k+=.13)thick(h,[[1088-18*k,206-56*k],[1098-18*k,203-55*k]],2,P.oak.m);});
 }else{/* earth falling off him */lay(g,[BK],h=>{h.poly(cv([[720,190],[734,164],[762,150],[790,170],[830,158],[850,184],[906,190],[960,182],[986,160],[1024,172],[1056,154],[1088,168],[1102,190],[1060,202],[900,204],[760,202]]),BK.m);h.poly(cv([[726,184],[738,166],[762,153],[776,164],[750,176]]),BK.l,BK);h.poly(cv([[986,162],[1022,173],[1010,186],[984,182]]),BK.l,BK);});for(const[x,y,r]of[[806,128,5],[1010,120,6],[1026,146,4],[790,146,4],[742,140,3],[1100,150,4]])lay(g,[BK],h=>h.poly(q(x-r,y+r,x-r+1,y-r+1,x+2,y-r,x+r,y,x+r-2,y+r),BK.m));
  sheep(g,724,118,-1);sheep(g,1112,120);
  lay(g,[P.green],h=>{for(const[x,y]of[[868,34],[930,30],[900,26]]){h.poly(cv([[x-6,y],[x-3,y-7],[x+4,y-6],[x+6,y]]),P.green.m);h.poly(cv([[x-5,y-2],[x-2,y-6],[x+1,y-5],[x-1,y-1]]),P.green.l);}});}
};

/* ---------- the signs beforehand: something is up, and nobody has worked out what ---------- */
const barrel=(g,x,y)=>lay(g,[P.oak,P.iron],h=>{h.poly(q(x-10,y-5,x-7,y-11,x+7,y-11,x+10,y-5,x+8,y+1,x-8,y+1),P.oak.m);h.poly(q(x-9,y-6,x-6,y-11,x+2,y-11,x,y-7),P.oak.l);h.line(q(x-4,y-11,x-5,y),P.iron.d);h.line(q(x+4,y-11,x+5,y),P.iron.d);});
const lamp=(g,x,y)=>{g.ell(x,y-9,13,9,'#3f6f80');g.ell(x,y-9,8,6,'#7a8a6c');lay(g,[P.iron,GL],h=>{h.poly(q(x-5,y-16,x+5,y-16,x+6,y-1,x-6,y-1),P.iron.d);h.poly(q(x-3,y-14,x+3,y-14,x+3,y-4,x-3,y-4),GL.l);h.line(q(x,y-13,x,y-5),GL.h);h.poly(q(x-2,y-20,x+2,y-20,x+4,y-16,x-4,y-16),P.iron.m);});};
const crate=(g,x,y)=>lay(g,[NEW],h=>{h.poly(q(x-13,y-12,x+9,y-15,x+13,y-2,x-9,y+1),NEW.m);h.poly(q(x-13,y-12,x+9,y-15,x+10,y-11,x-12,y-8),NEW.l);h.line(q(x-11,y-6,x+11,y-9),NEW.d);h.line(q(x-2,y-13,x+2,y-1),NEW.d);});
const sign={
 /* a ship's lantern, still lit, and the day after that most of what goes with it */
 saltmere:(g,n)=>{lamp(g,430,676);waves(g,[[404,677,24],[438,680,28]]);barrel(g,744,666);waves(g,[[728,667,34]]);if(n<2)return;
  crate(g,880,690);waves(g,[[862,691,40]]);barrel(g,962,646);waves(g,[[948,647,30]]);lay(g,[HU],h=>{thick(h,[[770,704],[846,712]],6,HU.m);thick(h,[[770,702],[846,710]],2,HU.l);});lay(g,[SA],h=>h.poly(cv([[792,704,1],[822,700],[842,708],[830,716],[800,714]]),SA.m));
  person(g,700,602,P.blue,P.brown,{up:1});person(g,722,604,P.yellow,P.black);},
 /* the hill behind the hedge is higher than it was at breakfast */
 mossbarrow:(g,n)=>{const t=n<2?0:34;lay(g,[MO,SK],h=>{h.poly(cv([[772,186,1],[786,158-t*.6],[820,136-t],[872,130-t],[930,134-t],[990,132-t],[1034,148-t*.8],[1056,186,1]]),MO.m);h.poly(cv([[780,176],[794,154-t*.6],[826,138-t],[866,134-t],[830,156-t*.6],[806,186,1],[782,186,1]]),MO.l,MO);h.poly(cv([[1000,138-t],[1036,152-t*.8],[1056,186,1],[1010,186,1],[1012,160-t*.5]]),MO.d,MO);
   if(n>1){h.poly(cv([[858,112],[868,104],[880,112],[872,118]]),SK.d,MO);h.poly(cv([[912,114],[922,105],[934,111],[926,118]]),SK.d,MO);h.poly(cv([[888,150],[900,140],[914,150],[906,160],[894,160]]),SK.m,MO);}});
  sheep(g,842,136-t);sheep(g,960,136-t,-1);
  if(n>1)for(const[x,y,r]of[[894,132,5],[886,122,7],[897,110,9]]){g.ell(x,y,r,r*.7,'#b9b4ae');g.ell(x-1,y-1,r*.6,r*.4,'#d3cec5');}},
 /* the ditch at the bottom of the green has started coming up the grass */
 willowbrook:(g,n)=>{const t=n<2?46:22;g.poly(cv([[-10,640+t,1],[90,652+t],[230,644+t],[420,656+t],[600,648+t],[820,658+t],[1010,646+t],[1160,654+t],[1290,644+t,1],[1290,730,1],[-10,730,1]]),BK.d);g.poly(cv([[-10,646+t,1],[90,658+t],[230,650+t],[420,662+t],[600,654+t],[820,664+t],[1010,652+t],[1160,660+t],[1290,650+t,1],[1290,730,1],[-10,730,1]]),W.m);
  waves(g,[[80,676+t*.6,34],[300,682+t*.5,28],[520,672+t*.6,36],[760,684+t*.5,30],[980,674+t*.6,34],[1180,684+t*.4,28]]);if(n<2)return;
  lay(g,[P.oak],h=>{h.poly(q(660,642,684,642,682,660,662,660),P.oak.m);h.poly(q(660,642,668,642,668,660,662,660),P.oak.l);});person(g,646,660,P.blue,P.brown);person(g,1034,658,P.red,P.white);}};

/* ---------- each picture once, and which of its pixels are solid ---------- */
const DRAW={saltmere:wreck,mossbarrow:giant,willowbrook:river},made={};
const sheet=(town,ev)=>{const key=town+':'+ev;if(made[key])return made[key];const g=new G(1280,720),n=ev==='s1'?1:ev==='s2'?2:0;if(n)sign[town](g,n);else DRAW[town](g,ev==='on');
 const c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d'),im=x.createImageData(1280,720),d=im.data,solid=new Uint8Array(640*360),rgb={};
 for(let i=0;i<g.d.length;i++){const p=g.d[i];if(!p)continue;const v=rgb[p]||(rgb[p]=parseInt(p.slice(1),16)),k=i*4;d[k]=v>>16;d[k+1]=v>>8&255;d[k+2]=v&255;d[k+3]=255;solid[((i/1280|0)>>1)*640+((i%1280)>>1)]=1;}
 x.putImageData(im,0,0);return made[key]={c,solid};};

/* ---------- the other five (js/town_event_art_2.js): each in parts, a part to a row of the town ---------- */
const MORE={},cut={};
const parts=(town,ev)=>{const key=town+':'+ev;if(cut[key])return cut[key];const solid=new Uint8Array(640*360),rgb={},list=[];
 for(const[base,draw,see=1]of MORE[town][ev]()){const g=new G(1280,720);draw(g);let x0=1280,y0=720,x1=-1,y1=-1;for(let i=0;i<g.d.length;i++)if(g.d[i]){const x=i%1280,y=i/1280|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}if(x1<0)continue;x0&=~1;y0&=~1;
  const w=x1-x0+1,h=y1-y0+1,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=g.d[(y0+j)*1280+x0+i];if(!p)continue;const v=rgb[p]||(rgb[p]=parseInt(p.slice(1),16)),k=(j*w+i)*4;d[k]=v>>16;d[k+1]=v>>8&255;d[k+2]=v&255;d[k+3]=Math.round(see*255);if(see===1)solid[((y0+j)>>1)*640+((x0+i)>>1)]=1;}
  x.putImageData(im,0,0);list.push([base,c,x0/2,y0/2,w/2,h/2]);}
 return cut[key]={list,solid};};
/* the weather of the night itself: a quarter of a scene pixel is as fine as it gets */
const SKY={snow:[['#eef4fb',.8,260,1.5,1.5]],spores:[['#fbf3b0',.75,150,1,1]],ash:[['#d3a2ee',.6,130,1,1],['#ffb060',.7,60,1,1]],wind:[['#e9f0f4',.35,120,14,.5]]};
const weather=(x,kind)=>{for(const[c,a,n,w,h]of SKY[kind]||[]){x.globalAlpha=a;x.fillStyle=c;for(let k=0;k<n;k++)x.fillRect(((k*397+(k*k)%53)%1290)/2,((k*211+(k*k)%97)%716)/2,w,h);}x.globalAlpha=1;};

/* ---------- what moves out of the way ---------- */
const has=ev=>ev==='on'||ev==='night';
const COTTAGE=[476,226],ISLE=[322,341];
const change={
 /* the moorings are where she's lying, so your boats go the other side of the jetty */
 saltmere:P0=>({boats:{...P0.boats,x0:404,x1:546,big:true},life:{...P0.life,cats:[[450,530,266],[330,440,194]],crabs:[[330,560,300]]}}),
 mossbarrow:()=>({}),
 willowbrook:(P0,ev)=>({ponds:[[84,336,60],[410,328,36]],yards:[[60,160,303,307]],bands:P0.bands.filter(b=>b.k!=='pond'),
  homes:(P0.homes||[]).filter(o=>ev!=='on'||o.x!==COTTAGE[0]||o.base!==COTTAGE[1]),
  props:(P0.props||[]).map(p=>p.at?{...p,at:p.at.filter(a=>!(a[1]>311))}:p).filter(p=>!(p.base>311||p.y>311))})};
/* a town's fountain and its speciality stand somewhere dry */
const moved={saltmere:{spec:[336,346]},willowbrook:{spec:[528,302],well:[250,232]}};
A.TOWN_EVENT_ART={MORE,
 plan:(town,P0,ev)=>{const f=MORE[town]?MORE[town].plan:change[town];if(!has(ev)||!f)return P0;return{...P0,...f(P0,ev)};},
 moved:(town,ev)=>has(ev)&&(MORE[town]?MORE[town].moved:moved[town])||{},
 stand:(K,ev,place)=>{const{town}=K;if(!ev)return;if(MORE[town]){for(const[base,c,x,y,w,h]of parts(town,ev).list)K.put(base,()=>K.x.drawImage(c,x,y,w,h));if(ev==='night')K.put(9999,()=>{const x=K.x;x.save();x.fillStyle=town==='hollow'?'rgba(18,26,66,.2)':'rgba(18,26,66,.42)';x.fillRect(0,0,640,360);weather(x,MORE[town].sky);x.restore();});return;}if(!DRAW[town])return;const s=sheet(town,ev),n=/^s/.test(ev),base=town==='saltmere'?n?351:353:town==='mossbarrow'?100.5:311;
  K.put(base,()=>K.x.drawImage(s.c,0,0,640,360));
  if(town==='willowbrook'&&has(ev)){const T=A.TOWN_ART.props.trees,row=ev==='on'?[[33,338,1],[444,343,0],[560,334,1],[302,346,0]]:[[33,338,1],[444,343,0],[560,334,1]];if(T)T(K,{t:'trees',kind:'oak',at:row});
   /* up to their knees in it, but for the one on the island */
   for(const[x,y]of row.slice(0,3))K.put(y+.1,()=>{K.f(W.m,x+5,y-1.5,22,4);K.f(W.h,x+9,y-2,12,.5);});
   if(ev==='on')place(ISLE);}
  if(ev==='night')K.put(9999,()=>{const x=K.x;x.save();x.fillStyle='rgba(18,26,66,.42)';x.fillRect(0,0,640,360);if(town!=='mossbarrow'){x.fillStyle='rgba(190,210,235,.4)';for(let k=0;k<420;k++){const X=((k*397)%1300)/2,Y=((k*211+(k*k)%97)%720)/2;for(let i=0;i<5;i++)x.fillRect(X-i*.5,Y+i,.5,1);}}x.restore();});},
 cull:(META,town,ev)=>{if(!has(ev)||!(DRAW[town]||MORE[town]))return;const s=(MORE[town]?parts:sheet)(town,ev).solid,hid=(x,y)=>!!s[Math.max(0,Math.min(359,Math.round(y)))*640+Math.max(0,Math.min(639,Math.round(x)))];
  for(const k of['windows','lamps','chimneys'])META[k]=META[k].filter(a=>a[1]>352||!hid(a[0]+1,a[1]+1));},
 walks:(town,L,ev)=>ev==='on'&&MORE[town]&&MORE[town].walks?MORE[town].walks(L):ev==='on'&&town==='saltmere'?L.map(p=>p[0][1]===268&&p[1][1]===268?[[334,268],[536,268]]:p):L,
 cottage:COTTAGE,
 spot:{saltmere:[52,200,232,150],mossbarrow:[374,8,166,92],willowbrook:[0,312,640,46]}};
})();
