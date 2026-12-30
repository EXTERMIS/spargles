const cv=document.getElementById('c'),g=cv.getContext('2d');
new FontFace('RasterForge','url(assets/fonts/RasterForge.ttf)').load().then(x=>document.fonts.add(x)).catch(()=>{});
const loading=[];
const load=s=>{const i=new Image();loading.push(new Promise(done=>{i.onload=i.onerror=done}));i.src=s;return i};
const bug=load('assets/images/bug.png'),grass=load('assets/images/grass.png'),dirt=load('assets/images/dirt.png');
const waterTop=load('assets/images/waterTop.png'),water=load('assets/images/water.png');
const small=load('assets/images/small.png'),big=load('assets/images/big.png');
let money=0,coins=[],jumped=false;
// ---- Ranks: XP = the metres you score each run. TWEAK HERE: [XP needed, unlock id, name] for ranks 2, 3, 4... ----
const RANKS=[[150,'rainbow','Rainbow banunu'],[400,'bath','Bathland area'],[750,'uncommon','Uncommon crates'],[1200,'autumn','Autumn area'],[1750,'gold','Golden banunu'],[2400,'forest','Forest area'],[3150,'rare','Rare crates'],[4000,'winter','Winter area'],[4950,'bombs','Bomb banunu'],[6000,'wasteland','Wasteland area'],[7150,'classic','Classic area'],[8400,'epic','Epic crates'],[9750,'arcade','Arcade area'],[11200,'cyber','Cyber banunu'],[12750,'city','City area'],[14400,'legendary','Legendary crates'],[16150,'cyberspace','CYBERSPACE area'],[18000,'revive','Revive banunu'],[20000,'moon','Moon area']];
let xp=0,gained=0,rankNews='';
try{const v=+localStorage.getItem('meemee-xp');if(v>0)xp=v}catch(e){}
const rankOf=v=>1+RANKS.filter(r=>v>=r[0]).length,rankNo=id=>RANKS.findIndex(r=>r[1]===id)+2;
// ---- Areas: bought with coins (or unlocked by rank). Order = theme number. TWEAK prices HERE ----
const AREAS=[['meadows','Meadows',0],['bath','Bathland',100],['autumn','Autumn',150],['forest','Forest',250],['wasteland','Wasteland',600],['winter','Winter',400],['classic','Classic',800],['arcade','Arcade',1000],['city','City',1200],['cyberspace','CYBERSPACE',1500],['moon','Moon',2000]];
let bought=[],startArea=0,buying=-1;
try{const v=JSON.parse(localStorage.getItem('meemee-areas'));if(Array.isArray(v))bought=v.filter(id=>AREAS.some(a=>a[0]===id));startArea=+localStorage.getItem('meemee-start')||0}catch(e){}
// "Only here" mode: the run stays in the start area, and each area keeps its own highscore
let stay=false,onlyRun=false,areaBest={};
try{stay=localStorage.getItem('meemee-only')==='1';const v=JSON.parse(localStorage.getItem('meemee-area-best'));if(v)areaBest=v}catch(e){}
const curBest=()=>onlyRun?areaBest[AREAS[areaStart()][0]]||0:best;
function keepBest(n){if(n<=curBest())return;try{if(onlyRun){areaBest[AREAS[areaStart()][0]]=n;localStorage.setItem('meemee-area-best',JSON.stringify(areaBest))}else{best=n;localStorage.setItem('meemee',best)}}catch(e){}}
const areaStart=()=>AREAS[startArea]&&areaOwned(startArea)?startArea:0;
const areaOwned=i=>i===0||debugAll||debugAreas||(has(AREAS[i][0])&&bought.includes(AREAS[i][0]));
const has=id=>debugAll||debugRanks||rankOf(xp)>=rankNo(id),crateOpen=key=>key==='common'||has(key);
function giveXp(n){const old=rankOf(xp);gained=n;xp+=n;rankNews=RANKS.slice(old-1,rankOf(xp)-1).map(r=>r[2]).join(', ');try{localStorage.setItem('meemee-xp',xp)}catch(e){}}
