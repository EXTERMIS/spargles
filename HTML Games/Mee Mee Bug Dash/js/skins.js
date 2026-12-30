// ---- Skins: [save id, color, name, rarity, description]. Only the bug's yellow pixels are repainted ----
const SKINS=[['Yellow','#fff200','Freedom','Common',"The chosen hero of the isles."],
['Red','#ff4b4b','Red','Common',"I'm not blushing, I'm just red."],
['Orange','#ff9a1f','Orange','Common',"Citrus flavored."],
['Green','#5ce04a','Green','Common',"For an amazing reason."],
['Blue','#4d8dff','Blue','Common',"If I were green, I would die."],
['Purple','#b56cff','Purple','Common',"Might be a grape."],
['Pink','#ff7ac8','Pink','Common',"Tickled pink, even."],
['White','#ffffff','White','Common',"Gimmie a B.E.A.T with nothin'."],
// picture skins: a 6th value is the sprite (32x30, the extra 10px on top is room for hats)
['Sunglasses','#fff200','Shades','Uncommon',"A living piece of paradise.",load('assets/images/skins/Sunglasses.png')],
['Frozen','#0099db','Frozen','Rare',"There's no breaking this ice.",load('assets/images/skins/Frozen.png')],
['Royal','#c3c3c3','Royal','Rare',"Stole MB's crown.",load('assets/images/skins/Royal.png')],
['Soapy','#f6757a','Soapy','Uncommon',"Sat in the bath for 6 hours.",load('assets/images/skins/Soapy.png')],
['Money Pants McGold','#efc003','Money Pants McGold','Legendary',"For when you're too big to fail.",load('assets/images/skins/Money-Pants-McGold.png')],
['Greenscale','#8bc070','Greenscale','Uncommon',"You're telling me these Mee Mee Bugs are mini?",load('assets/images/skins/Greenscale.png')],
['Gas Mask','#ff0000','Gas Mask','Rare',"Some people call him gassy.",load('assets/images/skins/Gas-Mask.png')],
['Cyber','#63c74d','Cyber','Uncommon',"Straight outta the CYBERSPACE.",load('assets/images/skins/Cyber.png')],
['Wee Wee Bug','#0022ff','Wee Wee Bug','Rare',"The opposite of a Mee Mee Bug.",load('assets/images/skins/Wee-Wee-Bug.png')],
['Soldier','#265c42','Soldier','Uncommon',"A victim of the Nay Nay-Freedom War.",load('assets/images/skins/Soldier.png')],
['Robert','#b4b4b4','Robert','Epic',"One of MB's more questionable creations.",load('assets/images/skins/Robert.png')],
['Red Vs Blue','#ed1c24','Red Vs Blue','Uncommon',"Loves gulping goop.",load('assets/images/skins/Red-Vs-Blue.png')],
['Mutated','#2cfb1f','Mutated','Epic',"This is what happens when you gulp too much goop.",load('assets/images/skins/Mutated.png')],
['Water Balloon','#d40000','Water Balloon','Epic',"Do not pop.",load('assets/images/skins/Water-Balloon.png')],
['Sad','#fff200','Sad','Common',"The chosen pity prize of the isles.",load('assets/images/skins/Sad.png')],
['Vanity Butcher','#ea0a17','Vanity Butcher','Rare',"The slaughter's on.",load('assets/images/skins/Vanity-Butcher.png')],
['Catchy Melody','#00ffd9','Catchy Melody','Legendary',"This is how it should be.",load('assets/images/skins/Catchy-Melody.png')],
['Corrupt Voyager','#ff6a00','Corrupt Voyager','Legendary',"[REDACTED]",load('assets/images/skins/Corrupt-Voyager.png')],
['Toxic Corrupt Voyager','#2cfb1f','Toxic Corrupt Voyager','Legendary',"[REDACTED]",load('assets/images/skins/Toxic-Corrupt-Voyager.png')],
['MusicBug','#0000ff','MusicBug','Rare',"Robotics have gone too far.",load('assets/images/skins/MusicBug.png')],
['The Solver','#5b008f','The Solver','Epic',"Bite me!",load('assets/images/skins/The-Solver.png')],
['Extreme','#ff0000','Extreme','Epic',"It's Freedom Extremeee!!!!!!",load('assets/images/skins/Extreme.png')],
['Error','#e040fb','404','Epic',"404 Mee Mee not found",load('assets/images/skins/Error.png')],
['Coiley','#14b414','Coiley','Rare',"He's coiled to strike.",load('assets/images/skins/Coiley.png')],
['Dark','#000000','Dark','Rare',"Join the Nay Nay side.",load('assets/images/skins/Dark.png')],
['Classic','#ffe761','Classic','Legendary',"A modern classic.",load('assets/images/skins/Classic.png')],
['B.E.A.T','#ff8000','B.E.A.T','Legendary',"The second half of Bobto.",load('assets/images/skins/B-E-A-T.png'),[load('assets/images/skins/B-E-A-T-2.png'),load('assets/images/skins/B-E-A-T.png')]]];
// menu order: by rarity, then by name. Freedom stays first because slot 0 is the always-unlocked default
const RANK=['Common','Uncommon','Rare','Epic','Legendary'];
SKINS.splice(1,SKINS.length-1,...SKINS.slice(1).sort((a,b)=>RANK.indexOf(a[3])-RANK.indexOf(b[3])||a[2].localeCompare(b[2])));
// Rarities: set a skin's 4th value to any of these names
const RARITY={Common:'#C0CBDC',Uncommon:'#63C74D',Rare:'#0099DB',Epic:'#905EA9',Legendary:'#FFD832'};
// ---- Shards: each skin collects its own, in its rarity's shape ("Common Shard" etc.) ----
const SHARD_NEED={Common:10,Uncommon:25,Rare:50,Epic:75,Legendary:100};
const SHARD_IMG={Common:load('assets/images/Common.png'),Uncommon:load('assets/images/Uncommon.png'),Rare:load('assets/images/Rare.png'),Epic:load('assets/images/Epic.png'),Legendary:load('assets/images/Legendary.png')};
let shards={};try{const v=JSON.parse(localStorage.getItem('meemee-shards'));if(v)shards=v}catch(e){}
const need=i=>SHARD_NEED[SKINS[i][3]],have=i=>Math.min(need(i),shards[SKINS[i][0]]||0);
let debugSpawns=false; // debug: many more crates and power-ups
let debugRanks=false; // debug: every rank unlock
let debugAreas=false; // debug: every area selectable
let debugAll=false; // set by the debug button in Settings
const owned=i=>debugAll||i===0||have(i)>=need(i); // Freedom (the first skin) is always unlocked
// call this to give shards, e.g. addShards('Red',5)
function addShards(id,n){const max=SHARD_NEED[SKINS.find(s=>s[0]===id)[3]];shards[id]=Math.min(max,(shards[id]||0)+n);try{localStorage.setItem('meemee-shards',JSON.stringify(shards))}catch(e){}}
let skin=0;const skinArt=[];
try{const i=SKINS.findIndex(s=>s[0]===localStorage.getItem('meemee-skin'));if(i>=0&&owned(i))skin=i}catch(e){}
// HANG: rows of a skin's art that sit BELOW the bug's body (32x20), so the body lines up with every other skin
const HANG={'Vanity Butcher':16};
// anim: only the in-game bug animates (a skin's 7th value is its frames). Menu icons shrink very tall art to fit
function drawBug(i,x,y,w,h,anim){const f=anim&&SKINS[i][6];let a=bugArt(i);if(f){const n=f[Math.floor(performance.now()/200)%f.length];if(n.width)a=n}
let under=(a===SKINS[i][5]&&HANG[SKINS[i][0]])||0,sh=a.height||20;if(under&&w<32){sh-=under;under=0} // tiny list icons cut the hanging part off
if(anim&&bomb>0&&a.width)a=redTint(a);
let ww=w*(a.width||32)/32,hh=h*sh/20;const drop=h*under/20,up=hh-drop;if(!anim&&up>h*1.5){const k=h*1.5/up;ww*=k;hh*=k}g.drawImage(a,0,0,a.width||32,sh,x+(w-ww)/2,y+h+drop-hh,ww,hh)}
function bugArt(i=skin){const own=SKINS[i][5];if(own)return own.width?own:bug;if(!i||!bug.width)return bug;if(skinArt[i])return skinArt[i];
const c=document.createElement('canvas');c.width=bug.width;c.height=bug.height;const x=c.getContext('2d');x.drawImage(bug,0,0);
const d=x.getImageData(0,0,c.width,c.height),a=d.data,n=parseInt(SKINS[i][1].slice(1),16);
for(let p=0;p<a.length;p+=4)if(a[p]>200&&a[p+1]>200&&a[p+2]<80){a[p]=n>>16;a[p+1]=n>>8&255;a[p+2]=n&255}
x.putImageData(d,0,0);return skinArt[i]=c}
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
