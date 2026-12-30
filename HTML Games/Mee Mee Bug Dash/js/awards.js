// ---- Achievements: [id, name, how to earn it, coin reward, counter, goal, shard skin id, shards] ----
const AWARDS=[
['squash','Bug Squasher','Defeat 1 Enemy',10,'stomps',1],
['buster','Bug Buster','Defeat 50 Enemies',100,'stomps',50],
['rampage','Bug Rampage','Defeat 100 Enemies',250,'stomps',100,'Dark',10],
['nobug','No Bug Left Behind','Defeat 1000 Enemies',2500,'stomps',1000],
['popper','Balloon Popper','Defeat 1 Balloon Nay Nay Bug',25,'balloons',1],
['pooper','Party Pooper','Defeat 100 Balloon Nay Nay Bugs',500,'balloons',100,'Water Balloon',25],
['washed','Washed Up','Defeat 1 Soapy Nay Nay Bug',50,'soaps',1],
['spree','Soap Spree','Defeat 25 Soap Nay Nay Bugs',500,'soaps',25,'Soapy',10],
['ship','Expedited Shipping','Break Open 1 Nay Nay Crate',50,'crates',1],
['carnage','Crate Carnage','Break Open 25 Nay Nay Crates',500,'crates',25,'Dark',10],
['breakice','Break The Ice','Shatter 1 Frozen Nay Nay Bug',50,'frozens',1],
['shattered','Shattered Heart','Shatter 25 Frozen Nay Nay Bugs',500,'frozens',25,'Frozen',10],
['rivalry','Classic Rivalry','Defeat 1 Classic Nay Nay Bug',50,'classics',1],
['pummeler','Pixel Pummeler','Defeat 25 Classic Nay Nay Bugs',500,'classics',25,'Classic',25],
['squad','Goon Squad','Defeat 1 Goon',50,'goons',1],
['goongod','Goon God','Defeat 25 Goons',500,'goons',25],
['bugfix','Bug Fixing','Defeat 1 Cyber Nay Nay Bug',50,'cybers',1],
['bebugger','Master Debugger','Defeat 25 Cyber Nay Nay Bugs',500,'cybers',25,'Cyber',10],
['gleep','Gleep Glorp','Defeat 1 Alien Nay Nay Bug',50,'aliens',1],
['beep','Beep Borp','Defeat 25 Alien Nay Nay Bugs',500,'aliens',25],
['warm','Warming Up','Reach 100M',10,'far',100],
['speedy','Speedy Bug','Reach 250M',100,'far',250],
['burning','Burning Bug','Reach 500M',250,'far',500,'Corrupt Voyager',10],
['marathon','Mee Mee Marathon','Reach 1000M',1000,'far',1000,'Corrupt Voyager',25],
['master','Mee Mee Master','Reach 2500M',2500,'far',2500],
['over9000','Over 9000','Reach 9001M',0,'far',9001],
['first',"If At First You Don't Succeed",'Crash 10 Times',50,'crashes',10,'Sad',5],
['again','Try, Try Again','Crash 100 Times',500,'crashes',100,'Sad',5],
['boing','Boing','Jump 10 Times',10,'jumps',10],
['bouncy','Bouncy Bug','Jump 250 Times',100,'jumps',250],
['quota','Bounce Quota','Jump 1000 Times',250,'jumps',1000],
['champion','Bounce Champion','Jump 2500 Times',1000,'jumps',2500],
['bounce','Mee Mee Bug Bounce','Jump 10000 Times',2500,'jumps',10000],
// keep this one last
['goat','Greatest Of All Bugs','Complete every achievement',0,'all',0,'Toxic Corrupt Voyager',100]];
// achievements that also give a crate (opens after your next run ends, or this one)
const CRATE_REWARD={nobug:{legendary:2},goongod:{legendary:1},beep:{legendary:1},master:{legendary:3},over9000:{epic:5,legendary:5},quota:{rare:1},champion:{epic:1},bounce:{legendary:1}};
let aw={done:{}},toasts=[];
try{const v=JSON.parse(localStorage.getItem('meemee-awards-v2'));if(v&&v.done)aw=v}catch(e){}
const saveAw=()=>{try{localStorage.setItem('meemee-awards-v2',JSON.stringify(aw));localStorage.setItem('meemee-coins',money)}catch(e){}};
function unlock(id,quiet){if(aw.done[id])return;const a=AWARDS.find(a=>a[0]===id);aw.done[id]=true;if(!quiet)sfx('reward');for(const [k,n] of Object.entries(CRATE_REWARD[id]||{})){for(let j=0;j<n;j++)found.push(k);saveFound()}money+=a[3];if(a[6])addShards(a[6],a[7]);toasts.push({a,t:0});saveAw();checkAll()}
const othersDone=()=>AWARDS.filter(a=>a[0]!=='goat'&&aw.done[a[0]]).length;
AWARDS[AWARDS.length-1][5]=AWARDS.length-1; // its goal is all the others
function checkAll(){if(othersDone()>=AWARDS.length-1)unlock('goat')}
// unlock everything a counter has now reached
function check(stat){for(const a of AWARDS)if(a[4]===stat&&aw[stat]>=a[5])unlock(a[0])}
checkAll(); // for saves that already had everything
function count(stat){aw[stat]=(aw[stat]||0)+1;check(stat);saveAw()}
function stomped(e,quiet){if(!quiet)sfx('kill2');count('stomps');if(e.air)count('balloons');if(e.soap)count('soaps');if(e.frozen)count('frozens');if(e.classic)count('classics');if(e.goon)count('goons');if(e.cyber)count('cybers');if(e.alien)count('aliens')}
// ---- Achievements screen and popup ----
let scroll=0,drag=null;
const listH=()=>H-124,maxScroll=()=>Math.max(0,AWARDS.length*80-listH()),scrollBy=d=>{scroll=Math.max(0,Math.min(maxScroll(),scroll+d))};
function rr(x,y,w,h,r,fill,line,lw){if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
if(line){g.lineJoin='miter';g.strokeStyle=line;g.lineWidth=lw||2;g.strokeRect(x,y,w,h)}}
function label(s,x,y,px,color,align,max){g.font=px+'px RasterForge,monospace';g.textAlign=align||'left';g.lineJoin='round';if(max){const w=g.measureText(s).width;if(w>max){px=px*max/w;g.font=px+'px RasterForge,monospace'}}g.strokeStyle='#14240c';g.lineWidth=px<13?3:px<18?4:5;g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)}
function icon(a,x,y){const art=n=>(v=>[v,0,0,v.width,v.height])(SKINS.find(s=>s[0]===n)[5]);
const [img,sx,sy,w,h]={all:art('Toxic Corrupt Voyager'),stomps:[nay,0,0,32,20],balloons:[balloon,0,0,balloon.width,balloon.height],soaps:[soap,0,12,32,20],frozens:[frozenNay,0,12,32,20],classics:[classicNay,32,44,32,20],goons:[goon,0,0,32,32],cybers:[cyberNay,0,12,32,20],aliens:[alienNay,0,0,32,32],far:art('Corrupt Voyager'),crates:[crate,32,32,32,32],crashes:[SKINS.find(s=>s[0]==='Sad')[5],0,0,32,20]}[a[4]]||[bug,0,0,32,20];
const k=30/Math.max(w,h);if(img.width)g.drawImage(img,sx,sy,w,h,x-w*k/2,y-h*k/2,w*k,h*k)}
// shard reward: the rarity's shard with the skin on it, then the amount
function shardReward(a,x,y){if(!a[6])return;const i=SKINS.findIndex(s=>s[0]===a[6]),img=SHARD_IMG[SKINS[i][3]];
if(img.width)g.drawImage(img,x-27,y-12,24,24);if(bug.width)drawBug(i,x-21,y-4,12,8);label('+'+a[7],x,y+5,13,RARITY[SKINS[i][3]])}
function reward(n,x,y){const t='+'+n;g.font='13px RasterForge,monospace';const nw=g.measureText(t).width,left=x-(18+4+nw)/2;
coinAt(left,y+5,t,13,18);label(t,left+22,y+5,13,'#ffe14a')}
const progress=a=>aw.done[a[0]]?a[5]:Math.min(a[5],a[4]==='all'?othersDone():aw[a[4]]||0);
function coinAt(x,y,n,px,size){g.font=px+'px RasterForge,monospace';const m=g.measureText(n),mid=y-(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
if(big.width)g.drawImage(big,x,mid-size/2,size,size)}
function coinCount(y,px,color,after){const size=Math.round(px*1.35),n=''+money,rest=after?'   '+after:'';
g.font=px+'px RasterForge,monospace';const nw=g.measureText(n).width,x=W/2-(size+5+nw+g.measureText(rest).width)/2;
coinAt(x,y,n,px,size);label(n,x+size+5,y,px,color);if(rest)label(rest,x+size+5+nw,y,px,'#fff')}
function awardsMenu(){const x=W/2-200;scrollBy(0);
box(x+4,8,392,H-16,'#123a82');
const n=AWARDS.filter(a=>aw.done[a[0]]).length;
label('Achievements',x+18,40,22,'#fff');label(n+' of '+AWARDS.length+' done',x+382,32,12,'#bfe6ff','right');
g.save();g.beginPath();g.rect(x+6,62,388,listH());g.clip();
AWARDS.forEach((a,i)=>{const [id,name,how,coins,,goal]=a,cy=62+i*80-scroll,got=aw.done[id],have=progress(a);
box(x+18,cy+8,354,64,got?'#2c6b45':'#1d55b0',got?'#ffd83d':'#7fd0ff');
rr(x+30,cy+19,42,42,0,'#0b2559');icon(a,x+51,cy+40);
label(name,x+84,cy+30,14,got?'#ffe14a':'#fff','left',220);label(how,x+84,cy+47,11,'#d5ecff','left',220);
rr(x+84,cy+55,160,8,0,'#0b2559');if(have)rr(x+84,cy+55,Math.max(8,160*have/goal),8,0,got?'#ffd83d':'#5cf08a');
label(have+' / '+goal,x+252,cy+63,10,'#fff','left',54);
if(got)label('Done',x+338,cy+45,14,'#ffe14a','center');else{const rows=[];if(coins)rows.push(y=>reward(coins,x+332,y));if(a[6])rows.push(y=>shardReward(a,x+332,y));
for(const [k,n] of Object.entries(CRATE_REWARD[id]||{}))rows.push(y=>{const cr=CRATES[k];if(cr.img.width)g.drawImage(cr.img,x+305,y-12,24,24);label('+'+n,x+332,y+5,13,RARITY[cr.rarity])});
rows.forEach((draw,r)=>draw(cy+(rows.length>1?29+r*24:40)))}});
g.restore();
if(maxScroll()){const h=listH()*listH()/(AWARDS.length*80);rr(x+380,62,8,listH(),3,'#0b2559');rr(x+380,62+(listH()-h)*scroll/maxScroll(),8,h,3,'#7fd0ff')}
const r=UI.back();box(...r,'#2f7ee0');label('Back',r[0]+r[2]/2,r[1]+22,16,'#fff','center')}
// popup: slides up from below the screen, waits, slides back down. One at a time.
function toast(){const o=toasts[0];if(!o)return;const now=performance.now();if(!o.t)o.t=now;const t=(now-o.t)/1000;if(t>=3.1){toasts.shift();return}
let k=1;if(t<.45){const u=t/.45-1;k=1+u*u*(2.7*u+1.7)}else if(t>2.7){const u=(t-2.7)/.4;k=1-u*u}
// one banner style on every screen, so it never changes size when you die
const w=Math.min(240,W/2-76),x=W-w-8,y=-OY-64+72*k;
box(x,y,w,52,'#123a82','#ffd83d');icon(o.a,x+27,y+26);
label(o.a[1],x+50,y+24,14,'#fff','left',w-60);label([o.a[3]&&'+'+o.a[3]+' coins',o.a[6]&&'shards',CRATE_REWARD[o.a[0]]&&'crates'].filter(Boolean).join(' + '),x+50,y+42,12,'#ffe14a','left',w-60)}
