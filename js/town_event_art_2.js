/* Idlewick: the other five great events, painted into their towns (owner, 28 Dec 2026: "All five", from drawings shown first;
   js/town_event_art.js has the first three and puts all of them in the scene, js/town_events.js the rules). Mammoths thaw out
   of the ice at Cold Edge, mushrooms the size of houses come up overnight in Mucklefen, the mountain at Smeltham splits and is
   full of crystal, a whale moors at Highstairs, and the old court comes back to the Hollow Crown and gives a ball.

   By hand (docs/hand-art.md) on the scene's own 1280 x 720 pixels. A town's drawing comes in parts, each with the row its feet
   are on, so what stands in front of it in the town goes on standing in front:
     MORE[town] = { on, night, s1, s2: () => [[base row, draw(g), how solid]...], plan(P0, ev), moved, walks(list), spot, sky } */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, E = A && A.TOWN_EVENT_ART; if (!E || !E.MORE) return;
const {G,P,rim,pal}=A.HANDMADE;
const cv=(p,n=8)=>{const o=[],L=p.length,at=i=>p[(i+L)%L];for(let i=0;i<L;i++){const b=at(i),c=at(i+1),a=b[2]?b:at(i-1),d=c[2]?c:at(i+2);for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v)));}}return o;};
const q=(...a)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o;};
/* one thing with its outline: drawn on a sheet of its own that is used again and again, and only where it was drawn */
let pad=null,box=null;
const lay=(g,pals,f)=>{if(!pad||pad.w!==g.w||pad.h!==g.h){pad=new G(g.w,g.h);const see=(x0,y0,x1,y1)=>{if(x0<box[0])box[0]=x0;if(y0<box[1])box[1]=y0;if(x1>box[2])box[2]=x1;if(y1>box[3])box[3]=y1;};
  for(const k of['poly','line','dots']){const f0=G.prototype[k];pad[k]=function(p,...a){for(const v of p)see(v[0],v[1],v[0],v[1]);return f0.call(this,p,...a);};}
  pad.ell=function(x,y,rx,ry,...a){see(x-rx,y-ry,x+rx,y+ry);return G.prototype.ell.call(this,x,y,rx,ry,...a);};}
 box=[1e9,1e9,-1e9,-1e9];f(pad);const dark=typeof pals==='function'?pals:rim(pals.map(p=>[p])),w=g.w,h=g.h,d=pad.d,x0=Math.max(0,Math.floor(box[0])-2),y0=Math.max(0,Math.floor(box[1])-2),x1=Math.min(w-1,Math.ceil(box[2])+2),y1=Math.min(h-1,Math.ceil(box[3])+2);
 for(let y=y0;y<=y1;y++)for(let x=x0,i=y*w+x0;x<=x1;x++,i++){let c=d[i];if(!c){c=(y+1<h&&d[i+w])||(x+1<w&&d[i+1])||(y>0&&d[i-w])||(x>0&&d[i-1]);if(!c)continue;c=dark(c);}g.d[i]=c;}
 for(let y=y0;y<=y1;y++)d.fill(null,y*w+x0,y*w+x1+1);};
const thick=(h,pts,w,c)=>{for(let i=0;i+1<pts.length;i++){const[a,b]=pts[i],[x,y]=pts[i+1],l=Math.hypot(x-a,y-b)||1,nx=-(y-b)/l*w/2,ny=(x-a)/l*w/2;h.poly([[a+nx,b+ny],[x+nx,y+ny],[x-nx,y-ny],[a-nx,b-ny]],c);}};
const taper=(h,pts,w0,w1,c,on)=>{const L=[],R=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=(w0+(w1-w0)*i/(n-1))/2,nx=-(b[1]-a[1])/l*w,ny=(b[0]-a[0])/l*w;L.push([pts[i][0]+nx,pts[i][1]+ny]);R.unshift([pts[i][0]-nx,pts[i][1]-ny]);}h.poly([...L,...R],c,on);};
const open=(p,n=8)=>{const a=p.map(v=>v.slice(0,2)),m=cv([[2*a[0][0]-a[1][0],2*a[0][1]-a[1][1]],...a,[2*a[a.length-1][0]-a[a.length-2][0],2*a[a.length-1][1]-a[a.length-2][1]]],n);return m.slice(n,n*a.length+1);};
const person=(g,x,y,top,hair,o={})=>{const s=o.skin||P.skin;lay(g,[top,hair,s,P.wood],h=>{h.poly(q(x-4,y-9,x+4,y-9,x+5,y-2,x-5,y-2),top.m);h.poly(q(x-4,y-9,x-1,y-9,x-2,y-2,x-5,y-2),top.l);h.poly(q(x-3,y-2,x-1,y-2,x-1,y,x-3,y),P.wood.d);h.poly(q(x+1,y-2,x+3,y-2,x+3,y,x+1,y),P.wood.d);h.ell(x,y-14,5,5,s.m);h.poly(q(x-5,y-15,x-4,y-19,x,y-20,x+4,y-19,x+5,y-15),hair.m);if(!o.back)h.dots(q(x-2,y-13,x+2,y-13),s.x);else h.ell(x,y-15,5,5,hair.m);if(o.up)h.poly(q(x+4,y-9,x+8,y-16,x+10,y-15,x+6,y-7),s.l);});};
const dark=P.skin2||pal('#c58a5c','#a56c45','#7f4f34','#5a3527','#2b1a16');

/* ---------- 1. Cold Edge: the mammoths ---------- */
const MF=pal('#b98458','#955f3e','#70452f','#4d2f26','#271818'),IV=pal('#fffbe8','#efe3c4','#cbb894','#92805f','#4b3f33');
const ICE=pal('#f2fbff','#c4e2f2','#93bfdc','#6592b8','#2f4a6c'),HW=pal('#d3f1ee','#8fd0d0','#5aa9b0','#3f8391','#234a5a');
/* one mammoth, facing right, feet on y 0; about 116 wide and 100 tall at 1 */
const mammoth=(g,x,y,s,f=1,o={})=>{const t=a=>a.map(([u,v,k])=>k?[x+u*s*f,y+v*s,1]:[x+u*s*f,y+v*s]);
 lay(g,[MF],h=>{/* far legs, tail */for(const[a,w]of[[-30,13],[20,13]])h.poly(t(q(a,-34,a+w,-34,a+w+1,0,a-1,0)),MF.d);taper(h,t(open(q(-50,-58,-58,-46,-57,-30,-60,-22))),4*s,2*s,MF.d);});
 lay(g,[MF],h=>{h.poly(t(cv([[-52,-52],[-46,-68],[-28,-78],[-6,-84],[12,-92],[26,-86],[36,-60],[34,-34],[22,-22],[4,-26],[-10,-20],[-26,-26],[-44,-20],[-52,-32]])),MF.m);
  h.poly(t(cv([[-48,-56],[-44,-67],[-28,-77],[-6,-83],[12,-91],[20,-84],[4,-72],[-16,-66],[-34,-58]])),MF.l,MF);
  /* the long skirt, in hanks */h.poly(t(q(-50,-34,-36,-38,-20,-36,0,-38,20,-36,34,-40,33,-22,27,-10,24,-20,17,-8,13,-20,5,-10,0,-21,-8,-9,-13,-20,-21,-10,-26,-20,-34,-8,-39,-20,-46,-12)),MF.d);
  for(const u of[-42,-28,-15,-3,10,22])h.line(t(q(u,-34,u-2,-20)),MF.m);
  for(const[u,v]of[[-34,-54],[-18,-58],[-2,-54],[-26,-46],[6,-64]])h.line(t(q(u,v,u-3,v+8)),MF.d,MF);
  for(const[a,w]of[[-44,15],[4,15]]){h.poly(t(q(a,-26,a+w,-26,a+w+1,0,a-1,0)),MF.m);h.poly(t(q(a,-26,a+4,-26,a+3,0,a-1,0)),MF.l);h.dots(t(q(a+3,-2,a+8,-2,a+12,-2)),IV.m);}});
 /* far tusk behind the trunk */if(!o.calf)lay(g,[IV],h=>taper(h,t(open(q(56,-52,66,-40,78,-38,86,-50))),6*s,2*s,IV.d));
 lay(g,[MF],h=>{const tr=o.up?q(56,-62,70,-58,80,-70,78,-88,88,-96):q(56,-58,64,-42,64,-22,60,-9,67,-4);taper(h,t(open(tr)),17*s,6*s,MF.m);taper(h,t(open(tr.map(([a,b])=>[a-3,b-1]))),6*s,2*s,MF.l,MF);
  for(let k=1;k<4;k++){const[a,b]=tr[k];h.line(t(q(a-4,b+1,a+4,b+1)),MF.d,MF);}});
 lay(g,[MF],h=>{h.poly(t(cv([[20,-70],[24,-94],[38,-106],[52,-100],[62,-82],[63,-62],[54,-50],[38,-46],[24,-54]])),MF.m);h.poly(t(cv([[25,-78],[27,-93],[38,-104],[48,-99],[42,-88],[32,-78]])),MF.l,MF);
  /* a mop of a fringe */h.poly(t(q(28,-101,38,-109,52,-103,60,-90,57,-82,53,-90,50,-80,45,-91,41,-82,37,-93,31,-88)),MF.d);h.line(t(q(38,-107,42,-90)),MF.m);h.line(t(q(47,-104,51,-88)),MF.m);
  h.ell(x+54*s*f,y-73*s,2.4*s,2.8*s,'#fff3da');h.ell(x+55*s*f,y-73*s,1.4*s,1.8*s,MF.x);
  /* the ear */h.poly(t(cv([[24,-80],[35,-82],[40,-68],[33,-54],[24,-62]])),MF.d);h.poly(t(cv([[25,-78],[33,-79],[36,-69],[31,-60],[26,-66]])),MF.m);});
 if(!o.calf)lay(g,[IV],h=>{const k=t(open(q(48,-52,56,-34,72,-28,86,-38,88,-52)));taper(h,k,8*s,2*s,IV.l);taper(h,k.map(([a,b])=>[a,b+1.6*s]),3*s,1,IV.m,IV);});
 if(o.scarf)lay(g,[o.scarf],h=>{h.poly(t(cv([[19,-66],[25,-50],[40,-43],[52,-47],[52,-40],[38,-35],[20,-43],[13,-60]])),o.scarf.m);h.poly(t(q(20,-46,28,-43,24,-20,15,-22)),o.scarf.l);h.line(t(q(16,-27,25,-25)),o.scarf.d);h.line(t(q(17,-34,26,-32)),o.scarf.d);});};
