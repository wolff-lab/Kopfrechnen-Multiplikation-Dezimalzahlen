'use strict';
// Each factor is an integer followed by an explicit decimal scale.
function format(n,d){
 const v=String(n).padStart(d+1,'0');
 return d?(v.slice(0,-d)+','+v.slice(-d)).replace(/0+$/,'').replace(/,$/,''):v
}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function question(level){
 let [a,b,x,y]=[
  [pick([12,14,16,18,24,32,35,45,62,75]),pick([2,3,4,5,6,8]),1,0],
  [pick([12,14,16,18,21,24,25,32,36,42,45]),pick([2,3,4,5,6,7,8,9]),1,1],
  [pick([125,135,145,215,225,235,315,425]),pick([2,3,4,5,6,8]),2,1],
  [pick([2,3,4,5,6,7,8,9]),pick([3,5,6,7,8,9,12,15,25]),2,1],
  [pick([125,225,325,135,245,155,375]),pick([12,14,16,24,125,124]),2,0]
 ][level-1];
 if(level===5)y=b>=100?2:1;
 const n=a*b,d=x+y,answer=format(n,d);
 const options=[answer,format(n,d-1),format(n,d+1),format(n+pick([a,b]),d)];
 for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
 const task=format(a,x)+' · '+format(b,y);
 const tips=[
  'Rechne zuerst '+a+' · '+b+' ohne Komma. '+(d===1?'Setze das Komma eine Stelle von rechts.':'Zähle die Nachkommastellen beider Zahlen.'),
  a+' · '+b+' = '+n+'. Verschiebe das Komma von rechts um '+d+(d===1?' Stelle':' Stellen')+' nach links. Ergänze links Nullen, falls nötig.',
  task+' = '+answer+'. Wähle dieses Ergebnis, um das Schloss zu öffnen.'
 ];
 return {task,answer,tips,options}
}
function advance(state,errors){
 if(errors>=2)state.level=Math.max(1,state.level-1);
 state.streak=errors?0:state.streak+1;
 if(state.streak===2){state.level=Math.min(5,state.level+1);state.streak=0}
}
