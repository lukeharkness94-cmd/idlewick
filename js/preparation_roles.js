/* Eight tower identities, using the existing enemy clock, specials, weaknesses and status effects. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,{esc}=Q;
const profiles={
 willowbrook:{clock:1500,every:5,mult:.9,weak:['crush'],resist:[],threat:'It bites fast, and every fifth attack brings the other rats.',answer:'Armour that softens ordinary hits helps, or damage that bounces back. So do food and a fast weapon.'},
 mossbarrow:{clock:2400,every:4,mult:1.75,weak:['fire','crush'],resist:['stab'],threat:'A slow fight. Every fourth attack is a heavy cleave.',answer:'Brace or a shield softens the cleave. Fire or a warhammer makes the fight shorter.'},
 saltmere:{clock:2100,every:4,mult:1.15,freeze:1,weak:['storm'],resist:['fire'],threat:'Every fourth beam costs you your next attack unless you stop it.',answer:'Shield Bash or Arcane Ward stops a beam. Otherwise bring food, or storm damage.'},
 ironpeak:{clock:2400,every:5,mult:1.8,weak:['fire'],resist:['frost'],threat:'Every fifth attack is an avalanche.',answer:'Brace helps most. Fire, healing or more Defence work too.'},
 gloomfen:{clock:2300,every:4,mult:1.05,hex:3,weak:['fire','slash'],resist:['aether'],threat:'Every fourth rite hurts you for three attacks afterwards.',answer:'Shield Bash or Arcane Ward stops the rite. Otherwise bring plenty of food, or finish it quickly.'},
 emberfall:{clock:1900,every:3,mult:1.35,weak:['frost'],resist:['fire'],threat:'Frequent heavy blows. Frost takes the heat out of them.',answer:'Frost cuts her special damage. Brace, a guarding companion or plenty of meals also work.',frostMult:.65},
 skyreach:{clock:1900,every:4,mult:1.2,weak:['stab','storm'],resist:['crush'],threat:'Quick ordinary attacks, and a loud one every fourth blow.',answer:'Fighting at range softens the loud one. Armour, Defence and Brace help too.',rangedMult:.65},
 hollow:{clock:2000,every:3,mult:1.4,weak:['aether'],resist:['slash'],threat:'A long fight, with an eclipse every third blow.',answer:'Bring something that heals you and something that answers his special. Aether hurts him most.'}
};
D.TOWER_PROFILES=profiles;
for(const [town,p]of Object.entries(profiles)){
 const T=D.TOWERS[town];if(!T)continue;T.threat=p.threat;T.preparation=p.answer;
 for(const [i,id]of T.floors.entries()){const m=D.MON[id];m.attackMs=i===T.floors.length-1?p.clock:Math.round((2000+p.clock)/2);m.preparation=p.answer;
 if(i===T.floors.length-1){Object.assign(m.mini.special,{every:p.every,mult:p.mult,freeze:p.freeze||0,hex:p.hex||0,frostMult:p.frostMult||1,rangedMult:p.rangedMult||1});D.WEAK[id]={weak:p.weak,resist:p.resist};D.LORE[id].note=p.threat+' '+p.answer;}
 }
}
/* More distinctive support roles trade some direct support damage for an existing signature behaviour. */
D.BEAST_ROLES={
 bond_wolf:{role:'Striker',key:null,support:1,text:'Lands more heavy hits and helps most in a fight. Good for every day.'},
 bond_boar:{role:'Disruptor',key:'heckle',support:.7,text:'The enemy skips its second attack in each fight. Keeps its coin bonus. Helps less than the chimera otherwise.'},
 bond_owl:{role:'Research partner',key:'night',support:.7,text:'Studies run 10% faster while it’s with you. Keeps its XP bonus and helps a little in a fight.'},
 bond_bear:{role:'Special guard',key:'cold',support:.65,text:'Special attacks do 20% less damage. Keeps its bonus against bosses. Helps less otherwise.'}
};
for(const [id,r]of Object.entries(D.BEAST_ROLES)){
 if(r.key&&D.PET[id])D.TRICKS[id]={key:r.key,name:r.role,text:r.text};
 if(D.PET[id])D.PET[id].text=r.text;
}
const job0=Q.beastJob;if(job0)Q.beastJob=id=>D.BEAST_ROLES[id]?{...job0(id),role:D.BEAST_ROLES[id].role,fit:D.BEAST_ROLES[id].text}:job0(id);
const text0=Q.beastPassiveText;if(text0)Q.beastPassiveText=id=>text0(id)+(D.BEAST_ROLES[id]?'. '+D.BEAST_ROLES[id].text:'');
})();