const steam=(g,list)=>{for(const[x,y,r]of list){g.ell(x,y,r,r*.6,'#c9d6e6');g.ell(x+r*.7,y-r*.7,r*.75,r*.5,'#dbe5f0');g.ell(x-r*.2,y-r*1.3,r*.55,r*.38,'#e8eff6');}};
const block=g=>{
 /* the block of ice they came in, with the way out still in it */
 lay(g,[ICE],h=>{h.poly(q(196,650,186,610,198,574,232,560,286,556,330,568,346,600,342,634,352,650),ICE.m);h.poly(q(196,650,186,610,198,574,232,560,250,566,226,590,218,650),ICE.l);h.poly(q(232,560,286,556,330,568,300,574,250,566),ICE.h);h.poly(q(330,568,346,600,342,634,352,650,326,650,318,600),ICE.d);
  for(const p of[[206,620,212,596],[240,574,262,570],[330,590,336,616]])h.line(q(...p),ICE.h);});
 {const h=new G(g.w,g.h);mammoth(h,262,646,.68);const f=new G(g.w,g.h);for(let i=0;i<h.d.length;i++)if(h.d[i])f.d[i]=ICE.x;for(let i=0;i<f.d.length;i++)if(f.d[i]&&!f.d[i-3-g.w*2])f.d[i]=ICE.d;g.lay(f);}
 for(const[x,y,s]of[[178,650,1],[366,652,1.3],[352,662,.7],[160,658,.6]])lay(g,[ICE],h=>{h.poly(q(x-9*s,y,x-6*s,y-9*s,x+3*s,y-12*s,x+10*s,y-3*s,x+8*s,y+2),ICE.l);h.poly(q(x+3*s,y-12*s,x+10*s,y-3*s,x+8*s,y+2,x+1,y),ICE.m);});
};
const pool=(g,full)=>{
 /* the warm pool that thawed out with them */
 g.poly(cv([[700,612],[760,594],[850,586],[950,590],[1040,588],[1084,604],[1078,632],[1010,646],[900,650],[790,646],[716,636]]),'#7f8794');
 g.poly(cv([[706,614],[764,598],[850,591],[950,595],[1036,593],[1076,607],[1070,630],[1006,641],[900,645],[792,641],[722,633]]),HW.d);
 g.poly(cv([[714,618],[768,602],[850,596],[950,600],[1034,598],[1068,610],[1060,628],[1002,637],[900,640],[796,637],[730,631]]),HW.m);
 g.poly(cv([[790,612],[880,602],[980,606],[1030,612],[980,622],[860,624]]),HW.l);
 for(const[x,y,r]of[[704,622,9],[760,592,7],[1082,618,11],[1004,648,8],[846,652,9],[1050,592,6]])lay(g,[P.slate],h=>{h.poly(q(x-r,y+r*.5,x-r*.7,y-r*.5,x,y-r*.8,x+r*.8,y-r*.4,x+r,y+r*.5),P.slate.m);h.poly(q(x-r*.7,y-r*.5,x,y-r*.8,x+r*.2,y-r*.1,x-r*.6,y+r*.2),P.slate.l);h.poly(q(x-r*.7,y-r*.5,x,y-r*.8,x+r*.8,y-r*.4,x,y-r*.3),'#eef5fb');});
 if(!full)return;
 const bath=(x,y,s,f,o)=>{const h=new G(g.w,g.h);mammoth(h,x,y+26*s,s,f,o);h.clear(0,Math.round(y),g.w,g.h);g.lay(h);const w=52*s;g.poly(cv([[x-w,y-1],[x,y-4],[x+w,y-1],[x+w*.9,y+3],[x,y+4],[x-w*.9,y+3]]),HW.h);g.poly(cv([[x-w*.8,y+1],[x,y-1],[x+w*.8,y+1],[x,y+3]]),HW.l);};
 bath(975,616,.78,-1,{});bath(806,628,.74,1,{up:1});
 /* what comes out of a raised trunk */
 for(const[x,y]of[[874,566],[881,569],[869,561],[888,576],[884,560],[893,586],[892,568]])lay(g,[HW],h=>h.ell(x,y,1.8,2.4,HW.h));
 person(g,1036,616,P.red,P.white);g.poly(q(1026,611,1046,611,1046,618,1026,618),HW.m);g.line(q(1028,611,1044,611),HW.h);
 lay(g,[P.yellow],h=>{h.poly(cv([[846,622],[852,616],[860,620],[858,626],[849,626]]),P.yellow.m);h.ell(858,615,3.4,3.2,P.yellow.l);});g.dots(q(862,616,863,616),P.orange.m);g.dots(q(859,614),P.black.d);
 steam(g,[[738,584,9],[902,572,11],[1062,574,10],[1024,560,7],[770,560,7]]);
};
const combing=g=>{
 /* the old one, being combed; the calf, with a scarf somebody knitted */
 g.poly(cv([[486,712],[498,640],[526,632],[554,650],[566,706],[540,722],[500,722]]),'#c5cfe4');g.poly(cv([[486,712],[520,702],[566,706],[540,716]]),'#dfe7f3');
 mammoth(g,560,694,1.12,1,{});
 lay(g,[P.oak],h=>{thick(h,[[470,700],[492,606]],3,P.oak.l);thick(h,[[486,702],[508,606]],3,P.oak.l);for(let k=.08;k<1;k+=.13)thick(h,[[470+22*k,700-94*k],[486+22*k,702-96*k]],2,P.oak.m);});
 person(g,502,634,P.blue,P.orange,{up:1});lay(g,[P.oak,P.iron],h=>{thick(h,[[511,619],[530,612]],2,P.oak.l);h.poly(q(526,607,540,603,541,607,527,611),P.iron.l);for(let k=0;k<5;k++)h.line(q(528+k*3,611-k,529+k*3,615-k),P.iron.m);});
 lay(g,[MF],h=>{h.poly(cv([[424,704],[430,690],[444,684],[460,690],[468,704],[446,708]]),MF.l);h.poly(cv([[440,704],[452,696],[466,702],[452,707]]),MF.m);h.line(open(q(432,698,442,690,452,696)),MF.d);h.line(open(q(438,704,446,698,456,703)),MF.d);});
 person(g,412,706,P.green,P.black,{skin:dark});
 mammoth(g,714,706,.52,-1,{calf:1,scarf:P.red});person(g,664,704,P.yellow,P.brown,{up:1});
};
/* ---------- 2. Mucklefen: the mushrooms ---------- */
const CAP=pal('#f0a874','#d4694e','#a9413f','#742b38','#35151f'),ST=pal('#fbf1da','#e6d6b4','#c2ab88','#8d765f','#443730'),GI=pal('#f6d9a6','#dcb27c','#b0835a','#7b583f','#3c2a22');
const CB=pal('#b7dccf','#6fb3ab','#43858a','#2d5d6b','#142f3b'),CY=pal('#f8e39a','#e6be55','#bd8d38','#85602c','#4a341f'),GLOW=pal('#fbf3b0','#f4d468','#d89a42','#8a5a30','#3a261c');
const shroom=(g,x,y,w,ht,C,o={})=>{const r=w/2,top=y-ht,cy=top+ht*.42,sw=o.sw||w*.13;
 /* water ring at the foot */if(!o.dry)g.poly(cv([[x-sw*2.2,y-1],[x,y-6],[x+sw*2.2,y-1],[x+sw*2,y+4],[x,y+7],[x-sw*2,y+4]]),'#1f3a3c');
 lay(g,[ST],h=>{h.poly(cv([[x-sw,cy,1],[x+sw,cy,1],[x+sw*.82,y-ht*.3],[x+sw*1.1,y-ht*.1],[x+sw*1.7,y+2,1],[x-sw*1.8,y+2,1],[x-sw*1.15,y-ht*.12],[x-sw*.9,y-ht*.32]]),ST.m);h.poly(cv([[x-sw,cy,1],[x-sw*.3,cy,1],[x-sw*.35,y-ht*.2],[x-sw*.7,y+1,1],[x-sw*1.7,y+1,1],[x-sw*1.15,y-ht*.12],[x-sw*.9,y-ht*.32]]),ST.l,ST);h.poly(cv([[x+sw*.5,cy,1],[x+sw,cy,1],[x+sw*.82,y-ht*.3],[x+sw*1.1,y-ht*.1],[x+sw*1.7,y+1,1],[x+sw*.9,y+1,1],[x+sw*.5,y-ht*.2]]),ST.d,ST);});
 lay(g,[C,GI,ST],h=>{/* gills, seen from below */h.poly(cv([[x-r*.97,cy-2],[x-r*.55,cy+ht*.07],[x,cy+ht*.1],[x+r*.55,cy+ht*.07],[x+r*.97,cy-2],[x,cy-ht*.05]]),GI.m);h.poly(cv([[x-r*.95,cy-2],[x-r*.55,cy+ht*.06],[x-r*.15,cy+ht*.09],[x-r*.1,cy-2]]),GI.l,GI);
  for(let k=-9;k<=9;k++){const u=k/9.6;h.line(q(x+u*r*.45,cy-3,x+u*r*.95,cy+ht*.1*Math.sqrt(1-u*u)-1),GI.d,GI);}
  h.poly(cv([[x-r,cy-1],[x-r*.92,cy-ht*.16],[x-r*.55,cy-ht*.34],[x-r*.08,cy-ht*.42],[x+r*.42,cy-ht*.36],[x+r*.86,cy-ht*.19],[x+r,cy-1],[x+r*.6,cy+ht*.02],[x,cy+ht*.035],[x-r*.6,cy+ht*.02]]),C.m);
  h.poly(cv([[x-r*.94,cy-ht*.06],[x-r*.88,cy-ht*.16],[x-r*.53,cy-ht*.33],[x-r*.08,cy-ht*.41],[x+r*.2,cy-ht*.38],[x-r*.1,cy-ht*.27],[x-r*.5,cy-ht*.17],[x-r*.75,cy-ht*.05]]),C.l,C);
  h.poly(cv([[x-r*.9,cy],[x-r*.3,cy-ht*.02],[x+r*.4,cy-ht*.05],[x+r*.8,cy-ht*.16],[x+r,cy-1],[x+r*.6,cy+ht*.02],[x,cy+ht*.035],[x-r*.6,cy+ht*.02]]),C.d,C);
  if(o.spots)for(const[u,v,a]of o.spots){h.poly(cv([[x+(u-a)*r,cy-v*ht],[x+(u-a*.3)*r,cy-(v+a*.55)*ht],[x+(u+a*.8)*r,cy-(v+a*.4)*ht],[x+(u+a)*r,cy-(v-a*.15)*ht],[x+u*r,cy-(v-a*.45)*ht]]),ST.l,C);h.poly(cv([[x+(u-a*.6)*r,cy-(v-a*.15)*ht],[x+(u+a*.9)*r,cy-v*ht],[x+u*r,cy-(v-a*.45)*ht]]),ST.m,ST);}});
 return{cy,sw,top};};
