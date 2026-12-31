async function updateSelectedCollection(name){
  if(!selected.size)return;
  const ids=[...selected];
  await transact('readwrite',store=>{
    ids.forEach(id=>{
      const asset=assets.find(a=>a.id===id);
      if(asset){asset.collection=name||null;store.put(asset)}
    });
  });
  await refresh();
  $('storageStatus').textContent=name?`Added ${ids.length} file${ids.length===1?'':'s'} to “${name}”`:`Removed ${ids.length} file${ids.length===1?'':'s'} from collections`;
}
