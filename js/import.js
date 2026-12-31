async function addFiles(files){
  const incoming=[...files];
  if(!ready||!incoming.length)return;
  let done=0;const failed=[];
  for(const file of incoming){
    $('storageStatus').textContent=`Uploading ${done+failed.length+1} of ${incoming.length}…`;
    try{
      if(file.size>MAX_BYTES)throw new Error('larger than 20 MB');
      const path=file.webkitRelativePath||file.name;
      const id=path+'|'+file.size+'|'+file.lastModified;
      let width=null,height=null;
      if(kind(file.name)==='image'){
        try{const bitmap=await createImageBitmap(file);width=bitmap.width;height=bitmap.height;bitmap.close()}catch(e){}
      }
      const previous=assets.find(a=>a.id===id);
      const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
      const hash=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
      await transact('readwrite',store=>store.put({id,name:file.name,path,size:file.size,lastModified:file.lastModified,type:category(file,$('importCategory').value),width,height,collection:previous?.collection||null,hash,storage_key:previous?.storage_key||crypto.randomUUID(),blob:file}));
      done++;
    }catch(err){console.error('Upload failed:',file.name,err);failed.push(`${file.name} (${err.message||'error'})`)}
  }
  await refresh();
  await scanDuplicates();
  $('storageStatus').textContent=failed.length?`Uploaded ${done}. Failed ${failed.length}, first: ${failed[0]}`:`Uploaded ${done} file${done===1?'':'s'}`;
}
