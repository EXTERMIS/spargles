// One shared player, so only one sound plays at a time and it keeps going
// while the grid is redrawn.
const player=new Audio();
let playingId=null;

function clock(s){return Number.isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00'}

function audioPreview(asset){
  return `<div class="audio-preview">
    <button type="button" class="play-btn" aria-label="Play ${esc(asset.name)}">▶</button>
    <input type="range" class="seek" min="0" max="1000" value="0" aria-label="Position in ${esc(asset.name)}" disabled>
    <span class="audio-time">♫</span></div>`;
}

function syncPlayer(){
  $('assetGrid').querySelectorAll('.asset').forEach(card=>{
    const box=card.querySelector('.audio-preview');if(!box)return;
    const current=card.dataset.id===playingId, playing=current&&!player.paused;
    const button=box.querySelector('.play-btn'), seek=box.querySelector('.seek');
    button.textContent=playing?'❚❚':'▶';
    button.setAttribute('aria-label',(playing?'Pause ':'Play ')+card.querySelector('.filename').textContent);
    seek.disabled=!current||!Number.isFinite(player.duration);
    seek.value=current&&player.duration?player.currentTime/player.duration*1000:0;
    box.querySelector('.audio-time').textContent=current?`${clock(player.currentTime)} / ${clock(player.duration)}`:'♫';
  });
}

function stopAudio(){
  if(playingId===null)return;
  playingId=null;player.pause();player.removeAttribute('src');player.load();
  syncPlayer();
}

async function toggleAudio(id){
  const asset=assets.find(a=>a.id===id);if(!asset)return;
  if(playingId!==id){playingId=id;player.src=asset.url}
  else if(!player.paused){player.pause();return}
  try{await player.play()}
  catch(err){
    if(err.name==='AbortError')return;   // another sound was started first
    stopAudio();$('storageStatus').textContent=`Couldn't play ${asset.name}. Try downloading it.`;
  }
}

for(const ev of ['play','pause','ended','timeupdate','durationchange','emptied'])player.addEventListener(ev,syncPlayer);
