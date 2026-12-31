async function addFiles(files,collection=null){
  const incoming=[...files];
  if(!ready||!incoming.length)return;
  let done=0;const failed=[];
  for(const file of incoming){
    $('storageStatus').textContent=`Uploading ${done+failed.length+1} of ${incoming.length}…`;
    try{
      if(file.size>MAX_BYTES)throw new Error('larger than 20 MB');
      const path=file.relPath||file.webkitRelativePath||file.name;
      const id=path+'|'+file.size+'|'+file.lastModified;
      let width=null,height=null;
      if(kind(file.name)==='image'){
        try{const bitmap=await createImageBitmap(file);width=bitmap.width;height=bitmap.height;bitmap.close()}catch(e){}
      }
      if(kind(file.name)==='pdn'){
        try{({width,height}=await readPdn(file))}catch(e){}
      }
      const previous=assets.find(a=>a.id===id);
      const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
      const hash=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
      await transact('readwrite',store=>store.put({id,name:previous?.name||file.name,path,size:file.size,lastModified:file.lastModified,type:previous?.type||category(file,$('importCategory').value),width,height,collections:[...new Set([...(previous?.collections||[]),...(collection?[collection]:[])])],hash,storage_key:previous?.storage_key||crypto.randomUUID(),blob:file}));
      done++;
    }catch(err){console.error('Upload failed:',file.name,err);failed.push(`${file.name} (${err.message||'error'})`)}
  }
  await refresh();
  await scanDuplicates();
  $('storageStatus').textContent=failed.length?`Uploaded ${done}. Failed ${failed.length}, first: ${failed[0]}`:`Uploaded ${done} file${done===1?'':'s'}`;
}

// Ask for a name (the folder's name is suggested), then upload everything into that collection.
async function importCollection(files){
  const list=[...files].filter(f=>!f.name.startsWith('.'));
  if(!ready||!list.length)return;
  const folders=new Set(list.map(f=>{const p=f.relPath||f.webkitRelativePath||'';return p.includes('/')?p.split('/')[0]:''}));
  const input=prompt(`Name the collection for these ${list.length} file${list.length===1?'':'s'}:`,folders.size===1?[...folders][0]:'');
  const name=input&&input.trim();
  if(!name)return;
  await addFiles(list,name);
  if(assets.some(a=>a.collections.includes(name))){active='collection:'+name;render()}
}

// Dropped folders have to be opened up by hand to get at the files inside.
async function droppedFiles(transfer){
  // these must be read before the first await, or the browser empties the list
  const loose=[...transfer.files];
  const entries=[...(transfer.items||[])].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
  if(!entries.some(e=>e.isDirectory))return loose;
  const found=[];
  async function walk(entry){
    if(entry.name.startsWith('.'))return;
    if(entry.isFile){
      const file=await new Promise((ok,fail)=>entry.file(ok,fail));
      file.relPath=entry.fullPath.replace(/^\//,'');
      found.push(file);
      return;
    }
    const reader=entry.createReader();
    for(;;){   // folders are listed in batches
      const batch=await new Promise((ok,fail)=>reader.readEntries(ok,fail));
      if(!batch.length)break;
      for(const child of batch)await walk(child);
    }
  }
  for(const entry of entries)await walk(entry);
  return found;
}
