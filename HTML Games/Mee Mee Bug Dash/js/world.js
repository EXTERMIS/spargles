function paint(){if(!nana.width)return;const shift=performance.now()/4;const w=rainbow.width=nana.width,h=rainbow.height=nana.height,c=rainbow.getContext('2d');c.drawImage(nana,0,0);
const d=c.getImageData(0,0,w,h),a=d.data;
for(let i=0;i<a.length;i+=4){const l=(a[i]+a[i+1]+a[i+2])/3;if(l<60)continue;
const hue=(((i/4%w)+(i/4/w|0))/(w+h-2)*360+shift)%360,k=Math.min(1,l/190);
for(let j=0;j<3;j++){const n=([0,8,4][j]+hue/30)%12;a[i+j]=255*k*(.6-.4*Math.max(-1,Math.min(n-3,9-n,1)))}}
c.putImageData(d,0,0)}
const blends=[0,1,2,3].map(()=>Object.assign(document.createElement('canvas'),{width:32,height:32}));
function blend(){const sets=[[grass,dirt] /* 0 Meadows */,[bathTop,bathDirt] /* 1 Bathland */,[autumnTop,autumnDirt] /* 2 Autumn */,[forestTop,forestDirt] /* 3 Forest */,[wasteTop,wasteDirt] /* 4 Wasteland */,[winterTop,winterDirt] /* 5 Winter */,[classicTop,classicDirt] /* 6 Classic */,[arcadeTile,arcadeTile] /* 7 Arcade */,[cityTile,cityTile] /* 8 City */,[cyberTile,cyberTile] /* 9 CYBERSPACE */,[moonTile,moonTile] /* 10 Moon */];stepCyberWater();[0,1].forEach(n=>{const a=sets[prev][n],b=sets[theme][n];const c=blends[n].getContext('2d');c.globalAlpha=1;c.clearRect(0,0,32,32);if(a.width)c.drawImage(a,0,0,32,32);c.globalAlpha=mix;if(b.width)c.drawImage(b,0,0,32,32)});
[2,3].forEach(n=>{const pick=t=>t===9?cyberWater[n-2]:t===6?classicWater:t===4?[wasteWaterTop,wasteWater][n-2]:[waterTop,water][n-2],a=pick(prev),b=pick(theme),c=blends[n].getContext('2d');c.clearRect(0,0,32,32);c.globalCompositeOperation='lighter';c.globalAlpha=1-mix;if(a.width)c.drawImage(a,0,0,32,32);c.globalAlpha=mix;if(b.width)c.drawImage(b,0,0,32,32)})}
let prev=0,mix=0,theme=0,swap=0,ran=0,foes=[],points=0,pops=[],power=0,gold=0,used=false; // power = double jump seconds left, gold = double coins seconds left
try{money=+localStorage.getItem('meemee-coins')||0}catch(e){}
const bathTop=load('assets/images/bathTop.png'),bathDirt=load('assets/images/bathTop.png');
const autumnTop=load('assets/images/autumnTop.png'),autumnDirt=load('assets/images/autumnDirt.png');
const forestTop=load('assets/images/forestTop.png');
const forestDirt=load('assets/images/autumnDirt.png');
const thorn=load('assets/images/thorn.png');
const wasteTop=load('assets/images/wasteTop.png');
const wasteDirt=load('assets/images/wasteDirt.png');
const wasteWaterTop=load('assets/images/wasteWaterTop.png');
const wasteWater=load('assets/images/wasteWater.png');
const cybernana=load('assets/images/cybernana.png');
let laser=0; // Cyber banunu: seconds of beam left
const tilt=()=>Math.max(-.3,Math.min(.3,-vy/1800)); // the way the bug is facing
const winterTop=load('assets/images/winterTop.png');
const winterDirt=load('assets/images/autumnDirt.png');
const iceTile=load('assets/images/iceTile.png');
const frozenNay=load('assets/images/frozenNay.png');
let ice=[]; // columns that are solid ice instead of a water pit
// Winter: fill the pit columns [a,b) with ice, level with the lower of the two ledges
function freeze(a,b,icy=true){for(let i=a;i<b;i++){if(cols[i]!==0)continue;let l=i,r=i;while(l>0&&cols[l]===0)l--;while(r<cols.length-1&&cols[r]===0)r++;const h=Math.min(cols[l]||3,cols[r]||3);for(let j=l+1;j<r;j++){cols[j]=h;ice[j]=icy}}}
const classicTop=load('assets/images/classicTop.png');
const classicDirt=load('assets/images/classicDirt.png');
const classicNay=load('assets/images/classicNay.png');
const classicWater=load('assets/images/classicWater.png');
const T=32,PX=80,BW=36;
let slope=[],bricks=[],debris=[];
let W,H,S,BH=26,cols,dist,y,vy,state='start',buffer=0,coyote=0,score,best=0,deadAt=0;
try{best=+localStorage.getItem('meemee')||0}catch(e){}
// The game is designed 360 units tall. Taller screens centre it (OY) and fill above with sky, below with ground.
let OY=0;
function size(){const d=devicePixelRatio||1,w=innerWidth,h=innerHeight;if(!w||!h)return;cv.style.width=w+'px';cv.style.height=h+'px';S=Math.min(w/460,h/360);W=w/S;H=360;OY=(h/S-H)/2;cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(S*d,0,0,S*d,0,OY*S*d);g.imageSmoothingEnabled=false}
// ---- UI size: scales menus, HUD and popups, not the game itself. TWEAK the choices HERE ----
const UI_SIZES=[['Small',.7],['Medium',.85],['Large',1]];
let uiScale=1;try{const v=+localStorage.getItem('meemee-ui');if(UI_SIZES.some(o=>o[1]===v))uiScale=v}catch(e){}
function setUiScale(v){uiScale=v;try{localStorage.setItem('meemee-ui',v)}catch(e){}}
// draws with the UI size, shrinking toward the point ax,ay
function scaleAt(ax,ay){g.translate(ax,ay);g.scale(uiScale,uiScale);g.translate(-ax,-ay)}
// pointer position in the same coordinates the menus are drawn in
const ux=e=>(e.offsetX/S-W/2)/uiScale+W/2,py=e=>(e.offsetY/S-OY-H/2)/uiScale+H/2;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// difficulty: 0 at the start, 1 at HARD_AT tiles (about metres), then creeps toward 2 forever. TWEAK HERE
const HARD_AT=1500;
// running speed by seconds survived: 200 up to 380 in the first minute, then creeps toward 540 forever. TWEAK HERE
function speed(r){const x=Math.max(0,r-60);return Math.min(380,200+r*3)+160*x/(x+240)}
function extend(n){while(cols.length<n){const t=cols.length/HARD_AT,hard=t<1?t:2-1/t;const moon=theme===10,long=moon||wasMoon; // long: Moon platforms, and the first one after leaving
let h=cols.last||3,gap=theme!==7&&Math.random()<.4+.35*Math.min(1,hard)+.15*Math.max(0,hard-1)?rnd(2,hard>.5?4:3):0; // Arcade (7) has no holes
if(gap&&Math.random()<.35)coins.push({x:(cols.length+gap/2)*T,y:h*T+100,v:5});
for(let i=0;i<gap;i++)cols.push(0);
const before=h;h=Math.max(2,Math.min(6,h+rnd(-3,gap?1:3)));cols.last=h;
if(theme===5)for(let i=cols.length-gap;i<cols.length;i++){cols[i]=Math.min(before,h);ice[i]=true}
// City: ramp up the left side of a higher ledge
if(theme===8&&!gap)for(let k=before;k<h;k++){slope[cols.length]=true;cols.push(k)}
let len=rnd(5,9);const at=cols.length,had=foes.length;
if(Math.random()<.55)for(let i=1;i<4;i++)coins.push({x:(at+i+.5)*T,y:h*T+16,v:1});
else if(Math.random()<.2)coins.push({x:(at+2.5)*T,y:h*T+105,v:5});
const lead=3; // clear tiles at the start of an enemy platform. TWEAK HERE
if(theme===4||(wasMoon&&!moon)){} // Wasteland: no enemies. Also a safe landing after the Moon
else if(moon){if(Math.random()<.45+.35*hard){const run=Math.ceil(speed(ran+5)*1.15/T)+2; // tiles one low gravity jump covers
len=Math.max(len,run*2+4);foes.push({alien:true,x:(at+run+4)*T,min:(at+run)*T,max:(at+run+4)*T,base:h*T,y:h*T+36,dir:-1,hit:0})}}
else if(theme===9&&len>=6&&Math.random()<SLEEPY_CHANCE+AWAKE_CHANCE){ // pyrmos can't be stomped: room to jump them and land
const pre=Math.ceil(speed(ran+5)*.4/T)+2,post=Math.ceil(speed(ran+5)*.65/T)+2;
if(Math.random()<SLEEPY_CHANCE/(SLEEPY_CHANCE+AWAKE_CHANCE)){len=pre+1+post;foes.push({pyr:'sleepy',x:(at+pre+.5)*T,base:h*T,hit:0})}
else{len=pre+4+post;foes.push({pyr:'awake',x:(at+pre+4)*T,min:(at+pre)*T,max:(at+pre+4)*T,base:h*T,dir:-1,hit:0})}}
else if(theme===3&&len>=6&&Math.random()<.6+.3*hard){ // room to take off before it and land after it, at any speed
const pre=Math.ceil(speed(ran+5)*.4/T)+2,post=Math.ceil(speed(ran+5)*.65/T)+2;len=pre+1+post;foes.push({thorn:true,x:(at+pre+.5)*T,base:h*T,hit:0})}
else if(len>=6&&Math.random()<.45+.35*hard)foes.push({x:(at+len-1.5)*T,min:at*T+EW/2,max:(at+len)*T-EW/2,base:h*T,dir:-1,hit:0});
else if(theme!==9&&theme!==6&&Math.random()<.35+.3*hard)foes.push({air:true,x:(at+3.5)*T,base:h*T+60,y:h*T+60,hit:0});
else if(len>=5&&Math.random()<.5+.3*hard)foes.push({crate:true,x:(at+len-1.5)*T,min:at*T+EW/2,max:(at+len)*T-EW/2,base:h*T,hit:0});
// leave room to land after bouncing: the faster the run, the longer the gap from enemy to ledge
if(foes.length>had){const f=foes[foes.length-1];if(!f.thorn&&!f.pyr&&!f.alien){
const run=Math.ceil(speed(ran+5)*(f.air?.71:.65)/T)+2; // +2: time to jump again if a higher ledge follows // tiles. TWEAK .71 / .65 for more or less room
if(f.air){len=Math.max(len,lead+run+2);f.x=(at+lead+1.5)*T}else{len=Math.max(len,run+lead+2);f.min=(at+lead)*T;f.max=(at+len-run)*T;f.x=f.max}}}
if(foes.length===had)len=Math.max(5,len-Math.round(3*hard)); // quiet platforms get shorter
len+=Math.round(Math.max(0,speed(ran)-380)*.67/T); // longer platforms once you're very fast
const ban=Math.random(); // v:0 rainbow, v:-1 gold, v:-2 bomb, v:-3 cyber
const bc=debugSpawns?.15:.025; // rainbow and gold
const b1=bc*2,b2=b1+(debugSpawns?.15:.015),b3=b2+(debugSpawns?.15:.008); // bomb 1.5%, cyber 0.8%
if(ban<b3&&has(ban<bc?'rainbow':ban<b1?'gold':ban<b2?'bombs':'cyber'))coins.push({x:(at+1.5)*T,y:h*T+72,v:ban<bc?0:ban<b1?-1:ban<b2?-2:-3});
else if(!reviveGot&&ban>=b3&&ban<b3+(debugSpawns?.15:REVIVE_CHANCE)&&has('revive'))coins.push({x:(at+1.5)*T,y:h*T+72,v:-4});
// Arcade spring (only kept if the area is Arcade when it comes on screen)
const lf=foes[foes.length-1];if(!long&&len>=6&&Math.random()<.6&&!(foes.length>had&&lf.air))springs.push({x:(at+2)*T+T/2,col:at+2,base:h*T,fired:0});
if(theme===8&&Math.random()<.65&&!(foes.length>had&&lf.air))for(let i=0,n=rnd(1,3);i<n;i++)bricks.push({x:(at+1+i)*T,y:h*T+72});
// floating crate: at most one per platform
let roll=Math.random();for(const [key,chance] of CRATE_SPAWN){if((roll-=chance*(debugSpawns?10:1))<0){if(crateOpen(key)&&(debugSpawns||pool(CRATES[key]).length))coins.push({x:(at+4.5)*T,y:h*T+100,v:0,crate:key});break}}
if(long)len=Math.max(len,Math.ceil(speed(ran+5)*1.2/T)+3); // room for low gravity jumps
plant(cols.length,len,h);
for(let i=len;i>0;i--)cols.push(h);
wasMoon=moon}}
// chance per platform of a floating crate. TWEAK HERE
const CRATE_SPAWN=[['common',.01],['uncommon',.005],['rare',.0025],['epic',.001],['legendary',.0004]];
const saveFound=()=>{try{localStorage.setItem('meemee-found',JSON.stringify(found))}catch(e){}};
let found=[];try{const v=JSON.parse(localStorage.getItem('meemee-found'));if(Array.isArray(v))found=v.filter(k=>['common','uncommon','rare','epic','legendary'].includes(k))}catch(e){}
let lootAt=-1e9; // crates picked up this run, opened after you die
function reset(){reviveHeld=false;reviveGot=false;plootRun=debugPloot;islandSeed=Math.random()*1000;bomb=0;laser=0;boom=null;opened=null;coins=[];foes=[];springs=[];springJump=false;slope=[];bricks=[];debris=[];pops=[];power=0;gold=0;used=false;ran=0;nudge=0;mix=0;theme=areaStart();onlyRun=stay;prev=theme;swap=rnd(80,160);points=0;jumped=false;ice=[];cols=Array(14).fill(3);wasMoon=theme===10;lowG=theme===10;cols.last=3;flowers=[];plant(0,14,3);dist=0;y=3*T;vy=0;score=0;buffer=0;coyote=0}
let nudge=0,intro=0;
let soon='',soonAt=-1e9;
