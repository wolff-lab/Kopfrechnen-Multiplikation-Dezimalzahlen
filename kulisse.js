'use strict';
const el=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function metal(c,x,y,u,v,colors){
 const g=c.createLinearGradient(x,y,u,v);
 colors.split(' ').forEach((col,i,a)=>g.addColorStop(i/(a.length-1),'#'+col));
 return g;
}
function grain(c,amount){
 const im=c.getImageData(0,0,c.canvas.width,c.canvas.height),p=im.data;
 for(let i=0;i<p.length;i+=4){
  if(!p[i+3])continue;
  const n=amount*(Math.random()+Math.random()-1);
  p[i]+=n;p[i+1]+=n;p[i+2]+=n;
 }
 c.putImageData(im,0,0);
}
function logo(){
 const c=el('title').getContext('2d');
 c.font='bold 360px Georgia, "Times New Roman",serif';
 c.textAlign='center';
 c.lineJoin='round';
 const letters=[...'ESCAPE'],w=letters.map(l=>c.measureText(l).width),gap=(1640-w.reduce((a,b)=>a+b))/5;
 let x=50;
 for(let i=0;i<6;i++){
  const l=letters[i],a=x+w[i]/2;
  for(let d=11;d>=0;d-=1){
   c.fillStyle=d?'#713a0b':metal(c,0,40,0,292,'fffad5 ffe9a6 e9b658 fff1b6 f1c06c b46a18 ffe59e');
   c.lineWidth=4;c.strokeStyle=d?'#4b290f':'#fff0bb';
   c.strokeText(l,a,286+d);c.fillText(l,a,286+d)
  }
  x+=w[i]+gap
 }
 grain(c,40);
}
const steel='03070b 6f7776 35434a 141e22 070e13 192224 645441 070a0c';
const gold='713e0e c18b3b ffdfa2 cb923e 986221 67330c';
function plate(c,x,y,w,h,r,fill,border='#060609',line=3){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
 c.lineWidth=line;c.strokeStyle=border;c.stroke();
}
function stud(c,x,y,r){
 const g=c.createRadialGradient(x-r*.4,y-r*.6,0,x,y,r);
 g.addColorStop(0,'#fff2bb');g.addColorStop(.28,'#997143');g.addColorStop(.8,'#412f1e');g.addColorStop(1,'#0e1114');
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function padlock(){
 const l=el('loop').getContext('2d'),c=el('brass').getContext('2d');
 l.beginPath();l.moveTo(81,246);l.lineTo(81,142);l.arc(180,142,99,Math.PI,0);l.lineTo(279,200);
 for(let i=0;i<3;i++){
  l.lineWidth=[54,45,33][i];l.strokeStyle=i===0?'#0c0907':metal(l,48,70,315,200,i===1?'997248 fffff1 322513 ecd591 110c09':'2a1609 bf8948 ffedb6 b08049 261c0f 96633b ffe4a9 422e17');l.stroke()
 }
 plate(c,32,175,296,220,36,metal(c,32,180,314,379,gold));
 plate(c,38,172,284,207,30,metal(c,46,170,295,390,'fff7ad da9b47 89541c e8ac51 ffeb9e 9c6626'),'#502802',4);
 plate(c,49,183,262,185,24,metal(c,72,177,260,355,'8e531f f4cb75 d49641 b57526 643c12'),'#734018',4);
 plate(c,59,193,242,165,18,metal(c,66,182,251,349,'d49238 ffdf8c c38634 9e621f'),'#ffde87',2);
 for(const x of [78,282])for(const y of [212,338])stud(c,x,y,10);
 for(const [r,color] of [[74,'#673607'],[70,'#ffe9a7'],[66,'#955718'],[60,'#4e290b'],[57,metal(c,144,236,205,344,gold)]]){
  c.beginPath();c.arc(180,275,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 c.beginPath();c.arc(180,258,23,2,Math.PI*2+1.14);c.lineTo(198,319);c.lineTo(162,319);c.closePath();c.lineWidth=4;c.strokeStyle='#ffdc8a';c.stroke();c.fillStyle='#150e09';c.fill();
 grain(c,48);grain(l,35)
}
function cage(){
 const a=el('iron'),d=Math.min(devicePixelRatio,1.8),W=a.width=Math.floor(innerWidth*d),H=a.height=Math.floor(innerHeight*d),c=a.getContext('2d');
 const bars=2*Math.max(2,Math.round(W/H*3))+1,step=W/bars,b=step*.21;
 for(let i=0;i<bars+1;i++){
  let x=step*i;
  plate(c,x-b/2,-4,b,H+10,1,metal(c,x-b/2,0,x+b/2,0,steel));
 }
 for(const center of [.09,.34,.92]){
  const h=H*(center===.34?.069:.052),top=H*center-h*.5;
  plate(c,-5,top,W+10,h,2,metal(c,0,top,0,top+h,'937656 35414a 1a272d 0e161b 151d20 423829 000406'));
  for(let i=0;i<=bars;i++)stud(c,step*i,center*H,h*.21);
 }
 grain(c,33)
}
const particles=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
const dust=el('dust'),ctx=dust.getContext('2d');
let last=0;
function animate(t){
 if(t-last>32){
  last=t;
  const W=dust.width,H=dust.height;
  ctx.clearRect(0,0,W,H);
  for(const [x,y,z,s] of particles){
   const f=(y+t*(.000021+z*.000032))%1;
   ctx.fillStyle='rgba(255,195,102,'+Math.sin(f*Math.PI)*(.38+.33*Math.sin(s*90+t*.002))+')';
   ctx.beginPath();ctx.arc((W*x+f*97+14*Math.sin(t*.001+s*30))%W,H*(1-f),.45+z*1.35,0,7);ctx.fill()
  }
 }
 if(!reduced.matches)requestAnimationFrame(animate)
}
function fit(){dust.width=innerWidth;dust.height=innerHeight;cage()}
logo();padlock();fit();animate(0);
let resizeTimer;
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(fit,90)});
