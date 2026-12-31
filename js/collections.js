// Moving things between categories and collections. Only the details change, never the files.
async function moveAssets(ids,changes){
  const rows=assets.filter(a=>ids.includes(a.id)).map(a=>row({...a,...(typeof changes==='function'?changes(a):changes)}));
  if(!rows.length)return 0;
  for(let i=0;i<rows.length;i+=500)must(await sb.from(TABLE).upsert(rows.slice(i,i+500)));
  await refresh();
  return rows.length;
}
// Changes the name shown and searched in the library. The stored file is left alone.
async function renameAsset(id){
  const asset=assets.find(a=>a.id===id);if(!asset)return;
  const dot=asset.name.lastIndexOf('.');
  const ext=dot>0?asset.name.slice(dot):'';   // kept, because previews and downloads rely on it
  const input=prompt('New name:',asset.name.slice(0,asset.name.length-ext.length));
  if(input===null)return;
  let name=input.trim();
  if(ext&&name.toLowerCase().endsWith(ext.toLowerCase()))name=name.slice(0,-ext.length).trim();
  if(!name||name+ext===asset.name)return;
  await moveAssets([id],{name:name+ext});
  $('storageStatus').textContent=`Renamed to “${name+ext}”`;
}
function plural(n){return `${n} file${n===1?'':'s'}`}
function categoryLabel(key){return (categories.find(c=>c[0]===key)||[key,key])[1]}

async function setCategory(ids,type){
  const n=await moveAssets(ids,{type});
  if(n)$('storageStatus').textContent=`Moved ${plural(n)} to ${categoryLabel(type)}`;
}
function allCollections(){return [...new Set(assets.flatMap(a=>a.collections))].sort((a,b)=>a.localeCompare(b))}
async function addToCollection(ids,name){
  const n=await moveAssets(ids,a=>({collections:[...new Set([...a.collections,name])]}));
  if(n)$('storageStatus').textContent=`Added ${plural(n)} to “${name}”`;
}
// With no name, takes the files out of every collection.
async function removeFromCollection(ids,name){
  const n=await moveAssets(ids,a=>({collections:name?a.collections.filter(c=>c!==name):[]}));
  if(n)$('storageStatus').textContent=name?`Removed ${plural(n)} from “${name}”`:`Removed ${plural(n)} from all collections`;
}

async function renameCollection(name){
  const input=prompt('Rename the collection:',name);
  const next=input&&input.trim();
  if(!next||next===name)return;
  if(assets.some(a=>a.collections.includes(next))&&!confirm(`“${next}” already exists. Merge “${name}” into it?`))return;
  const ids=assets.filter(a=>a.collections.includes(name)).map(a=>a.id);
  if(active==='collection:'+name)active='collection:'+next;
  await moveAssets(ids,a=>({collections:[...new Set(a.collections.map(c=>c===name?next:c))]}));
  $('storageStatus').textContent=`Renamed the collection to “${next}”`;
}

async function deleteCollection(name){
  const ids=assets.filter(a=>a.collections.includes(name)).map(a=>a.id);
  if(!confirm(`Delete the collection “${name}”? Its ${plural(ids.length)} will stay in the library.`))return;
  if(active==='collection:'+name)active='all';
  await moveAssets(ids,a=>({collections:a.collections.filter(c=>c!==name)}));
  $('storageStatus').textContent=`Deleted the collection “${name}”. No files were deleted.`;
}

// Acting on a selected item acts on the whole selection.
function targetsFor(id){return selected.has(id)?[...selected]:[id]}

function closeTagMenu(){const menu=$('tagMenu');if(menu)menu.remove()}
function openTagMenu(id,anchor){
  closeTagMenu();
  const asset=assets.find(a=>a.id===id);if(!asset)return;
  const ids=targetsFor(id), one=ids.length===1;
  const menu=document.createElement('div');menu.id='tagMenu';menu.className='tag-menu';
  const title=text=>{const el=document.createElement('div');el.className='side-title';el.textContent=text;menu.append(el)};
  const item=(text,current,action)=>{
    const button=document.createElement('button');button.type='button';button.textContent=(current?'✓ ':'')+text;
    button.onclick=()=>{closeTagMenu();action()};menu.append(button);
  };
  title(one?'Category':`Category for ${ids.length} selected`);
  for(const [key,label] of categories.slice(1))item(label,one&&asset.type===key,()=>setCategory(ids,key));
  title('Collections (pick any)');
  // The menu stays open so several can be ticked.
  const reopen=()=>{
    const button=[...$('assetGrid').querySelectorAll('.asset')].find(c=>c.dataset.id===id)?.querySelector('.tag-btn');
    if(button)openTagMenu(id,button);
  };
  const chosen=assets.filter(a=>ids.includes(a.id));
  for(const name of allCollections()){
    const on=chosen.every(a=>a.collections.includes(name));
    item((on?'☑ ':'☐ ')+name,false,async()=>{await (on?removeFromCollection:addToCollection)(ids,name);reopen()});
  }
  item('＋ New collection…',false,async()=>{const name=prompt('Name the new collection:');if(name&&name.trim()){await addToCollection(ids,name.trim());reopen()}});
  if(chosen.some(a=>a.collections.length))item('Remove from all collections',false,()=>removeFromCollection(ids));
  document.body.append(menu);
  const box=anchor.getBoundingClientRect();
  menu.style.left=Math.max(8,Math.min(box.left,window.innerWidth-menu.offsetWidth-8))+'px';
  const below=box.bottom+4, above=box.top-menu.offsetHeight-4;
  menu.style.top=(below+menu.offsetHeight<=window.innerHeight-8?below:Math.max(8,above))+'px';
}
document.addEventListener('click',e=>{if(!e.target.closest('#tagMenu'))closeTagMenu()});
// Escape closes whatever is open first, then clears the selection.
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if($('tagMenu'))closeTagMenu();
  else if(!$('duplicateModal').hidden)$('duplicateModal').hidden=true;
  else if(selected.size){selected.clear();render()}
});
window.addEventListener('scroll',e=>{if(!(e.target.closest&&e.target.closest('#tagMenu')))closeTagMenu()},true);
window.addEventListener('resize',closeTagMenu);

// Dragging a card onto the sidebar. DRAG_TYPE keeps this apart from dragging in new files.
const DRAG_TYPE='application/x-library-assets';
function isAssetDrag(e){return e.dataTransfer.types.includes(DRAG_TYPE)}
function makeDropTarget(button){
  const target=button.dataset.type;
  if(target==='all')return;
  button.addEventListener('dragover',e=>{if(isAssetDrag(e)){e.preventDefault();button.classList.add('drop-target')}});
  button.addEventListener('dragleave',()=>button.classList.remove('drop-target'));
  button.addEventListener('drop',e=>{
    if(!isAssetDrag(e))return;
    e.preventDefault();e.stopPropagation();button.classList.remove('drop-target');
    const ids=JSON.parse(e.dataTransfer.getData(DRAG_TYPE));
    if(target.startsWith('collection:'))addToCollection(ids,target.slice(11));else setCategory(ids,target);
  });
}
