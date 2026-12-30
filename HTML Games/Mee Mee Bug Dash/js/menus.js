const UI={areas:()=>[W/2-W/2/uiScale+14,cornerY(),98,34],aback:()=>[W/2-60,300,120,34],rank:()=>[W/2-150,232,143,34],rback:()=>[W/2-60,300,120,34],play:()=>[W/2-150,126,300,44],shop:()=>[W/2-150,184,143,34],skins:()=>[W/2+7,184,143,34],awards:()=>[W/2+7,232,143,34],back:()=>[W/2-60,H-52,120,34],settings:()=>[W/2+W/2/uiScale-112,cornerY(),98,34],sback:()=>[W/2-60,308,120,30],exp:()=>[W/2+25,96,160,30],imp:()=>[W/2+25,136,160,30],ui0:()=>[W/2-197,210,56,32],ui1:()=>[W/2-133,210,56,32],ui2:()=>[W/2-69,210,56,32],kback:()=>[W/2-60,300,120,34],retry:()=>[W/2-138,170,130,44],menu:()=>[W/2+8,170,130,44]};
const cornerY=()=>W>=640?H/2-H/2/uiScale+14:H/2+H/2/uiScale-48;
const hit=(p,[x,y,w,h])=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
function press(p){if(state==='run'){buffer=.12;return}
if(state==='dead'){if(opened||found.length){if(opened&&performance.now()-opened.t>1100&&(!p||hit(p,UI.kback()))){opened=null;lootAt=performance.now();sfx('clickmenu')}return}if(performance.now()-lootAt<500)return}if(state==='intro'||(state==='dead'&&performance.now()-deadAt<(crash?1100:500)))return;
const buttons={start:['play','shop','skins','awards','rank','settings','areas'],areas:['aback'],rank:['rback'],awards:['back'],skins:['kback'],shop:['kback'],settings:['sback','exp','imp','ui0','ui1','ui2'],dead:['retry','menu']}[state];
if(p&&buttons.some(n=>hit(p,UI[n]())))sfx('clickmenu');
if(state==='rank'){if(!p||hit(p,UI.rback()))state='start';return}
if(state==='awards'){if(!p||hit(p,UI.back()))state='start';return}
if(state==='shop'){if(opened){if(performance.now()-opened.t>1100&&(!p||hit(p,UI.kback())))opened=null}
else if(!p||hit(p,UI.kback()))state='start';return}
if(state==='skins'){if(!p||hit(p,UI.kback()))state='start';return}
if(state==='settings'){if(p){UI_SIZES.forEach(([,v],i)=>{if(hit(p,UI['ui'+i]()))setUiScale(v)});
}
if(!p||hit(p,UI.sback())){state='start';pending=null;saveMsg=''}return}
if(state==='areas'){if(!p||hit(p,UI.aback())){state='start';buying=-1}return}
if(state==='start'){if(p){if(hit(p,UI.areas())){state='areas';buying=-1;ax=0;ascroll(AREA_ORDER.indexOf(areaStart())*GAP+CW/2-VW/2);return}if(hit(p,UI.settings())){state='settings';return}if(hit(p,UI.awards())){state='awards';scroll=0;return}if(hit(p,UI.skins())){state='skins';kx=0;kscroll(skin*GAP+CW/2-VW/2);return}if(hit(p,UI.shop())){state='shop';opened=null;shopY=0;openOdds.clear();return}if(hit(p,UI.rank())){state='rank';rx=0;rscroll((rankOf(xp)-1)*GAP+CW/2-VW/2);return}if(!hit(p,UI.play()))return}}
else{if(p&&hit(p,UI.menu())){reset();extend(40);state='start';return}if(p&&!hit(p,UI.retry()))return;reset();extend(40)}
plootRun=debugPloot||Math.random()<PLOOT_CHANCE;
intro=0;state='intro';sfx('gamestart')}
function box(x,y,w,h,fill,edge){x=Math.round(x);g.fillStyle='#0b2559';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle=edge||'#7fd0ff';g.fillRect(x,y,w,h);g.fillStyle=fill||'#1c56b8';g.fillRect(x+5,y+5,w-10,h-10)}
let rx=0;
const rmax=()=>RANKS.length*GAP-(GAP-CW)-VW+8,rscroll=d=>{rx=Math.max(0,Math.min(rmax(),rx+d))};
// picture for a rank card, centred on x,y
function rankArt(id,x,y){const area={meadows:[grass,dirt],bath:[bathTop,bathDirt],autumn:[autumnTop,autumnDirt],forest:[forestTop,forestDirt],wasteland:[wasteTop,wasteDirt],winter:[winterTop,winterDirt],classic:[classicTop,classicDirt],arcade:[arcadeTile,arcadeTile],city:[cityTile,cityTile],cyberspace:[cyberTile,cyberTile],moon:[moonTile,moonTile]}[id];
if(area){const top=area[0];if(top.width)g.drawImage(top,x-32,y-32,64,64);return}
const img=CRATES[id]?CRATES[id].img:{rainbow,gold:goldbanunu,bombs:bombnanu,cyber:cybernana,revive:revivenanu}[id];
if(img&&img.width){const n=CRATES[id]?64:56;g.drawImage(img,x-n/2,y-n/2,n,n)}}
function rankBar(y){const n=rankOf(xp),next=RANKS[n-1],from=n>1?RANKS[n-2][0]:0,k=next?(xp-from)/(next[0]-from):1;
box(W/2-130,y,260,14,'#0b2559');if(k>0)rr(W/2-125,y+5,250*Math.min(1,k),4,0,'#5cf08a')}
function xpText(){const n=rankOf(xp),next=RANKS[n-1],from=n>1?RANKS[n-2][0]:0;return next?(xp-from)+' / '+(next[0]-from)+' XP':'Max rank'}
function rankMenu(){const n=rankOf(xp);
box(W/2-220,16,440,328,'#123a82');label('Rank '+n,W/2,46,22,'#ffe14a','center');
rankBar(54);
label(xpText(),W/2,88,12,'#d5ecff','center');
g.save();g.beginPath();g.rect(W/2-VW/2-2,94,VW+4,182);g.clip();
RANKS.forEach(([,id,name],i)=>{const x=W/2-VW/2+4+i*GAP-rx,y=100,mid=x+CW/2,got=has(id);
box(x,y,CW,170,got?'#1d55b0':'#27406b',got?'#7fd0ff':'#66789c');
label('Rank '+(i+2),mid,y+24,13,got?'#5cf08a':'#9fb0d0','center');
g.globalAlpha=got?1:.45;rankArt(id,mid,y+70);g.globalAlpha=1;
wrap(name,mid,y+122,12,CW-18);
label(got?'Unlocked':'Locked',mid,y+160,11,got?'#bfe6ff':'#ff9a9a','center',CW-14)});
g.restore();
const t=VW*VW/(rmax()+VW);rr(W/2-VW/2,280,VW,10,0,'#0b2559');rr(W/2-VW/2+(VW-t)*rx/rmax(),280,t,10,0,'#7fd0ff');
const r=UI.rback();box(...r,'#2f7ee0');label('Back',r[0]+r[2]/2,r[1]+23,16,'#fff','center')}
let ax=0;
const AREA_ORDER=[0,1,2,3,5,4,6,7,8,9,10];
const amax=()=>AREAS.length*GAP-(GAP-CW)-VW+8,ascroll=d=>{ax=Math.max(0,Math.min(amax(),ax+d))};
const areaCard=i=>[W/2-VW/2+4+AREA_ORDER.indexOf(i)*GAP-ax,88,CW,186];
function areaTap(i,ty){const [id,,price]=AREAS[i];
if(!areaOwned(i)){if(!has(id)||money<price){sfx('clickmenu');return}if(buying!==i){buying=i;sfx('clickmenu');return}
money-=price;bought.push(id);sfx('award')}else sfx('clickmenu');
buying=-1;startArea=i;stay=ty>=areaCard(i)[1]+142;try{localStorage.setItem('meemee-only',stay?1:0);localStorage.setItem('meemee-areas',JSON.stringify(bought));localStorage.setItem('meemee-start',i);localStorage.setItem('meemee-coins',money)}catch(e){}
reset();extend(40)}
function areaMenu(){box(W/2-220,16,440,328,'#123a82');label('Starting Area',W/2,46,22,'#fff','center');coinCount(68,14,'#ffe14a');
g.save();g.beginPath();g.rect(W/2-VW/2-2,82,VW+4,198);g.clip();
AREAS.forEach(([id,name,price],i)=>{const [x,y,w,ht]=areaCard(i),mid=x+w/2,own=areaOwned(i),open=own||has(id),sel=areaStart()===i;
box(x,y,w,ht,sel?'#2c8a45':open?'#1d55b0':'#27406b',sel?'#5cf08a':open?'#7fd0ff':'#66789c');
label(name,mid,y+30,15,'#fff','center',w-14);
g.globalAlpha=open?1:.45;if(own){g.save();g.translate(mid,y+75);g.scale(.7,.7);rankArt(id,0,0);g.restore()}else rankArt(id,mid,y+82);g.globalAlpha=1;
if(own){label('Best '+(areaBest[id]||0)+' m',mid,y+46,10,'#d5ecff','center',w-14);
for(const [l,by,on] of [['Travel',y+104,sel&&!stay],['Only here',y+148,sel&&stay]]){box(x+14,by,w-28,32,on?'#2c8a45':'#2f7ee0',on?'#ffd83d':'#7fd0ff');label(l,mid,by+21,12,'#fff','center',w-36)}}
else if(!open)label('Unlock at Rank '+rankNo(id),mid,y+150,11,'#ff9a9a','center',w-14);
else{coinAt(mid-30,y+149,price,13,18);label(''+price,mid-6,y+150,13,money<price?'#ff9a8a':'#ffe14a','left',60);
if(buying===i)label('Tap again to buy',mid,y+172,11,'#ffe14a','center',w-14)}});
g.restore();
const t=VW*VW/(amax()+VW);rr(W/2-VW/2,280,VW,10,0,'#0b2559');rr(W/2-VW/2+(VW-t)*ax/amax(),280,t,10,0,'#7fd0ff');
const r=UI.aback();box(...r,'#2f7ee0');label('Back',r[0]+r[2]/2,r[1]+23,16,'#fff','center')}
function menus(){if(state==='areas'){areaMenu();return}
if(state==='start'){const a=UI.areas();box(...a,'#2f7ee0');label('Area',a[0]+a[2]/2,a[1]+22,14,'#fff','center',a[2]-12)}if(state==='rank'){rankMenu();return}if(state==='shop'){shopMenu();return}if(state==='skins'){skinsMenu();return}if(state==='settings'){settingsMenu();return}if(state==='start')gear();if(state==='awards'){awardsMenu();return}if(state!=='start'&&state!=='dead')return;if(state==='dead'&&crash&&performance.now()-deadAt<900)return;
if(state==='dead'&&(opened||found.length)){if(performance.now()-deadAt<600)return;if(!opened)openNext();
box(W/2-220,16,440,328,'#123a82');label(opened.c.name,W/2,52,22,RARITY[opened.c.rarity],'center');crateReveal();return}box(W/2-170,30,340,state==='start'?250:rankNews?312:290);
if(state==='start'){text('Mee Mee Bug Dash',85,30,W/2,300);
coinCount(52,14,'#ffe14a');text(performance.now()-soonAt<1500?soon+' coming soon!':'Highscore: '+curBest()+' m',114,18,W/2,300);
for(const [n,l,px] of [['play','Play',26],['shop','Shop',16],['skins','Skins',16],['rank','Rank',16],['awards','Achievements',13]]){const r=UI[n]();box(...r,'#2f7ee0');text(l,r[1]+r[3]/2+px/3,px,r[0]+r[2]/2)}}
else{text('Game Over',68,28);text('Score: '+score+' m',102,20);text('Highscore: '+curBest()+' m',128,18,W/2,300);coinCount(154,14,'#ffe14a');text('+'+gained+' XP',238,14,W/2,300);label('Rank '+rankOf(xp),W/2,262,16,'#ffe14a','center');rankBar(272);label(xpText(),W/2,306,12,'#d5ecff','center');if(rankNews)label('Rank up! '+rankNews,W/2,326,12,'#5cf08a','center',310);
for(const [r,l] of [[UI.retry(),'Retry'],[UI.menu(),'Menu']]){box(...r,'#2f7ee0');text(l,r[1]+29,20,r[0]+r[2]/2)}}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();const p={x:ux(e),y:py(e)},inSkins=state==='skins',inRank=state==='rank',inAreas=state==='areas',inShop=state==='shop'&&!opened;press(p);
if(inShop&&state==='shop'&&p.y>=SHOP_TOP&&p.y<=SHOP_TOP+SHOP_H&&Math.abs(p.x-W/2)<=206){sdrag={x:p.x,y:p.y,last:p.y,moved:false};cv.setPointerCapture(e.pointerId)}
if(inSkins&&state==='skins'&&p.y>=64&&p.y<=290&&Math.abs(p.x-W/2)<=VW/2){kdrag={x:p.x,last:p.x,y:p.y,moved:false};cv.setPointerCapture(e.pointerId)}
if(inAreas&&state==='areas'&&p.y>=82&&p.y<=280&&Math.abs(p.x-W/2)<=VW/2){kdrag={x:p.x,last:p.x,y:p.y,moved:false,areas:true};cv.setPointerCapture(e.pointerId)}
if(inRank&&state==='rank'&&p.y>=94&&p.y<=290&&Math.abs(p.x-W/2)<=VW/2){kdrag={x:p.x,last:p.x,y:p.y,moved:false,rank:true};cv.setPointerCapture(e.pointerId)}
const which=hit(p,[W/2-200,88,190,34])?'music':hit(p,[W/2-200,144,190,34])?'sfx':null;if(state==='settings'&&which){sliding=which;slide(p.x);cv.setPointerCapture(e.pointerId)}if(state==='awards'){drag=py(e);cv.setPointerCapture(e.pointerId)}});
// scrolling the achievements list: drag, mouse wheel or arrow keys
// ---- Pull the scroll bar (Skins, Rank, Area): the whole list follows, much faster than dragging the cards ----
let bdrag=null;
const BARS={skins:()=>[kmax,kscroll,()=>kx],rank:()=>[rmax,rscroll,()=>rx],areas:()=>[amax,ascroll,()=>ax]};
function barMove(px){const [max,scroll,pos]=BARS[bdrag](),t=VW*VW/(max()+VW);scroll((px-(W/2-VW/2)-t/2)/(VW-t)*max()-pos())}
// the shop's bar runs up and down
function shopBarMove(y){const max=shopMax(),t=SHOP_H*SHOP_H/(SHOP_H+max);shopScroll((y-SHOP_TOP-t/2)/(SHOP_H-t)*max-shopY)}
function awardBarMove(y){const t=listH()*listH()/(AWARDS.length*80);scrollBy((y-62-t/2)/(listH()-t)*maxScroll()-scroll)}
cv.addEventListener('pointerdown',e=>{const x=ux(e),y=py(e);
if(state==='shop'&&!opened&&shopMax()&&x>=W/2+192&&x<=W/2+224&&y>=SHOP_TOP-8&&y<=SHOP_TOP+SHOP_H+8){bdrag='shop';sdrag=null;cv.setPointerCapture(e.pointerId);shopBarMove(y);return}
if(state==='awards'&&maxScroll()&&x>=W/2+174&&x<=W/2+208&&y>=54&&y<=70+listH()){bdrag='awards';drag=null;cv.setPointerCapture(e.pointerId);awardBarMove(y);return}
if(BARS[state]&&y>=272&&y<=298&&Math.abs(x-W/2)<=VW/2+8){bdrag=state;kdrag=null;cv.setPointerCapture(e.pointerId);barMove(x)}});
cv.addEventListener('pointermove',e=>{if(bdrag&&bdrag===state){if(state==='shop'){if(!opened)shopBarMove(py(e))}else if(state==='awards')awardBarMove(py(e));else barMove(ux(e))}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>bdrag=null);
cv.addEventListener('pointermove',e=>{if(kdrag){const x=ux(e);if(Math.abs(x-kdrag.x)>6)kdrag.moved=true;if(kdrag.moved)(kdrag.rank?rscroll:kdrag.areas?ascroll:kscroll)(kdrag.last-x);kdrag.last=x}if(sliding)slide(ux(e));if(drag!==null&&state==='awards'){scrollBy(drag-py(e));drag=py(e)}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(kdrag&&e.type==='pointerup'&&!kdrag.moved&&state==='skins'){const i=SKINS.findIndex((s,i)=>hit(kdrag,card(i)));if(i>=0)chooseSkin(i)}if(kdrag&&e.type==='pointerup'&&!kdrag.moved&&state==='areas'){const i=AREAS.findIndex((a,i)=>hit(kdrag,areaCard(i)));if(i>=0)areaTap(i,kdrag.y)}kdrag=null;drag=null;if(sliding){if(sliding==='sfx')sfx('award');sliding=false}});
addEventListener('keydown',e=>{if(state==='areas'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))ascroll(e.code==='ArrowRight'?GAP:-GAP);
if(state==='rank'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))rscroll(e.code==='ArrowRight'?GAP:-GAP);
if(state==='skins'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))kscroll(e.code==='ArrowRight'?GAP:-GAP);
if(state==='settings'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))setVol(vol+(e.code==='ArrowRight'?.1:-.1))});
cv.addEventListener('wheel',e=>{if(state==='areas'){e.preventDefault();ascroll((e.deltaX||e.deltaY)/S)}if(state==='rank'){e.preventDefault();rscroll((e.deltaX||e.deltaY)/S)}if(state==='skins'){e.preventDefault();kscroll((e.deltaX||e.deltaY)/S)}if(state==='awards'){e.preventDefault();scrollBy(e.deltaY/S)}},{passive:false});
addEventListener('keydown',e=>{if(state==='awards'&&(e.code==='ArrowDown'||e.code==='ArrowUp')){e.preventDefault();scrollBy(e.code==='ArrowDown'?40:-40)}});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'&&state!=='awards'&&state!=='shop'){e.preventDefault();if(!e.repeat)press()}});
let crash=false;
