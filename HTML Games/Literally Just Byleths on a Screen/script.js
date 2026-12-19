// Asset paths (images and audio live in ./assets)
const gimg=new Image();gimg.src="assets/portrait-girl.png";
const img=new Image(); img.src="assets/portrait.png";
const CLIPS=["assets/audio/clip1.mp3","assets/audio/clip2.mp3","assets/audio/clip3.mp3","assets/audio/clip4.mp3","assets/audio/clip5.mp3","assets/audio/clip6.mp3","assets/audio/clip7.mp3","assets/audio/clip8.mp3","assets/audio/clip9.mp3","assets/audio/clip10.mp3"];
const DEATH=["assets/audio/death1.mp3","assets/audio/death2.mp3","assets/audio/death3.mp3","assets/audio/death4.mp3","assets/audio/death5.mp3"];
const COIN="assets/coin.png";
const WHEEL="assets/audio/gamblingwheel.mp3";
const DROP_MS=30000, MAX_CATCHUP=48, KEY="byleths-v1", T=64;
let S={tiles:[],clicks:0,sacrificed:0,plinko:0,pendingRoll:null,next:Date.now()+DROP_MS,muted:false};
try{const r=JSON.parse(localStorage.getItem(KEY)||"null"); if(r&&Array.isArray(r.tiles)) S=Object.assign(S,r);}catch(e){}
const $=id=>document.getElementById(id), wow=$("wow");
let cur=null,last=-1;
function playClip(){if(S.muted)return;let i;do{i=Math.floor(Math.random()*CLIPS.length);}while(i===last&&CLIPS.length>1);last=i;
 try{if(cur){cur.pause();}cur=new Audio(CLIPS[i]);const p=cur.play();if(p)p.catch(()=>{});}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const CELLS=4096;
const rgbOf=c=>[((c>>8)&15)*16,((c>>4)&15)*16,(c&15)*16];
const POS=(()=>{const a=[];
 for(let c=0;c<CELLS;c++){const [r,g,b]=rgbOf(c),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=-1;
  if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360;}
  a.push({c,h,l:(mx+mn)/2});}
 a.sort((p,q)=>p.h-q.h||p.l-q.l);
 const pos=new Array(CELLS);
 for(let col=0;col<64;col++){a.slice(col*64,col*64+64).sort((p,q)=>q.l-p.l||p.h-q.h).forEach((e,row)=>{pos[e.c]={col,row};});}
 return pos;})();
const WT=[];let WSUM=0;
for(let c=0;c<CELLS;c++){WT[c]=Math.pow(0.9,((c>>8)&15)+((c>>4)&15)+(c&15));WSUM+=WT[c];}
const rarity=(c,g)=>{const p=WT[c]/WSUM*100*(g?1/500:499/500);return (p>=1?p.toFixed(2):p.toPrecision(2))+"%";};
const payout=c=>Math.max(1,Math.round(1/WT[c]));
const INV=[];POS.forEach((p,c)=>{INV[p.col*64+p.row]=c;});
let L={cell:10,ox:0,oy:0};
function freeCell(){let r=Math.random()*WSUM;for(let c=0;c<CELLS;c++){r-=WT[c];if(r<=0)return c;}return 0;}
function makeTile(){const c=freeCell();return c<0?null:{c,t:Date.now(),g:Math.random()<1/500?1:0};}
const cache={};
function tileCanvas(t){const k=t.c+(t.g?"g":"");return cache[k]||(cache[k]=draw(t,64));}
const V={z:1,x:0,y:0};
function clampV(f){V.z=Math.min(24,Math.max(1,V.z));V.x=Math.min(0,Math.max(f.clientWidth*(1-V.z),V.x));V.y=Math.min(0,Math.max(f.clientHeight*(1-V.z),V.y));}
function zoomAt(k,mx,my){const nz=Math.min(24,Math.max(1,V.z*k)),r=nz/V.z;V.x=mx-(mx-V.x)*r;V.y=my-(my-V.y)*r;V.z=nz;drawField();}
function bindField(cv){const P=new Map();let d0=0;
 const pt=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 cv.addEventListener("wheel",e=>{e.preventDefault();const [mx,my]=pt(e);zoomAt(Math.exp(-e.deltaY*0.0015),mx,my);},{passive:false});
 cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,pt(e));d0=0;cv.style.cursor="grabbing";});
 cv.addEventListener("pointermove",e=>{if(!P.has(e.pointerId))return;const [mx,my]=pt(e),[ox,oy]=P.get(e.pointerId);
  if(P.size===1){V.x+=mx-ox;V.y+=my-oy;P.set(e.pointerId,[mx,my]);drawField();}
  else if(P.size===2){P.set(e.pointerId,[mx,my]);const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0)zoomAt(d/d0,(a[0]+b[0])/2,(a[1]+b[1])/2);d0=d;}});
 cv.addEventListener("pointermove",e=>{if(P.size)return;const [mx,my]=pt(e),col=Math.floor(((mx-V.x)/V.z-L.ox)/L.cell),row=Math.floor(((my-V.y)/V.z-L.oy)/L.cell),i=$("info");
  const c=(col>=0&&col<64&&row>=0&&row<64)?INV[col*64+row]:null;
  i.textContent=c==null?"":"rgb("+rgbOf(c)+") · "+rarity(c)+" of drops"+(()=>{const n=S.tiles.filter(t=>t.c===c).length;return n?" · collected"+(n>1?" x"+n:""):"";})();});
 cv.addEventListener("pointerleave",()=>{$("info").textContent="";});
 const up=e=>{P.delete(e.pointerId);d0=0;cv.style.cursor="grab";};
 cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);}
