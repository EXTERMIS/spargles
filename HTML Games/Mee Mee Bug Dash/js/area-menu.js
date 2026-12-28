let ax=0;
const AREA_ORDER=[0,1,2,3,5,4,6,7,8,9,10];
const amax=()=>AREAS.length*GAP-(GAP-CW)-VW+8,ascroll=d=>{ax=Math.max(0,Math.min(amax(),ax+d))};
const areaCard=i=>[W/2-VW/2+4+AREA_ORDER.indexOf(i)*GAP-ax,88,CW,186];
function areaTap(i){const [id,,price]=AREAS[i];
if(!areaOwned(i)){if(!has(id)||money<price){sfx('clickmenu');return}if(buying!==i){buying=i;sfx('clickmenu');return}
money-=price;bought.push(id);sfx('award')}else sfx('clickmenu');
buying=-1;startArea=i;try{localStorage.setItem('meemee-areas',JSON.stringify(bought));localStorage.setItem('meemee-start',i);localStorage.setItem('meemee-coins',money)}catch(e){}
reset();extend(40)}
function areaMenu(){box(W/2-220,16,440,328,'#123a82');label('Starting Area',W/2,46,22,'#fff','center');coinCount(68,14,'#ffe14a');
g.save();g.beginPath();g.rect(W/2-VW/2-2,82,VW+4,198);g.clip();
AREAS.forEach(([id,name,price],i)=>{const [x,y,w,ht]=areaCard(i),mid=x+w/2,own=areaOwned(i),open=own||has(id),sel=areaStart()===i;
box(x,y,w,ht,sel?'#2c8a45':open?'#1d55b0':'#27406b',sel?'#5cf08a':open?'#7fd0ff':'#66789c');
label(name,mid,y+30,15,'#fff','center',w-14);
g.globalAlpha=open?1:.45;rankArt(id,mid,y+82);g.globalAlpha=1;
if(own)label(sel?'Selected':'Select',mid,y+150,13,'#d5ecff','center',w-14);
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
coinCount(52,14,'#ffe14a');text(performance.now()-soonAt<1500?soon+' coming soon!':'Highscore: '+best+' m',114,18,W/2,300);
for(const [n,l,px] of [['play','Play',26],['shop','Shop',16],['skins','Skins',16],['rank','Rank',16],['awards','Achievements',13]]){const r=UI[n]();box(...r,'#2f7ee0');text(l,r[1]+r[3]/2+px/3,px,r[0]+r[2]/2)}}
else{text('Game Over',68,28);text('Score: '+score+' m',102,20);text('Highscore: '+best+' m',128,18);coinCount(154,14,'#ffe14a');text('+'+gained+' XP',238,14,W/2,300);label('Rank '+rankOf(xp),W/2,262,16,'#ffe14a','center');rankBar(272);label(xpText(),W/2,306,12,'#d5ecff','center');if(rankNews)label('Rank up! '+rankNews,W/2,326,12,'#5cf08a','center',310);
for(const [r,l] of [[UI.retry(),'Retry'],[UI.menu(),'Menu']]){box(...r,'#2f7ee0');text(l,r[1]+29,20,r[0]+r[2]/2)}}}
