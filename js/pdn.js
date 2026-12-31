// Paint.NET files start with "PDN3", a 3-byte header length, then XML holding the image
// size and a PNG thumbnail of the flattened picture (at most 256px on the longer side).
// Only that header is read; the layers themselves are never opened.
const PDN_FIRST_BYTES=256*1024;
const pdnCache=new Map();   // storage_key -> promise of {width,height,thumb}

async function readPdn(blob){
  const start=new Uint8Array(await blob.slice(0,7).arrayBuffer());
  if(start.length<7||String.fromCharCode(...start.slice(0,4))!=='PDN3')throw new Error('not a Paint.NET file');
  const length=start[4]|(start[5]<<8)|(start[6]<<16);
  if(blob.size<7+length){const short=new Error('header cut off');short.needed=7+length;throw short}
  const xml=new DOMParser().parseFromString(await blob.slice(7,7+length).text(),'text/xml');
  const image=xml.querySelector('pdnImage'), png=xml.querySelector('thumb')?.getAttribute('png');
  return {
    width:Number(image?.getAttribute('width'))||null,
    height:Number(image?.getAttribute('height'))||null,
    thumb:png?'data:image/png;base64,'+png:''
  };
}

// Downloads just the start of a stored file.
async function fetchStart(url,bytes){
  const res=await fetch(url,{headers:{Range:`bytes=0-${bytes-1}`}});
  if(!res.ok)throw new Error('download failed');
  return res.blob();
}

function pdnPreview(asset){
  if(!pdnCache.has(asset.storage_key)){
    const job=(async()=>{
      try{return await readPdn(await fetchStart(asset.url,PDN_FIRST_BYTES))}
      catch(err){
        if(!err.needed)throw err;
        return readPdn(await fetchStart(asset.url,err.needed));
      }
    })();
    job.catch(()=>pdnCache.delete(asset.storage_key));   // try again next time
    pdnCache.set(asset.storage_key,job);
  }
  return pdnCache.get(asset.storage_key);
}

// Previews are fetched only when their card is close to the screen.
const pdnObserver=new IntersectionObserver(entries=>entries.forEach(async entry=>{
  if(!entry.isIntersecting)return;
  const box=entry.target;pdnObserver.unobserve(box);
  const card=box.closest('.asset'), asset=assets.find(a=>a.id===card?.dataset.id);
  if(!asset)return;
  try{
    const info=await pdnPreview(asset);
    if(!box.isConnected||!info.thumb)return;
    const img=new Image();img.src=info.thumb;img.alt='';img.draggable=false;
    box.replaceWith(img);
    // files uploaded before this feature have no size saved
    if(info.width&&info.height&&!card.querySelector('.resolution')){
      const size=document.createElement('div');size.className='meta resolution';size.textContent=`${info.width}x${info.height}`;
      card.querySelector('.name-row').nextElementSibling.after(size);
    }
  }catch(err){console.warn('No PDN preview:',asset.name,err)}
}),{rootMargin:'300px'});

function watchPdnPreviews(){
  pdnObserver.disconnect();
  $('assetGrid').querySelectorAll('.pdn-pending').forEach(box=>pdnObserver.observe(box));
}
