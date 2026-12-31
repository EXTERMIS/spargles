async function toPng(blob){
  if(blob.type==='image/png')return blob;
  const bitmap=await createImageBitmap(blob);
  const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
  canvas.getContext('2d').drawImage(bitmap,0,0);bitmap.close();
  return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
async function copyAsset(asset,card){
  try{
    const image=kind(asset.name)==='image' && navigator.clipboard && window.ClipboardItem;
    if(image){
      const png=fetch(asset.url).then(r=>{if(!r.ok)throw new Error('download failed');return r.blob()}).then(toPng);
      await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
    }else{
      await navigator.clipboard.writeText(asset.path||asset.name);
    }
    card.classList.add('copied');
    $('storageStatus').textContent=image?'Image copied to clipboard':'Asset path copied to clipboard';
    setTimeout(()=>{card.classList.remove('copied');$('storageStatus').textContent='Saved on the server'},1100);
  }catch(err){
    try{await navigator.clipboard.writeText(asset.path||asset.name);$('storageStatus').textContent='Asset path copied to clipboard'}
    catch(e){$('storageStatus').textContent='Clipboard access blocked by browser'}
  }
}