const lit=(g,x,y,w=8,t=10,round)=>lay(g,[P.wood,GLOW],h=>{h.poly(round?cv([[x-2,y+t+2,1],[x-2,y+3],[x+w/2,y-4],[x+w+2,y+3],[x+w+2,y+t+2,1]]):q(x-2,y-2,x+w+2,y-2,x+w+2,y+t+2,x-2,y+t+2),P.wood.d);h.poly(round?cv([[x,y+t,1],[x,y+3],[x+w/2,y-1],[x+w,y+3],[x+w,y+t,1]]):q(x,y,x+w,y,x+w,y+t,x,y+t),GLOW.l);h.line([[x+(w>>1),y],[x+(w>>1),y+t-1]],P.wood.d);h.line([[x,y+(t>>1)],[x+w-1,y+(t>>1)]],P.wood.d);});
const door=(g,x,y,c)=>lay(g,[c,P.wood],h=>{h.poly(cv([[x-6,y,1],[x-6,y-11],[x,y-17],[x+6,y-11],[x+6,y,1]]),P.wood.d);h.poly(cv([[x-4,y,1],[x-4,y-10],[x,y-14],[x+4,y-10],[x+4,y,1]]),c.m);h.line(q(x-2,y-11,x-2,y-1),c.l);h.dots(q(x+2,y-6),GLOW.l);});
const lamp=(g,x,y,len,c=GLOW)=>{g.line(q(x,y,x,y+len),P.wood.x);lay(g,[c],h=>{h.poly(q(x-3,y+len,x+3,y+len,x+4,y+len+6,x,y+len+9,x-4,y+len+6),c.m);h.poly(q(x-2,y+len+1,x,y+len+1,x,y+len+7,x-3,y+len+5),c.h);});};
const deck=(g,x0,x1,y,t=5)=>lay(g,[P.oak],h=>{h.poly(q(x0,y,x1,y,x1-1,y+t,x0+1,y+t),P.oak.m);h.poly(q(x0,y,x1,y,x1,y+2,x0,y+2),P.oak.l);for(let x=x0+7;x<x1;x+=9)h.line(q(x,y+1,x,y+t-1),P.oak.d);});
const rail=(g,x0,x1,y)=>lay(g,[P.oak],h=>{h.poly(q(x0,y-9,x1,y-9,x1,y-7,x0,y-7),P.oak.l);for(let x=x0;x<=x1-2;x+=11)h.poly(q(x,y-9,x+2,y-9,x+2,y,x,y),P.oak.m);});
const stairs=(g,x0,y0,x1,y1,n)=>lay(g,[P.oak],h=>{for(let k=0;k<n;k++){const u=k/(n-1),x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;h.poly(q(x-6,y,x+6,y,x+6,y+3,x-6,y+3),P.oak.l);h.poly(q(x-6,y+2,x+6,y+2,x+6,y+4,x-6,y+4),P.oak.d);}});
const backshrooms=g=>{
 shroom(g,592,128,96,78,CB,{sw:9});
 const m=shroom(g,694,134,226,138,CAP,{sw:21,spots:[[-.62,.13,.1],[-.3,.24,.13],[.12,.3,.1],[.4,.17,.14],[.76,.07,.08],[-.02,.1,.07],[-.84,.04,.05]]});
 deck(g,650,740,104);rail(g,650,740,104);door(g,682,103,P.teal||P.blue);lit(g,697,84,8,11,1);lit(g,688,m.cy+14,7,7,1);
 stairs(g,744,106,770,138,7);
 for(const[x,l]of[[618,8],[640,14],[748,14],[772,7]])lamp(g,x,m.cy+4,l);
 person(g,664,103,P.purple,P.white);person(g,726,103,P.green,P.orange,{up:1});
 /* a chimney through the cap */lay(g,[P.iron],h=>{h.poly(q(730,8,738,8,738,26,730,26),P.iron.m);h.poly(q(727,5,741,5,739,10,729,10),P.iron.l);});
 shroom(g,802,136,64,60,CY,{sw:6});
 /* its houses stand in front of it */g.clear(0,140,g.w,g.h);g.clear(0,134,700,g.h);};
