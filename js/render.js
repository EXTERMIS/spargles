function render(){
  const q=$('search').value.trim().toLowerCase();
  const counts={all:assets.length};for(const [key] of categories.slice(1))counts[key]=assets.filter(a=>a.type===key).length;
  const collectionNames=allCollections();
  if(active.startsWith('collection:')&&!collectionNames.includes(active.slice(11)))active='all';
  closeTagMenu();
  $('filters').innerHTML=categories.map(([key,label])=>`<button class="filter ${active===key?'active':''}" data-type="${key}">${label}<span class="count">${counts[key]||0}</span></button>`).join('')+
    (collectionNames.length?`<div class="side-title collection-heading">Collections</div>`+collectionNames.map(name=>`<div class="filter-row"><button class="filter ${active==='collection:'+name?'active':''}" data-type="${esc('collection:'+name)}">${esc(name)}<span class="count">${assets.filter(a=>a.collections.includes(name)).length}</span></button><button class="filter-rename" type="button" data-name="${esc(name)}" title="Rename collection" aria-label="Rename collection ${esc(name)}">✎</button><button class="filter-delete" type="button" data-name="${esc(name)}" title="Delete collection (keeps the files)" aria-label="Delete collection ${esc(name)}">✕</button></div>`).join(''):'');
  $('filters').querySelectorAll('.filter').forEach(b=>{b.onclick=()=>{active=b.dataset.type;render()};makeDropTarget(b)});
  $('filters').querySelectorAll('.filter-rename').forEach(b=>b.onclick=()=>renameCollection(b.dataset.name));
  $('filters').querySelectorAll('.filter-delete').forEach(b=>b.onclick=()=>deleteCollection(b.dataset.name));
  let shown=assets.filter(a=>(active==='all'||(active.startsWith('collection:')?a.collections.includes(active.slice(11)):a.type===active))&&(!q||(a.name+' '+a.path+' '+a.type+' '+a.collections.join(' ')).toLowerCase().includes(q)));
  const byName=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
  const added=a=>Date.parse(a.created_at)||a.lastModified||0;
  shown.sort({
    'newest':(a,b)=>added(b)-added(a)||byName(a,b),
    'oldest':(a,b)=>added(a)-added(b)||byName(a,b),
    'name-asc':byName,
    'name-desc':(a,b)=>byName(b,a)
  }[sortBy]);
  $('resultCount').textContent=`${shown.length} of ${assets.length} asset${assets.length===1?'':'s'}`;
  $('assetGrid').innerHTML=shown.map(a=>{
    const ext=a.name.includes('.')?a.name.split('.').pop().toUpperCase():'FILE';
    let preview='', dimensions='';
    if(kind(a.name)==='image'){
      preview=`<img loading="lazy" draggable="false" src="${esc(a.url)}" alt=""${a.width&&a.height?` width="${a.width}" height="${a.height}"`:''}>`;
      dimensions=a.width&&a.height?`${a.width}x${a.height}`:'';
    } else if(kind(a.name)==='video'){
      preview=`<video muted preload="metadata" src="${esc(a.url)}"></video>`;
    } else if(kind(a.name)==='audio'){
      preview=audioPreview(a);
    } else if(kind(a.name)==='pdn'){
      preview=`<div class="file-icon pdn-pending">▧</div>`;
      dimensions=a.width&&a.height?`${a.width}x${a.height}`:'';
    } else preview=`<div class="file-icon">${({tiles:'▦',npcs:'♟',collectibles:'✦',gadgets:'⚙',misc:'◇',sound:'♫',fonts:'Aa',pdns:'▧'}[a.type]||'◇')}</div>`;
    return `<article draggable="true" class="asset ${selected.has(a.id)?'selected':''}" data-id="${esc(a.id)}" title="${esc(a.path)}">
      <input class="asset-check" type="checkbox" aria-label="Select ${esc(a.name)}" ${selected.has(a.id)?'checked':''}>
      <div class="thumb">${preview}</div>
      <div class="asset-info"><div class="name-row"><div class="filename" title="${esc(a.name)}">${esc(a.name)}</div><button type="button" class="rename-btn" title="Rename" aria-label="Rename ${esc(a.name)}">✎</button></div>
      <div class="meta"><span>${esc(ext)} · ${fmtSize(a.size)}</span><button type="button" class="tag tag-btn" title="Change category or collection">${a.type} ▾</button></div>
      ${dimensions?`<div class="meta resolution">${dimensions}</div>`:''}
      ${a.collections.length?`<div class="meta collection-tags">${a.collections.map(n=>`<button type="button" class="tag tag-btn" title="Change category or collections">${esc(n)} ▾</button>`).join('')}</div>`:''}
      <button class="download-btn" type="button">Download</button></div></article>`;
  }).join('');
  $('assetGrid').style.display=shown.length?'block':'none';
  $('empty').hidden=shown.length>0;
  if(!assets.length){$('empty').hidden=false;$('empty').innerHTML='<strong>Your asset library is empty</strong>Add game assets to build the shared library.'}
  else if(!shown.length){$('empty').hidden=false;$('empty').innerHTML='<strong>No matching assets</strong>Try another search term or category.'}

  const visibleIds=shown.map(a=>a.id);
  $('assetGrid').querySelectorAll('.asset').forEach(card=>{
    const id=card.dataset.id;
    card.addEventListener('click',async e=>{
      if(e.target.closest('.asset-check'))return;
      if(e.target.closest('.audio-preview')){
        if(e.target.closest('.play-btn'))await toggleAudio(id);
        return;
      }
      if(e.shiftKey&&anchorId&&visibleIds.includes(anchorId)){
        const [from,to]=[visibleIds.indexOf(anchorId),visibleIds.indexOf(id)].sort((a,b)=>a-b);
        visibleIds.slice(from,to+1).forEach(x=>setSelected(x,true));return;
      }
      if(e.ctrlKey||e.metaKey||e.shiftKey){anchorId=id;setSelected(id,!selected.has(id));return}
      if(e.target.closest('.rename-btn')){await renameAsset(id);return}
      const tag=e.target.closest('.tag-btn');
      if(tag){e.stopPropagation();openTagMenu(id,tag);return}
      if(e.target.closest('.download-btn')){const a=assets.find(item=>item.id===id);if(a)await downloadAsset(a);return}
      const asset=assets.find(item=>item.id===id);
      if(asset)await copyAsset(asset,card);
    });
    const seek=card.querySelector('.seek');
    if(seek){
      seek.addEventListener('input',()=>{if(playingId===id&&player.duration)player.currentTime=seek.value/1000*player.duration});
      // otherwise dragging the slider would drag the whole card
      seek.addEventListener('pointerdown',()=>card.draggable=false);
      for(const ev of ['pointerup','pointercancel'])seek.addEventListener(ev,()=>card.draggable=true);
    }
    card.addEventListener('dragstart',e=>{
      e.dataTransfer.clearData();
      e.dataTransfer.setData(DRAG_TYPE,JSON.stringify(targetsFor(id)));
      e.dataTransfer.effectAllowed='move';
    });
    card.querySelector('.asset-check').addEventListener('change',e=>{
      anchorId=id;
      setSelected(id,e.target.checked);
    });
  });
  watchGrid();
  watchPdnPreviews();
  if(playingId!==null&&!visibleIds.includes(playingId))stopAudio();else syncPlayer();
  $('selectVisibleBtn').onclick=()=>{visibleIds.forEach(id=>selected.add(id));render()};
  renderSelection();
}

