let rx=0;
const rmax=()=>RANKS.length*GAP-(GAP-CW)-VW+8,rscroll=d=>{rx=Math.max(0,Math.min(rmax(),rx+d))};
function rankArt(id,x,y){const area={meadows:[grass,dirt],bath:[bathTop,bathDirt],autumn:[autumnTop,autumnDirt],forest:[forestTop,forestDirt],wasteland:[wasteTop,wasteDirt],winter:[winterTop,winterDirt],classic:[classicTop,classicDirt],arcade:[arcadeTile,arcadeTile],city:[cityTile,cityTile],cyberspace:[cyberTile,cyberTile],moon:[moonTile,moonTile]}[id];
if(area){const top=area[0];if(top.width)g.drawImage(top,x-32,y-32,64,64);return}
const img=CRATES[id]?CRATES[id].img:{rainbow,gold:goldbanunu,bombs:bombnanu,cyber:cybernana}[id];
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