const frontshrooms=g=>{
 const n=shroom(g,1118,692,214,128,CB,{sw:20,spots:[[-.6,.14,.09],[-.2,.27,.12],[.3,.24,.1],[.62,.1,.11],[.08,.09,.06]]});
 deck(g,1070,1166,658);rail(g,1070,1166,658);door(g,1126,657,P.red);lit(g,1104,637,8,10,1);
 stairs(g,1066,660,1042,690,7);deck(g,1000,1052,692,6);
 for(const[x,l]of[[1034,8],[1058,16],[1178,14],[1202,7]])lamp(g,x,n.cy+4,l);
 person(g,1086,657,P.yellow,P.black,{skin:dark});person(g,1152,657,P.red,P.white);
 shroom(g,1236,700,74,76,CAP,{sw:8,spots:[[-.3,.2,.16],[.4,.15,.16]]});shroom(g,1004,712,46,44,CY,{sw:5});
 /* the one they're cutting: a wedge out of the stem, a saw in it, planks as pale as bread */
 const c=shroom(g,560,694,148,112,CY,{sw:15});
 g.poly(q(540,664,566,656,566,672),ST.x);g.poly(q(543,664,564,658,564,664),ST.h);
 lay(g,[P.steel,P.oak],h=>{h.poly(q(500,660,556,663,556,668,500,666),P.steel.l);for(let x=503;x<554;x+=4)h.line(q(x,667,x+2,669),P.steel.d);thick(h,[[499,655],[499,671]],4,P.oak.m);});
 person(g,488,676,P.red,P.brown,{up:1});
 lay(g,[ST],h=>{for(const[x,y]of[[604,692],[610,686],[602,680]]){h.poly(q(x,y,x+44,y,x+44,y+5,x,y+5),ST.l);h.poly(q(x,y+3,x+44,y+3,x+44,y+5,x,y+5),ST.d);h.ell(x+44,y+2.5,2,3,ST.h);}});
 for(const[x,y,s,C]of[[436,694,.5,CB],[458,700,.34,CAP],[672,700,.45,CAP],[312,676,.4,CB],[930,704,.4,CB]])shroom(g,x,y,70*s,70*s,C,{sw:6*s});
};
const spores=(g,top)=>{for(const[x,y]of[[500,560],[530,578],[610,572],[640,590],[1010,590],[1220,560],[1180,548],[830,70],[846,40],[560,30],[580,60],[810,20],[700,600],[470,600]]){if(y<200===!!top)g.dots(q(x,y,x+1,y,x,y+1,x+1,y+1),GLOW.h);}};
/* ---------- 3. Smeltham: the mountain is a geode ---------- */
const CR=pal('#fbe4ff','#d3a2ee','#9d68cf','#6a3f9d','#2c1a4e'),CT=pal('#dcfbf4','#8fe0dc','#4fafbc','#33748f','#17334e'),CK=pal('#ffd9e0','#f49ab4','#cc5f8e','#8b3a6d','#3f1a3c'),RK=pal('#b08674','#8d6a5e','#6a4f4b','#4a383b','#231b22');
/* a crystal: base x,y, length, half width, lean in degrees */
const cry=(g,x,y,len,w,deg,C)=>{const a=deg*Math.PI/180,ux=Math.sin(a),uy=-Math.cos(a),vx=-uy,vy=ux,p=(u,v)=>[x+ux*u+vx*v,y+uy*u+vy*v],e=len-w*1.7;lay(g,[C],h=>{h.poly([p(0,-w),p(e,-w),p(len,-w*.15),p(e*.97,w),p(0,w)],C.m);h.poly([p(0,-w),p(e,-w),p(len,-w*.15),p(e*.94,-w*.25),p(0,-w*.25)],C.l);h.poly([p(0,w*.5),p(e*.95,w*.5),p(len,-w*.15),p(e*.97,w),p(0,w)],C.d);h.line([p(e*.2,-w*.65),p(e*.8,-w*.65)],C.h);if(w>5)h.line([p(e*.94,-w*.25),p(e*.95,w*.5)],C.l);});};
const split=(g,after)=>{const b=new G(g.w,g.h);
 /* spires through the crater */
 for(const[x,y,l,w,d,C]of[[560,40,44,7,-34,CT],[600,40,40,8,-16,CR],[690,40,38,8,12,CK],[728,42,50,8,36,CR],[640,40,38,10,2,CT],[582,42,26,5,-48,CK],[706,42,30,5,46,CT]])cry(b,x,y,l,w,d,C);
 /* the shoulder of the mountain, swollen and split */
 lay(b,[RK],h=>{h.poly(q(776,58,812,44,846,30,900,24,946,36,986,34,1036,66,1088,86,1124,130,1168,156,1200,190,790,190,800,130),'#9a7466');h.poly(q(776,58,812,44,846,30,900,24,880,44,842,62,826,100),'#b08a78');h.poly(q(1036,66,1088,86,1124,130,1168,156,1200,190,1090,190,1096,150,1070,104),'#6e5250');h.line(q(1110,120,1120,150,1112,172),'#4a383b');h.line(q(806,70,800,92),'#6e5250');});
 /* the side of it, open */
 const hole=(pts,inner)=>{lay(b,[RK],h=>{h.poly(pts,RK.l);});b.poly(inner,'#241536');};
 hole(q(842,66,880,48,930,62,968,58,1010,92,1062,112,1084,150,1070,184,836,184,846,150,828,118),q(852,74,882,58,926,72,962,68,1000,99,1052,120,1072,152,1062,184,846,184,856,150,840,118));
 b.poly(q(870,96,940,84,1010,112,1050,150,1050,184,862,184,868,140),'#3a1f58');b.poly(q(892,120,946,108,1000,130,1026,160,1026,184,884,184),'#5a3183');b.poly(q(916,146,950,136,984,152,996,184,908,184),'#8c55b8');
 for(const[x,y,l,w,d,C]of[[872,62,30,6,170,CR],[900,62,24,5,186,CT],[940,72,34,6,176,CK],[980,84,26,5,196,CR],[1020,108,30,6,204,CT],[850,100,24,5,120,CK],[1058,136,28,5,246,CR],
  [1040,186,52,9,-26,CT],[1012,186,74,11,-14,CR],[868,186,62,10,20,CK],[892,186,84,11,9,CT],[944,186,92,13,-3,CR],[978,186,54,9,8,CK],[918,186,46,8,-10,CK],[1058,186,34,6,8,CK],[850,186,34,6,-6,CR]])cry(b,x,y,l,w,d,C);
 /* a smaller split on the other side */
 hole(q(338,120,372,96,398,104,416,136,410,184,320,184,330,150),q(344,126,372,105,392,112,406,138,402,184,330,184,340,152));b.poly(q(354,136,374,122,390,140,390,184,346,184),'#5a3183');
 for(const[x,y,l,w,d,C]of[[346,186,42,7,12,CR],[366,186,62,9,2,CT],[388,186,46,7,-10,CK],[374,108,20,4,176,CR],[402,186,28,5,6,CT],[332,186,24,5,-8,CK]])cry(b,x,y,l,w,d,C);
 if(after){
 /* scaffolds, ladder and miners at the big one */
 lay(b,[P.oak],h=>{for(const x of[930,1000])thick(h,[[x,132],[x,184]],3,P.oak.m);thick(h,[[922,134],[1010,134]],4,P.oak.l);thick(h,[[930,184],[1000,136]],2,P.oak.d);thick(h,[[1012,184],[1004,132]],2,P.oak.l);thick(h,[[1022,184],[1014,132]],2,P.oak.l);for(let k=.1;k<1;k+=.16)thick(h,[[1012-8*k,184-52*k],[1022-8*k,184-52*k]],2,P.oak.m);});
 person(b,950,131,P.blue,P.orange,{back:1});person(b,984,131,P.red,P.black,{up:1,skin:dark});lay(b,[P.oak,P.iron],h=>{thick(h,[[993,116],[1000,106]],2,P.oak.l);h.poly(cv([[992,103],[1000,100],[1008,106],[1004,106],[999,104]]),P.iron.l);});
 }
 /* the wall, towers and castle stay in front */
 for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){const c=b.d[y*g.w+x];if(!c)continue;if(y>=174)continue;if(x>=512&&x<=748&&y>=54)continue;if(x>=836&&x<=886&&y>=138)continue;if(((x-856)/21)**2+((y-133)/17)**2<=1&&y<134)continue;if(x>=866&&x<=882&&y>=118)continue;if(x>=790&&x<=812&&y>=120)continue;if(y>=98&&Math.abs(x-420)<=4+(y-98)*.42)continue;g.d[y*g.w+x]=c;}
};
const fallen=(g,row)=>{
 /* bits that came down in the town, and a barrow of them */
 for(const[x,y,l,w,d,C]of[[356,246,40,7,-12,CR],[372,248,28,6,16,CT],[342,248,20,5,-34,CK],[956,250,30,6,10,CK],[942,250,44,7,-8,CT],[884,350,34,6,-14,CR],[898,352,24,5,18,CT],[1206,700,36,7,-10,CR],[1222,702,24,5,20,CK],[330,704,34,6,12,CT],[316,704,22,5,-18,CR]])if((y<300?0:y<500?1:2)===row)cry(g,x,y,l,w,d,C);
 if(row!==1)return;
 lay(g,[P.oak,P.iron],h=>{h.poly(q(792,338,842,338,834,360,800,360),P.oak.m);h.poly(q(792,338,842,338,841,342,793,342),P.oak.l);thick(h,[[790,342],[772,338]],3,P.oak.l);h.ell(836,364,7,7,P.iron.m);h.ell(836,364,4,4,P.oak.d);h.poly(q(800,360,804,360,803,370,799,370),P.oak.d);});
 {const t=new G(g.w,g.h);for(const[x,y,l,w,d,C]of[[804,340,18,4,-16,CR],[816,340,24,5,-2,CT],[828,340,18,4,14,CK]])cry(t,x,y,l,w,d,C);t.clear(0,338,g.w,g.h);g.lay(t);}
 person(g,764,362,P.yellow,P.brown);
};
/* ---------- 4. Highstairs: the whale ---------- */
const WB=pal('#a9c6dc','#6f95b8','#4a6f97','#345275','#182a42'),BE=pal('#fdf8ea','#ece4d2','#cbc4ba','#9698a3','#4a5166'),GR=pal('#a9bd68','#7d9a50','#5b7a44','#41593a','#202f27'),RT=pal('#ee9a76','#cc5b45','#9c3b38','#69282f','#32141d'),CL=pal('#ffffff','#e9f0f4','#cfdce6','#a9bfd2','#8aa4bd');
const whale=(g,after)=>{
 lay(g,[WB],h=>{/* far flipper and tail */h.poly(cv([[330,120],[352,136],[372,160],[362,166],[338,152],[318,134]]),WB.d);
  h.poly(cv([[168,96],[134,86],[112,62],[96,38],[84,24,1],[74,40],[50,48],[34,44,1],[50,66],[78,76],[96,96],[126,122],[168,138]]),WB.m);h.poly(cv([[84,24,1],[96,38],[112,62],[134,86],[120,84],[98,64]]),WB.l,WB);h.poly(cv([[34,44,1],[50,66],[78,76],[70,64]]),WB.d,WB);});
 lay(g,[WB,BE],h=>{h.poly(cv([[150,92],[190,72],[250,58],[320,52],[390,56],[438,72],[462,96],[460,122],[430,142],[370,156],[300,160],[230,152],[180,138],[150,126]]),WB.m);
  h.poly(cv([[154,96],[190,74],[250,60],[320,54],[390,58],[434,73],[400,76],[320,74],[240,82],[190,96]]),WB.l,WB);
  /* pale throat, pleated */h.poly(cv([[461,112],[455,128],[430,142],[370,156],[300,160],[244,154],[290,146],[340,134],[400,122],[440,116]]),BE.l,WB);h.poly(cv([[456,128],[430,142],[370,156],[300,160],[250,155],[320,151],[390,142]]),BE.m,BE);
  for(const[a,b,c]of[[120,0,128],[127,-4,136],[134,-8,144]])h.line(open([[452+b,a],[410,a+9],[350,a+20],[300,a+24]]),BE.d,BE);
  /* the mouth, turned up at the end; the eye half shut */h.line(open([[462,108],[436,112],[404,116],[382,110]]),WB.x);h.line(open([[462,109],[436,113],[404,117],[382,111]]),WB.x);h.line(q(382,110,379,105),WB.x);
  h.ell(372,100,6,5,BE.l);h.ell(373,101,4,4,WB.x);h.dots(q(372,99,373,99),BE.h);h.poly(cv([[364,98],[368,93],[376,93],[381,98],[372,97]]),WB.d);
  /* old scars and barnacles */h.line(open(q(414,86,424,92,432,90)),WB.d,WB);h.line(open(q(210,120,226,126,240,124)),WB.d,WB);for(const[x,y]of[[440,88],[446,94],[438,97],[200,106],[208,110],[176,112],[256,132]]){h.ell(x,y,3,2.6,BE.m,WB);h.dots(q(x,y),BE.d);}});
 lay(g,[WB],h=>{h.poly(cv([[290,128],[316,132],[326,150],[316,172],[298,196],[284,202],[282,184],[284,158],[278,138]]),WB.m);h.poly(cv([[288,132],[298,140],[296,164],[288,190],[284,186],[285,158],[280,140]]),WB.l,WB);});
 /* what grows on its back: grass, a tree or two, a small house and its washing */
 lay(g,[GR],h=>{h.poly(cv([[186,76],[200,64],[250,50],[318,43],[388,48],[416,60],[400,66],[380,60],[366,68],[340,58],[318,66],[290,58],[262,70],[240,62],[214,76]]),GR.m);h.poly(cv([[196,68],[250,52],[318,45],[384,50],[330,52],[262,58],[214,70]]),GR.l,GR);});
 lay(g,[BE,RT],h=>{h.poly(q(300,24,344,24,344,46,300,46),BE.l);h.poly(q(330,24,344,24,344,46,330,46),BE.m);h.poly(cv([[288,28,1],[296,22],[306,8,1],[338,8,1],[348,22],[357,28,1],[322,25]]),RT.m);h.poly(cv([[288,28,1],[296,22],[306,8,1],[318,8,1],[312,24,1]]),RT.l,RT);h.poly(q(305,5,339,5,341,9,303,9),RT.d);});
 lit(g,306,31,6,7);door(g,325,46,P.teal||P.green);
 for(const[x,y,s]of[[250,52,1],[372,48,.8],[222,62,.62]])lay(g,[P.wood,P.pink],h=>{thick(h,[[x,y],[x-1,y-16*s]],4*s,P.wood.d);h.poly(cv([[x-15*s,y-16*s],[x-12*s,y-29*s],[x,y-34*s],[x+13*s,y-29*s],[x+15*s,y-17*s],[x,y-11*s]]),P.pink.m);h.poly(cv([[x-13*s,y-19*s],[x-11*s,y-28*s],[x-1,y-33*s],[x+3*s,y-26*s],[x-6*s,y-19*s]]),P.pink.l);h.dots(q(x-6*s,y-15*s,x+6*s,y-24*s,x+9*s,y-17*s,x+1,y-15*s),P.pink.d);});
 g.line(open(q(258,34,276,40,296,34)),P.rope.l);for(const[x,c]of[[264,P.red],[272,P.white],[280,P.yellow]])lay(g,[c],h=>{h.poly(q(x,38,x+6,38,x+6,46,x,46),c.m);h.poly(q(x,38,x+3,38,x+2,46,x,46),c.l);});
 if(after)person(g,398,56,P.orange,P.black);person(g,280,57,P.blue,P.white,{up:1});
 if(after){/* moorings: two ropes to the peak, a rope ladder and a basket on its way up */
 for(const p of[[[196,140],[182,170],[172,204]],[[352,158],[372,190],[388,212]]]){lay(g,[P.rope],h=>taper(h,open(p),3,3,P.rope.l));}
 for(const[x,y]of[[172,204],[388,212]])lay(g,[P.oak],h=>{h.poly(q(x-4,y-6,x+4,y-6,x+4,y+10,x-4,y+10),P.oak.m);h.poly(q(x-4,y-6,x-1,y-6,x-1,y+10,x-4,y+10),P.oak.l);h.poly(q(x-5,y,x+5,y,x+5,y+3,x-5,y+3),P.rope.l);});
 lay(g,[P.rope,P.oak],h=>{thick(h,[[232,150],[232,232]],2,P.rope.l);thick(h,[[244,152],[244,232]],2,P.rope.l);for(let y=158;y<232;y+=8)thick(h,[[232,y],[244,y]],2,P.oak.l);});
 person(g,238,190,P.green,P.brown,{back:1});person(g,216,238,P.red,P.white,{up:1});person(g,262,238,P.yellow,P.orange,{back:1});}
 /* the cloud it's lying in */
 for(const[x,y,s]of[[430,164,1],[120,148,.9]])g.poly(cv([[x-60*s,y+8],[x-44*s,y-6*s],[x-22*s,y-8*s],[x-6*s,y-18*s],[x+18*s,y-12*s],[x+34*s,y-4*s],[x+58*s,y+8]]),CL.l);
 g.poly(cv([[372,172],[410,164],[450,166],[486,172]]),CL.m);g.poly(cv([[68,156],[110,148],[150,150],[172,156]]),CL.m);
 /* a spout */lay(g,[CL],h=>{h.poly(cv([[424,68],[421,50],[410,38],[402,38],[408,28],[418,30],[425,42],[432,28],[443,28],[448,38],[438,38],[430,50],[429,68]]),CL.l);h.poly(cv([[426,66],[424,50],[416,38],[424,42],[427,52]]),CL.h);});
};
/* ---------- 5. the Hollow Crown: the old court comes back ---------- */
const GH=pal('#f2fbff','#c5e2f7','#93bce6','#6a8fca','#48609e');
const ghostWalls=g=>{const wall=(p,c=GH.m)=>g.poly(p,c);
 const arch=(x,y,w=13,t=22)=>{g.poly(cv([[x,y+t,1],[x,y+6],[x+w/2,y-3],[x+w,y+6],[x+w,y+t,1]]),'#fff2b8');g.line(q(x+(w>>1),y,x+(w>>1),y+t),GH.d);g.line(q(x,y+t*.5,x+w,y+t*.5),GH.d);};
 /* the end of the west wing */
 wall(q(284,152,404,152,404,254,356,254,350,232,338,196,316,170));wall(q(276,130,398,130,410,152,284,152),GH.d);g.poly(q(284,204,404,204,404,208,300,208),GH.l);g.poly(q(394,152,404,152,404,254,394,254),GH.d);for(const x of[322,346,370])arch(x,160,12,20);for(const x of[362,380])arch(x,214,11,22);
 /* the middle of the east wing, and its roof */
 wall(q(978,152,1112,152,1096,206,1084,216,1084,254,1040,254,1022,226,1008,206,996,168));wall(q(972,130,1112,130,1112,152,978,152),GH.d);g.poly(q(1000,204,1100,204,1096,208,1006,208),GH.l);for(const x of[1006,1030,1056,1080])arch(x,160,12,20);for(const x of[1032,1058])arch(x,214,12,24);
 /* the hall's other tower */
 wall(q(728,118,762,96,764,242,756,242,750,170,734,130));wall(q(714,102,764,102,740,34),GH.d);g.poly(q(714,102,740,102,740,34),GH.l);arch(740,112,10,24);arch(744,186,9,20);
 /* columns back up to their full height */
 for(const[x,y0,y1]of[[176,216,266],[380,216,262],[505,216,258],[784,216,270],[908,216,264],[980,216,262],[100,308,350],[400,308,336],[904,308,356],[1164,308,340],[1260,308,350]]){wall(q(x-6,y0,x+6,y0,x+6,y1,x-6,y1));g.poly(q(x-6,y0,x-2,y0,x-2,y1,x-6,y1),GH.l);g.poly(q(x-9,y0-5,x+9,y0-5,x+9,y0,x-9,y0),GH.l);}
};
/* a ghost: x, foot y, height scale, facing; skirts or a coat, no feet */
const ghost=(g,x,y,f,o={})=>lay(g,()=>GH.x,h=>{const t=a=>a.map(([u,v,k])=>[x+u*f,y+v,k]);
 if(o.gown){h.poly(t(cv([[-4,-24,1],[4,-24,1],[5,-16],[12,-3],[11,0,1],[6,-2],[2,1],[-3,-2],[-8,1],[-13,-2],[-7,-15]])),GH.l);h.poly(t(q(1,-15,9,-3,5,-3,2,-6)),GH.m);h.line(t(q(-5,-13,-9,-3)),GH.m);}
 else{h.poly(t(cv([[-5,-24,1],[5,-24,1],[6,-12],[8,-3,1],[4,-5],[1,0],[-3,-5],[-8,-1,1],[-6,-12]])),GH.l);h.poly(t(q(1,-23,5,-23,6,-10,2,-8)),GH.m);h.dots(t(q(0,-20,0,-17,0,-14)),GH.x);}
 h.ell(x,y-30,5,5.4,GH.h);h.dots(t(q(1,-31,4,-31)),GH.x);h.dots(t(q(2,-28,3,-28)),GH.d);
 if(o.gown)h.poly(t(cv([[-6,-29],[-6,-35],[-1,-40],[5,-36],[1,-34],[-3,-28]])),GH.m);else h.poly(t(cv([[-6,-26],[-6,-34],[0,-37],[5,-34],[0,-33],[-4,-26]])),GH.m);
 if(o.crown)h.poly(t(q(-5,-35,-6,-42,-3,-38,0,-43,3,-38,6,-42,5,-35)),'#f4dc8c');if(o.hat)h.poly(t(q(-9,-35,9,-35,8,-37,4,-37,3,-44,-4,-44,-4,-37,-9,-37)),GH.d);if(o.head){h.clear(x-9,y-45,x+10,y-24);h.ell(x+9*f,y-15,5,5.4,GH.h);h.dots([[x+10*f,y-16],[x+13*f,y-16]],GH.x);h.dots([[x+11*f,y-13],[x+12*f,y-13]],GH.d);}
 if(o.arm)thick(h,t(o.arm),3,GH.h);});
