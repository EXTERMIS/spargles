// fetch a sound file and decode it
const loadAudio=(src,done)=>fetch(src).then(r=>r.arrayBuffer()).then(d=>actx.decodeAudioData(d,done,()=>{})).catch(()=>{});
// ---- Sound: clips are already levelled to a similar loudness; the slider sets the overall volume ----
const SOUNDS={clickmenu:'assets/sounds/clickmenu.mp3',gamestart:'assets/sounds/gamestart.mp3',reward:'assets/sounds/reward.mp3',award:'assets/sounds/award.mp3',gameover:'assets/sounds/gameover.mp3',jump2:'assets/sounds/jump2.mp3',kill2:'assets/sounds/kill2.mp3',powerup:'assets/sounds/powerup.mp3'};
// per-clip gains, set from measured loudness so everything sits at a matched level
const LEVEL={clickmenu:.53,gamestart:1,reward:1,award:.93,gameover:.97,jump2:.89,kill2:.86,powerup:1,boom:.47,menu:.29,game:.32,thornpop:2.6,pistonup:.7};
let vol=.5,sliding=false,actx,master;const clips={};
try{const v=parseFloat(localStorage.getItem('meemee-volume'));if(v>=0&&v<=1)vol=v}catch(e){}
try{actx=new (window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.gain.value=vol;master.connect(actx.destination);
for(const n in SOUNDS)loadAudio(SOUNDS[n],b=>clips[n]=b)}catch(e){}
try{loadAudio('assets/sounds/boom.mp3',b=>clips.boom=b)}catch(e){}
// thornspitter popping out of the ground (thornpop.mp3)
try{loadAudio('assets/sounds/thornpop.mp3',b=>clips.thornpop=b)}catch(e){}
// spring launch (pistonup.mp3)
try{loadAudio('assets/sounds/pistonup.mp3',b=>clips.pistonup=b)}catch(e){}
// ---- Music: menu track in menus, game track during a run. loop = [start,end] in seconds ----
const TRACKS={menu:{src:'assets/music/menu.mp3'},
game:{src:'assets/music/game.mp3',loop:[.5,27.830979]}};
let musicVol=.5,musicGain,song=null,songSrc=null;
try{const v=parseFloat(localStorage.getItem('meemee-music'));if(v>=0&&v<=1)musicVol=v}catch(e){}
try{musicGain=actx.createGain();musicGain.gain.value=musicVol;musicGain.connect(actx.destination);
for(const n in TRACKS)loadAudio(TRACKS[n].src,b=>TRACKS[n].buf=b)}catch(e){}
// trims the near-silent edges that mp3 adds, so a full-track loop has no gap
function edges(b){const d=b.getChannelData(0);let i=0,j=d.length-1;while(i<j&&Math.abs(d[i])<.002)i++;while(j>i&&Math.abs(d[j])<.002)j--;return[i/b.sampleRate,(j+1)/b.sampleRate]}
function musicSync(){if(document.getElementById('boot'))return; // the intro jingle plays alone
const want=state==='run'||state==='intro'?'game':'menu',t=TRACKS[want];
if(want===song||!t.buf)return;if(songSrc)songSrc.stop();song=want;
const src=songSrc=actx.createBufferSource(),[from,to]=t.loop||edges(t.buf);src.buffer=t.buf;src.loop=true;src.loopStart=from;src.loopEnd=to;const lv=actx.createGain();lv.gain.value=LEVEL[want];src.connect(lv);lv.connect(musicGain);src.start(0,t.loop?0:from)}
function setMusic(v){musicVol=Math.round(Math.max(0,Math.min(1,v))*100)/100;if(musicGain)musicGain.gain.value=musicVol;try{localStorage.setItem('meemee-music',musicVol)}catch(e){}}
function sfx(n){if(!clips[n]||!vol)return;const src=actx.createBufferSource();src.buffer=clips[n];const lv=actx.createGain();lv.gain.value=LEVEL[n]||1;src.connect(lv);lv.connect(master);src.start()}
// browsers only allow sound after a tap or key press
for(const n of ['pointerdown','touchend','keydown'])addEventListener(n,()=>{if(actx&&actx.state!=='running')actx.resume()},true);
function setVol(v){vol=Math.round(Math.max(0,Math.min(1,v))*100)/100;if(master)master.gain.value=vol;try{localStorage.setItem('meemee-volume',vol)}catch(e){}}
const slide=x=>(sliding==='music'?setMusic:setVol)((x-(W/2-185))/160);
