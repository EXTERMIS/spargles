let OY=0;
function size(){const d=devicePixelRatio||1,w=innerWidth,h=innerHeight;if(!w||!h)return;cv.style.width=w+'px';cv.style.height=h+'px';S=Math.min(w/460,h/360);W=w/S;H=360;OY=(h/S-H)/2;cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(S*d,0,0,S*d,0,OY*S*d);g.imageSmoothingEnabled=false}
const UI_SIZES=[['Small',.7],['Medium',.85],['Large',1]];
let uiScale=1;try{const v=+localStorage.getItem('meemee-ui');if(UI_SIZES.some(o=>o[1]===v))uiScale=v}catch(e){}
function setUiScale(v){uiScale=v;try{localStorage.setItem('meemee-ui',v)}catch(e){}}
function scaleAt(ax,ay){g.translate(ax,ay);g.scale(uiScale,uiScale);g.translate(-ax,-ay)}
const ux=e=>(e.offsetX/S-W/2)/uiScale+W/2,py=e=>(e.offsetY/S-OY-H/2)/uiScale+H/2;
