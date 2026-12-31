const $=id=>document.getElementById(id);
function category(file,preferred='misc'){
  const ext=(file.name.split('.').pop()||'').toLowerCase();
  for(const [k,arr] of Object.entries(groups))if(arr.includes(ext))return k;
  return preferred;
}
function fmtSize(n){if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';if(n<1073741824)return (n/1048576).toFixed(1)+' MB';return (n/1073741824).toFixed(2)+' GB'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

// What the browser can preview, judged by the file name.
function kind(name){
  const ext=(name.split('.').pop()||'').toLowerCase();
  if(['png','jpg','jpeg','gif','webp','bmp','svg','avif','ico'].includes(ext))return 'image';
  if(['mp4','webm'].includes(ext))return 'video';
  if(['wav','mp3','ogg','flac','m4a'].includes(ext))return 'audio';
  if(ext==='pdn')return 'pdn';
  return '';
}
