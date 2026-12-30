// ---- Arcade area: floor, background and springs ----
const arcadeTile=load('assets/images/arcadeTile.png');
const arcadeBg=load('assets/images/arcadeBg.png');
const piston2=load('assets/images/piston2.png');
const piston1=load('assets/images/piston1.png');
const SPRING_POWER=900; // TWEAK HERE: normal jump is 740
let springs=[],springJump=false; // springJump: one mid-air jump after a spring, so you can steer clear of pits
function stepSprings(){for(const s of springs){const x=s.x-dist;
if(s.ok===undefined&&x-32<W){s.ok=theme===7;
if(s.ok){ // coin trail along the launch path
const v=speed(ran),x0=s.x-12-BW/2;
for(let k=1;k<=7;k++){const t=k*.1;coins.push({x:x0+v*t,y:s.base+SPRING_POWER*t-1100*t*t+BH/2,v:1})}}}
if(!s.ok||s.fired)continue;
if(x+12>PX&&x-12<PX+BW&&vy<=0&&y>=s.base-1&&y<s.base+30){s.fired=performance.now();vy=SPRING_POWER;coyote=0;jumped=true;used=false;springJump=true;sfx('pistonup')}}
springs=springs.filter(s=>s.x-dist>-60&&s.ok!==false)}
function drawSprings(){for(const s of springs){if(!s.ok)continue;const a=s.fired&&performance.now()-s.fired<350?piston2:piston1;
if(a.width)g.drawImage(a,Math.floor(s.x-dist-16),H-s.base-32,32,64)}}
// tiles the background over the whole screen, fading with the theme change
function drawArcadeBg(){const a=(prev===7?1-mix:0)+(theme===7?mix:0);if(a<=0||!arcadeBg.width)return;g.globalAlpha=a;
for(let x=0;x<W;x+=T)for(let yy=-OY;yy<H+OY;yy+=T)g.drawImage(arcadeBg,x,yy,T+.6,T+.6);g.globalAlpha=1}
// ---- City area: ramps, breakable clay bricks, goons ----
// ---- Moon area (theme 10). TWEAK HERE ----
const alienNay=load('assets/images/alienNay.png'); // naynayalien.png
const moonTile=load('assets/images/moonTile.png'); // spacetile.png
const MOON_G=1200,MOON_JUMP=580; // normal is 2200 and 740
let lowG=false,wasMoon=false;
function drawStars(){const a=(prev===10?1-mix:0)+(theme===10?mix:0);if(a<=0)return;const t=performance.now()/1000,span=W+40;
for(let n=0;n<70;n++){const r=m=>{const v=Math.sin(n*78.2+m*37.9)*43758.5453;return v-Math.floor(v)};
const x=Math.round(((r(1)*span-dist*.03)%span+span)%span-20),y=Math.round(-OY+r(2)*(H+OY-70)),tw=.65+.35*Math.sin(t*(1+r(3)*2)+r(4)*6),z=r(5)>.85?3:2;
g.globalAlpha=a*tw*.18;g.fillStyle='#bcd4ff';g.fillRect(x-z*2,y-z*2,z*5,z*5);g.globalAlpha=a*tw*.35;g.fillRect(x-z,y-z,z*3,z*3);
g.globalAlpha=a*tw;g.fillStyle='#fff';g.fillRect(x,y,z,z)}g.globalAlpha=1}
// ---- Revive banunu (coin v:-4): held until you die, one per run ----
const revivenanu=load('assets/images/revivenanu.png');
const REVIVE_CHANCE=.004; // per platform. TWEAK HERE
let reviveHeld=false,reviveGot=false;
// use the banunu: lay flat, empty ground from the bug to about 1.5 seconds ahead
function revive(){reviveHeld=false;const mi=Math.floor((dist+PX+BW/2)/T);let end=mi+Math.ceil(speed(ran)*1.5/T)+2;
extend(end+4);while(!cols[end]||slope[end]){end++;extend(end+4)}
const h=cols[end],from=Math.max(0,Math.floor(dist/T)-1),lim=(end+3)*T;
for(let i=from;i<end;i++){cols[i]=h;ice[i]=false;slope[i]=false}
foes=foes.filter(e=>e.x>lim&&(e.min===undefined||e.min>lim));springs=springs.filter(o=>o.x>lim);bricks=bricks.filter(o=>o.x>lim);flowers=flowers.filter(o=>o.x>lim);
y=h*T;vy=0;nudge=0;buffer=0;coyote=.08;jumped=false;used=false;springJump=false;sfx('powerup');pop(dist+PX+BW/2,y+50,'revived!')}
const cityTile=load('assets/images/cityTile.png');
const citySlope=load('assets/images/citySlope.png');
const clayBrick=load('assets/images/clayBrick.png');
const goon=load('assets/images/goon.png');
// standing on a brick from above, or breaking it from underneath
function stepBricks(py){const l=dist+PX+4,r=dist+PX+BW-4;
for(const b of bricks){if(b.broken||b.x+T<l||b.x>r)continue;const top=b.y+T;
if(vy<=0&&py>=top-6&&y<=top){y=top;vy=0;coyote=.08;jumped=false;used=false;springJump=false}
else if(vy>0&&y+BH>b.y&&y<b.y){b.broken=true;vy=-60;points+=5;sfx('kill2');pop(b.x+T/2,top,'+5m');
for(let i=0;i<8;i++)debris.push({x:b.x+4+(i%4)*8,y:b.y+8+(i>3?14:0),vx:(i%4-1.5)*60+Math.random()*30,vy:120+Math.random()*180,t:performance.now()})}}
bricks=bricks.filter(b=>!b.broken&&b.x-dist>-40)}
function drawCity(){for(let i=Math.floor(dist/T);i*T<dist+W;i++)if(slope[i])g.drawImage(citySlope,Math.floor(i*T-dist),H-(cols[i]+1)*T,T+.6,T+.6);
for(const b of bricks)g.drawImage(clayBrick,Math.floor(b.x-dist),H-b.y-T,T,T);
debris=debris.filter(d=>performance.now()-d.t<700);
for(const d of debris){const t=(performance.now()-d.t)/1000;g.globalAlpha=Math.max(0,1-t/.7);
g.drawImage(clayBrick,4,4,8,8,d.x+d.vx*t-dist-4,H-(d.y+d.vy*t-600*t*t)-4,8,8)}g.globalAlpha=1}
