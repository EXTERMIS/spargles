$('addBtn').onclick=()=>$('fileInput').click();
$('addFolderBtn').onclick=()=>$('folderInput').click();
$('fileInput').onchange=e=>{addFiles(e.target.files);e.target.value=''};
$('folderInput').onchange=e=>{addFiles(e.target.files);e.target.value=''};
$('search').oninput=render;
$('sortSelect').onchange=e=>{sortBy=e.target.value;render()};
function setupDropzone(zone,handle){
  ['dragenter','dragover'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();if(!isAssetDrag(e))zone.classList.add('drag')}));
  ['dragleave','drop'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();zone.classList.remove('drag')}));
  zone.addEventListener('drop',async e=>{e.stopPropagation();if(!isAssetDrag(e))handle(await droppedFiles(e.dataTransfer))});
}
setupDropzone($('dropzone'),addFiles);
setupDropzone($('collectionDropzone'),importCollection);
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',async e=>{e.preventDefault();if(!isAssetDrag(e))addFiles(await droppedFiles(e.dataTransfer))});
$('importCollectionBtn').onclick=e=>{
  e.stopPropagation();closeTagMenu();
  const menu=document.createElement('div');menu.id='tagMenu';menu.className='tag-menu';
  for(const [text,input] of [['From a folder…','collectionFolderInput'],['From selected files…','collectionFilesInput']]){
    const button=document.createElement('button');button.type='button';button.textContent=text;
    button.onclick=()=>{closeTagMenu();$(input).click()};menu.append(button);
  }
  document.body.append(menu);
  const box=e.currentTarget.getBoundingClientRect();
  menu.style.left=Math.max(8,Math.min(box.left,window.innerWidth-menu.offsetWidth-8))+'px';
  menu.style.top=box.bottom+4+'px';
};
for(const id of ['collectionFilesInput','collectionFolderInput'])$(id).onchange=e=>{const files=[...e.target.files];e.target.value='';importCollection(files)};
$('createCollectionBtn').onclick=()=>{
  const name=prompt('Name this collection (for example, NPC - Bob animation frames):');
  if(name&&name.trim())addToCollection([...selected],name.trim());
};
$('removeCollectionBtn').onclick=()=>{
  // Inside a collection, only leave that one.
  if(active.startsWith('collection:'))removeFromCollection([...selected],active.slice(11));
  else if(confirm('Remove the selected files from all their collections?'))removeFromCollection([...selected]);
};
$('deleteSelectedBtn').onclick=async()=>{
  if(!selected.size)return;
  const ids=[...selected];
  if(!confirm(`Delete ${ids.length} asset${ids.length===1?'':'s'} for every admin?`))return;
  await transact('readwrite',store=>ids.forEach(id=>store.delete(id)));
  ids.forEach(id=>selected.delete(id));
  await refresh();
  $('storageStatus').textContent=`Deleted ${ids.length} asset${ids.length===1?'':'s'}`;
};
$('clearSelectionBtn').onclick=()=>{selected.clear();render()};
$('duplicateBtn').onclick=async()=>{$('duplicateModal').hidden=false;await scanDuplicates()};
$('closeDuplicateModal').onclick=()=>$('duplicateModal').hidden=true;
$('duplicateModal').addEventListener('click',e=>{if(e.target===$('duplicateModal'))$('duplicateModal').hidden=true});
$('rescanDuplicates').onclick=()=>scanDuplicates();
