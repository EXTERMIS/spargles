const cyberTile=load('assets/images/cyber-tile.png');
const cyberNay=load('assets/images/cyber-nay.png');
const sleepyPyrmo=load('assets/images/sleepy-pyrmo.png');
const awakePyrmo=[load('assets/images/awake-pyrmo-1.png'),load('assets/images/awake-pyrmo-1.png'),load('assets/images/awake-pyrmo-3.png'),load('assets/images/awake-pyrmo-4.png')];
const SLEEPY_CHANCE=.3,AWAKE_CHANCE=.25,PYRMO_CHASE=200;
const cyberWaterSrc=[load('assets/images/cyber-water-top.png'),load('assets/images/cyber-water.png')];
const cyberWater=[0,1].map(()=>Object.assign(document.createElement('canvas'),{width:32,height:32}));
function stepCyberWater(){const k=Math.floor(performance.now()/180);cyberWater.forEach((c,i)=>{const src=cyberWaterSrc[i];if(!src.width)return;const x=c.getContext('2d'),o=(k*(i?-4:4)%32+32)%32;
x.clearRect(0,0,32,32);x.drawImage(src,o-32,0,32,32);x.drawImage(src,o,0,32,32);
x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,(k*6+i*14)%32,32,2);x.fillRect(k*12%32,(k*10+4)%28,8,2);x.fillRect((k*20+16)%32,(k*14+18)%28,4,2);x.globalCompositeOperation='source-over'})}
const DIGITS=['111101101101111','010110010010111'].map(bits=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=7;c.height=9;
const cells=grow=>[...bits].forEach((b,i)=>{if(b==='1')x.fillRect(2+i%3-grow,2+(i/3|0)-grow,1+grow*2,1+grow*2)});
x.fillStyle='rgba(99,199,77,.05)';cells(2);x.fillStyle='rgba(99,199,77,.13)';cells(1);x.fillStyle='#63c74d';cells(0);return c});
function drawCyberBg(){const a=(prev===9?1-mix:0)+(theme===9?mix:0);if(a<=0)return;const tick=Math.floor(performance.now()/240),GAP_X=34,GAP_Y=38;
for(const [move,size,dim] of [[.05,2,.5],[.12,3,.8]]){const off=dist*move,sx=GAP_X*size/2,sy=GAP_Y*size/2;
for(let n=Math.floor(off/sx);n*sx<off+W+sx;n++){const r=m=>{const v=Math.sin(n*91.7+m*47.3+size*13.1)*43758.5453;return v-Math.floor(v)};
const fall=(tick*4*(1+Math.floor(r(1)*2)))%sy;
for(let j=-1,yy=-OY-sy+fall;yy<H+OY;j++,yy+=sy){const row=Math.floor(yy/sy)-Math.floor(tick*4*(1+Math.floor(r(1)*2))/sy),q=r(row*3+5);if(q<.45)continue;
const flip=(Math.floor(q*997)+Math.floor(tick/3+q*20))%2;g.globalAlpha=a*dim*(q>.93&&tick%3===0?1:.55+q*.3);
g.drawImage(DIGITS[flip],Math.round(n*sx-off),Math.round(yy),7*size,9*size)}}}
g.globalAlpha=1}
function glitchDraw(im,sx,sy,sw,sh,dx,dy,dw,dh,seed){const k=Math.floor(performance.now()/90+seed)%17;
if(k>1){g.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh);return}const j=k?3:-3;
g.drawImage(im,sx,sy,sw,sh/2,dx+j,dy,dw,dh/2);g.drawImage(im,sx,sy+sh/2,sw,sh/2,dx-j,dy+dh/2,dw,dh/2)}
function drawPyrmo(e,k){const t=performance.now(),x=Math.round((e.x-dist)/2)*2;g.save();g.globalAlpha=1-k*k;g.translate(x,H-e.base);g.scale(1,e.hit?Math.max(.2,1-k*3):1);
if(e.pyr==='awake'){const im=awakePyrmo[Math.floor(t/(e.dart?90:150))%4];if(im.width)glitchDraw(im,0,24,32,40,-16,-40,32,40,e.base)}
else if(sleepyPyrmo.width){const f=Math.floor(t/350)%4,sq=f<2?1:.94;g.scale(2-sq,sq);glitchDraw(sleepyPyrmo,0,32,32,32,-16,-32,32,32,e.x)}
g.restore()}
function stepPyrmo(e,dt){const awake=e.pyr==='awake';
if(awake){const near=e.x-16-(dist+PX+BW);
if(e.dir<0&&near>0&&near<170){let sees=y<e.base+36&&y+BH>e.base;for(let i=Math.floor((dist+PX+BW)/T);i<=Math.floor(e.x/T);i++)if(cols[i]*T>e.base)sees=false;if(sees)e.dart=true}
e.x+=e.dir*(e.dart&&e.dir<0?PYRMO_CHASE:55)*dt;if(e.x<e.min){e.x=e.min;e.dir=1;e.dart=false}if(e.x>e.max){e.x=e.max;e.dir=-1}}
const x=e.x-dist,half=awake?11:9,h=awake?34:22;return x+half>PX+3&&x-half<PX+BW-3&&y<e.base+h&&y+BH>e.base}
const arcadeTile=load('assets/images/arcade-tile.png');
const arcadeBg=load('assets/images/arcade-bg.png');
const piston2=load('assets/images/piston2.png');
const piston1=load('assets/images/piston1.png');
const SPRING_POWER=900;
let springs=[],springJump=false;
function stepSprings(){for(const s of springs){const x=s.x-dist;
if(s.ok===undefined&&x-32<W){s.ok=theme===7;
if(s.ok){
const v=speed(ran),x0=s.x-12-BW/2;
for(let k=1;k<=7;k++){const t=k*.1;coins.push({x:x0+v*t,y:s.base+SPRING_POWER*t-1100*t*t+BH/2,v:1})}}}
if(!s.ok||s.fired)continue;
if(x+12>PX&&x-12<PX+BW&&vy<=0&&y>=s.base-1&&y<s.base+30){s.fired=performance.now();vy=SPRING_POWER;coyote=0;jumped=true;used=false;springJump=true;sfx('pistonup')}}
springs=springs.filter(s=>s.x-dist>-60&&s.ok!==false)}
function drawSprings(){for(const s of springs){if(!s.ok)continue;const a=s.fired&&performance.now()-s.fired<350?piston2:piston1;
if(a.width)g.drawImage(a,Math.floor(s.x-dist-16),H-s.base-32,32,64)}}
function drawArcadeBg(){const a=(prev===7?1-mix:0)+(theme===7?mix:0);if(a<=0||!arcadeBg.width)return;g.globalAlpha=a;
for(let x=0;x<W;x+=T)for(let yy=-OY;yy<H+OY;yy+=T)g.drawImage(arcadeBg,x,yy,T+.6,T+.6);g.globalAlpha=1}
const alienNay=load('assets/images/alien-nay.png');
const moonTile=load('assets/images/moon-tile.png');
const MOON_G=1200,MOON_JUMP=580;
let lunar=[],lowG=false,wasMoon=false;
function drawStars(){const a=(prev===10?1-mix:0)+(theme===10?mix:0);if(a<=0)return;const t=performance.now()/1000,span=W+40;
for(let n=0;n<70;n++){const r=m=>{const v=Math.sin(n*78.2+m*37.9)*43758.5453;return v-Math.floor(v)};
const x=Math.round(((r(1)*span-dist*.03)%span+span)%span-20),y=Math.round(-OY+r(2)*(H+OY-70)),tw=.65+.35*Math.sin(t*(1+r(3)*2)+r(4)*6),z=r(5)>.85?3:2;
g.globalAlpha=a*tw*.18;g.fillStyle='#bcd4ff';g.fillRect(x-z*2,y-z*2,z*5,z*5);g.globalAlpha=a*tw*.35;g.fillRect(x-z,y-z,z*3,z*3);
g.globalAlpha=a*tw;g.fillStyle='#fff';g.fillRect(x,y,z,z)}g.globalAlpha=1}
const cityTile=load('assets/images/city-tile.png');
const citySlope=load('assets/images/city-slope.png');
const clayBrick=load('assets/images/clay-brick.png');
const goon=load('assets/images/goon.png');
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
