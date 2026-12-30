function draw(){// Environments: 0 = Meadows, 1 = Bathland, 2 = Autumn
const SKY=[[30,197,223],[151,193,230],[58,199,163],[26,27,53],[98,111,121],[116,229,252],[44,232,245],[27,20,37],[18,78,137],[0,0,0],[0,0,0]]; // 0 Meadows, 1 Bathland, 2 Autumn
g.fillStyle='rgb('+SKY[prev].map((v,j)=>Math.round(v+(SKY[theme][j]-v)*mix))+')';g.fillRect(0,-OY,W,H+2*OY);
drawStars();
drawSkyFaces();
drawIslands(SKY);
drawClouds();
drawArcadeBg();
drawCyberBg();
blend();
// crash animation: time since impact, and a short screen shake
const dead=state==='dead'&&crash?(performance.now()-deadAt)/1000:-1;
g.save();if(dead>=0&&dead<.3){const a=8*(1-dead/.3);g.translate(Math.sin(dead*90)*a,Math.cos(dead*70)*a)}
const wet=1-(theme===10?mix:0)-(prev===10?1-mix:0); // the Moon has empty holes, no water
for(let i=Math.floor(dist/T);i*T<dist+W;i++){const x=Math.floor(i*T-dist);for(let r=0;r<cols[i];r++)if(!(r===cols[i]-1&&springs.some(s=>s.ok&&s.col===i)))g.drawImage(ice[i]?iceTile:blends[r===cols[i]-1?0:1],x,H-(r+1)*T,T+.6,T+.6)}
for(let i=Math.floor(dist/T);i*T<dist+W;i++){const x=Math.floor(i*T-dist);for(let yy=H;yy<H+OY;yy+=T){g.globalAlpha=cols[i]||ice[i]?1:wet;g.drawImage(ice[i]?iceTile:cols[i]?blends[1]:blends[3],x,yy,T+.6,T+.6);g.globalAlpha=1}}
if(bug.width){BH=BW*bug.height/bug.width}
const bob=state==='run'&&vy===0?Math.abs(Math.sin(dist/14))*3:0;
paint();
drawFlowers();
drawSprings();
drawCity();
for(const c of coins){if(c.crate){const k=CRATES[c.crate],x=c.x-dist,cy=H-c.y+Math.sin(performance.now()/300+c.x/40)*4;
if(k.img.width)g.drawImage(k.img,x-16,cy-16,32,32);continue}const d=c.v===1?20:c.v<0?32:28,dh=c.v?d:d*28/28;g.drawImage(c.v===-4?revivenanu:c.v===-3?cybernana:c.v===-2?bombnanu:c.v<0?goldbanunu:c.v?(c.v>1?big:small):rainbow,c.x-dist-d/2,H-c.y-dh/2+Math.sin(performance.now()/250+c.x/40)*4,d,dh)}
for(const e of foes){const k=e.hit?(performance.now()-e.hit)/(e.air?900:600):0;if(k>=1)continue;
if(e.pyr){if(e.ok)drawPyrmo(e,k);continue}
if(e.thorn){if(!e.ok||e.popAt===undefined)continue;const h=Math.max(1,Math.round(32*Math.min(1,(ran-e.popAt)/.2)));
g.globalAlpha=1-k*k;if(thorn.width){const b=h<32||e.hit?0:Math.sin(performance.now()/220+e.x); // idle: breathe and sway once fully up
g.save();g.translate(e.x-dist,H-e.base);g.rotate(b*.05);g.scale(1-b*.05,1+b*.08);g.drawImage(thorn,0,0,64,h,-32,-h,64,h);g.restore()}g.globalAlpha=1;continue}
if(e.crate){if(!e.ok)continue;const x=e.x-dist;
if(e.hit){g.save();g.globalAlpha=1-k*k; // four pieces fly apart
for(const i of [-1,1])for(const j of [-1,1])g.drawImage(crate,i<0?32:48,j<0?32:48,16,16,x+i*(8+36*k)-8,H-e.base-16+j*(8+10*k)+90*k*k-40*k-8,16,16);
g.restore()}
else{const t=(performance.now()/1000+e.x/97)%1.1,on=t<.45; // something inside is bumping around
const up=on?Math.abs(Math.sin(t/.45*Math.PI*2))*6:0;
g.save();g.translate(x,H-e.base-up);g.rotate(on?Math.sin(t*40)*.14:0);g.drawImage(crate,32,32,32,32,-16,-32,32,32);g.restore()}
continue}
if(e.air){const dp=S*(devicePixelRatio||1),q=v=>Math.round(v*dp)/dp,sh=1-k*.75;
g.save();g.globalAlpha=1-k*k*k;g.translate(q(e.x-dist+Math.sin(k*22)*26*k),q(H-e.y-AH/2-k*60+Math.sin(k*31)*10));
g.rotate(k*14);g.scale(sh,sh*(1-.4*Math.min(1,k*3)));g.drawImage(balloon,-AW/2,-AH/2,AW,AH);g.restore();continue}
if(e.alien){g.save();g.globalAlpha=1-k*k;g.translate(e.x-dist,H-e.y);g.scale(e.dir>0?-1:1,e.hit?Math.max(.2,1-k*5):1);if(alienNay.width)g.drawImage(alienNay,-16,-30,32,32);g.restore();continue}
const x=e.x-dist,w=e.hit||e.frozen||e.classic?0:Math.sin(e.x/6),sq=e.hit?Math.max(.2,1-k*5):1;
const dp=S*(devicePixelRatio||1),snap=v=>Math.round(v*dp)/dp;
g.save();g.globalAlpha=1-k*k;g.translate(snap(e.classic&&!e.hit?Math.round((e.x)/8)*8-dist:x),snap(H-(e.born!==undefined&&!e.hit?e.y:e.base)-Math.abs(w)*3));g.scale(e.dir>0?-1:1,sq);if(e.frozen&&!e.hit){const t=performance.now(),b=Math.sin(t/300+e.x),shiver=(t/1000+e.x/97)%1.8<.3?Math.sin(t/25):0; // idle: breathe, then a quick shiver
g.translate(shiver,0);g.scale(1-b*.03,1+b*.06)}
if(e.classic){const f=Math.floor(performance.now()/220)%2; // choppy: two hard-cut poses
if(!e.hit)g.translate(0,f?-3:0);g.drawImage(classicNay,32,44,32,20,-EW/2,-EH+(f?0:3),EW,EH-(f?0:3))}
else if(e.cyber){const f=e.hit?0:Math.floor(performance.now()/(e.dart?80:130)+e.x/60)%4; /* choppy: four hard-cut poses */
g.translate(0,[0,-3,-1,-4][f]);g.scale([1,1.06,1,.94][f],[1,.92,1,1.08][f]);glitchDraw(cyberNay,0,12,32,20,-EW/2,-EH,EW,EH,e.base+e.x/40)}else if(e.goon)g.drawImage(goon,-16,-32,32,32);else if(e.frozen)g.drawImage(frozenNay,0,12,32,20,-EW/2,-EH,EW,EH);else if(e.soap)g.drawImage(soap,0,12,32,20,-EW/2,-EH,EW,EH);else g.drawImage(nay,-EW/2,-EH,EW,EH);g.restore();}
let hop=0,sx=1,sy=1;
if(state==='intro'){const k=intro/.65;if(k<.35){const q=Math.sin(k/.35*Math.PI);sx=1+.25*q;sy=1-.3*q}else hop=Math.sin((k-.35)/.65*Math.PI)*28;text('Go!',H*.35,32)}
if(dead<0){g.save();g.translate(PX+BW/2+nudge,H-y-BH*sy/2-bob-hop);g.rotate(Math.max(-.3,Math.min(.3,-vy/1800)));g.scale(sx,sy);drawBug(skin,-BW/2,-BH/2,BW,BH,true);g.restore();}
else{ // squash on impact, then flip backwards off the screen
const k=Math.max(0,dead-.12),q=dead<.12?Math.sin(dead/.12*Math.PI):0;
g.save();g.translate(PX+BW/2-110*k,H-y-BH/2-420*k+900*k*k);g.rotate(-k*13);g.scale(1-.35*q,1+.35*q);drawBug(skin,-BW/2,-BH/2,BW,BH,true);g.restore();}
drawBeam(bob);
const still=theme===6?mix:prev===6?1-mix:0,lift=theme===9?Math.floor(performance.now()/300)%3*3:(Math.sin(performance.now()/350)+1)*3*(1-still); // Classic lava doesn't bob and sits flush on the tile grid
for(let i=Math.floor(dist/T);i*T<dist+W;i++)if(cols[i]===0){const x=Math.floor(i*T-dist);g.globalAlpha=Math.max(0,wet);g.drawImage(blends[3],x,H-T,T+.6,T+.6);g.drawImage(blends[2],x,H-2*T+lift,T+.6,T+.6);g.globalAlpha=1}
drawBoom();
pops=pops.filter(o=>performance.now()-o.t<700);
for(const o of pops){const k=(performance.now()-o.t)/700;g.globalAlpha=1-k*k;text(o.s,H-o.y-k*30,16,o.x-dist);g.globalAlpha=1}
g.save();scaleAt(W/2,0);
if(state==='run'||state==='intro'){text(score+' m',30,18);coinCount(56,16,'#ffe14a','best '+curBest()+' m');g.save();g.translate(-W/2*(1-uiScale)/uiScale,0);found.slice(0,4).forEach((k,n)=>{const im=CRATES[k].img;if(im.width)g.drawImage(im,8+n*26,8,24,24)});if(found.length>4)label('+'+(found.length-4),114,26,13,'#fff');if(reviveHeld&&revivenanu.width)g.drawImage(revivenanu,8,38,28,28);g.restore()}if(power>0&&state==='run'){const bw=200,x=(W-bw)/2,gr=g.createLinearGradient(x,0,x+bw,0);
for(let i=0;i<=6;i++)gr.addColorStop(i/6,'hsl('+(i*60+performance.now()/4)%360+',95%,58%)');
g.fillStyle='#14240c';g.fillRect(x-3,65,bw+6,18);g.fillStyle=gr;g.fillRect(x,68,bw*power/8,12)}
if(bomb>0&&state==='run'){const bw=200,x=(W-bw)/2;g.fillStyle='#14240c';g.fillRect(x-3,65,bw+6,18);g.fillStyle='#ff2a1a';g.fillRect(x,68,bw*bomb/8,12);g.fillStyle='#ff8a7a';g.fillRect(x,68,bw*bomb/8,4)}
if(laser>0&&state==='run'){const bw=200,x=(W-bw)/2;g.fillStyle='#14240c';g.fillRect(x-3,65,bw+6,18);g.fillStyle='#63c74d';g.fillRect(x,68,bw*laser/8,12);g.fillStyle='#b4f0a6';g.fillRect(x,68,bw*laser/8,4)}
if(gold>0&&state==='run'){const bw=200,x=(W-bw)/2;g.fillStyle='#14240c';g.fillRect(x-3,65,bw+6,18);g.fillStyle='#ffc31f';g.fillRect(x,68,bw*gold/8,12);g.fillStyle='#fff09a';g.fillRect(x,68,bw*gold/8,4)}
g.restore();
g.restore();drawPlootGuide();g.save();scaleAt(W/2,H/2);menus();g.restore();g.save();scaleAt(W,-OY);toast();g.restore();}
