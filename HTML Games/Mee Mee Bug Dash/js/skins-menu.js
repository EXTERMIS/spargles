const CW=150,GAP=162,VW=408;let kx=0,kdrag=null;
const kmax=()=>SKINS.length*GAP-(GAP-CW)-VW+8,kscroll=d=>{kx=Math.max(0,Math.min(kmax(),kx+d))};
const card=i=>[W/2-VW/2+4+i*GAP-kx,72,CW,200];
function chooseSkin(i){if(!owned(i))return;skin=i;sfx('clickmenu');try{localStorage.setItem('meemee-skin',SKINS[i][0])}catch(e){}}
function wrap(t,x,y,px,max){g.font=px+'px RasterForge,monospace';let line='';
for(const word of t.split(' ')){const next=line?line+' '+word:word;if(line&&g.measureText(next).width>max){label(line,x,y,px,'#fff','center',max);y+=px+4;line=word}else line=next}
label(line,x,y,px,'#fff','center',max)}
function skinsMenu(){box(W/2-220,16,440,328,'#123a82');label('Skins',W/2,50,22,'#fff','center');
g.save();g.beginPath();g.rect(W/2-VW/2-2,64,VW+4,216);g.clip();
SKINS.forEach(([,,name,rarity,info],i)=>{const [x,y,w,h]=card(i),mid=x+w/2,on=i===skin;
box(x,y,w,h,on?'#2c6b45':owned(i)?'#1d55b0':'#27406b',on?'#ffd83d':owned(i)?'#7fd0ff':'#66789c');
if(bug.width)drawBug(i,Math.round(mid-32),y+21,64,40);
label(name,mid,y+70,13,'#fff','center',w-14);label(rarity,mid,y+85,11,RARITY[rarity],'center');
wrap(info,mid,y+103,10,w-18);
if(i){const sh=SHARD_IMG[rarity];if(sh.width)g.drawImage(sh,mid-48,y+140,40,40);
if(bug.width)drawBug(i,mid-40,y+153,24,15);
label(have(i)+' / '+need(i),mid+4,y+165,12,'#fff','left',w/2-10)}
label(on?'Equipped':owned(i)?'Tap to equip':'Locked',mid,y+h-10,11,on?'#ffe14a':owned(i)?'#bfe6ff':'#ff9a9a','center')});
g.restore();
const t=VW*VW/(kmax()+VW);rr(W/2-VW/2,280,VW,10,0,'#0b2559');rr(W/2-VW/2+(VW-t)*kx/kmax(),280,t,10,0,'#7fd0ff');
const r=UI.kback();box(...r,'#2f7ee0');label('Back',r[0]+r[2]/2,r[1]+23,16,'#fff','center')}