function drawField(){const f=$("field");let cv=f.querySelector("canvas");
 if(!cv){cv=document.createElement("canvas");cv.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none;cursor:grab";f.insertBefore(cv,f.firstChild);bindField(cv);}
 const W=f.clientWidth,H=f.clientHeight,dpr=window.devicePixelRatio||1;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
 clampV(f);
 const cell=Math.max(4,Math.floor(Math.min(W,H)/64)),size=cell*64,ox=(W-size)/2,oy=(H-size)/2,cz=cell*V.z;L={cell,ox,oy};
 const x=cv.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
 x.setTransform(dpr*V.z,0,0,dpr*V.z,dpr*V.x,dpr*V.y);
 const have=new Map();S.tiles.forEach(t=>{if(!have.has(t.c)||t.g)have.set(t.c,t);});
 for(let c=0;c<CELLS;c++){const p=POS[c],px=ox+p.col*cell,py=oy+p.row*cell,sx=px*V.z+V.x,sy=py*V.z+V.y;
  if(sx>W||sy>H||sx+cz<0||sy+cz<0)continue;
  const t=have.get(c);
  if(t){x.drawImage(tileCanvas(t),px,py,cell,cell);}
  else{const d=Math.max(1,Math.round(cell/5));x.fillStyle="rgb("+rgbOf(c)+")";x.fillRect(px+(cell-d)/2,py+(cell-d)/2,d,d);}}}
window.addEventListener("resize",drawField);

function draw(t,size){const c=document.createElement("canvas");c.width=c.height=size||T;const x=c.getContext("2d");
 x.drawImage(t.g?gimg:img,0,0,c.width,c.height);
 x.globalCompositeOperation="color";x.fillStyle="rgb("+rgbOf(t.c)+")";x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation="source-over";x.globalAlpha=.3;x.fillRect(0,0,c.width,c.height);return c;}
function sound(g){if(S.muted)return;try{const a=$(g?"girl":"wow");a.currentTime=0;const p=a.play();if(p)p.then(()=>$("snd").textContent="").catch(()=>$("snd").textContent="Click anywhere on the page to enable sound.");}catch(e){}}
function groups(){const m=new Map();S.tiles.forEach(t=>{const k=t.c+(t.g?"g":""),g=m.get(k);if(g){g.n++;g.last=Math.max(g.last,t.t);g.first=Math.min(g.first,t.t);}else m.set(k,{c:t.c,g:t.g?1:0,n:1,first:t.t,last:t.t});});return [...m.values()];}
function render(){
 const g=$("gallery"), mode=$("sort").value, st=g.scrollTop; g.innerHTML="";
 const list=groups(); if(mode==="hue")list.sort((a,b)=>POS[a.c].col-POS[b.c].col||POS[a.c].row-POS[b.c].row); else if(mode==="new")list.sort((a,b)=>b.last-a.last); else if(mode==="rare")list.sort((a,b)=>(a.g?WT[a.c]/500:WT[a.c])-(b.g?WT[b.c]/500:WT[b.c])||POS[a.c].col-POS[b.c].col||POS[a.c].row-POS[b.c].row); else list.sort((a,b)=>a.first-b.first);
 if(!list.length){g.innerHTML='<div class="empty">Nothing collected yet. Your first Byleth arrives in under 30 seconds.</div>';}
 list.forEach(q=>{const w=document.createElement("div");w.className="cell";w.appendChild(draw(q));
  if(q.n>1){const bd=document.createElement("span");bd.className="badge";bd.textContent="x"+q.n;w.appendChild(bd);}
  w.dataset.tip="rgb("+rgbOf(q.c)+") · "+rarity(q.c,q.g)+" of drops"+(q.g?" · secret rare":"")+(q.n>1?" · x"+q.n:"");
  w.dataset.c=q.c;w.dataset.g=q.g;g.appendChild(w);});
 g.scrollTop=st;
 drawField();
 stats();
}
function stats(){$("clicks").textContent=S.clicks;$("count").textContent=new Set(S.tiles.map(t=>t.c)).size+" / "+CELLS+" colours · "+S.tiles.length+" total";
 $("sac").textContent=S.sacrificed||0;
 $("pl").textContent=(S.plinko||0).toLocaleString();$("roll").disabled=(S.plinko||0)<COST||rolling;
 $("score").textContent=((S.tiles.length+(S.sacrificed||0))*1000+S.clicks).toLocaleString();}
function drop(announce){const t=makeTile();if(!t)return;S.tiles.push(t);
 if(announce){const p=$("pop");p.innerHTML="";const c=draw(t,140);c.style.cssText="width:100%;height:100%;";p.appendChild(c);const cap=document.createElement("span");cap.textContent="rgb("+rgbOf(t.c)+") · "+rarity(t.c,t.g)+(t.g?" · SECRET RARE!":"");cap.style.cssText="position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:6px;white-space:nowrap;color:#fff;text-shadow:0 1px 4px #000;font-weight:bold";p.appendChild(cap);p.classList.remove("go");void p.offsetWidth;p.classList.add("go");sound(t.g);}}
function tick(){const now=Date.now();
 if(now>=S.next){let n=0;while(S.next<=now&&n<MAX_CATCHUP){drop(n===0);S.next+=DROP_MS;n++;}
  if(S.next<=now)S.next=now+DROP_MS; save();render();}
 const s=Math.max(0,Math.ceil((S.next-now)/1000));$("timer").textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
let D=null;
$("sort").onchange=render;
(function(){const g=$("gallery"),tp=$("tip");
 const at=e=>{if(D&&D.on){tp.style.display="none";return;}const w=e.target.closest&&e.target.closest(".cell");if(!w){tp.style.display="none";return;}
  tp.textContent=w.dataset.tip;tp.style.display="block";
  tp.style.left=Math.min(e.clientX+12,innerWidth-tp.offsetWidth-6)+"px";tp.style.top=(e.clientY+16)+"px";};
 g.addEventListener("pointerover",at);g.addEventListener("pointermove",at);
 g.addEventListener("pointerleave",()=>{tp.style.display="none";});
 g.addEventListener("scroll",()=>{tp.style.display="none";});})();
let dcur=null,dlast=-1;
function playDeath(){if(S.muted)return;let i;do{i=Math.floor(Math.random()*DEATH.length);}while(i===dlast&&DEATH.length>1);dlast=i;
 try{if(dcur)dcur.pause();dcur=new Audio(DEATH[i]);const p=dcur.play();if(p)p.catch(()=>{});}catch(e){}}
const COST=10;
const TIER=c=>{const s=((c>>8)&15)+((c>>4)&15)+(c&15);return s<=8?"#9aa0a6":s<=16?"#4b69ff":s<=24?"#8847ff":s<=32?"#d32ce6":s<=40?"#eb4b4b":"#e4ae39";};
let rolling=false;
// Roll motion follows the ticks of gamblingwheel.mp3 (one tick = one card crossing the marker).
const WHEEL_T=2.424, WHEEL_TICKS=[.047,.128,.206,.297,.39,.474,.562,.641,.719,.81,.903,.987,1.074,1.154,1.232,1.323,1.443,1.594,1.767,1.932,2.123,2.33];
const WHEEL_KNOTS=(()=>{const p0=1-WHEEL_TICKS[0]/(WHEEL_TICKS[1]-WHEEL_TICKS[0]);
 const k=[[0,0]];WHEEL_TICKS.forEach((t,n)=>k.push([t,n+1-p0]));k.push([WHEEL_T,WHEEL_TICKS.length-p0+.3]);
 const end=k[k.length-1][1];return k.map(([t,p])=>[t,p/end]);})();
function wheelPos(t){const K=WHEEL_KNOTS;if(t<=0)return 0;if(t>=WHEEL_T)return 1;
 for(let i=1;i<K.length;i++){if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);}}return 1;}
