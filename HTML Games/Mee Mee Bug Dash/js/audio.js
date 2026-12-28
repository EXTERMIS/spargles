function decodeAudio(url,done,fail){return fetch(url).then(r=>r.arrayBuffer()).then(data=>actx.decodeAudioData(data,done,fail)).catch(fail)}
const SOUNDS={"clickmenu": 'assets/audio/sfx/clickmenu.mp3', "gamestart": 'assets/audio/sfx/gamestart.mp3', "reward": 'assets/audio/sfx/reward.mp3', "award": 'assets/audio/sfx/award.mp3', "gameover": 'assets/audio/sfx/gameover.mp3', "jump2": 'assets/audio/sfx/jump2.mp3', "kill2": 'assets/audio/sfx/kill2.mp3', "powerup": 'assets/audio/sfx/powerup.mp3'};
const LEVEL={clickmenu:.53,gamestart:1,reward:1,award:.93,gameover:.97,jump2:.89,kill2:.86,powerup:1,boom:.47,menu:.29,game:.32,thornpop:2.6,pistonup:.7};
let vol=.5,sliding=false,actx,master;const clips={};
try{const v=parseFloat(localStorage.getItem('meemee-volume'));if(v>=0&&v<=1)vol=v}catch(e){}
try{actx=new (window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.gain.value=vol;master.connect(actx.destination);
for(const n in SOUNDS)decodeAudio(SOUNDS[n],b=>clips[n]=b,()=>{})}catch(e){}
try{decodeAudio('assets/audio/sfx/boom.mp3',b=>clips.boom=b,()=>{})}catch(e){}
try{decodeAudio('assets/audio/sfx/thornpop.mp3',b=>clips.thornpop=b,()=>{})}catch(e){}
try{decodeAudio('assets/audio/sfx/pistonup.mp3',b=>clips.pistonup=b,()=>{})}catch(e){}
const TRACKS={menu:{data:'assets/audio/music/menu.mp3'},
game:{data:'assets/audio/music/game.mp3',loop:[.5,27.830979]}};
let musicVol=.5,musicGain,song=null,songSrc=null;
try{const v=parseFloat(localStorage.getItem('meemee-music'));if(v>=0&&v<=1)musicVol=v}catch(e){}
try{musicGain=actx.createGain();musicGain.gain.value=musicVol;musicGain.connect(actx.destination);
for(const n in TRACKS)decodeAudio(TRACKS[n].data,b=>TRACKS[n].buf=b,()=>{})}catch(e){}
function edges(b){const d=b.getChannelData(0);let i=0,j=d.length-1;while(i<j&&Math.abs(d[i])<.002)i++;while(j>i&&Math.abs(d[j])<.002)j--;return[i/b.sampleRate,(j+1)/b.sampleRate]}
function musicSync(){const want=state==='run'||state==='intro'?'game':'menu',t=TRACKS[want];
if(want===song||!t.buf)return;if(songSrc)songSrc.stop();song=want;
const src=songSrc=actx.createBufferSource(),[from,to]=t.loop||edges(t.buf);src.buffer=t.buf;src.loop=true;src.loopStart=from;src.loopEnd=to;const lv=actx.createGain();lv.gain.value=LEVEL[want];src.connect(lv);lv.connect(musicGain);src.start(0,t.loop?0:from)}
function setMusic(v){musicVol=Math.round(Math.max(0,Math.min(1,v))*100)/100;if(musicGain)musicGain.gain.value=musicVol;try{localStorage.setItem('meemee-music',musicVol)}catch(e){}}
function sfx(n){if(!clips[n]||!vol)return;const src=actx.createBufferSource();src.buffer=clips[n];const lv=actx.createGain();lv.gain.value=LEVEL[n]||1;src.connect(lv);lv.connect(master);src.start()}
for(const n of ['pointerdown','touchend','keydown'])addEventListener(n,()=>{if(actx&&actx.state!=='running')actx.resume()},true);
function setVol(v){vol=Math.round(Math.max(0,Math.min(1,v))*100)/100;if(master)master.gain.value=vol;try{localStorage.setItem('meemee-volume',vol)}catch(e){}}
const slide=x=>(sliding==='music'?setMusic:setVol)((x-(W/2-100))/200);
