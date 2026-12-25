'use strict';
let phase,mode='play',q,errors=0,muted=false,started=false,timer,storyTimer;
const state={level:2,streak:0},trial={level:2,streak:0};
const score=el('score'),sfx=el('foley'),modal=el('dialog');
const play=audio=>audio.play().catch(()=>{});
function audioStart(){started=true;if(!muted)play(score)}
function show(p){
 phase=p;
 clearTimeout(timer);clearTimeout(storyTimer);
 document.body.dataset.phase=p;
 for(const id of ['start','quiz','intro','end'])el(id).hidden=id!==p;
 el('status').hidden=p!=='quiz';
 el('home').hidden=p==='start';
 el('test').hidden=p!=='start';
 if(p!=='escape'){sfx.pause();sfx.currentTime=0}
}
function start(){
 if(modal.open)modal.close();
 mode='play';audioStart();show('intro');
 if(reduced.matches){puzzle();return}
 el('story').textContent='Du wurdest entführt. Rund um die Festung siehst du nur das Meer.';
 storyTimer=setTimeout(()=>{
  el('story').textContent='Unten am Steg liegt ein Boot. Doch zuerst musst du aus dem Käfig entkommen.';
  el('story').animate([{opacity:0},{opacity:1}],{duration:500})
 },3900);
 timer=setTimeout(puzzle,8700);
}
function puzzle(){
 show('quiz');
 let level=mode==='play'?state.level:(Number(el('level').value)||trial.level);
 el('status').textContent=mode==='play'?'Der Eisenkäfig':'Test · Stufe '+level;
 const previous=q?.task;
 do{q=question(level)}while(q.task===previous);
 errors=0;
 el('task').textContent=q.task+' = ?';
 el('hint').textContent='';
 el('answers').replaceChildren();
 for(const option of q.options){
  let b=document.createElement('button');b.textContent=option;
  b.onclick=()=>{
   if(phase!=='quiz'||b.disabled)return;
   if(option!==q.answer){
    b.disabled=true;el('hint').textContent=q.tips[errors++];return
   }
   if(mode==='play')advance(state,errors);
   else if(el('level').value==='0')advance(trial,errors);
   escapeScene()
  };
  el('answers').append(b)
 }
}
function finishEscape(){
 if(phase!=='escape')return;
 show('end');
 el('end').querySelector('h2').focus({preventScroll:true});
}
document.querySelector('.tunnel').addEventListener('animationend',event=>{
 if(event.animationName==='walk'&&!reduced.matches)finishEscape()
});
function escapeScene(){
 show('escape');
 sfx.currentTime=0;if(!muted)play(sfx);
 el('solution').textContent=mode==='preview'?'Fluchtsequenz beendet':q.task+' = '+q.answer;
 el('again').textContent=mode==='preview'?'Noch einmal ansehen':'Neue Aufgabe';
 // Fallback for suppressed animations. Normally the camera signals arrival.
 timer=setTimeout(finishEscape,reduced.matches?800:6900)
}
function home(){show('start');score.pause();score.currentTime=0;started=false}
function openDialog(test){
 el('details').hidden=test;el('controls').hidden=!test;
 modal.setAttribute('aria-labelledby',test?'testTitle':'heading');modal.showModal()
}
el('test').onclick=()=>openDialog(true);
el('guide').onclick=()=>openDialog(false);
el('close').onclick=()=>modal.close();
el('go').onclick=el('begin').onclick=start;
el('skip').onclick=puzzle;
el('home').onclick=el('back').onclick=home;
el('try').onclick=()=>{modal.close();mode='test';audioStart();puzzle()};
el('preview').onclick=()=>{
 modal.close();mode='preview';audioStart();show('quiz');
 el('quiz').hidden=el('status').hidden=true;
 timer=setTimeout(escapeScene,850)
};
el('again').onclick=()=>mode==='preview'?el('preview').onclick():puzzle();
el('sound').onclick=()=>{
 muted=!muted;
 el('sound').setAttribute('aria-label',muted?'Ton einschalten':'Ton ausschalten');
 el('waves').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M15 8q4 4 0 8m3-11q7 7 0 14');
 if(muted){score.pause();sfx.pause()}else if(started)play(score)
};
el('full').hidden=!document.fullscreenEnabled;
el('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{el('full').hidden=true}
};
document.onfullscreenchange=()=>el('full').setAttribute('aria-label',document.fullscreenElement?'Vollbild beenden':'Vollbild');
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){score.pause();sfx.pause()}else if(started&&!muted)play(score)
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.repeat)return;
 if(e.key==='Escape')home();
 if(phase==='quiz'&&!el('quiz').hidden&&/^[1-4]$/.test(e.key))el('answers').children[Number(e.key)-1].click()
});
show('start');