let wheelSnd=null;
function startWheel(go){let fired=false;const fire=()=>{if(fired)return;fired=true;go();};
 if(S.muted){fire();return;}
 try{stopWheel();wheelSnd=new Audio(WHEEL);wheelSnd.addEventListener("playing",fire,{once:true});
  const p=wheelSnd.play();if(p)p.catch(fire);}catch(e){fire();}
 setTimeout(fire,400);}
function stopWheel(){if(wheelSnd){try{wheelSnd.pause();}catch(e){}wheelSnd=null;}}
function finishRoll(){if(S.pendingRoll==null)return;const pr=S.pendingRoll,o=typeof pr==="number"?{c:pr,g:0}:pr;S.tiles.push({c:o.c,g:o.g?1:0,t:Date.now()});S.pendingRoll=null;save();render();}
function toast(n,x,y){const d=document.createElement("div");d.className="toast";d.innerHTML='<img class="coin" alt="" src="'+COIN+'">+'+n;d.style.left=(x-24)+"px";d.style.top=y+"px";document.body.appendChild(d);
 try{d.animate([{transform:"translateY(0)",opacity:1},{transform:"translateY(-60px)",opacity:0}],{duration:1100,easing:"ease-out"}).onfinish=()=>d.remove();}catch(e){setTimeout(()=>d.remove(),1100);}}
