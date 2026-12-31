async function scanDuplicates(){
  const token=++duplicateScanToken;
  $('duplicateSummary').textContent='Scanning image contents…';
  $('duplicateGroups').innerHTML='<div class="empty">Comparing image files…</div>';
  const images=assets.filter(a=>kind(a.name)==='image');
  const byHash=new Map();
  for(let i=0;i<images.length;i++){
    if(token!==duplicateScanToken)return;
    const asset=images[i];
    try{
      const hash=asset.hash;
      if(!hash)continue;
      if(!byHash.has(hash))byHash.set(hash,[]);
      byHash.get(hash).push(asset);
    }catch(e){}
    if(i%10===0)$('duplicateSummary').textContent=`Scanning ${i+1} of ${images.length} images…`;
  }
  duplicateGroups=[...byHash.values()].filter(group=>group.length>1);
  $('duplicateBadge').textContent=duplicateGroups.reduce((n,g)=>n+g.length,0);
  $('duplicateSummary').textContent=duplicateGroups.length
    ? `${duplicateGroups.length} suspected duplicate group${duplicateGroups.length===1?'':'s'} · ${duplicateGroups.reduce((n,g)=>n+g.length,0)} images`
    : `No exact duplicate images found among ${images.length} images.`;
  renderDuplicateGroups();
}

function renderDuplicateGroups(){
  if(!duplicateGroups.length){
    $('duplicateGroups').innerHTML='<div class="empty"><strong>No duplicate images found</strong>All currently imported images have unique file contents.</div>';
    return;
  }
  $('duplicateGroups').innerHTML=duplicateGroups.map((group,index)=>{
    const items=group.map(asset=>{
      return `<div class="duplicate-item"><img loading="lazy" src="${esc(asset.url)}" alt=""><div class="duplicate-name">${esc(asset.name)}</div><div class="duplicate-path">${esc(asset.path)}</div><div class="duplicate-path">${asset.width||'?'}x${asset.height||'?'} · ${fmtSize(asset.size)}</div><div class="duplicate-actions"><button class="keep-btn" data-action="keep" data-id="${esc(asset.id)}">Keep this one</button><button class="delete-btn" data-action="delete" data-id="${esc(asset.id)}">Delete this</button></div></div>`;
    }).join('');
    return `<section class="duplicate-group"><h3>Duplicate group ${index+1} · ${group.length} matching files</h3><div class="duplicate-pair">${items}</div><div class="duplicate-actions"><button class="keep-btn" data-action="both" data-group="${index}">Keep both / all</button><button class="delete-btn" data-action="neither" data-group="${index}">Keep neither (delete all)</button></div></section>`;
  }).join('');
  $('duplicateGroups').querySelectorAll('button').forEach(button=>{
    button.onclick=async()=>{
      const action=button.dataset.action;
      if(action==='keep'){await keepOnlyDuplicate(button.dataset.id)}
      else if(action==='delete'){removeGroupItem(button.dataset.id,true)}
      else if(action==='both'){duplicateGroups.splice(Number(button.dataset.group),1);renderDuplicateGroups();updateDuplicateBadge()}
      else if(action==='neither'){
        const group=duplicateGroups[Number(button.dataset.group)];
        if(group && confirm(`Delete all ${group.length} files in this duplicate group?`)){
          await transact('readwrite',store=>group.forEach(a=>store.delete(a.id)));
          group.forEach(a=>selected.delete(a.id));
          duplicateGroups.splice(Number(button.dataset.group),1);
          await refresh();
          renderDuplicateGroups();updateDuplicateBadge();
        }
      }
    };
  });
}

async function keepOnlyDuplicate(id){
  const groupIndex=duplicateGroups.findIndex(g=>g.some(a=>a.id===id));
  if(groupIndex<0)return;
  const group=duplicateGroups[groupIndex];
  const remove=group.filter(a=>a.id!==id);
  if(remove.length){
    await transact('readwrite',store=>remove.forEach(a=>store.delete(a.id)));
    remove.forEach(a=>selected.delete(a.id));
    assets=assets.filter(a=>!remove.some(r=>r.id===a.id));
  }
  duplicateGroups.splice(groupIndex,1);
  render();renderDuplicateGroups();updateDuplicateBadge();
}

async function removeGroupItem(id,deleteIt){
  const groupIndex=duplicateGroups.findIndex(g=>g.some(a=>a.id===id));
  if(groupIndex<0)return;
  if(deleteIt){
    await transact('readwrite',store=>store.delete(id));
    selected.delete(id);
    assets=assets.filter(a=>a.id!==id);
  }
  const group=duplicateGroups[groupIndex].filter(a=>a.id!==id);
  if(group.length<2)duplicateGroups.splice(groupIndex,1);
  else duplicateGroups[groupIndex]=group;
  render();renderDuplicateGroups();updateDuplicateBadge();
}

function updateDuplicateBadge(){
  $('duplicateBadge').textContent=duplicateGroups.reduce((n,g)=>n+g.length,0);
  $('duplicateSummary').textContent=duplicateGroups.length
    ? `${duplicateGroups.length} suspected duplicate group${duplicateGroups.length===1?'':'s'}`
    : 'No unresolved duplicate groups.';
}
