const SAVE_KEYS=['meemee','meemee-coins','meemee-shards','meemee-skin','meemee-awards-v2','meemee-volume','meemee-music','meemee-ui','meemee-found','meemee-xp','meemee-areas','meemee-start'];
let pending=null,saveMsg='',importing=false,downInSettings=false;
function saveRun(){if(importing)return;saveAw();saveFound();try{localStorage.setItem('meemee',Math.max(best,score||0));
if(state==='run')localStorage.setItem('meemee-xp',xp+score)}catch(e){}}
addEventListener('pagehide',saveRun);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveRun()});
function exportSave(){try{saveAw();saveFound();const data={};for(const k of SAVE_KEYS){const v=localStorage.getItem(k);if(v!==null)data[k]=v}Object.assign(data,{'meemee-volume':String(vol),'meemee-music':String(musicVol),'meemee-ui':String(uiScale)});
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:'meemee-bug-dash',version:1,data})],{type:'application/octet-stream'}));a.download='MeeMeeBugDash.dash';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);saveMsg='Save exported'}catch(e){saveMsg='Export failed'}}
function readSave(text){const s=JSON.parse(text);if(!s||s.game!=='meemee-bug-dash'||!s.data)throw 0;
for(const [k,v] of Object.entries(s.data)){if(!SAVE_KEYS.includes(k)||typeof v!=='string')throw 0;
if(k!=='meemee-skin'){const n=JSON.parse(v);if(n===null)throw 0;
if(k==='meemee-shards'||k==='meemee-awards-v2'){if(typeof n!=='object'||(k==='meemee-awards-v2'&&!n.done))throw 0}
else if(k==='meemee-found'||k==='meemee-areas'){if(!Array.isArray(n))throw 0}else if(typeof n!=='number'||!(n>=0))throw 0}}
return s.data}
const picker=document.createElement('input');picker.type='file';
picker.onchange=()=>{const f=picker.files[0];picker.value='';if(!f)return;f.text().then(t=>{pending=readSave(t);saveMsg='Tap Confirm to replace your save'}).catch(()=>{pending=null;saveMsg='Not a valid .dash save'})};
function applySave(){try{importing=true;for(const k of SAVE_KEYS){if(k in pending)localStorage.setItem(k,pending[k]);else if(k!=='meemee-ui')localStorage.removeItem(k)}location.reload()}catch(e){importing=false;saveMsg='Import failed'}}
cv.addEventListener('pointerdown',()=>{downInSettings=state==='settings'},true);
cv.addEventListener('pointerup',e=>{if(!downInSettings||state!=='settings')return;const p={x:ux(e),y:py(e)};
if(hit(p,UI.exp()))exportSave();else if(hit(p,UI.imp())){if(pending)applySave();else picker.click()}});
function settingsMenu(){box(W/2-150,10,300,310,'#123a82');label('Settings',W/2,42,22,'#fff','center');
for(const [name,v,y] of [['Music',musicVol,64],['Sound effects',vol,112]]){label(name+' '+Math.round(v*100)+'%',W/2,y,15,'#d5ecff','center');
box(W/2-100,y+14,200,12,'#0b2559');if(v)rr(W/2-95,y+19,190*v,2,0,'#5cf08a');box(W/2-112+200*v,y+8,24,24,'#2f7ee0','#ffd83d')}
for(const [r,l] of [[UI.exp(),'Export save'],[UI.imp(),pending?'Confirm import':'Import save']]){box(...r,pending&&l[0]==='C'?'#2c8a45':'#2f7ee0');label(l,r[0]+r[2]/2,r[1]+22,13,'#fff','center',r[2]-16)}
label('UI size',W/2,162,13,'#d5ecff','center');
UI_SIZES.forEach(([n,v],i)=>{const r=UI['ui'+i](),on=uiScale===v;box(...r,on?'#2c8a45':'#2f7ee0',on?'#5cf08a':undefined);label(n,r[0]+r[2]/2,r[1]+19,12,'#fff','center',r[2]-12)});
if(saveMsg)label(saveMsg,W/2,310,11,'#ffe14a','center',270);
const r=UI.sback();box(...r,'#2f7ee0');label('Back',r[0]+r[2]/2,r[1]+22,16,'#fff','center')}
function gear(){const r=UI.settings();box(...r,'#2f7ee0');label('Settings',r[0]+r[2]/2,r[1]+22,14,'#fff','center',r[2]-12)}