function updAgain(){$("rAgain").disabled=rolling||(S.plinko||0)<COST;}
function openRoll(){
 if(rolling||(S.plinko||0)<COST)return;
 rolling=true;S.plinko-=COST;const win=freeCell(),wg=Math.random()<1/500?1:0;S.pendingRoll={c:win,g:wg};save();stats();
 const strip=$("rstrip"),view=$("rview");$("rollModal").hidden=false;
 $("rtitle").textContent="rolling...";$("rres").textContent="";$("rClose").disabled=true;updAgain();
 const N=60,W=Math.round(21.5+view.clientWidth/200);strip.innerHTML="";strip.style.transition="none";strip.style.transform="translateX(0)";
 for(let i=0;i<N;i++){const c=i===W?win:freeCell(),it=document.createElement("div");it.className="ritem";it.appendChild(draw({c,g:i===W?wg:0},88));const bar=document.createElement("i");bar.style.background=(i===W&&wg)?"linear-gradient(90deg,#f33,#fd3,#3d5,#3cf,#76f,#f3c)":TIER(c);it.appendChild(bar);strip.appendChild(it);}
 const still=matchMedia("(prefers-reduced-motion:reduce)").matches,target=-(W*100+50+(Math.random()-.5)*70-view.clientWidth/2);
 void strip.offsetWidth;
 let done=false;
 const land=()=>{if(done)return;done=true;
  strip.children[W].classList.add("win");finishRoll();rolling=false;
  $("rtitle").textContent=wg?"you got a secret rare!":"you got";$("rres").textContent="rgb("+rgbOf(win)+") · "+rarity(win,wg)+" of drops";
  sound(wg);$("rClose").disabled=false;stats();updAgain();};
 strip.style.transition="none";
 if(still){strip.style.transform="translateX("+target+"px)";setTimeout(land,50);return;}
 startWheel(()=>{const t0=performance.now();
  const frame=now=>{if(done)return;const t=(now-t0)/1000;strip.style.transform="translateX("+(target*wheelPos(t))+"px)";
   if(t>=WHEEL_T){strip.style.transform="translateX("+target+"px)";land();}else requestAnimationFrame(frame);};
  requestAnimationFrame(frame);});}
$("roll").onclick=openRoll;$("rAgain").onclick=openRoll;$("rClose").onclick=()=>{$("rollModal").hidden=true;};
function burn(c,g,x,y){const i=S.tiles.map(t=>t.c+(t.g?"g":"")).lastIndexOf(c+(g?"g":""));if(i<0)return;S.tiles.splice(i,1);S.sacrificed=(S.sacrificed||0)+1;const pay=payout(c)*(g?50:1);S.plinko=(S.plinko||0)+pay;save();render();playDeath();toast(pay,x,y);
 try{$("fireBox").animate([{filter:"brightness(1.9)"},{filter:"brightness(1)"}],{duration:500});}catch(e){}}
