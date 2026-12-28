const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const HARD_AT=1500;
function speed(r){const x=Math.max(0,r-60);return Math.min(380,200+r*3)+160*x/(x+240)}
function extend(n){while(cols.length<n){const t=cols.length/HARD_AT,hard=t<1?t:2-1/t;const moon=theme===10,long=moon||wasMoon,from=cols.length;
let h=cols.last||3,gap=theme!==7&&Math.random()<.4+.35*Math.min(1,hard)+.15*Math.max(0,hard-1)?rnd(2,hard>.5?4:3):0;
if(gap&&Math.random()<.35)coins.push({x:(cols.length+gap/2)*T,y:h*T+100,v:5});
for(let i=0;i<gap;i++)cols.push(0);
const before=h;h=Math.max(2,Math.min(6,h+rnd(-3,gap?1:3)));cols.last=h;
if(theme===5)for(let i=cols.length-gap;i<cols.length;i++){cols[i]=Math.min(before,h);ice[i]=true}
if(theme===8&&!gap)for(let k=before;k<h;k++){slope[cols.length]=true;cols.push(k)}
let len=rnd(5,9);const at=cols.length,had=foes.length;
if(Math.random()<.55)for(let i=1;i<4;i++)coins.push({x:(at+i+.5)*T,y:h*T+16,v:1});
else if(Math.random()<.2)coins.push({x:(at+2.5)*T,y:h*T+105,v:5});
const lead=3;
if(theme===4||(wasMoon&&!moon)){}
else if(moon){if(Math.random()<.45+.35*hard){const run=Math.ceil(speed(ran+5)*1.15/T)+2;
len=Math.max(len,run*2+4);foes.push({alien:true,x:(at+run+4)*T,min:(at+run)*T,max:(at+run+4)*T,base:h*T,y:h*T+36,dir:-1,hit:0})}}
else if(theme===9&&len>=6&&Math.random()<SLEEPY_CHANCE+AWAKE_CHANCE){
const pre=Math.ceil(speed(ran+5)*.4/T)+2,post=Math.ceil(speed(ran+5)*.65/T)+2;
if(Math.random()<SLEEPY_CHANCE/(SLEEPY_CHANCE+AWAKE_CHANCE)){len=pre+1+post;foes.push({pyr:'sleepy',x:(at+pre+.5)*T,base:h*T,hit:0})}
else{len=pre+4+post;foes.push({pyr:'awake',x:(at+pre+4)*T,min:(at+pre)*T,max:(at+pre+4)*T,base:h*T,dir:-1,hit:0})}}
else if(theme===3&&len>=6&&Math.random()<.6+.3*hard){
const pre=Math.ceil(speed(ran+5)*.4/T)+2,post=Math.ceil(speed(ran+5)*.65/T)+2;len=pre+1+post;foes.push({thorn:true,x:(at+pre+.5)*T,base:h*T,hit:0})}
else if(len>=6&&Math.random()<.45+.35*hard)foes.push({x:(at+len-1.5)*T,min:at*T+EW/2,max:(at+len)*T-EW/2,base:h*T,dir:-1,hit:0});
else if(theme!==9&&Math.random()<.35+.3*hard)foes.push({air:true,x:(at+3.5)*T,base:h*T+60,y:h*T+60,hit:0});
else if(len>=5&&Math.random()<.5+.3*hard)foes.push({crate:true,x:(at+len-1.5)*T,min:at*T+EW/2,max:(at+len)*T-EW/2,base:h*T,hit:0});
if(foes.length>had){const f=foes[foes.length-1];if(!f.thorn&&!f.pyr&&!f.alien){
const run=Math.ceil(speed(ran+5)*(f.air?.71:.65)/T)+2;
if(f.air){len=Math.max(len,lead+run+2);f.x=(at+lead+1.5)*T}else{len=Math.max(len,run+lead+2);f.min=(at+lead)*T;f.max=(at+len-run)*T;f.x=f.max}}}
if(foes.length===had)len=Math.max(5,len-Math.round(3*hard));
len+=Math.round(Math.max(0,speed(ran)-380)*.67/T);
const ban=Math.random();
const bc=debugSpawns?.15:.025;
const b1=bc*2,b2=b1+(debugSpawns?.15:.015),b3=b2+(debugSpawns?.15:.008);
if(ban<b3&&has(ban<bc?'rainbow':ban<b1?'gold':ban<b2?'bombs':'cyber'))coins.push({x:(at+1.5)*T,y:h*T+72,v:ban<bc?0:ban<b1?-1:ban<b2?-2:-3});
const lf=foes[foes.length-1];if(!long&&len>=6&&Math.random()<.6&&!(foes.length>had&&lf.air))springs.push({x:(at+2)*T+T/2,col:at+2,base:h*T,fired:0});
if(theme===8&&Math.random()<.65&&!(foes.length>had&&lf.air))for(let i=0,n=rnd(1,3);i<n;i++)bricks.push({x:(at+1+i)*T,y:h*T+72});
let roll=Math.random();for(const [key,chance] of CRATE_SPAWN){if((roll-=chance*(debugSpawns?10:1))<0){if(crateOpen(key)&&(debugSpawns||pool(CRATES[key]).length))coins.push({x:(at+4.5)*T,y:h*T+100,v:0,crate:key});break}}
if(long)len=Math.max(len,Math.ceil(speed(ran+5)*1.2/T)+3);
plant(cols.length,len,h);
for(let i=len;i>0;i--)cols.push(h);
for(let i=from;i<cols.length;i++)lunar[i]=moon;wasMoon=moon}}
const CRATE_SPAWN=[['common',.01],['uncommon',.005],['rare',.0025],['epic',.001],['legendary',.0004]];
const saveFound=()=>{try{localStorage.setItem('meemee-found',JSON.stringify(found))}catch(e){}};
let found=[];try{const v=JSON.parse(localStorage.getItem('meemee-found'));if(Array.isArray(v))found=v.filter(k=>['common','uncommon','rare','epic','legendary'].includes(k))}catch(e){}
let lootAt=-1e9;
function reset(){plootRun=debugPloot;islandSeed=Math.random()*1000;bomb=0;laser=0;boom=null;opened=null;coins=[];foes=[];springs=[];springJump=false;slope=[];bricks=[];debris=[];pops=[];power=0;gold=0;used=false;ran=0;nudge=0;mix=0;theme=areaStart();prev=theme;swap=rnd(80,160);points=0;jumped=false;ice=[];cols=Array(14).fill(3);lunar=Array(14).fill(theme===10);wasMoon=theme===10;lowG=theme===10;cols.last=3;flowers=[];plant(0,14,3);dist=0;y=3*T;vy=0;score=0;buffer=0;coyote=0}
let nudge=0,intro=0;
let soon='',soonAt=-1e9;
const UI={areas:()=>[W/2-W/2/uiScale+14,cornerY(),98,34],aback:()=>[W/2-60,300,120,34],rank:()=>[W/2-150,232,143,34],rback:()=>[W/2-60,300,120,34],play:()=>[W/2-150,126,300,44],shop:()=>[W/2-150,184,143,34],skins:()=>[W/2+7,184,143,34],awards:()=>[W/2+7,232,143,34],back:()=>[W/2-60,H-52,120,34],settings:()=>[W/2+W/2/uiScale-112,cornerY(),98,34],sback:()=>[W/2-60,262,120,30],exp:()=>[W/2-134,214,130,30],imp:()=>[W/2+4,214,130,30],ui0:()=>[W/2-134,172,84,28],ui1:()=>[W/2-42,172,84,28],ui2:()=>[W/2+50,172,84,28],kback:()=>[W/2-60,300,120,34],retry:()=>[W/2-138,170,130,44],menu:()=>[W/2+8,170,130,44]};
const cornerY=()=>W>=640?H/2-H/2/uiScale+14:H/2+H/2/uiScale-48;
const hit=(p,[x,y,w,h])=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
