cv.addEventListener('pointerdown',e=>{e.preventDefault();const p={x:ux(e),y:py(e)},inSkins=state==='skins',inRank=state==='rank',inAreas=state==='areas',inShop=state==='shop'&&!opened;press(p);
if(inShop&&state==='shop'&&p.y>=SHOP_TOP&&p.y<=SHOP_TOP+SHOP_H&&Math.abs(p.x-W/2)<=206){sdrag={x:p.x,y:p.y,last:p.y,moved:false};cv.setPointerCapture(e.pointerId)}
if(inSkins&&state==='skins'&&p.y>=64&&p.y<=290&&Math.abs(p.x-W/2)<=VW/2){kdrag={x:p.x,last:p.x,y:p.y,moved:false};cv.setPointerCapture(e.pointerId)}
if(inAreas&&state==='areas'&&p.y>=82&&p.y<=280&&Math.abs(p.x-W/2)<=VW/2){kdrag={x:p.x,last:p.x,y:p.y,moved:false,areas:true};cv.setPointerCapture(e.pointerId)}
if(inRank&&state==='rank'&&p.y>=94&&p.y<=290&&Math.abs(p.x-W/2)<=VW/2){kdrag={x:p.x,last:p.x,y:p.y,moved:false,rank:true};cv.setPointerCapture(e.pointerId)}
const which=hit(p,[W/2-125,68,250,34])?'music':hit(p,[W/2-125,116,250,34])?'sfx':null;if(state==='settings'&&which){sliding=which;slide(p.x);cv.setPointerCapture(e.pointerId)}if(state==='awards'){drag=py(e);cv.setPointerCapture(e.pointerId)}});
let bdrag=null;
const BARS={skins:()=>[kmax,kscroll,()=>kx],rank:()=>[rmax,rscroll,()=>rx],areas:()=>[amax,ascroll,()=>ax]};
function barMove(px){const [max,scroll,pos]=BARS[bdrag](),t=VW*VW/(max()+VW);scroll((px-(W/2-VW/2)-t/2)/(VW-t)*max()-pos())}
function shopBarMove(y){const max=shopMax(),t=SHOP_H*SHOP_H/(SHOP_H+max);shopScroll((y-SHOP_TOP-t/2)/(SHOP_H-t)*max-shopY)}
function awardBarMove(y){const t=listH()*listH()/(AWARDS.length*80);scrollBy((y-62-t/2)/(listH()-t)*maxScroll()-scroll)}
cv.addEventListener('pointerdown',e=>{const x=ux(e),y=py(e);
if(state==='shop'&&!opened&&shopMax()&&x>=W/2+192&&x<=W/2+224&&y>=SHOP_TOP-8&&y<=SHOP_TOP+SHOP_H+8){bdrag='shop';sdrag=null;cv.setPointerCapture(e.pointerId);shopBarMove(y);return}
if(state==='awards'&&maxScroll()&&x>=W/2+174&&x<=W/2+208&&y>=54&&y<=70+listH()){bdrag='awards';drag=null;cv.setPointerCapture(e.pointerId);awardBarMove(y);return}
if(BARS[state]&&y>=272&&y<=298&&Math.abs(x-W/2)<=VW/2+8){bdrag=state;kdrag=null;cv.setPointerCapture(e.pointerId);barMove(x)}});
cv.addEventListener('pointermove',e=>{if(bdrag&&bdrag===state){if(state==='shop'){if(!opened)shopBarMove(py(e))}else if(state==='awards')awardBarMove(py(e));else barMove(ux(e))}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>bdrag=null);
cv.addEventListener('pointermove',e=>{if(kdrag){const x=ux(e);if(Math.abs(x-kdrag.x)>6)kdrag.moved=true;if(kdrag.moved)(kdrag.rank?rscroll:kdrag.areas?ascroll:kscroll)(kdrag.last-x);kdrag.last=x}if(sliding)slide(ux(e));if(drag!==null&&state==='awards'){scrollBy(drag-py(e));drag=py(e)}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(kdrag&&e.type==='pointerup'&&!kdrag.moved&&state==='skins'){const i=SKINS.findIndex((s,i)=>hit(kdrag,card(i)));if(i>=0)chooseSkin(i)}if(kdrag&&e.type==='pointerup'&&!kdrag.moved&&state==='areas'){const i=AREAS.findIndex((a,i)=>hit(kdrag,areaCard(i)));if(i>=0)areaTap(i)}kdrag=null;drag=null;if(sliding){if(sliding==='sfx')sfx('award');sliding=false}});
addEventListener('keydown',e=>{if(state==='areas'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))ascroll(e.code==='ArrowRight'?GAP:-GAP);
if(state==='rank'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))rscroll(e.code==='ArrowRight'?GAP:-GAP);
if(state==='skins'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))kscroll(e.code==='ArrowRight'?GAP:-GAP);
if(state==='settings'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))setVol(vol+(e.code==='ArrowRight'?.1:-.1))});
cv.addEventListener('wheel',e=>{if(state==='areas'){e.preventDefault();ascroll((e.deltaX||e.deltaY)/S)}if(state==='rank'){e.preventDefault();rscroll((e.deltaX||e.deltaY)/S)}if(state==='skins'){e.preventDefault();kscroll((e.deltaX||e.deltaY)/S)}if(state==='awards'){e.preventDefault();scrollBy(e.deltaY/S)}},{passive:false});
addEventListener('keydown',e=>{if(state==='awards'&&(e.code==='ArrowDown'||e.code==='ArrowUp')){e.preventDefault();scrollBy(e.code==='ArrowDown'?40:-40)}});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'&&state!=='awards'&&state!=='shop'){e.preventDefault();if(!e.repeat)press()}});
let crash=false;