(function(){const g=$("gallery"),fire=$("fireBox"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
 const over=(x,y)=>{const r=fire.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;};
 function begin(){if(!D||D.on)return;D.on=true;D.ghost=document.createElement("div");D.ghost.className="ghost";D.ghost.appendChild(draw({c:D.c,g:D.g},44));document.body.appendChild(D.ghost);place();}
 function place(){D.ghost.style.left=D.lx+"px";D.ghost.style.top=D.ly+"px";fire.classList.toggle("hot",over(D.lx,D.ly));}
 function end(drop){if(!D)return;clearTimeout(D.timer);fire.classList.remove("hot");
  if(D.on){const hit=drop&&over(D.lx,D.ly),gh=D.ghost,c=D.c,g=D.g;
   if(hit){burn(c,g,D.lx,D.ly);if(!still)gh.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1,filter:"none"},{transform:"translate(-50%,-50%) scale(.15)",opacity:0,filter:"sepia(1) saturate(6) brightness(.6)"}],{duration:500}).onfinish=()=>gh.remove();else gh.remove();}
   else gh.remove();}
  else if(drop){S.clicks++;playClip();stats();save();}
  D=null;}
 g.addEventListener("pointerdown",e=>{const w=e.target.closest(".cell");if(!w||e.button>0)return;
  D={c:+w.dataset.c,g:+w.dataset.g,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,on:false,touch:e.pointerType==="touch"};
  if(D.touch)D.timer=setTimeout(begin,220);});
 window.addEventListener("pointermove",e=>{if(!D)return;D.lx=e.clientX;D.ly=e.clientY;
  if(!D.on&&Math.hypot(D.lx-D.x,D.ly-D.y)>6){if(D.touch){clearTimeout(D.timer);D=null;return;}begin();}
  if(D.on)place();});
 window.addEventListener("pointerup",()=>end(true));
 window.addEventListener("pointercancel",()=>end(false));
 window.addEventListener("touchmove",e=>{if(D&&D.on)e.preventDefault();},{passive:false});
 g.addEventListener("contextmenu",e=>e.preventDefault());})();
$("mute").onclick=function(){S.muted=!S.muted;this.textContent="Sound: "+(S.muted?"off":"on");this.setAttribute("aria-pressed",S.muted);save();};
document.addEventListener("click",()=>{if($("snd").textContent){$("snd").textContent="";}},{once:true});
$("mute").textContent="Sound: "+(S.muted?"off":"on");
// ---- Save / load: progress is downloaded as a scrambled .byleth file ----
const SAVE_MAX_BYTES=20*1024*1024, SAVE_MIX=0x5bd1e995;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return (t^t>>>14)>>>0;};}
function fnv1a(b){let h=0x811c9dc5;for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,0x01000193);}return h>>>0;}
function scramble(bytes,salt){const r=mulberry32((salt^SAVE_MIX)>>>0),o=new Uint8Array(bytes.length);let prev=0;
 for(let i=0;i<bytes.length;i++){o[i]=bytes[i]^((r()>>>11)&255)^prev;prev=bytes[i];}return o;}
function unscramble(bytes,salt){const r=mulberry32((salt^SAVE_MIX)>>>0),o=new Uint8Array(bytes.length);let prev=0;
 for(let i=0;i<bytes.length;i++){o[i]=bytes[i]^((r()>>>11)&255)^prev;prev=o[i];}return o;}
function packSave(){
 const body=new TextEncoder().encode(JSON.stringify({v:1,tiles:S.tiles,clicks:S.clicks||0,sacrificed:S.sacrificed||0,plinko:S.plinko||0,pendingRoll:S.pendingRoll==null?null:S.pendingRoll}));
 const salt=(Math.random()*4294967296)>>>0,plain=new Uint8Array(4+body.length);
 new DataView(plain.buffer).setUint32(0,fnv1a(body));plain.set(body,4);
 const enc=scramble(plain,salt),out=new Uint8Array(4+enc.length);
 new DataView(out.buffer).setUint32(0,salt);out.set(enc,4);return out;}
function cleanCount(x){return typeof x==="number"&&isFinite(x)&&x>=0&&x<=1e15?Math.floor(x):null;}
function cleanTile(t){if(!t||typeof t!=="object")return null;const c=t.c;
 if(!Number.isInteger(c)||c<0||c>=CELLS)return null;
 return {c,t:(typeof t.t==="number"&&isFinite(t.t))?t.t:Date.now(),g:t.g?1:0};}
