let prev=0,mix=0,theme=0,swap=0,ran=0,foes=[],points=0,pops=[],power=0,gold=0,used=false;
try{money=+localStorage.getItem('meemee-coins')||0}catch(e){}
const bathTop=load('assets/images/bath-top.png'),bathDirt=load('assets/images/bath-top.png');
const autumnTop=load('assets/images/autumn-top.png'),autumnDirt=load('assets/images/autumn-dirt.png');
const forestTop=load('assets/images/forest-top.png');
const forestDirt=load('assets/images/autumn-dirt.png');
const thorn=load('assets/images/thorn.png');
const wasteTop=load('assets/images/waste-top.png');
const wasteDirt=load('assets/images/waste-dirt.png');
const wasteWaterTop=load('assets/images/waste-water-top.png');
const wasteWater=load('assets/images/waste-water.png');
const cybernana=load('assets/images/banunu-cyber.png');
let laser=0;
const tilt=()=>Math.max(-.3,Math.min(.3,-vy/1800));
const winterTop=load('assets/images/winter-top.png');
const winterDirt=load('assets/images/autumn-dirt.png');
const iceTile=load('assets/images/ice-tile.png');
const frozenNay=load('assets/images/frozen-nay.png');
let ice=[];
function freeze(a,b,icy=true){for(let i=a;i<b;i++){if(cols[i]!==0)continue;let l=i,r=i;while(l>0&&cols[l]===0)l--;while(r<cols.length-1&&cols[r]===0)r++;const h=Math.min(cols[l]||3,cols[r]||3);for(let j=l+1;j<r;j++){cols[j]=h;ice[j]=icy}}}
const classicTop=load('assets/images/classic-top.png');
const classicDirt=load('assets/images/classic-dirt.png');
const classicNay=load('assets/images/classic-nay.png');
const classicWater=load('assets/images/classic-water.png');
const T=32,PX=80,BW=36;
let slope=[],bricks=[],debris=[];
let W,H,S,BH=26,cols,dist,y,vy,state='start',buffer=0,coyote=0,score,best=0,deadAt=0;
try{best=+localStorage.getItem('meemee')||0}catch(e){}
