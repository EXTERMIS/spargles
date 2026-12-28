const cloudbg=load('assets/images/cloud.png');
const greycloudbg=load('assets/images/cloud-grey.png');
const CLOUD_SETS=[[cloudbg,[0,2,3,5,8]],[greycloudbg,[4]]];
let clouds=[],cloudWait=0,cloudLast=0;
const newCloud=x=>({x,y:10-OY+Math.random()*(140+OY),v:6+Math.random()*10});
function drawClouds(){const now=performance.now(),dt=Math.min(.05,(now-cloudLast)/1000);cloudLast=now;
if(!cloudbg.width)return;
if(!clouds.length)for(let x=Math.random()*120;x<W;x+=50+Math.random()*90)clouds.push(newCloud(x));
cloudWait-=dt;if(cloudWait<=0){clouds.push(newCloud(W));cloudWait=4+Math.random()*8}
for(const c of clouds)c.x-=c.v*dt;
clouds=clouds.filter(c=>c.x+cloudbg.width>0);
for(const [img,themes] of CLOUD_SETS){const a=(themes.includes(prev)?1-mix:0)+(themes.includes(theme)?mix:0);
if(a<=0||!img.width)continue;g.globalAlpha=a;
for(const c of clouds)g.drawImage(img,c.x,c.y)}
g.globalAlpha=1}
const ISLAND_THEMES={0:[grass,dirt],1:[bathTop,bathDirt],2:[autumnTop,autumnDirt],3:[forestTop,forestDirt],5:[winterTop,winterDirt]};
const ISLAND_SHAPES=[[1,1,2,2,3,2,2,1,1],[1,2,2,3,4,3,2,2,2,1,1],[1,2,3,2,1,1,2,2,1],[1,1,2,3,3,2,3,2,1,1],[1,2,2,2,3,2,1]];
const BATH_SHAPES=[[2,2,2,2,2,2,2,2],[1,2,3,4,5,5,4,3,2,1],[4,4,4,1,1,1,1,4,4,4],[1,1,1,4,4,4,4,1,1,1],[1,1,2,2,3,3,4,4,5,5]];
const shapesFor=t=>t===1?BATH_SHAPES:ISLAND_SHAPES;
const ISLAND_LAYERS=[{move:.035,tile:8,haze:.65,gap:180,y:95,range:80},{move:.08,tile:12,haze:.45,gap:300,y:120,range:85}];
let islandSeed=Math.random()*1000;
const islandArt={};
const islandRand=n=>{const v=Math.sin(n*127.1+islandSeed)*43758.5453;return v-Math.floor(v)};
function island(t,k,l,sky){const key=t+'-'+k+'-'+l;if(islandArt[key])return islandArt[key];
const [top,soil]=ISLAND_THEMES[t];if(!top.width||!soil.width)return null;
const shape=shapesFor(t)[k],c=document.createElement('canvas'),x=c.getContext('2d');c.width=shape.length*T;c.height=Math.max(...shape)*T;x.imageSmoothingEnabled=false;
shape.forEach((d,i)=>{for(let r=0;r<d;r++)x.drawImage(r?soil:top,i*T,r*T,T,T)});
x.globalCompositeOperation='source-atop';x.globalAlpha=ISLAND_LAYERS[l].haze*(t===1?.6:1);x.fillStyle='rgb('+(t===3?[70,85,140]:sky[t])+')';
x.fillRect(0,0,c.width,c.height);
return islandArt[key]=c}
const ploot=load('assets/images/ploot.png');
const PLOOT_CHANCE=.01;
let plootRun=false,debugPloot=false;
function drawPloot(x,y,size,phase){if(!ploot.width)return;const t=performance.now()/1000*3+phase,s=Math.sin(t)*.08,hop=Math.max(0,Math.sin(t*.5))*size*.15;
g.save();g.translate(x,y-hop);g.rotate(Math.sin(t*.5)*.1);g.scale(1+s,1-s);g.drawImage(ploot,-size/2,-size*ploot.height/ploot.width,size,size*ploot.height/ploot.width);g.restore()}
const ploot2=load('assets/images/ploot2.png');
const PLOOT_LINES=["You are plootastic!","I believe in your plelbows.","Every puddle is plootproud of you.","You jump like a warm Plootsday.",
"Your kneecaps? Plootificent.","Never forget: you are mostly ploot.","I packed you a plootwich.","The moon says you're plootchy. Nice!",
"You're the best sploot in the race.","Keep going, little Plootato!","Somewhere, a chair plootmires you.","Your bravery smells like ploast.",
"I'm plooting for you!","Absolutely plootiful hopping.","Even your shadow has good ploots.","You're 11 out of plootnana!"];
const PLOOT_SECONDS=5;
function drawPlootGuide(){if(!plootRun||(state!=='run'&&state!=='intro')||!ploot2.width)return;
const t=ran/PLOOT_SECONDS,line=PLOOT_LINES[(Math.floor(t)+Math.floor(islandSeed))%PLOOT_LINES.length],since=(t%1)*PLOOT_SECONDS;
g.save();scaleAt(0,H+OY);const floor=H+OY-6,now=performance.now()/1000;
const talk=since<1.2?Math.sin(now*22)*.07:0,sq=Math.sin(now*3)*.05+talk;
g.save();g.translate(32,floor);g.rotate(Math.sin(now*1.6)*.08);g.scale(1+sq,1-sq);g.drawImage(ploot2,-24,-48,48,48);g.restore();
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
for(const [t,a] of prev===theme?[[theme,1]]:[[prev,1-mix],[theme,mix]]){if(a<=0||!ISLAND_THEMES[t])continue;const art=island(t,k,l,sky);if(!art)continue;
g.globalAlpha=a;g.drawImage(art,x,y,art.width*f,art.height*f)}
const shown=(ISLAND_THEMES[prev]?1-mix:0)+(ISLAND_THEMES[theme]?mix:0);
if(plootRun&&shown>0){g.globalAlpha=Math.min(1,shown)*(1-L.haze);  const w=shapesFor(ISLAND_THEMES[theme]?theme:prev)[k].length*L.tile;drawPloot(x+w*(.25+.5*r(5)),y+1,L.tile*2,r(6)*6)}
g.globalAlpha=1}})}
const FLOWER_THEMES=[0,2,3];
const FLOWER_CHANCE=.18,BIG_SHARE=.4;
const FLOWERS={small:{ms:450,frames:[load('assets/images/flowers/small-1.png'),load('assets/images/flowers/small-2.png')]},
big:{ms:250,frames:[load('assets/images/flowers/big-1.png'),load('assets/images/flowers/big-2.png'),load('assets/images/flowers/big-1.png'),load('assets/images/flowers/big-4.png')]}};
let flowers=[];
function plant(from,len,h){for(let i=from;i<from+len;i++)if(Math.random()<FLOWER_CHANCE){
if(!foes.some(e=>e.thorn&&Math.abs(e.x-(i+.5)*T)<T*1.5))flowers.push({x:i*T,base:h*T,kind:Math.random()<BIG_SHARE?'big':'small',t:Math.random()*2000});i++}}
function drawFlowers(){flowers=flowers.filter(o=>o.x-dist>-T);
const a=(FLOWER_THEMES.includes(prev)?1-mix:0)+(FLOWER_THEMES.includes(theme)?mix:0);if(a<=0)return;
g.globalAlpha=a;const now=performance.now();
for(const o of flowers){const x=Math.floor(o.x-dist);if(x>W)continue;const {ms,frames}=FLOWERS[o.kind],im=frames[Math.floor((now+o.t)/ms)%frames.length];if(im.width)g.drawImage(im,x,H-o.base-T,T,T)}
g.globalAlpha=1}
const sunShades=load('assets/images/sun-shades.png');
const SKY_FACES=[{sun:true,img:load('assets/images/sun.png'),themes:[0,2,5],glow:'255,238,90'},
{img:load('assets/images/moon.png'),themes:[3,8],glow:'190,205,255'},
{img:load('assets/images/moon-wasted.png'),themes:[4],glow:'215,215,185'}];
const FACE_Y=124,FACE_PX=3;
function pixelGlow(o){if(o.halo)return o.halo;const n=36,c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=n;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const r=Math.hypot(i+.5-n/2,j+.5-n/2),a=r<11?.42:r<14?.24:r<18?.11:0;
if(a){x.fillStyle='rgba('+o.glow+','+a+')';x.fillRect(i,j,1,1)}}return o.halo=c}
function drawSkyFaces(){const t=performance.now()/1000;
for(const o of SKY_FACES){const a=(o.themes.includes(prev)?1-mix:0)+(o.themes.includes(theme)?mix:0);if(a<=0||!o.img.width)continue;
const art=o.sun&&SKINS[skin][0]==='Sunglasses'&&sunShades.width?sunShades:o.img;
const size=o.img.width*FACE_PX,glow=36*FACE_PX,pulse=Math.sin(t*2.2);
g.save();g.translate(W/2,FACE_Y+Math.sin(t*1.4)*3);
g.globalAlpha=a*(.85+.15*pulse);const gs=glow*(1+.05*pulse);g.drawImage(pixelGlow(o),-gs/2,-gs/2,gs,gs);
g.globalAlpha=a;g.rotate(Math.sin(t*.9)*.12);const b=Math.sin(t*2.8)*.04;g.scale(1+b,1-b);g.drawImage(art,-size/2,-size/2,size,size);g.restore()}}
