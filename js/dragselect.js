// Drag a box to select. Start on empty space, or hold Shift to start on top of a card.
// Ctrl, Cmd or Shift keeps what was already selected.
let marquee=null;
const DRAG_SLOP=5, SCROLL_EDGE=60;

document.addEventListener('mousedown',e=>{
  if(e.button!==0||!ready||!$('duplicateModal').hidden)return;
  if(e.clientX>=document.documentElement.clientWidth)return;   // the scrollbar
  const t=e.target;
  if(t.closest('button,input,select,a,label,form,header,aside,.tag-menu,.dropzone,.selection-bar,.audio-preview'))return;
  if(t.closest('.asset')&&!e.shiftKey)return;   // plain card drags still move cards to the sidebar
  e.preventDefault();
  const grid=$('assetGrid').getBoundingClientRect();
  // the start point is kept relative to the grid, so it stays put when the page scrolls or shifts
  marquee={x:e.clientX-grid.left,y:e.clientY-grid.top,cx:e.clientX,cy:e.clientY,fromX:e.clientX,fromY:e.clientY,
    add:e.shiftKey||e.ctrlKey||e.metaKey,before:new Set(selected),box:null,frame:0};
});

function updateMarquee(){
  const m=marquee, grid=$('assetGrid').getBoundingClientRect();
  const x=grid.left+m.x, y=grid.top+m.y;
  const left=Math.min(x,m.cx), top=Math.min(y,m.cy), right=Math.max(x,m.cx), bottom=Math.max(y,m.cy);
  Object.assign(m.box.style,{left:left+'px',top:top+'px',width:right-left+'px',height:bottom-top+'px'});
  $('assetGrid').querySelectorAll('.asset').forEach(card=>{
    const r=card.getBoundingClientRect(), id=card.dataset.id;
    const hit=r.left<right&&r.right>left&&r.top<bottom&&r.bottom>top;
    const on=hit||(m.add&&m.before.has(id));
    if(on!==selected.has(id))setSelected(id,on);
  });
}

function autoScroll(){
  if(!marquee)return;
  const y=marquee.cy, over=y<SCROLL_EDGE?y-SCROLL_EDGE:Math.max(0,y-(window.innerHeight-SCROLL_EDGE));
  if(over){window.scrollBy(0,Math.max(-25,Math.min(25,over/3)));updateMarquee()}
  marquee.frame=requestAnimationFrame(autoScroll);
}

document.addEventListener('mousemove',e=>{
  const m=marquee;if(!m)return;
  if(!(e.buttons&1)){endMarquee();return}   // released outside the window
  m.cx=e.clientX;m.cy=e.clientY;
  if(!m.box){
    if(Math.hypot(m.cx-m.fromX,m.cy-m.fromY)<DRAG_SLOP)return;
    m.box=document.createElement('div');m.box.className='marquee';document.body.append(m.box);
    document.body.classList.add('selecting');closeTagMenu();
    if(!m.add){   // a fresh box replaces the old selection, including hidden cards
      selected.clear();
      $('assetGrid').querySelectorAll('.asset').forEach(c=>{c.classList.remove('selected');c.querySelector('.asset-check').checked=false});
      renderSelection();
    }
    m.frame=requestAnimationFrame(autoScroll);
  }
  updateMarquee();
});
window.addEventListener('scroll',()=>{if(marquee?.box)updateMarquee()});

function endMarquee(){
  const m=marquee;if(!m)return;
  marquee=null;
  if(!m.box)return;   // it was just a click
  cancelAnimationFrame(m.frame);m.box.remove();document.body.classList.remove('selecting');
  // stop the release from also counting as a click on a card
  const swallow=e=>{e.stopPropagation();e.preventDefault()};
  window.addEventListener('click',swallow,true);
  setTimeout(()=>window.removeEventListener('click',swallow,true),0);
}
document.addEventListener('mouseup',endMarquee);
window.addEventListener('blur',endMarquee);

// Escape during a drag puts the old selection back.
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!marquee?.box)return;
  e.stopPropagation();
  const before=marquee.before;endMarquee();
  selected.clear();before.forEach(id=>selected.add(id));render();
},true);