const strings=g=>{
 /* lights that somebody has lit again */
 for(const[a,b,n]of[[[270,222],[505,206],9],[[784,206],[938,218],7]]){const p=open([a,[(a[0]+b[0])/2,(a[1]+b[1])/2+26],b],10);g.line(p,GH.l);for(let k=1;k<n;k++){const[x,y]=p[Math.round(k*(p.length-1)/n)];lay(g,[GLOW],h=>{h.poly(q(x-3,y+2,x+3,y+2,x+3,y+8,x,y+11,x-3,y+8),k%2?GLOW.l:'#bfe0f6');});}}};
const dance=g=>{
 /* the dance, in front of the hall */
 const pair=(x,y,o={},p={})=>{ghost(g,x-9,y,1,{arm:q(3,-21,11,-22,17,-26),...o});ghost(g,x+10,y+1,-1,{gown:1,arm:q(3,-21,9,-22),...p});};
 pair(566,354);pair(520,326,{hat:1});pair(598,300,{crown:1});pair(690,322,{gown:1});pair(770,302,{},{head:1});pair(850,328,{hat:1},{gown:0});
};
const band=g=>{
 /* the band */
 ghost(g,884,284,-1,{});lay(g,[P.oak],h=>{h.poly(cv([[872,266],[878,262],[882,268],[878,276],[870,274]]),P.oak.l);thick(h,[[880,262],[888,254]],2,P.oak.d);});g.line(q(866,258,884,272),P.white.l);
 ghost(g,914,286,-1,{hat:1});lay(g,[P.gold],h=>{taper(h,open(q(908,262,900,262,892,260)),2,2,P.gold.l);h.poly(q(894,256,886,252,886,268,894,264),P.gold.m);});
 ghost(g,946,288,-1,{});lay(g,[P.red,P.white],h=>{h.poly(q(930,270,948,270,946,284,932,284),P.red.m);h.poly(q(929,268,949,268,949,272,929,272),P.white.l);});g.line(q(938,256,936,267),P.oak.l);
};
const supper=(g,dead,living)=>{
 /* a long table: the living at one end, the dead at the other */
 lay(g,[P.linen],h=>{h.poly(q(196,320,376,320,384,336,188,336),P.linen.l);h.poly(q(188,336,384,336,384,346,376,342,366,347,350,342,330,347,310,342,290,347,268,342,246,347,226,342,206,347,188,342),P.linen.m);});
 for(const[x,y]of[[216,326],[262,325],[318,326],[360,325]])lay(g,[P.gold,GLOW],h=>{h.poly(q(x-1,y-8,x+2,y-8,x+2,y,x-1,y),P.linen.h);h.poly(q(x-3,y,x+4,y,x+3,y+2,x-2,y+2),P.gold.m);h.poly(cv([[x-1,y-9],[x,y-14],[x+2,y-9]]),GLOW.l);});
 lay(g,[P.brown,P.white],h=>{h.ell(290,328,14,3,P.white.m);h.poly(cv([[279,326],[284,317],[295,316],[302,325],[290,328]]),P.brown.l);h.poly(q(300,322,307,317,309,320,302,325),P.white.l);});
 if(dead)for(const[x,o]of[[208,{crown:0}],[236,{gown:1}],[264,{hat:1}],[292,{gown:1}]])ghost(g,x,320,1,o);if(living){const c=new G(g.w,g.h);person(c,324,322,P.red,P.brown);person(c,348,322,P.green,P.white);person(c,368,322,P.yellow,P.black,{skin:dark,up:1});g.lay(c);}
 /* put the table's near edge back over them */
 lay(g,[P.linen],h=>{h.poly(q(192,328,380,328,384,336,188,336),P.linen.l);h.poly(q(188,336,384,336,384,346,376,342,366,347,350,342,330,347,310,342,290,347,268,342,246,347,226,342,206,347,188,342),P.linen.m);});
 for(const[x,c]of[[206,P.red],[232,P.green],[258,P.yellow],[330,P.orange],[356,P.red]])lay(g,[P.white,c],h=>{h.ell(x,332,6,2,P.white.h);h.ell(x,331,3,1.6,c.m);});
 for(const x of[218,274,344])lay(g,[P.gold],h=>{thick(h,[[x,318],[x,331]],2,P.linen.h);h.poly(q(x-3,331,x+4,331,x+3,333,x-2,333),P.gold.m);h.poly(cv([[x-1,317],[x,312],[x+2,317]]),GLOW.l);});
};

