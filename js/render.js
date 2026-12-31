function render(){
  const q=$('search').value.trim().toLowerCase();
  const counts={all:assets.length};for(const [key] of categories.slice(1))counts[key]=assets.filter(a=>a.type===key).length;
  const collectionNames=[...new Set(assets.map(a=>a.collection).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  $('filters').innerHTML=categories.map(([key,label])=>`<button class="filter ${active===key?'active':''}" data-type="${key}">${label}<span class="count">${counts[key]||0}</span></button>`).join('')+
    (collectionNames.length?`<div class="side-title collection-heading">Collections</div>`+collectionNames.map(name=>`<button class="filter ${active==='collection:'+name?'active':''}" data-type="${esc('collection:'+name)}">${esc(name)}<span class="count">${assets.filter(a=>a.collection===name).length}</span></button>`).join(''):'');
  $('filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{active=b.dataset.type;render()});
  let shown=assets.filter(a=>(active==='all'||(active.startsWith('collection:')?a.collection===active.slice(11):a.type===active))&&(!q||(a.name+' '+a.path+' '+a.type+' '+(a.collection||'')).toLowerCase().includes(q)));
  shown.sort((a,b)=>ascending?a.name.localeCompare(b.name):b.name.localeCompare(a.name));
  $('resultCount').textContent=`${shown.length} of ${assets.length} asset${assets.length===1?'':'s'}`;
  $('assetGrid').innerHTML=shown.map(a=>{
    const ext=a.name.includes('.')?a.name.split('.').pop().toUpperCase():'FILE';
    let preview='', dimensions='';
    if(kind(a.name)==='image'){
      preview=`<img loading="lazy" src="${esc(a.url)}" alt="">`;
      dimensions=a.width&&a.height?`${a.width}x${a.height}`:'';
    } else if(kind(a.name)==='video'){
      preview=`<video muted preload="metadata" src="${esc(a.url)}"></video>`;
    } else preview=`<div class="file-icon">${({tiles:'▦',npcs:'♟',collectibles:'✦',gadgets:'⚙',misc:'◇',sound:'♫',fonts:'Aa',pdns:'▧'}[a.type]||'◇')}</div>`;
    return `<article class="asset ${selected.has(a.id)?'selected':''}" data-id="${esc(a.id)}" title="${esc(a.path)}">
      <input class="asset-check" type="checkbox" aria-label="Select ${esc(a.name)}" ${selected.has(a.id)?'checked':''}>
      <div class="thumb">${preview}</div>
      <div class="asset-info"><div class="filename" title="${esc(a.name)}">${esc(a.name)}</div>
      <div class="meta"><span>${esc(ext)} · ${fmtSize(a.size)}</span><span class="tag">${a.type}</span></div>
      ${dimensions?`<div class="meta resolution">${dimensions}</div>`:''}
      ${a.collection?`<div class="meta"><span class="tag">Collection: ${esc(a.collection)}</span></div>`:''}
      <button class="download-btn" type="button">Download</button></div></article>`;
  }).join('');
  $('assetGrid').style.display=shown.length?'grid':'none';
  $('empty').hidden=shown.length>0;
  if(!assets.length){$('empty').hidden=false;$('empty').innerHTML='<strong>Your asset library is empty</strong>Add game assets to build the shared library.'}
  else if(!shown.length){$('empty').hidden=false;$('empty').innerHTML='<strong>No matching assets</strong>Try another search term or category.'}

  const visibleIds=shown.map(a=>a.id);
  $('assetGrid').querySelectorAll('.asset').forEach(card=>{
    const id=card.dataset.id;
    card.addEventListener('click',async e=>{
      if(e.target.closest('.asset-check'))return;
      if(e.target.closest('.download-btn')){const a=assets.find(item=>item.id===id);if(a)await downloadAsset(a);return}
      const asset=assets.find(item=>item.id===id);
      if(asset)await copyAsset(asset,card);
    });
    card.querySelector('.asset-check').addEventListener('change',e=>{
      if(e.target.checked)selected.add(id);else selected.delete(id);
      renderSelection();
      card.classList.toggle('selected',e.target.checked);
    });
  });
  $('selectVisibleBtn').onclick=()=>{visibleIds.forEach(id=>selected.add(id));render()};
  renderSelection();
}

function renderSelection(){
  const count=selected.size;
  $('selectionBar').hidden=count===0;
  $('selectedCount').textContent=`${count} selected`;
}
