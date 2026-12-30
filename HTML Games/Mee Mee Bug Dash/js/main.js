let last=0,acc=0;
function loop(t){acc+=Math.min(.05,(t-last)/1000||0);last=t;while(acc>=1/120){if(state==='intro'&&(intro+=1/120)>=.65)state='run';if(state==='run')step(1/120);else if(state==='dead'&&!crash&&cols[Math.floor((dist+PX+BW/2)/T)]===0){y=Math.max(theme===10?-OY-60:10,y-(theme===10?400:160)/120);
let l=Math.floor((dist+PX+BW/2)/T),r=l;while(l>0&&cols[l-1]===0)l--;while(cols[r+1]===0)r++;
const c=dist+PX+BW/2,to=Math.max(l*T+BW/2+2,Math.min((r+1)*T-BW/2-2,c))-c;nudge+=Math.max(-3,Math.min(3,to-nudge))}acc-=1/120}musicSync();draw();requestAnimationFrame(loop)}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,250));if(window.visualViewport)visualViewport.addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(size).observe(document.documentElement);size();reset();extend(40);
// wait for the art before the first frame, so nothing gets cached blank
window.gameReady=Promise.all(loading);
window.gameReady.then(()=>requestAnimationFrame(loop));
