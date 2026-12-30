// ---- Save files (.dash) ----
const SAVE_KEYS=['meemee','meemee-coins','meemee-shards','meemee-skin','meemee-awards-v2','meemee-volume','meemee-music','meemee-found','meemee-xp','meemee-areas','meemee-start','meemee-only','meemee-area-best','meemee-ui'];
let pending=null,saveMsg='',importing=false,downInSettings=false;
// also keep the best score and counters if the page is closed mid-run
function saveRun(){if(importing)return;saveAw();saveFound();try{keepBest(score||0);
if(state==='run')localStorage.setItem('meemee-xp',xp+score)}catch(e){}} // xp itself is left alone, so dying later can't count this run twice
addEventListener('pagehide',saveRun);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveRun()});
function exportSave(){try{saveAw();saveFound();const data={};for(const k of SAVE_KEYS){const v=localStorage.getItem(k);if(v!==null)data[k]=v}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:'meemee-bug-dash',version:1,data})],{type:'application/octet-stream'}));a.download='MeeMeeBugDash.dash';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);saveMsg='Save exported'}catch(e){saveMsg='Export failed'}}
function readSave(text){const s=JSON.parse(text);if(!s||s.game!=='meemee-bug-dash'||!s.data)throw 0;
for(const [k,v] of Object.entries(s.data)){if(!SAVE_KEYS.includes(k)||typeof v!=='string')throw 0;
if(k!=='meemee-skin'){const n=JSON.parse(v);if(n===null)throw 0;
if(k==='meemee-shards'||k==='meemee-awards-v2'||k==='meemee-area-best'){if(typeof n!=='object'||(k==='meemee-awards-v2'&&!n.done))throw 0}
else if(k==='meemee-found'||k==='meemee-areas'){if(!Array.isArray(n))throw 0}else if(typeof n!=='number'||!(n>=0))throw 0}}
return s.data}
const picker=document.createElement('input');picker.type='file';
picker.onchange=()=>{const f=picker.files[0];picker.value='';if(!f)return;f.text().then(t=>{pending=readSave(t);saveMsg='Tap Confirm to replace your save'}).catch(()=>{pending=null;saveMsg='Not a valid .dash save'})};
function applySave(){try{importing=true;for(const k of SAVE_KEYS){if(k in pending)localStorage.setItem(k,pending[k]);else localStorage.removeItem(k)}location.reload()}catch(e){importing=false;saveMsg='Import failed'}}
// file dialogs need a finished tap, so these act on pointerup
cv.addEventListener('pointerdown',()=>{downInSettings=state==='settings'},true);
cv.addEventListener('pointerup',e=>{if(!downInSettings||state!=='settings')return;const p={x:ux(e),y:py(e)};
if(hit(p,UI.exp()))exportSave();else if(hit(p,UI.imp())){if(pending)applySave();else picker.click()}});
function settingsMenu(){box(W/2-220,10,440,340,'#123a82');label('Settings',W/2,46,22,'#fff','center');
const L=W/2-105,R=W/2+105;
for(const [name,v,y] of [['Music',musicVol,84],['Sound effects',vol,140]]){label(name+' '+Math.round(v*100)+'%',L,y,14,'#d5ecff','center',180);
box(L-80,y+14,160,12,'#0b2559');if(v)rr(L-75,y+19,150*v,2,0,'#5cf08a');box(L-92+160*v,y+8,24,24,'#2f7ee0','#ffd83d')}
label('UI size',L,200,14,'#d5ecff','center');
UI_SIZES.forEach(([n,v],i)=>{const r=UI['ui'+i](),on=uiScale===v;box(...r,on?'#2c8a45':'#2f7ee0',on?'#5cf08a':undefined);label(n,r[0]+r[2]/2,r[1]+21,11,'#fff','center',r[2]-10)});
label('Save file',R,84,14,'#d5ecff','center');
for(const [r,l] of [[UI.exp(),'Export save'],[UI.imp(),pending?'Confirm import':'Import save']]){box(...r,pending&&l[0]==='C'?'#2c8a45':'#2f7ee0');label(l,r[0]+r[2]/2,r[1]+21,13,'#fff','center',r[2]-16)}
if(saveMsg)label(saveMsg,R,184,11,'#ffe14a','center',190);
const r=UI.sback();box(...r,'#2f7ee0');label('Back',r[0]+r[2]/2,r[1]+21,16,'#fff','center')}
function gear(){const r=UI.settings();box(...r,'#2f7ee0');label('Settings',r[0]+r[2]/2,r[1]+22,14,'#fff','center',r[2]-12)}
