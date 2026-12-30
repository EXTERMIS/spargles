function text(s,yy,px,xx=W/2,max){g.font=px+'px RasterForge,monospace';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#14240c';g.fillStyle='#fff';g.strokeText(s,xx,yy,max);g.fillText(s,xx,yy,max)}
// ---- Sky clouds (cloudbg.png). TWEAK HERE: themes, size, speed, spacing ----
const cloudbg=load('assets/images/cloudbg.png');
const greycloudbg=load('assets/images/greycloudbg.png');
// [image, themes]: white for Meadows, Autumn, Forest, Winter, City; grey for Wasteland
const CLOUD_SETS=[[cloudbg,[0,2,3,5,8]],[greycloudbg,[4]]];
let clouds=[],cloudWait=0,cloudLast=0;
const newCloud=x=>({x,y:10-OY+Math.random()*(140+OY),v:6+Math.random()*10});
function drawClouds(){const now=performance.now(),dt=Math.min(.05,(now-cloudLast)/1000);cloudLast=now;
if(!cloudbg.width)return;
if(!clouds.length)for(let x=Math.random()*120;x<W;x+=50+Math.random()*90)clouds.push(newCloud(x));
cloudWait-=dt;if(cloudWait<=0){clouds.push(newCloud(W));cloudWait=4+Math.random()*8}
for(const c of clouds)c.x-=c.v*dt;
clouds=clouds.filter(c=>c.x+cloudbg.width>0);
// fades along with the sky colour when the theme changes
for(const [img,themes] of CLOUD_SETS){const a=(themes.includes(prev)?1-mix:0)+(themes.includes(theme)?mix:0);
if(a<=0||!img.width)continue;g.globalAlpha=a;
for(const c of clouds)g.drawImage(img,c.x,c.y)}
g.globalAlpha=1}
// ---- Floating islands: parallax background made from each area's own tiles. TWEAK HERE ----
const ISLAND_THEMES={0:[grass,dirt],1:[bathTop,bathDirt],2:[autumnTop,autumnDirt],3:[forestTop,forestDirt],5:[winterTop,winterDirt]}; // Meadows, Bathland, Autumn, Forest, Winter
// each shape lists how many tiles deep every column hangs
const ISLAND_SHAPES=[[1,1,2,2,3,2,2,1,1],[1,2,2,3,4,3,2,2,2,1,1],[1,2,3,2,1,1,2,2,1],[1,1,2,3,3,2,3,2,1,1],[1,2,2,2,3,2,1]];
// Bathland is all straight edges: slab, step pyramid, double tower, T block, staircase
const BATH_SHAPES=[[2,2,2,2,2,2,2,2],[1,2,3,4,5,5,4,3,2,1],[4,4,4,1,1,1,1,4,4,4],[1,1,1,4,4,4,4,1,1,1],[1,1,2,2,3,3,4,4,5,5]];
const shapesFor=t=>t===1?BATH_SHAPES:ISLAND_SHAPES;
// back layer first. move: share of the ground speed, tile: size, haze: blend into the sky, gap: spacing, y/range: height from the top
const ISLAND_LAYERS=[{move:.035,tile:8,haze:.65,gap:180,y:95,range:80},{move:.08,tile:12,haze:.45,gap:300,y:120,range:85}];
let islandSeed=Math.random()*1000;
const islandArt={};
const islandRand=n=>{const v=Math.sin(n*127.1+islandSeed)*43758.5453;return v-Math.floor(v)};
function island(t,k,l,sky){const key=t+'-'+k+'-'+l;if(islandArt[key])return islandArt[key];
const [top,soil]=ISLAND_THEMES[t];if(!top.width||!soil.width)return null;
const shape=shapesFor(t)[k],c=document.createElement('canvas'),x=c.getContext('2d');c.width=shape.length*T;c.height=Math.max(...shape)*T;x.imageSmoothingEnabled=false;
shape.forEach((d,i)=>{for(let r=0;r<d;r++)x.drawImage(r?soil:top,i*T,r*T,T,T)});
x.globalCompositeOperation='source-atop';x.globalAlpha=ISLAND_LAYERS[l].haze*(t===1?.6:1);x.fillStyle='rgb('+(t===3?[70,85,140]:sky[t])+')'; // Forest fades to moonlit blue, its dark sky would hide them
x.fillRect(0,0,c.width,c.height);
return islandArt[key]=c}
// ---- Ploot: a rare run where every background island has one. TWEAK the chance HERE ----
const ploot=load('assets/images/ploot.png');
const PLOOT_CHANCE=.01;
let plootRun=false,debugPloot=false; // debugPloot: the Settings toggle, every run has them
// stands on x,y (its feet), hopping and squashing a little
function drawPloot(x,y,size,phase){if(!ploot.width)return;const t=performance.now()/1000*3+phase,s=Math.sin(t)*.08,hop=Math.max(0,Math.sin(t*.5))*size*.15;
g.save();g.translate(x,y-hop);g.rotate(Math.sin(t*.5)*.1);g.scale(1+s,1-s);g.drawImage(ploot,-size/2,-size*ploot.height/ploot.width,size,size*ploot.height/ploot.width);g.restore()}
/* ---- Ploot's pep talks: bottom left corner during a Ploot run. ADD LINES HERE ---- */
const ploot2=load('assets/images/ploot2.png');
const PLOOT_LINES=["You are plootastic!","I believe in your plelbows.","Every puddle is plootproud of you.","You jump like a warm Plootsday.",
"Your kneecaps? Plootificent.","Never forget: you are mostly ploot.","I packed you a plootwich.","The moon says you're plootchy. Nice!",
"You're the best sploot in the race.","Keep going, little Plootato!","Somewhere, a chair plootmires you.","Your bravery smells like ploast.",
"I'm plooting for you!","Absolutely plootiful hopping.","Even your shadow has good ploots.","You're 11 out of plootnana!"];
const PLOOT_SECONDS=5; /* how long each line stays up */
function drawPlootGuide(){if(!plootRun||(state!=='run'&&state!=='intro')||!ploot2.width)return;
const t=ran/PLOOT_SECONDS,line=PLOOT_LINES[(Math.floor(t)+Math.floor(islandSeed))%PLOOT_LINES.length],since=(t%1)*PLOOT_SECONDS;
g.save();scaleAt(0,H+OY);const floor=H+OY-6,now=performance.now()/1000;
/* idle sway, with a quick wiggle while he talks */
const talk=since<1.2?Math.sin(now*22)*.07:0,sq=Math.sin(now*3)*.05+talk;
g.save();g.translate(32,floor);g.rotate(Math.sin(now*1.6)*.08);g.scale(1+sq,1-sq);g.drawImage(ploot2,-24,-48,48,48);g.restore();
/* speech bubble, popping open for each new line */
g.font='11px RasterForge,monospace';const rows=[''];
for(const word of line.split(' ')){const i=rows.length-1,next=rows[i]?rows[i]+' '+word:word;if(rows[i]&&g.measureText(next).width>170)rows.push(word);else rows[i]=next}
const w=Math.ceil(Math.max(...rows.map(r=>g.measureText(r).width)))+22,h=rows.length*15+16,x=66,y=floor-h-4,pop=Math.min(1,since/.18);
g.translate(x,y+h/2);g.scale(pop,pop);g.translate(-x,-y-h/2);
box(x,y,w,h,'#2f7ee0');
rows.forEach((r,i)=>label(r,x+w/2,y+19+i*15,11,'#fff','center'));
g.restore()}
function drawIslands(sky){const dp=S*(devicePixelRatio||1),snap=v=>Math.round(v*dp)/dp,time=performance.now()/1000;
ISLAND_LAYERS.forEach((L,l)=>{const off=dist*L.move;
for(let n=Math.floor(off/L.gap)-1;n*L.gap<off+W;n++){const r=m=>islandRand(n*7+l*1000+m),k=Math.floor(r(1)*ISLAND_SHAPES.length);
const x=snap(n*L.gap+r(2)*L.gap*.4-off),y=snap(L.y+r(3)*L.range+Math.sin(time*.8+r(4)*6)*3),f=L.tile/T;
// cross-fades with the sky when the area changes
for(const [t,a] of prev===theme?[[theme,1]]:[[prev,1-mix],[theme,mix]]){if(a<=0||!ISLAND_THEMES[t])continue;const art=island(t,k,l,sky);if(!art)continue;
g.globalAlpha=a;g.drawImage(art,x,y,art.width*f,art.height*f)}
const shown=(ISLAND_THEMES[prev]?1-mix:0)+(ISLAND_THEMES[theme]?mix:0);
if(plootRun&&shown>0){g.globalAlpha=Math.min(1,shown)*(1-L.haze); /* same fade as its island */ const w=shapesFor(ISLAND_THEMES[theme]?theme:prev)[k].length*L.tile;drawPloot(x+w*(.25+.5*r(5)),y+1,L.tile*2,r(6)*6)}
g.globalAlpha=1}})}
// ---- Flowers: decoration only, no collision. Meadows, Autumn, Forest. TWEAK HERE ----
const FLOWER_THEMES=[0,2,3];
const FLOWER_CHANCE=.18,BIG_SHARE=.4; // chance per ground tile, and how many of those are big
const FLOWERS={small:{ms:450,frames:[load('assets/images/small-frames.png'),load('assets/images/small-frames-2.png')]},
big:{ms:250,frames:[load('assets/images/big-frames.png'),load('assets/images/big-frames-2.png'),load('assets/images/big-frames.png'),load('assets/images/big-frames-3.png')]}};
let flowers=[];
// scatter flowers over the flat tiles [from,from+len) at height h, never two side by side
function plant(from,len,h){for(let i=from;i<from+len;i++)if(Math.random()<FLOWER_CHANCE){
if(!foes.some(e=>e.thorn&&Math.abs(e.x-(i+.5)*T)<T*1.5))flowers.push({x:i*T,base:h*T,kind:Math.random()<BIG_SHARE?'big':'small',t:Math.random()*2000});i++}}
function drawFlowers(){flowers=flowers.filter(o=>o.x-dist>-T);
// fades with the ground when the area changes
const a=(FLOWER_THEMES.includes(prev)?1-mix:0)+(FLOWER_THEMES.includes(theme)?mix:0);if(a<=0)return;
g.globalAlpha=a;const now=performance.now();
for(const o of flowers){const x=Math.floor(o.x-dist);if(x>W)continue;const {ms,frames}=FLOWERS[o.kind],im=frames[Math.floor((now+o.t)/ms)%frames.length];if(im.width)g.drawImage(im,x,H-o.base-T,T,T)}
g.globalAlpha=1}
// ---- Silly sun and Marvin moon: top middle of the sky, with a pixel glow. TWEAK HERE ----
const sunShades=load('assets/images/sunShades.png');
const SKY_FACES=[{sun:true,img:load('assets/images/sun.png'),themes:[0,2,5],glow:'255,238,90'}, // sun: Meadows, Autumn, Winter
{img:load('assets/images/moon.png'),themes:[3,8],glow:'190,205,255'}, // moon: Forest, City
{img:load('assets/images/wasted-moon.png'),themes:[4],glow:'215,215,185'}]; // wasted moon: Wasteland
const FACE_Y=124,FACE_PX=3; // height from the top (below the score) and size of one art pixel
// rings of square "pixels", fainter the further out
function pixelGlow(o){if(o.halo)return o.halo;const n=36,c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=n;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const r=Math.hypot(i+.5-n/2,j+.5-n/2),a=r<11?.42:r<14?.24:r<18?.11:0;
if(a){x.fillStyle='rgba('+o.glow+','+a+')';x.fillRect(i,j,1,1)}}return o.halo=c}
function drawSkyFaces(){const t=performance.now()/1000;
for(const o of SKY_FACES){const a=(o.themes.includes(prev)?1-mix:0)+(o.themes.includes(theme)?mix:0);if(a<=0||!o.img.width)continue;
const art=o.sun&&SKINS[skin][0]==='Sunglasses'&&sunShades.width?sunShades:o.img; /* the sun wears shades with the Shades skin */
const size=o.img.width*FACE_PX,glow=36*FACE_PX,pulse=Math.sin(t*2.2);
g.save();g.translate(W/2,FACE_Y+Math.sin(t*1.4)*3); // idle: float, sway and breathe
g.globalAlpha=a*(.85+.15*pulse);const gs=glow*(1+.05*pulse);g.drawImage(pixelGlow(o),-gs/2,-gs/2,gs,gs);
g.globalAlpha=a;g.rotate(Math.sin(t*.9)*.12);const b=Math.sin(t*2.8)*.04;g.scale(1+b,1-b);g.drawImage(art,-size/2,-size/2,size,size);g.restore()}}
// ---- CYBERSPACE area (theme 9). TWEAK HERE ----
const cyberTile=load('assets/images/cyberTile.png');
const cyberNay=load('assets/images/cyberNay.png');
const sleepyPyrmo=load('assets/images/sleepyPyrmo.png');
const awakePyrmo=[load('assets/images/awakePyrmo.png'),load('assets/images/awakePyrmo.png'),load('assets/images/awakePyrmo-2.png'),load('assets/images/awakePyrmo-3.png')];
const SLEEPY_CHANCE=.3,AWAKE_CHANCE=.25,PYRMO_CHASE=200; // chance per long platform, and chasing speed
const cyberWaterSrc=[load('assets/images/cyberWaterSrc.png'),load('assets/images/cyberWaterSrc-2.png')]; // cyberwatertop.png, cyberwaterbottom.png
const cyberWater=[0,1].map(()=>Object.assign(document.createElement('canvas'),{width:32,height:32}));
// choppy idle: the water jumps sideways in steps, with a flickering scan line
function stepCyberWater(){const k=Math.floor(performance.now()/180);cyberWater.forEach((c,i)=>{const src=cyberWaterSrc[i];if(!src.width)return;const x=c.getContext('2d'),o=(k*(i?-4:4)%32+32)%32;
x.clearRect(0,0,32,32);x.drawImage(src,o-32,0,32,32);x.drawImage(src,o,0,32,32);
x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,(k*6+i*14)%32,32,2);x.fillRect(k*12%32,(k*10+4)%28,8,2);x.fillRect((k*20+16)%32,(k*14+18)%28,4,2);x.globalCompositeOperation='source-over'})}
// glowing 0s and 1s, drawn as 3x5 pixel digits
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
// draws a sprite that now and then tears into two halves
function glitchDraw(im,sx,sy,sw,sh,dx,dy,dw,dh,seed){const k=Math.floor(performance.now()/90+seed)%17;
if(k>1){g.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh);return}const j=k?3:-3;
g.drawImage(im,sx,sy,sw,sh/2,dx+j,dy,dw,dh/2);g.drawImage(im,sx,sy+sh/2,sw,sh/2,dx-j,dy+dh/2,dw,dh/2)}
function drawPyrmo(e,k){const t=performance.now(),x=Math.round((e.x-dist)/2)*2;g.save();g.globalAlpha=1-k*k;g.translate(x,H-e.base);g.scale(1,e.hit?Math.max(.2,1-k*3):1);
if(e.pyr==='awake'){const im=awakePyrmo[Math.floor(t/(e.dart?90:150))%4];if(im.width)glitchDraw(im,0,24,32,40,-16,-40,32,40,e.base)}
else if(sleepyPyrmo.width){const f=Math.floor(t/350)%4,sq=f<2?1:.94;g.scale(2-sq,sq);glitchDraw(sleepyPyrmo,0,32,32,32,-16,-32,32,32,e.x)}
g.restore()}
// one game step for a pyrmo; true means it touched the bug
function stepPyrmo(e,dt){const awake=e.pyr==='awake';
if(awake){const near=e.x-16-(dist+PX+BW);
if(e.dir<0&&near>0&&near<170){let sees=y<e.base+36&&y+BH>e.base;for(let i=Math.floor((dist+PX+BW)/T);i<=Math.floor(e.x/T);i++)if(cols[i]*T>e.base)sees=false;if(sees)e.dart=true}
e.x+=e.dir*(e.dart&&e.dir<0?PYRMO_CHASE:55)*dt;if(e.x<e.min){e.x=e.min;e.dir=1;e.dart=false}if(e.x>e.max){e.x=e.max;e.dir=-1}}
const x=e.x-dist,half=awake?11:9,h=awake?34:22;return x+half>PX+3&&x-half<PX+BW-3&&y<e.base+h&&y+BH>e.base}
