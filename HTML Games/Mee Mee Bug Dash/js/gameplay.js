function die(hard){if(reviveHeld){revive();return}plootRun=debugPloot;bomb=0;laser=0;sfx('gameover');count('crashes');crash=!!hard;state='dead';deadAt=performance.now();giveXp(score);keepBest(score)}
function pop(x,y,s){pops.push({x,y,s,t:performance.now()})}
function step(dt){
// low gravity on the Moon; only changes while standing, never mid-jump
if(vy===0)lowG=theme===10;
const jk=lowG?MOON_JUMP/740:1;
if(buffer>0&&coyote>0){vy=740*jk;sfx('jump2');count('jumps');buffer=0;coyote=0;jumped=true}
else if(buffer>0&&power>0&&!used){vy=680*jk;sfx('jump2');count('jumps');buffer=0;used=true;jumped=true}
else if(buffer>0&&springJump){vy=680*jk;sfx('jump2');count('jumps');buffer=0;springJump=false;jumped=true}
power=Math.max(0,power-dt);gold=Math.max(0,gold-dt);
if(bomb>0){bomb-=dt;if(bomb<=0)blast()}
if(laser>0){laser-=dt;beam()}
buffer-=dt;coyote-=dt;
if(!onlyRun&&dist/T>=swap){const next=[0,1,2,3,4,5,6,7,8,9,10].filter(t=>t!==theme&&(t===0||has([,'bath','autumn','forest','wasteland','winter','classic','arcade','city','cyberspace','moon'][t])));if(next.length){prev=theme;theme=next[rnd(0,next.length-1)];mix=0;if(theme===4)foes=foes.filter(e=>e.x-dist<W+16)} // Wasteland: drop enemies not on screen yet
if(theme===5||theme===7||theme===10){ // Moon: fill holes already ahead, they weren't built for low gravity
freeze(Math.floor(dist/T),cols.length,theme===5); // lift the bug if it was down in a pit
for(const i of [Math.floor((dist+PX+BW/2)/T),Math.floor((dist+PX+BW-4)/T)])if((ice[i]||theme===7||theme===10)&&y<cols[i]*T){y=cols[i]*T;vy=0}}
swap+=rnd(80,200)}
mix=Math.min(1,mix+dt/1.2);
ran+=dt;dist+=speed(ran)*dt;score=Math.floor(dist/T)+points;aw.far=Math.max(aw.far||0,score);check('far');
extend(Math.ceil((dist+W)/T)+2);
const py=y;vy-=(lowG?MOON_G:2200)*dt;let ny=y+vy*dt;
if(cols[Math.floor((dist+PX+BW-4)/T)]*T>y+12)return die(true);
const fx=dist+PX+BW-4,fi=Math.floor(fx/T),mx=dist+PX+BW/2,mi=Math.floor(mx/T);
let ground=cols[mi]*T+(slope[mi]?mx-mi*T:0);if(slope[fi])ground=Math.max(ground,cols[fi]*T+fx-fi*T);
if(ground&&ny<=ground){if(y>=ground-(slope[fi]||slope[mi]?24:12)){ny=ground;vy=0;coyote=.08;jumped=false;used=false;springJump=false}else return die(true)}
y=ny;
stepSprings();
stepBricks(py);
if(cols[Math.floor((dist+PX+BW/2)/T)]===0&&y<2*T-6-(Math.sin(performance.now()/350)+1)*3)return die();
const popped=[];
for(const e of foes){if(e.hit)continue;
if(e.pyr){ // CYBERSPACE only, decided as it first comes on screen
if(e.ok===undefined&&e.x-dist-16<W)e.ok=theme===9;
if(e.ok&&stepPyrmo(e,dt)){if(bomb>0)blast();else return die(true)}
continue}
if(e.thorn){ // Forest only: hides underground, pops up when the bug gets close
if(e.ok===undefined&&e.x-dist-32<W)e.ok=theme===3;
if(!e.ok)continue;
if(e.popAt===undefined&&e.x-14-(dist+PX+BW)<Math.max(5*T,speed(ran)*.75)){e.popAt=ran;sfx('thornpop')}
if(e.popAt!==undefined&&ran-e.popAt>.1&&e.x-dist+14>PX+4&&e.x-dist-14<PX+BW-4&&y<e.base+20&&y+BH>e.base){if(bomb>0)blast();else return die(true)}
continue}
if(e.crate){ // Autumn only (theme 2), decided as it first comes on screen
if(e.ok===undefined&&e.x-dist-16<W)e.ok=theme===2;
if(!e.ok)continue;
if(e.x-dist+12>PX&&e.x-dist-12<PX+BW&&y<e.base+32&&y+BH>e.base){
if(vy<0&&y>=e.base+32*.4){e.hit=performance.now();points+=20;sfx('kill2');count('crates');pop(e.x,e.base+32,'+20m');vy=480*jk;jumped=true;coyote=0;used=false;
for(const dir of [-1,1])popped.push({x:e.x+dir*8,min:e.min,max:e.max,base:e.base,y:e.base,dir,hit:0,soap:false,born:ran})}
else if(bomb>0)blast();else return die(true)}
continue}
if(e.born!==undefined&&ran-e.born<.45){ // hopping out of a crate: harmless until it lands
e.x=Math.max(e.min,Math.min(e.max,e.x+e.dir*80*dt));e.y=e.base+Math.sin((ran-e.born)/.45*Math.PI)*40;continue}
// decided once, as it first comes on screen: aliens only on the Moon (10), basic and balloon never there, no balloons in CYBERSPACE (9) or Classic (6)
if(e.ok===undefined&&e.born===undefined&&e.x-dist-AW/2<W)e.ok=e.alien?theme===10:theme!==10&&!(e.air&&(theme===9||theme===6));
if(e.ok===false)continue;
if(e.alien){e.x+=e.dir*45*dt;if(e.x<e.min){e.x=e.min;e.dir=1}if(e.x>e.max){e.x=e.max;e.dir=-1}
e.y=e.base+36+30*Math.sin(ran*2.2+e.min/40)}else{
if(e.air)e.y=e.base+Math.sin(performance.now()/350+e.x)*6;
else{e.y=e.base;
// Soap Nay Nay: decided once, as it first comes on screen, and only in Bathland (theme 1)
if(e.soap===undefined&&e.x-dist-EW/2<W)e.soap=theme===1&&Math.random()<.5;
// dart when it is facing the bug and the bug is close in front of it
const near=e.x-EW/2-(dist+PX+BW);
if(e.goon===undefined&&e.x-dist-EW/2<W)e.goon=theme===8;
if((e.soap||e.goon)&&e.dir<0&&near>0&&near<170){
// line of sight: the bug is level with it, and no higher ground is in between
let sees=y<e.base+EH&&y+BH>e.base;
for(let i=Math.floor((dist+PX+BW)/T);i<=Math.floor(e.x/T);i++)if(cols[i]*T>e.base)sees=false;
if(sees)e.dart=true}
if(e.frozen===undefined&&e.x-dist-EW/2<W)e.frozen=theme===5;
if(e.classic===undefined&&e.x-dist-EW/2<W)e.classic=theme===6;
if(e.cyber===undefined&&e.x-dist-EW/2<W)e.cyber=theme===9;
if(!e.frozen)e.x+=e.dir*(e.dart&&e.dir<0?(e.goon?240:180):e.goon?75:40)*dt;if(e.x<e.min){e.x=e.min;e.dir=1;e.dart=false}if(e.x>e.max){e.x=e.max;e.dir=-1}}}
const ew=e.air?AW:EW,eh=e.air?AH:e.goon||e.alien?28:EH;
const x=e.x-dist;
if(x+ew/2-4>PX&&x-ew/2+4<PX+BW&&y<e.y+eh&&y+BH>e.y){
if(vy<0&&y>=e.y+eh*.4){e.hit=performance.now();stomped(e);const n=e.alien?30:e.air?15:10;points+=n;pop(e.x,e.y+eh,'+'+n+'m');vy=480*jk;jumped=true;coyote=0;used=false}else if(bomb>0)blast();else return die(true)}}
foes=foes.filter(e=>e.x-dist>-60&&e.ok!==false).concat(popped);
coins=coins.filter(c=>{const x=c.x-dist,r=c.v===1?9:13;if(x+r>PX&&x-r<PX+BW&&c.y+r>y&&c.y-r<y+BH){if(c.v===-4){if(!reviveGot){reviveGot=reviveHeld=true;sfx('powerup');pop(c.x,c.y+10,'revive!')}return false}if(c.crate){found.push(c.crate);saveFound();sfx('powerup');pop(c.x,c.y+14,CRATES[c.crate].name+'!');return false}if(c.v===-3){if(bomb>0)blast();laser=8;power=0;gold=0;sfx('powerup');pop(c.x,c.y+10,'cyber beam!');return false}if(c.v===-2){bomb=8;power=0;gold=0;laser=0;sfx('powerup');pop(c.x,c.y+10,'bomb!');return false}if(c.v===-1){if(bomb>0)blast();gold=8;power=0;laser=0;sfx('powerup');pop(c.x,c.y+10,'double coins!');return false}if(!c.v){if(bomb>0)blast();power=8;gold=0;laser=0;sfx('powerup');used=false;pop(c.x,c.y+10,'double jump!');return false}const n=gold>0?c.v*2:c.v;money+=n;sfx('award');pop(c.x,c.y+10,'+'+n);try{localStorage.setItem('meemee-coins',money)}catch(e){}return false}return x>-r&&!(c.v===-4&&reviveGot)})}