/* ---------- the signs beforehand ---------- */
const SNOW='#c5cfe4',SNOW2='#dfe7f3',melt=(g,x,y,r)=>{g.poly(cv([[x-r,y],[x-r*.5,y-r*.26],[x+r*.4,y-r*.22],[x+r,y+1],[x+r*.5,y+r*.24],[x-r*.5,y+r*.22]]),'#7f8794');g.poly(cv([[x-r*.86,y],[x-r*.45,y-r*.2],[x+r*.36,y-r*.17],[x+r*.86,y+1],[x+r*.44,y+r*.17],[x-r*.44,y+r*.16]]),HW.m);g.poly(cv([[x-r*.4,y-r*.04],[x+r*.2,y-r*.13],[x+r*.6,y],[x+r*.1,y+r*.05]]),HW.l);};
const firstTusk=g=>{melt(g,656,694,40);lay(g,[IV],h=>{taper(h,open(q(638,694,628,668,638,644,662,632,682,634)),13,3,IV.l);taper(h,open(q(642,692,633,668,642,648,664,636)),5,2,IV.m,IV);});g.poly(cv([[620,696],[632,686],[648,688],[660,698],[638,702]]),SNOW2);person(g,582,704,P.blue,P.orange);person(g,602,706,P.green,P.black,{skin:dark,up:1});};
const iceShowing=g=>{block(g);g.poly(cv([[164,646],[178,626],[214,612],[262,620],[312,610],[350,626],[368,646],[270,652]]),SNOW);g.poly(cv([[178,630],[214,614],[262,622],[312,612],[348,628],[300,632],[230,634]]),SNOW2);melt(g,820,622,66);steam(g,[[790,604,8],[846,596,10],[866,612,7]]);firstTusk(g);person(g,392,656,P.red,P.white,{up:1});};
const thaw=g=>{block(g);pool(g,false);steam(g,[[760,580,10],[860,566,13],[960,572,12],[1040,580,9]]);};
const thawOut=g=>{mammoth(g,560,694,1.12,1,{up:1});
 /* it still has some of the ice on */lay(g,[ICE],h=>{h.poly(q(500,630,512,600,540,592,566,586,560,606,534,616,520,640),ICE.l);h.poly(q(534,616,560,606,566,586,574,600,560,620),ICE.d);h.poly(q(612,578,620,566,634,570,628,582),ICE.l);});
 for(const[x,y,s]of[[478,702,1.7],[520,710,1.1],[600,708,1.3],[636,698,1.5],[446,692,.9],[636,712,.8]])lay(g,[ICE],h=>{h.poly(q(x-9*s,y,x-6*s,y-9*s,x+3*s,y-14*s,x+10*s,y-3*s,x+8*s,y+2),ICE.l);h.poly(q(x+3*s,y-14*s,x+10*s,y-3*s,x+8*s,y+2,x+1,y),ICE.m);});
 mammoth(g,690,712,.52,-1,{calf:1});person(g,410,704,P.green,P.black,{skin:dark,up:1});person(g,392,706,P.blue,P.orange,{up:1});};
