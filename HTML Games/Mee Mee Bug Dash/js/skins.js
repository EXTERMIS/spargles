const SKINS=[['Yellow','#fff200','Freedom','Common',"The chosen hero of the isles."],
['Red','#ff4b4b','Red','Common',"I'm not blushing, I'm just red."],
['Orange','#ff9a1f','Orange','Common',"Citrus flavored."],
['Green','#5ce04a','Green','Common',"For an amazing reason."],
['Blue','#4d8dff','Blue','Common',"If I were green, I would die."],
['Purple','#b56cff','Purple','Common',"Might be a grape."],
['Pink','#ff7ac8','Pink','Common',"Tickled pink, even."],
['White','#ffffff','White','Common',"Gimmie a B.E.A.T with nothin'."],
['Sunglasses','#fff200','Shades','Uncommon',"A living piece of paradise.",load('assets/images/skins/sunglasses.png')],
['Frozen','#0099db','Frozen','Rare',"There's no breaking this ice.",load('assets/images/skins/frozen.png')],
['Royal','#c3c3c3','Royal','Rare',"Stole MB's crown.",load('assets/images/skins/royal.png')],
['Soapy','#f6757a','Soapy','Uncommon',"Sat in the bath for 6 hours.",load('assets/images/skins/soapy.png')],
['Money Pants McGold','#efc003','Money Pants McGold','Legendary',"For when you're too big to fail.",load('assets/images/skins/money-pants-mc-gold.png')],
['Greenscale','#8bc070','Greenscale','Uncommon',"You're telling me these Mee Mee Bugs are mini?",load('assets/images/skins/greenscale.png')],
['Gas Mask','#ff0000','Gas Mask','Rare',"Some people call him gassy.",load('assets/images/skins/gas-mask.png')],
['Cyber','#63c74d','Cyber','Uncommon',"Straight outta the CYBERSPACE.",load('assets/images/skins/cyber.png')],
['Wee Wee Bug','#0022ff','Wee Wee Bug','Rare',"The opposite of a Mee Mee Bug.",load('assets/images/skins/wee-wee-bug.png')],
['Soldier','#265c42','Soldier','Uncommon',"A victim of the Nay Nay-Freedom War.",load('assets/images/skins/soldier.png')],
['Robert','#b4b4b4','Robert','Epic',"One of MB's more questionable creations.",load('assets/images/skins/robert.png')],
['Red Vs Blue','#ed1c24','Red Vs Blue','Uncommon',"Loves gulping goop.",load('assets/images/skins/red-vs-blue.png')],
['Mutated','#2cfb1f','Mutated','Epic',"This is what happens when you gulp too much goop.",load('assets/images/skins/mutated.png')],
['Water Balloon','#d40000','Water Balloon','Epic',"Do not pop.",load('assets/images/skins/water-balloon.png')],
['Sad','#fff200','Sad','Common',"The chosen pity prize of the isles.",load('assets/images/skins/sad.png')],
['Vanity Butcher','#ea0a17','Vanity Butcher','Rare',"The slaughter's on.",load('assets/images/skins/vanity-butcher.png')],
['Catchy Melody','#00ffd9','Catchy Melody','Legendary',"This is how it should be.",load('assets/images/skins/catchy-melody.png')],
['Corrupt Voyager','#ff6a00','Corrupt Voyager','Legendary',"[REDACTED]",load('assets/images/skins/corrupt-voyager.png')],
['Toxic Corrupt Voyager','#2cfb1f','Toxic Corrupt Voyager','Legendary',"[REDACTED]",load('assets/images/skins/toxic-corrupt-voyager.png')],
['MusicBug','#0000ff','MusicBug','Rare',"Robotics have gone too far.",load('assets/images/skins/music-bug.png')],
['The Solver','#5b008f','The Solver','Epic',"Bite me!",load('assets/images/skins/the-solver.png')],
['Extreme','#ff0000','Extreme','Epic',"It's Freedom Extremeee!!!!!!",load('assets/images/skins/extreme.png')],
['Error','#e040fb','404','Epic',"404 Mee Mee not found",load('assets/images/skins/error.png')],
['Coiley','#14b414','Coiley','Rare',"He's coiled to strike.",load('assets/images/skins/coiley.png')],
['Dark','#000000','Dark','Rare',"Join the Nay Nay side.",load('assets/images/skins/dark.png')],
['Classic','#ffe761','Classic','Legendary',"A modern classic.",load('assets/images/skins/classic.png')],
['B.E.A.T','#ff8000','B.E.A.T','Legendary',"The second half of Bobto.",load('assets/images/skins/b-e-a-t.png'),[load('assets/images/skins/b-e-a-t-1.png'),load('assets/images/skins/b-e-a-t.png')]]];
const RANK=['Common','Uncommon','Rare','Epic','Legendary'];
SKINS.splice(1,SKINS.length-1,...SKINS.slice(1).sort((a,b)=>RANK.indexOf(a[3])-RANK.indexOf(b[3])||a[2].localeCompare(b[2])));
const RARITY={Common:'#C0CBDC',Uncommon:'#63C74D',Rare:'#0099DB',Epic:'#905EA9',Legendary:'#FFD832'};
const SHARD_NEED={Common:10,Uncommon:25,Rare:50,Epic:75,Legendary:100};
const SHARD_IMG={Common:load('assets/images/shards/common.png'),Uncommon:load('assets/images/shards/uncommon.png'),Rare:load('assets/images/shards/rare.png'),Epic:load('assets/images/shards/epic.png'),Legendary:load('assets/images/shards/legendary.png')};
let shards={};try{const v=JSON.parse(localStorage.getItem('meemee-shards'));if(v)shards=v}catch(e){}
const need=i=>SHARD_NEED[SKINS[i][3]],have=i=>Math.min(need(i),shards[SKINS[i][0]]||0);
let debugSpawns=false;
let debugRanks=false;
let debugAll=false;
const owned=i=>debugAll||i===0||have(i)>=need(i);
function addShards(id,n){const max=SHARD_NEED[SKINS.find(s=>s[0]===id)[3]];shards[id]=Math.min(max,(shards[id]||0)+n);try{localStorage.setItem('meemee-shards',JSON.stringify(shards))}catch(e){}}
let skin=0;const skinArt=[];
try{const i=SKINS.findIndex(s=>s[0]===localStorage.getItem('meemee-skin'));if(i>=0&&owned(i))skin=i}catch(e){}
const HANG={'Vanity Butcher':16};
function drawBug(i,x,y,w,h,anim){const f=anim&&SKINS[i][6];let a=bugArt(i);if(f){const n=f[Math.floor(performance.now()/200)%f.length];if(n.width)a=n}
let under=(a===SKINS[i][5]&&HANG[SKINS[i][0]])||0,sh=a.height||20;if(under&&w<32){sh-=under;under=0}
if(anim&&bomb>0&&a.width)a=redTint(a);
let ww=w*(a.width||32)/32,hh=h*sh/20;const drop=h*under/20,up=hh-drop;if(!anim&&up>h*1.5){const k=h*1.5/up;ww*=k;hh*=k}g.drawImage(a,0,0,a.width||32,sh,x+(w-ww)/2,y+h+drop-hh,ww,hh)}
function bugArt(i=skin){const own=SKINS[i][5];if(own)return own.width?own:bug;if(!i||!bug.width)return bug;if(skinArt[i])return skinArt[i];
const c=document.createElement('canvas');c.width=bug.width;c.height=bug.height;const x=c.getContext('2d');x.drawImage(bug,0,0);
const d=x.getImageData(0,0,c.width,c.height),a=d.data,n=parseInt(SKINS[i][1].slice(1),16);
for(let p=0;p<a.length;p+=4)if(a[p]>200&&a[p+1]>200&&a[p+2]<80){a[p]=n>>16;a[p+1]=n>>8&255;a[p+2]=n&255}
x.putImageData(d,0,0);return skinArt[i]=c}
