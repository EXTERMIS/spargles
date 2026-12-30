// ---- Shop: crates. TWEAK PRICES AND DROPS HERE ----
// drops: skin id: [chance weight, fewest shards, most shards]. A crate gives shards for ONE skin.
const CRATES={common:{name:'Common Crate',rarity:'Common',price:50,
img:load('assets/images/crate-common.png'),
drops:{Red:[20,3,6],Orange:[18,3,6],Green:[16,3,6],Blue:[15,3,6],Purple:[12,3,6],Pink:[11,3,6],White:[8,3,6]}},
uncommon:{name:'Uncommon Crate',rarity:'Uncommon',price:125,
img:load('assets/images/crate-uncommon.png'),
drops:{'Sunglasses':[10,5,10],'Soapy':[10,5,10],'Greenscale':[10,5,10],'Cyber':[10,5,10],'Soldier':[10,5,10],'Red Vs Blue':[10,5,10]}},
rare:{name:'Rare Crate',rarity:'Rare',price:250,
img:load('assets/images/crate-rare.png'),
drops:{'Coiley':[10,8,15],'Dark':[10,8,15],'Frozen':[10,8,15],'Gas Mask':[10,8,15],'MusicBug':[10,8,15],'Royal':[10,8,15],'Vanity Butcher':[10,8,15],'Wee Wee Bug':[10,8,15]}},
epic:{name:'Epic Crate',rarity:'Epic',price:375,
img:load('assets/images/crate-epic.png'),
drops:{'Robert':[10,10,20],'Mutated':[10,10,20],'Error':[10,10,20],'Extreme':[10,10,20],'The Solver':[10,10,20],'Water Balloon':[10,10,20]}},
legendary:{name:'Legendary Crate',rarity:'Legendary',price:550,
img:load('assets/images/crate-legendary.png'),
drops:{'Money Pants McGold':[10,13,25],'B.E.A.T':[10,13,25],'Catchy Melody':[10,13,25],'Classic':[10,13,25],'Corrupt Voyager':[10,13,25]}}};
// Skins in NO_CRATE never come from any crate
const NO_CRATE=new Set(['Sad','Toxic Corrupt Voyager']);
// Unlocked skins drop out of the roll. A new skin with no line in drops gets [10,3,6]
// Every crate above Common also drops the rarity below it. PREV_SHARE = chance of getting that lower rarity
const PREV_SHARE=.35;
function pool(c){const prev=RANK[RANK.indexOf(c.rarity)-1],own=[],low=[];
SKINS.forEach(([id,,,rarity],i)=>{if(i&&!owned(i)&&!NO_CRATE.has(id)){if(rarity===c.rarity)own.push([i,...(c.drops[id]||[10,3,6])]);
else if(rarity===prev){const d=c.drops[Object.keys(c.drops)[0]];low.push([i,10,d[1],d[2]])}}});
if(own.length&&low.length){const sum=l=>l.reduce((t,d)=>t+d[1],0),k=sum(own)*PREV_SHARE/(1-PREV_SHARE)/sum(low);for(const d of low)d[1]*=k}
return own.concat(low)}
let opened=null;
function rollCrate(c,list){let r=Math.random()*list.reduce((t,d)=>t+d[1],0),d=list[0];for(const x of list){if((r-=x[1])<0){d=x;break}}
const [i,,lo,hi]=d,n=Math.min(rnd(lo,hi),need(i)-have(i));addShards(SKINS[i][0],n);return{c,i,n,t:performance.now(),done:false}}
// opens the next found crate; if nothing is left to unlock in it, you get its price in coins
function openNext(){const c=CRATES[found.shift()],list=pool(c);saveFound();
if(list.length)opened=rollCrate(c,list);else{money+=c.price;opened={c,coins:c.price,t:performance.now()-800};sfx('award')}
try{localStorage.setItem('meemee-coins',money)}catch(e){}}
function buy(c){const list=pool(c);if(!crateOpen(c.rarity.toLowerCase())||!list.length||money<c.price)return;
money-=c.price;opened=rollCrate(c,list);try{localStorage.setItem('meemee-coins',money)}catch(e){}
sfx('clickmenu')}
// crate list: compact rows with an expandable odds list, scrolled by drag, wheel or arrow keys
let shopY=0,sdrag=null;const openOdds=new Set(),SHOP_TOP=88,SHOP_H=200;
function shopRows(){let y=0;return Object.entries(CRATES).map(([key,c])=>{const list=pool(c),open=openOdds.has(key),prev=RANK[RANK.indexOf(c.rarity)-1];
// unlocked skins stay in the odds list (they can't be rolled any more)
const shown=list.concat(SKINS.map(([id,,,q],i)=>i&&owned(i)&&!NO_CRATE.has(id)&&(q===c.rarity||q===prev)?[i,0]:null).filter(Boolean));
const h=52+(open?shown.length*28+12:0);
const top=SHOP_TOP+4+y-shopY,r={key,c,list,shown,open,y:top,off:y,h,odds:[W/2+14,top+11,78,30],buy:[W/2+100,top+11,82,30]};y+=h+12;return r})}
const shopMax=()=>Math.max(0,shopRows().reduce((t,r)=>t+r.h+12,0)-4-SHOP_H),shopScroll=d=>{shopY=Math.max(0,Math.min(shopMax(),shopY+d))};
function shopTap(p){for(const r of shopRows()){
if(hit(p,r.buy)){buy(r.c);return}
if(hit(p,r.odds)){sfx('clickmenu');if(r.open)openOdds.delete(r.key);else{openOdds.add(r.key);const n=shopRows().find(x=>x.key===r.key);shopY=Math.max(shopY,Math.min(n.off,n.off+n.h+8-SHOP_H))}shopScroll(0);return}}}
// crate particles: pixel squares, positions worked out from the time since they started
const sparks=n=>Array.from({length:n},()=>({a:Math.random()*Math.PI*2,v:60+Math.random()*220,s:3+Math.floor(Math.random()*3)*2,life:.6+Math.random()*.8,c:Math.floor(Math.random()*3)}));
function drawSparks(list,t,x,y,colors){for(const q of list){const k=t/q.life;if(k<0||k>=1)continue;
g.globalAlpha=1-k*k;g.fillStyle=colors[q.c];const z=q.s*(1-k*.5);
g.fillRect(x+Math.cos(q.a)*q.v*t-z/2,y+Math.sin(q.a)*q.v*t+160*t*t-z/2,z,z)}g.globalAlpha=1}
function crateReveal(){const back=UI.kback();
if(opened.coins){label('All '+opened.c.rarity+' skins unlocked',W/2,160,14,'#fff','center',400);coinCount(200,18,'#ffe14a','+'+opened.coins);box(...back,'#2f7ee0');label('OK',W/2,back[1]+23,16,'#fff','center');return}
const {c,i,n}=opened,[,,name,rarity]=SKINS[i],t=(performance.now()-opened.t)/1000;
if(t<.8){if(!opened.leak)opened.leak=sparks(30);
opened.leak.forEach((q,k)=>drawSparks([q],t-k*.026,W/2,170,[RARITY[rarity],'#fff','#ffe14a']));g.save();g.translate(W/2,170);g.rotate(Math.sin(t*40)*.18*t);if(c.img.width)g.drawImage(c.img,-48,-48,96,96);g.restore();return}
if(!opened.done){opened.done=true;opened.burst=sparks(owned(i)?140:80);sfx(owned(i)?'reward':'award')}
const since=t-.8,cols3=[RARITY[rarity],SKINS[i][1],'#fff'];
if(since<.18){g.globalAlpha=1-since/.18;g.fillStyle='#fff';g.fillRect(W/2-215,21,430,318);g.globalAlpha=1}
drawSparks(opened.burst,since,W/2,136,cols3);
if(SHARD_IMG[rarity].width)g.drawImage(SHARD_IMG[rarity],W/2-48,88,96,96);
if(bug.width)drawBug(i,W/2-24,121,48,30);
label('+'+n+' '+rarity+' '+name+' Shards',W/2,212,15,RARITY[rarity],'center',400);
label(owned(i)?name+' unlocked!':have(i)+' / '+need(i),W/2,240,14,owned(i)?'#ffe14a':'#fff','center');
box(...back,'#2f7ee0');label('OK',W/2,back[1]+23,16,'#fff','center');}
function shopMenu(){
box(W/2-220,16,440,328,'#123a82');
if(opened){label(opened.c.name,W/2,52,22,RARITY[opened.c.rarity],'center');crateReveal();return}
label('Shop',W/2,48,22,'#fff','center');coinCount(72,14,'#ffe14a');
const back=UI.kback();
shopScroll(0);
g.save();g.beginPath();g.rect(W/2-206,SHOP_TOP-2,412,SHOP_H+4);g.clip();
for(const {c,list,shown,open,y,h,odds,buy:b} of shopRows()){const x=W/2-196,total=list.reduce((t,d)=>t+d[1],0),locked=!crateOpen(c.rarity.toLowerCase()),can=!locked&&list.length&&money>=c.price;
box(x,y,386,h,'#1d55b0');if(c.img.width)g.drawImage(c.img,x+10,y+6,40,40);
label(c.name,x+58,y+23,13,RARITY[c.rarity],'left',146);label(locked?'Unlocks at rank '+rankNo(c.rarity.toLowerCase()):list.length?(c.rarity==='Common'?'Common':RANK[RANK.indexOf(c.rarity)-1]+' + '+c.rarity)+' shards':'All unlocked',x+58,y+40,10,'#d5ecff','left',146);
box(...odds,'#2f7ee0');label(open?'Odds -':'Odds +',odds[0]+odds[2]/2,odds[1]+20,12,'#fff','center',odds[2]-10);
box(...b,can?'#2c8a45':'#4a5878',can?'#5cf08a':'#66789c');if(locked)label('Locked',b[0]+b[2]/2,b[1]+20,13,'#fff','center',b[2]-10);else{coinAt(b[0]+14,b[1]+19,c.price,13,17);label(''+c.price,b[0]+36,b[1]+20,13,'#fff','left',40)}
if(!open)continue;
shown.forEach(([i,w,lo,hi],row)=>{const ry=y+72+row*28;const sh=SHARD_IMG[SKINS[i][3]];if(sh.width)g.drawImage(sh,x+14,ry-18,28,28);if(bug.width)drawBug(i,x+20,ry-9,16,10);
label(SKINS[i][2],x+50,ry,11,RARITY[SKINS[i][3]],'left',110);if(!w){label('Unlocked',x+372,ry,11,'#5cf08a','right');return}label(lo+'-'+hi+' shards',x+240,ry,11,'#fff','center');label(Math.round(100*w/total)+'%',x+372,ry,11,'#ffe14a','right')})}
g.restore();
const max=shopMax();if(max){const t=SHOP_H*SHOP_H/(SHOP_H+max);rr(W/2+200,SHOP_TOP,10,SHOP_H,0,'#0b2559');rr(W/2+200,SHOP_TOP+(SHOP_H-t)*shopY/max,10,t,0,'#7fd0ff')}
box(...back,'#2f7ee0');label('Back',back[0]+back[2]/2,back[1]+23,16,'#fff','center')}
cv.addEventListener('pointermove',e=>{if(!sdrag)return;const y=py(e);if(Math.abs(y-sdrag.y)>6)sdrag.moved=true;if(sdrag.moved)shopScroll(sdrag.last-y);sdrag.last=y});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(sdrag&&e.type==='pointerup'&&!sdrag.moved&&state==='shop')shopTap(sdrag);sdrag=null});
cv.addEventListener('wheel',e=>{if(state==='shop'&&!opened){e.preventDefault();shopScroll(e.deltaY/S)}},{passive:false});
addEventListener('keydown',e=>{if(state==='shop'&&!opened&&(e.code==='ArrowDown'||e.code==='ArrowUp')){e.preventDefault();shopScroll(e.code==='ArrowDown'?40:-40)}});
