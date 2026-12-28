function press(p){if(state==='run'){buffer=.12;return}
if(state==='dead'){if(opened||found.length){if(opened&&performance.now()-opened.t>1100&&(!p||hit(p,UI.kback()))){opened=null;lootAt=performance.now();sfx('clickmenu')}return}if(performance.now()-lootAt<500)return}if(state==='intro'||(state==='dead'&&performance.now()-deadAt<(crash?1100:500)))return;
const buttons={start:['play','shop','skins','awards','rank','settings','areas'],areas:['aback'],rank:['rback'],awards:['back'],skins:['kback'],shop:['kback'],settings:['sback','exp','imp','ui0','ui1','ui2'],dead:['retry','menu']}[state];
if(p&&buttons.some(n=>hit(p,UI[n]())))sfx('clickmenu');
if(state==='rank'){if(!p||hit(p,UI.rback()))state='start';return}
if(state==='awards'){if(!p||hit(p,UI.back()))state='start';return}
if(state==='shop'){if(opened){if(performance.now()-opened.t>1100&&(!p||hit(p,UI.kback())))opened=null}
else if(!p||hit(p,UI.kback()))state='start';return}
if(state==='skins'){if(!p||hit(p,UI.kback()))state='start';return}
if(state==='settings'){if(p){UI_SIZES.forEach(([,v],i)=>{if(hit(p,UI['ui'+i]()))setUiScale(v)});
}
if(!p||hit(p,UI.sback())){state='start';pending=null;saveMsg=''}return}
if(state==='areas'){if(!p||hit(p,UI.aback())){state='start';buying=-1}return}
if(state==='start'){if(p){if(hit(p,UI.areas())){state='areas';buying=-1;ax=0;ascroll(AREA_ORDER.indexOf(areaStart())*GAP+CW/2-VW/2);return}if(hit(p,UI.settings())){state='settings';return}if(hit(p,UI.awards())){state='awards';scroll=0;return}if(hit(p,UI.skins())){state='skins';kx=0;kscroll(skin*GAP+CW/2-VW/2);return}if(hit(p,UI.shop())){state='shop';opened=null;shopY=0;openOdds.clear();return}if(hit(p,UI.rank())){state='rank';rx=0;rscroll((rankOf(xp)-1)*GAP+CW/2-VW/2);return}if(!hit(p,UI.play()))return}}
else{if(p&&hit(p,UI.menu())){reset();extend(40);state='start';return}if(p&&!hit(p,UI.retry()))return;reset();extend(40)}
plootRun=debugPloot||Math.random()<PLOOT_CHANCE;
intro=0;state='intro';sfx('gamestart')}
function box(x,y,w,h,fill,edge){x=Math.round(x);g.fillStyle='#0b2559';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle=edge||'#7fd0ff';g.fillRect(x,y,w,h);g.fillStyle=fill||'#1c56b8';g.fillRect(x+5,y+5,w-10,h-10)}