const little=(g,list)=>{for(const[x,y,s,C]of list)shroom(g,x,y,70*s,72*s,C,{sw:6*s,spots:C===CAP?[[-.3,.2,.16],[.4,.15,.16]]:null});};
const ring=g=>{little(g,[[478,690,.3,CB],[508,682,.26,CAP],[544,682,.32,CY],[574,690,.26,CB],[560,704,.34,CAP],[520,706,.3,CY],[1092,672,.3,CAP],[1130,662,.26,CY],[1162,676,.32,CB],[492,74,.26,CB],[540,80,.3,CAP]]);person(g,612,696,P.purple,P.white);};
const overnight=g=>{little(g,[[470,692,.6,CB],[600,700,.5,CAP],[660,694,.42,CY],[1066,676,.7,CY],[1186,682,.62,CAP],[312,676,.3,CB]]);shroom(g,536,696,96,76,CY,{sw:10});shroom(g,1124,684,118,82,CB,{sw:12,spots:[[-.5,.16,.1],[-.05,.28,.13],[.45,.2,.11]]});person(g,632,704,P.purple,P.white,{up:1});person(g,686,700,P.green,P.orange);};
const overnightBack=g=>{shroom(g,692,130,118,80,CAP,{sw:12,spots:[[-.5,.16,.1],[-.05,.28,.13],[.45,.2,.11]]});};
const rising=(g,back)=>{if(back){shroom(g,592,128,88,70,CB,{sw:9});shroom(g,694,134,206,124,CAP,{sw:20,spots:[[-.62,.13,.1],[-.3,.24,.13],[.12,.3,.1],[.4,.17,.14],[.76,.07,.08]]});shroom(g,802,136,56,52,CY,{sw:6});g.clear(0,134,g.w,g.h);}
 else{shroom(g,1118,692,196,116,CB,{sw:19,spots:[[-.6,.14,.09],[-.2,.27,.12],[.3,.24,.1],[.62,.1,.11]]});shroom(g,560,694,136,100,CY,{sw:14});little(g,[[436,694,.5,CB],[458,700,.34,CAP],[672,700,.45,CAP],[1236,700,.9,CAP],[1004,712,.6,CY],[312,676,.4,CB],[930,704,.4,CB]]);}
 for(let k=0;k<46;k++){const x=(k*277+(k*k)%131)%1240+20,y=(back?8:566)+(k*83)%(back?118:146);g.dots(q(x,y,x+1,y,x,y+1,x+1,y+1),k%3?GLOW.h:GLOW.l);}};
const crack=(g,n)=>{const c=q(908,92,916,108,906,122,920,138,912,154,924,172);lay(g,[RK],h=>{thick(h,c,n>1?14:7,RK.x);});for(let i=0;i<c.length-1;i++)thick(g,[c[i],c[i+1]],n>1?8:3,n>1?'#8c55b8':'#6a3f9d');if(n>1){thick(g,c.slice(1,5),3,'#d3a2ee');for(const a of[[914,120,26,6,64,CR],[912,140,20,5,-58,CT],[918,160,24,5,50,CK],[908,104,16,4,-50,CK]])cry(g,...a);lay(g,[RK],h=>thick(h,q(912,122,944,112,968,124,986,118),5,RK.x));g.line(q(914,122,944,113,968,125,984,119),'#8c55b8');}
 g.clear(0,174,g.w,g.h);};
