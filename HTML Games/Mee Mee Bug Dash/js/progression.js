const RANKS=[[150,'rainbow','Rainbow banunu'],[400,'bath','Bathland area'],[750,'uncommon','Uncommon crates'],[1200,'autumn','Autumn area'],[1750,'gold','Golden banunu'],[2400,'forest','Forest area'],[3150,'rare','Rare crates'],[4000,'winter','Winter area'],[4950,'bombs','Bomb banunu'],[6000,'wasteland','Wasteland area'],[7150,'epic','Epic crates'],[8400,'classic','Classic area'],[9750,'cyber','Cyber banunu'],[11200,'arcade','Arcade area'],[12750,'legendary','Legendary crates'],[14400,'city','City area'],[16150,'cyberspace','CYBERSPACE area'],[18000,'moon','Moon area']];
let xp=0,gained=0,rankNews='';
try{const v=+localStorage.getItem('meemee-xp');if(v>0)xp=v}catch(e){}
const rankOf=v=>1+RANKS.filter(r=>v>=r[0]).length,rankNo=id=>RANKS.findIndex(r=>r[1]===id)+2;
const AREAS=[['meadows','Meadows',0],['bath','Bathland',100],['autumn','Autumn',150],['forest','Forest',250],['wasteland','Wasteland',600],['winter','Winter',400],['classic','Classic',800],['arcade','Arcade',1000],['city','City',1200],['cyberspace','CYBERSPACE',1500],['moon','Moon',2000]];
let bought=[],startArea=0,buying=-1;
try{const v=JSON.parse(localStorage.getItem('meemee-areas'));if(Array.isArray(v))bought=v.filter(id=>AREAS.some(a=>a[0]===id));startArea=+localStorage.getItem('meemee-start')||0}catch(e){}
const areaStart=()=>AREAS[startArea]&&areaOwned(startArea)?startArea:0;
const areaOwned=i=>i===0||debugAll||(has(AREAS[i][0])&&bought.includes(AREAS[i][0]));
const has=id=>debugAll||debugRanks||rankOf(xp)>=rankNo(id),crateOpen=key=>key==='common'||has(key);
function giveXp(n){const old=rankOf(xp);gained=n;xp+=n;rankNews=RANKS.slice(old-1,rankOf(xp)-1).map(r=>r[2]).join(', ');try{localStorage.setItem('meemee-xp',xp)}catch(e){}}