function unpackSave(buf){
 const u=new Uint8Array(buf);if(u.length<9||u.length>SAVE_MAX_BYTES)throw new Error("size");
 const salt=new DataView(u.buffer,u.byteOffset,u.byteLength).getUint32(0);
 const plain=unscramble(u.subarray(4),salt),sum=new DataView(plain.buffer).getUint32(0),body=plain.subarray(4);
 if(fnv1a(body)!==sum)throw new Error("checksum");
 const d=JSON.parse(new TextDecoder().decode(body));
 if(!d||typeof d!=="object"||!Array.isArray(d.tiles))throw new Error("shape");
 const tiles=d.tiles.map(cleanTile);if(tiles.some(t=>!t))throw new Error("tiles");
 const clicks=cleanCount(d.clicks),sac=cleanCount(d.sacrificed),pl=cleanCount(d.plinko);
 if(clicks==null||sac==null||pl==null)throw new Error("counts");
 let pr=d.pendingRoll;
 if(pr==null)pr=null;else if(typeof pr==="number"){if(!Number.isInteger(pr)||pr<0||pr>=CELLS)throw new Error("roll");pr={c:pr,g:0};}
 else if(typeof pr==="object"&&Number.isInteger(pr.c)&&pr.c>=0&&pr.c<CELLS)pr={c:pr.c,g:pr.g?1:0};else throw new Error("roll");
 return {tiles,clicks,sacrificed:sac,plinko:pl,pendingRoll:pr};}
let msgTimer=null;
function saveMsg(text,err){const m=$("saveMsg");m.textContent=text;m.classList.toggle("err",!!err);clearTimeout(msgTimer);msgTimer=setTimeout(()=>{m.textContent="";},8000);}
function saveToFile(){
 try{
  const d=new Date(),p=n=>String(n).padStart(2,"0"),name="byleths-"+d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+".byleth";
  const url=URL.createObjectURL(new Blob([packSave()],{type:"application/octet-stream"})),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
  saveMsg("Saved "+S.tiles.length.toLocaleString()+" byleths to "+name+". Keep that file safe and use load to continue later.");
 }catch(e){saveMsg("Couldn't create the save file.",true);}}
function loadFromBuffer(buf,name){
 if(rolling){saveMsg("Wait for the roll to finish, then load.",true);return;}
 let d;try{d=unpackSave(buf);}catch(e){saveMsg("That doesn't look like a valid .byleth file, so nothing was changed.",true);return;}
 S.tiles=d.tiles;S.clicks=d.clicks;S.sacrificed=d.sacrificed;S.plinko=d.plinko;S.pendingRoll=d.pendingRoll;S.next=Date.now()+DROP_MS;
 finishRoll();save();render();tick();
 saveMsg("Loaded "+S.tiles.length.toLocaleString()+" byleths from "+name+".");}
$("saveBtn").onclick=saveToFile;
$("loadBtn").onclick=()=>{if(rolling){saveMsg("Wait for the roll to finish, then load.",true);return;}$("loadFile").click();};
$("loadFile").onchange=function(){const f=this.files&&this.files[0];this.value="";if(!f)return;
 if(f.size>SAVE_MAX_BYTES){saveMsg("That file is too big to be a save file.",true);return;}
 const r=new FileReader();r.onload=()=>loadFromBuffer(r.result,f.name);r.onerror=()=>saveMsg("Couldn't read that file.",true);r.readAsArrayBuffer(f);};
function fitFire(){const s=$("timer").parentElement;$("fireWrap").style.width=s.offsetWidth+"px";}
window.addEventListener("resize",fitFire);
if(document.fonts)document.fonts.ready.then(fitFire);
function start(){fitFire();if(S.next<Date.now())S.next=Date.now()+DROP_MS;document.querySelectorAll("img.coin").forEach(i=>i.src=COIN);S.tiles.forEach(t=>{if(t.c==null)t.c=freeCell();});finishRoll();["testGirlGiven","testGiftRemoved","testForce","forceDrop","forceRoll"].forEach(k=>delete S[k]);save();render();tick();setInterval(tick,250);}
Promise.all([img,gimg].map(i=>i.complete?1:new Promise(r=>{i.onload=r;i.onerror=r;}))).then(start);