// Pinterest-style layout: each card goes into whichever column is currently shortest,
// so a tall asset never stretches its neighbours.
const GAP=12, MIN_CARD=155;
let layoutQueued=false;
const gridObserver=new ResizeObserver(()=>{
  if(layoutQueued)return;
  layoutQueued=true;
  requestAnimationFrame(()=>{layoutQueued=false;layoutGrid()});
});
function watchGrid(){
  const grid=$('assetGrid');
  gridObserver.disconnect();
  gridObserver.observe(grid);   // window width changes
  grid.querySelectorAll('.asset').forEach(card=>gridObserver.observe(card));   // images loading
  layoutGrid();
}
function layoutGrid(){
  const grid=$('assetGrid'), width=grid.clientWidth;
  if(!width)return;
  const columns=Math.max(1,Math.floor((width+GAP)/(MIN_CARD+GAP)));
  const cardWidth=(width-GAP*(columns-1))/columns;
  const cards=[...grid.querySelectorAll('.asset')];
  cards.forEach(card=>card.style.width=cardWidth+'px');
  const heights=cards.map(card=>card.offsetHeight);
  const bottoms=new Array(columns).fill(0);
  cards.forEach((card,i)=>{
    const col=bottoms.indexOf(Math.min(...bottoms));
    card.style.left=col*(cardWidth+GAP)+'px';
    card.style.top=bottoms[col]+'px';
    bottoms[col]+=heights[i]+GAP;
  });
  grid.style.height=Math.max(0,Math.max(...bottoms)-GAP)+'px';
}

let anchorId=null;   // where a shift-click range starts
function setSelected(id,on){
  if(on)selected.add(id);else selected.delete(id);
  const card=[...$('assetGrid').querySelectorAll('.asset')].find(c=>c.dataset.id===id);
  if(card){card.classList.toggle('selected',on);card.querySelector('.asset-check').checked=on}
  renderSelection();
}

function renderSelection(){
  const count=selected.size;
  $('selectionBar').hidden=count===0;
  $('selectedCount').textContent=`${count} selected`;
}
