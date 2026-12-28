const nay=load('assets/images/nay.png'),EW=32,EH=32*20/32;
const soap=load('assets/images/soap.png');
const crate=load('assets/images/crate.png');
const balloon=load('assets/images/balloon.png'),AW=36.0,AH=20.0;
const nana=load('assets/images/banunu.png');
const goldbanunu=load('assets/images/banunu-gold.png');
const bombnanu=load('assets/images/banunu-bomb.png');
let bomb=0,boom=null;
const tints=new WeakMap();
function redTint(a){let c=tints.get(a);if(c)return c;c=document.createElement('canvas');c.width=a.width;c.height=a.height;const x=c.getContext('2d');x.drawImage(a,0,0);
x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,0,20,.6)';x.fillRect(0,0,c.width,c.height);tints.set(a,c);return c}
function blast(){bomb=0;sfx('boom');const now=performance.now(),at=[{x:dist+PX+BW/2,y:y+BH/2}];
const add=(x,h,n)=>{points+=n;pop(x,h,'+'+n+'m')};
for(const e of foes){const x=e.x-dist;if(e.hit||x<-EW/2||x>W+EW/2)continue;zap(e,now,at)}
boom={t:now,at}}
function zap(e,now,at){const add=(x,h,n)=>{points+=n;pop(x,h,'+'+n+'m')};
if(e.thorn){if(e.ok&&e.popAt!==undefined){e.hit=now;add(e.x,e.base+30,10);count('stomps');at.push({x:e.x,y:e.base+12})}return}
if(e.crate){if(!e.ok)return;e.hit=now;add(e.x,e.base+32,20);count('crates');for(let i=0;i<2;i++){points+=10;count('stomps')}pop(e.x,e.base+52,'+20m');at.push({x:e.x,y:e.base+16})}
else{e.hit=now;stomped(e,true);const h=e.air||e.alien?e.y:e.base;add(e.x,h+(e.air?AH:EH),e.air?15:10);at.push({x:e.x,y:h+16})}}
function beam(){const a=tilt(),c=Math.cos(a),n=Math.sin(a),cx=PX+BW/2,cy=H-y-BH/2,now=performance.now();
for(const e of foes){if(e.hit||(e.crate&&!e.ok)||(e.thorn&&(!e.ok||e.popAt===undefined))||(e.pyr&&!e.ok))continue;
const x=e.x-dist;if(x>W+EW/2)continue;
const h=e.air?AH:e.crate?32:e.thorn?24:EH,base=e.air||e.alien||e.born!==undefined?e.y:e.base,dx=x-cx,dy=H-base-h/2-cy;
if(dx*c+dy*n>0&&Math.abs(dy*c-dx*n)<h/2+5){sfx('kill2');zap(e,now,[])}}}
function drawBeam(bob){if(laser<=0||state!=='run')return;const f=Math.sin(performance.now()/40);
g.save();g.translate(PX+BW/2+nudge,H-y-BH/2-bob);g.rotate(tilt());const x=BW/2-4,len=W;
g.fillStyle='rgba(99,199,77,.4)';g.fillRect(x,-8-f,len,16+2*f);g.fillStyle='#63c74d';g.fillRect(x,-4,len,8);g.fillStyle='#d8ffcf';g.fillRect(x,-1.5,len,3);g.restore()}
function drawBoom(){if(!boom)return;const t=(performance.now()-boom.t)/300;if(t>=1){boom=null;return}
g.globalAlpha=1-t;boom.at.forEach((o,i)=>{const x=o.x-dist,y=H-o.y,r=(10+30*t)*(i?1:1.6);
for(const [k,c] of [[1,'#ff2a1a'],[.55,'#ffe14a']]){const z=r*k;g.fillStyle=c;g.fillRect(x-z,y-z*.6,z*2,z*1.2);g.fillRect(x-z*.6,y-z,z*1.2,z*2)}});g.globalAlpha=1}
const rainbow=document.createElement('canvas');
function paint(){if(!nana.width)return;const shift=performance.now()/4;const w=rainbow.width=nana.width,h=rainbow.height=nana.height,c=rainbow.getContext('2d');c.drawImage(nana,0,0);
const d=c.getImageData(0,0,w,h),a=d.data;
for(let i=0;i<a.length;i+=4){const l=(a[i]+a[i+1]+a[i+2])/3;if(l<60)continue;
const hue=(((i/4%w)+(i/4/w|0))/(w+h-2)*360+shift)%360,k=Math.min(1,l/190);
for(let j=0;j<3;j++){const n=([0,8,4][j]+hue/30)%12;a[i+j]=255*k*(.6-.4*Math.max(-1,Math.min(n-3,9-n,1)))}}
c.putImageData(d,0,0)}
const blends=[0,1,2,3].map(()=>Object.assign(document.createElement('canvas'),{width:32,height:32}));
function blend(){const sets=[[grass,dirt] ,[bathTop,bathDirt] ,[autumnTop,autumnDirt] ,[forestTop,forestDirt] ,[wasteTop,wasteDirt] ,[winterTop,winterDirt] ,[classicTop,classicDirt] ,[arcadeTile,arcadeTile] ,[cityTile,cityTile] ,[cyberTile,cyberTile] ,[moonTile,moonTile] ];stepCyberWater();[0,1].forEach(n=>{const a=sets[prev][n],b=sets[theme][n];const c=blends[n].getContext('2d');c.globalAlpha=1;c.clearRect(0,0,32,32);if(a.width)c.drawImage(a,0,0,32,32);c.globalAlpha=mix;if(b.width)c.drawImage(b,0,0,32,32)});
[2,3].forEach(n=>{const pick=t=>t===9?cyberWater[n-2]:t===6?classicWater:t===4?[wasteWaterTop,wasteWater][n-2]:[waterTop,water][n-2],a=pick(prev),b=pick(theme),c=blends[n].getContext('2d');c.clearRect(0,0,32,32);c.globalCompositeOperation='lighter';c.globalAlpha=1-mix;if(a.width)c.drawImage(a,0,0,32,32);c.globalAlpha=mix;if(b.width)c.drawImage(b,0,0,32,32)})}
