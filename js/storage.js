// Files live in a private bucket on the server; their details live in a table.
// The server only allows accounts listed in "admins" to touch either one.
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const URL_SECONDS=8*60*60;   // preview links expire after this; reload the page for new ones
function must(res){if(res.error)throw res.error;return res.data}
function row(a){return {id:a.id,name:a.name,path:a.path,size:a.size,last_modified:a.lastModified,type:a.type,width:a.width,height:a.height,collections:a.collections||[],hash:a.hash||null,storage_key:a.storage_key}}

async function transact(mode,fn){
  const puts=[],deletes=[];
  fn({put:a=>puts.push(a),delete:id=>deletes.push(id)});
  for(const a of puts){
    if(a.blob)must(await sb.storage.from(BUCKET).upload(a.storage_key,a.blob,{upsert:true,contentType:a.blob.type||'application/octet-stream'}));
    must(await sb.from(TABLE).upsert(row(a)));
  }
  for(const id of deletes){
    const gone=must(await sb.from(TABLE).delete().eq('id',id).select('storage_key'));
    if(gone.length)must(await sb.storage.from(BUCKET).remove(gone.map(g=>g.storage_key)));
  }
}

async function refresh(){
  const rows=[];
  for(let from=0;;from+=500){   // the server returns a limited number of rows at a time
    const page=must(await sb.from(TABLE).select('*').order('id').range(from,from+499));
    rows.push(...page);
    if(page.length<500)break;
  }
  const previews=rows.filter(r=>kind(r.name)), urls=new Map();
  for(let i=0;i<previews.length;i+=500){
    const signed=must(await sb.storage.from(BUCKET).createSignedUrls(previews.slice(i,i+500).map(r=>r.storage_key),URL_SECONDS));
    signed.forEach(s=>{if(s.signedUrl)urls.set(s.path,s.signedUrl)});
  }
  assets=rows.map(r=>({...r,lastModified:r.last_modified,collections:r.collections||[],url:urls.get(r.storage_key)||''}));
  render();
}

async function downloadAsset(asset){
  const data=must(await sb.storage.from(BUCKET).createSignedUrl(asset.storage_key,60,{download:asset.name}));
  const link=document.createElement('a');link.href=data.signedUrl;document.body.append(link);link.click();link.remove();
}
