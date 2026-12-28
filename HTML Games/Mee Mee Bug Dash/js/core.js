const cv=document.getElementById('c'),g=cv.getContext('2d');
new FontFace('RasterForge','url(assets/fonts/RasterForge.ttf)').load().then(x=>document.fonts.add(x)).catch(()=>{});
const load=s=>{const i=new Image();i.src=s;return i};
const bug=load('assets/images/bug.png'),grass=load('assets/images/grass.png'),dirt=load('assets/images/dirt.png');
const waterTop=load('assets/images/water-top.png'),water=load('assets/images/water.png');
const small=load('assets/images/coin-small.png'),big=load('assets/images/coin-big.png');
let money=0,coins=[],jumped=false;
