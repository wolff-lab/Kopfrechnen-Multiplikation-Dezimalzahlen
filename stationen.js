'use strict';
// Each stage has its own moving foreground. The view and the task are independent.
const stages=[
 ['Der Eisenkäfig','Öffne das Schloss.','schloss'],
 ['Der versperrte Gang','Schiebe die Balken zur Seite.','holz'],
 ['Die verschlossene Tür','Drehe den Schlüssel.','holz'],
 ['Der dunkle Schacht','Klettere die Leiter hinauf.','schritte'],
 ['Das Fallgitter','Setze das Zahnrad in Bewegung.','ketten'],
 ['Die Schlucht','Klappe den Steg über den Abgrund.','holz'],
 ['Der überflutete Tunnel','Öffne die Schleuse.','wasser'],
 ['Die Geheimwand','Verschiebe die Steinblöcke.','ketten'],
 ['Die Wendeltreppe','Steige hinauf ins Tageslicht.','schritte'],
 ['Der Gefängnishof','Öffne das Eisentor.','ketten'],
 ['Die Zugbrücke','Lass die Zugbrücke herunter.','ketten'],
 ['Der Klippenpfad','Folge dem Pfad zum Wasserfall.','schritte'],
 ['Die Wasserfallhöhle','Schlüpfe hinter den Wasserfall.','wasser'],
 ['Das Fluchtboot','Löse das Tau und steig ein.','boot'],
 ['Das Hafentor','Öffne das letzte Tor zur Freiheit.','ketten']
];
const tunnel=document.querySelector('.tunnel'),action=el('action');
const viewFile=n=>n===1?'gang.webp':'ort'+n+'.webp';
function warmUp(n){
 if(n>17)return;
 const img=new Image();img.src=viewFile(n);
}
function part(parent,css,styles={}){
 const node=document.createElement('div');
 node.className=css;
 for(const [key,value] of Object.entries(styles)){
  if(key.startsWith('--'))node.style.setProperty(key,value);
  else node.style[key]=value;
 }
 parent.append(node);return node
}
function gear(parent){
 const c=document.createElement('canvas');c.width=c.height=420;
 c.className='wheel';parent.append(c);
 const g=c.getContext('2d');g.translate(210,210);
 const brass=metal(g,-120,-160,124,159,'46210e c39147 ffe7a4 814019 d49140 59341a');
 g.fillStyle=brass;g.strokeStyle='#251409';g.lineWidth=5;
 for(let i=0;i<20;i++){
  g.rotate(Math.PI/10);
  plate(g,-18,-202,36,51,5,brass,'#462611',4);
  if(i%4===0)plate(g,-15,-145,30,145,3,brass);
 }
 for(const [r,w,col] of [[152,53,'#311708'],[152,45,brass],[171,3,'#fec676'],[136,4,'#6b3610'],[48,38,brass],[60,3,'#ffc980']]){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
 }
 stud(g,0,0,34);
 for(let i=0;i<10;i++){g.rotate(Math.PI/5);stud(g,0,151,9)}
 grain(g,32)
}
function rail(parent,side){
 const p=part(parent,'grille '+side);
 for(let i=0;i<9;i++)part(p,'rod');
 for(let i of [12,35,79])part(p,'brace',{top:i+'%'});
 return p
}
function bridge(draw){
 const base=part(action,'span'+(draw?' draw':''));
 const deck=part(base,'deck');
 for(let i=0;i<14;i++)part(deck,'board',{backgroundPosition:'center '+(i*41%100)+'%'});
 for(let side of ['left','right']){
  part(deck,'rail '+side);
  if(draw)part(base,'chain '+side)
 }
}
function spray(parent,count){
 const fog=part(parent,'spray');
 for(let i=0;i<count;i++){
  const side=i%2;
  part(fog,'drop',{left:(side?100-Math.random()*36:Math.random()*36)+'%',bottom:Math.random()*19+'%',
   animationDelay:-Math.random()*1.5+'s',animationDuration:(.55+Math.random()*.95)+'s',
   '--dx':(side?1:-1)*(3+Math.random()*10)+'vw','--dy':(-7-Math.random()*20)+'vh'})
 }
}
function birds(){
 for(let i=0;i<5;i++){
  let b=part(action,'bird',{top:(15+6*i)+'%',animationDelay:(-i*2.7)+'s',animationDuration:(12+i*2)+'s'});
  part(b,'wing');part(b,'wing')
 }
}
function build(n){
 document.body.dataset.stage=n;
 action.replaceChildren();tunnel.style.backgroundImage='url('+viewFile(n)+')';
 warmUp(n+1);
 if(n>=14)warmUp(17);
 switch(n){
 case 2:
  for(const [i,r] of [-14,16,-7,8].entries()){
   const p=part(action,'beam',{top:(23+i*13)+'%','--angle':r+'deg','--dx':i%2?'120%':'-120%','--turn':i%2?'38deg':'-38deg','--wait':(3-i)*.23+'s',backgroundPosition:'center '+(23*i)+'%'});
   part(p,'nail');part(p,'nail')
  }break;
 case 3:{
  const frame=part(action,'doorway'),door=part(frame,'door');
  const key=part(door,'key');part(key,'bow');part(key,'shaft');break
 }
 case 4:part(action,'glow');break;
 case 5:gear(rail(action,'portcullis'));break;
 case 6:bridge(false);break;
 case 7:{
  const w=part(action,'flood');part(w,'ripples');part(w,'foam');
  const sluice=part(action,'sluice');gear(sluice);break
 }
 case 8:
  for(const side of ['left','right'])part(action,'stone '+side);
  part(action,'seal');break;
 case 9:part(action,'light');break;
 case 10:case 15:
  for(const side of ['left','right'])rail(action,side);
  if(n===15){
   part(action,'horizon');part(action,'wake');spray(action,48);
  }break;
 case 11:bridge(true);break;
 case 12:birds();part(action,'mist');break;
 case 13:
  for(const side of ['left','right']){
   let veil=part(action,'veil '+side);part(veil,'streams');part(veil,'streams fine')
  }
  spray(action,36);break;
 case 14:part(action,'rope');part(action,'rope second');part(action,'boarding');break;
 }
}