const firstBits=(g,n)=>{for(const a of n>1?[[956,250,24,6,14,CK],[942,250,34,7,-10,CT],[968,252,14,4,34,CR]]:[[950,250,14,4,10,CR]])cry(g,...a);person(g,n>1?986:972,252,P.yellow,P.brown,n>1?{up:1}:{});if(n>1)person(g,1006,252,P.red,P.black,{skin:dark});};
const boulders=g=>{for(const[x,y,r]of[[828,40,9],[1096,64,11],[1130,110,8],[800,90,7],[1160,140,9],[780,60,6],[1060,40,7],[300,84,8],[440,82,6],[320,102,5],[1010,20,6],[930,10,8]])lay(g,[RK],h=>{h.poly(q(x-r,y+r*.6,x-r*.8,y-r*.6,x+r*.1,y-r,x+r,y-r*.2,x+r*.7,y+r*.8),RK.m);h.poly(q(x-r*.8,y-r*.6,x+r*.1,y-r,x+r*.3,y-r*.2,x-r*.5,y+r*.1),RK.l);});};
const scatter=g=>{for(const[x,y,o]of[[700,268,P.blue],[770,266,P.red],[1010,264,P.green],[340,266,P.yellow]])person(g,x,y,o,x%3?P.brown:P.black,{up:1});};
const bank=(g,x,y,s,c=CL.l,d=CL.m)=>{g.poly(cv([[x-92*s,y+14*s],[x-78*s,y-6*s],[x-46*s,y-12*s],[x-28*s,y-32*s],[x+8*s,y-38*s],[x+34*s,y-22*s],[x+62*s,y-20*s],[x+82*s,y-2*s],[x+94*s,y+14*s]]),c);g.poly(cv([[x-70*s,y+15*s],[x-30*s,y-2*s],[x+20*s,y-6*s],[x+66*s,y+2*s],[x+84*s,y+15*s]]),d);};
const tail2=(g,up)=>lay(g,[WB],h=>{const y=up?0:26;h.poly(cv([[up?150:138,up?130:122,1],[126,92+y],[108,62+y],[96,38+y],[84,24+y,1],[74,40+y],[50,48+y],[34,44+y,1],[50,66+y],[78,76+y],[96,104+y],[up?116:104,up?140:126,1]]),WB.m);h.poly(cv([[84,24+y,1],[96,38+y],[108,62+y],[126,92+y],[118,90+y],[98,64+y]]),WB.l,WB);h.poly(cv([[34,44+y,1],[50,66+y],[78,76+y],[70,64+y]]),WB.d,WB);});
const oddCloud=g=>{tail2(g,false);bank(g,150,142,1.15);bank(g,300,130,1.3,CL.l);person(g,150,206,P.orange,P.black,{back:1});};
const oddCloud2=g=>{tail2(g,true);lay(g,[WB,GR],h=>{h.poly(cv([[180,120],[206,84],[260,66],[330,62],[396,74],[430,104],[430,132],[180,136]]),WB.m);h.poly(cv([[190,96],[214,78],[262,62],[330,56],[392,68],[380,78],[330,72],[262,78]]),GR.m);});
 lay(g,[P.wood,P.pink],h=>{thick(h,[[250,66],[249,48]],4,P.wood.d);h.poly(cv([[235,48],[238,36],[250,30],[263,36],[265,47],[250,54]]),P.pink.m);h.poly(cv([[237,45],[239,37],[249,31],[253,38],[244,45]]),P.pink.l);});
 bank(g,150,144,1.15);bank(g,290,140,1.4);bank(g,412,136,1.05);lay(g,[CL],h=>h.poly(cv([[424,86],[421,66],[410,54],[402,54],[408,44],[418,46],[425,58],[432,44],[443,44],[448,54],[438,54],[430,66],[429,86]]),CL.l));person(g,150,206,P.orange,P.black,{back:1});person(g,172,208,P.red,P.white,{up:1});person(g,300,208,P.green,P.brown,{back:1});};
const arriving=g=>{whale(g,false);bank(g,420,176,1);bank(g,250,190,1.1);bank(g,90,168,1);for(const[x,o]of[[130,P.orange],[156,P.red],[330,P.green]])person(g,x,236,o,P.black,{up:1});};
const laid=(g,n)=>{supper(g,false,false);if(n<2){person(g,408,344,P.red,P.brown);return;}
 ghost(g,236,320,1,{gown:1});supper(g,false,false);ghost(g,484,346,-1,{});lay(g,[P.oak,P.straw||P.yellow],h=>{thick(h,[[478,322],[464,344]],2,P.oak.l);h.poly(q(458,342,468,342,470,349,454,349),(P.straw||P.yellow).m);});person(g,520,348,P.red,P.brown);person(g,540,350,P.green,P.white,{up:1});};
const someWalls=g=>{ghostWalls(g);g.clear(0,0,700,g.h);g.clear(780,0,g.w,g.h);};
const gathering=g=>{ghost(g,322,446,1,{gown:1});ghost(g,1110,430,-1,{});for(const[x,y,f,o]of[[452,300,1,{hat:1}],[498,318,1,{gown:1}],[560,292,1,{}],[596,310,1,{gown:1}],[640,288,-1,{crown:1}],[688,312,-1,{hat:1}],[734,294,-1,{gown:1}],[790,316,-1,{head:1}],[852,300,-1,{gown:1}],[240,300,1,{}],[286,318,1,{gown:1}],[340,304,1,{hat:1}],[980,316,-1,{gown:1}],[1040,302,-1,{}]])ghost(g,x,y,f,o);};
const strays=g=>{ghost(g,640,392,1,{hat:1});ghost(g,664,394,-1,{gown:1});};
const roof=g=>ghost(g,600,612,1,{});
const newcomer=g=>{ghost(g,1010,326,-1,{hat:1});person(g,1026,328,P.blue,P.brown,{});g.line(q(1021,318,1016,316),P.skin.l);ghost(g,1110,430,-1,{});};

/* ---------- which goes where ---------- */
Object.assign(E.MORE,{
 ironpeak:{sky:'snow',moved:{bell:{x:462,y:334,w:16,h:24},spec:[416,354],well:[508,356],hall:[586,358,44,1]},spot:[92,276,452,82],on:()=>[[326,g=>{block(g);pool(g,true);}],[348,combing]],night:()=>[[326,thaw],[348,thawOut]],s1:()=>[[352,firstTusk]],s2:()=>[[352,iceShowing]],
  plan:(P0,ev)=>({props:P0.props.map(p=>p.t==='pines'?{...p,at:p.at.filter(a=>a[0]!==250&&a[0]!==470||a[1]<20)}:p),traps:[[60,352],[566,354],[546,350]],life:{...P0.life,goats:[[20,170,102],[480,590,102],[10,90,184],[420,540,352]]}}),
  /* there's a mammoth standing on the valley road */
  walks:L=>L.flatMap(p=>p.length===2&&p[0][1]===330?[[[140,330],[232,330]],[[386,330],[584,330]]]:p.length>4?[[...p.slice(0,-1),[386,330]]]:[p])},
 gloomfen:{sky:'spores',moved:{hall:[142,308,44,1],well:[90,317]},spot:[500,282,114,70],on:()=>[[69,g=>{backshrooms(g);spores(g,true);}],[351,g=>{frontshrooms(g);spores(g,false);}]],night:()=>[[69,g=>rising(g,true)],[351,g=>rising(g,false)]],s1:()=>[[351,ring]],s2:()=>[[66,overnightBack],[351,overnight]],
  plan:P0=>({life:{...P0.life,frogs:[[30,90,46],[220,280,36],[190,214,152],[360,410,350]]}})},
 emberfall:{sky:'ash',spot:[410,8,142,78],on:()=>[[1,g=>split(g,true)],[125.5,g=>fallen(g,0)],[190.5,g=>fallen(g,1)],[352,g=>fallen(g,2)]],night:()=>[[1,g=>{split(g,false);boulders(g);}],[134,scatter]],s1:()=>[[1,g=>crack(g,1)],[126,g=>firstBits(g,1)]],s2:()=>[[1,g=>crack(g,2)],[126,g=>firstBits(g,2)]]},
 skyreach:{sky:'wind',spot:[16,2,218,86],on:()=>[[119,g=>whale(g,true)]],night:()=>[[119,arriving]],s1:()=>[[104,oddCloud]],s2:()=>[[104,oddCloud2]]},
 hollow:{sky:'',spot:[90,120,440,56],on:()=>[[128.5,ghostWalls,.62],[151,g=>{strings(g);dance(g);band(g);}],[173,g=>supper(g,true,true)],[198,strays],[224,g=>{newcomer(g);ghost(g,322,446,1,{gown:1});}],[337,roof]],
  night:()=>[[128.5,ghostWalls,.62],[151,gathering]],s1:()=>[[171,g=>laid(g,1)]],s2:()=>[[128.5,someWalls,.4],[171,g=>laid(g,2)],[224,g=>ghost(g,1110,430,-1,{})]],
  /* the table's where the west lamp was */
  plan:P0=>({lamps:P0.lamps.filter(l=>l[0]!==160)})}
});
for(const t in E.MORE)E.spot[t]=E.MORE[t].spot;
/* the same mammoth, whale, mushrooms, crystals and ghosts for the work scenes and the cards (js/hand_events_2.js) */
E.draw={lay,cv,open,thick,taper,mammoth,whale,shroom,cry,person,pal:{MF,IV,CAP,CB,CY,ST,GI,CR,CT,CK,RK,GH,GLOW,WB,BE,GR,RT,CL}};
})();
