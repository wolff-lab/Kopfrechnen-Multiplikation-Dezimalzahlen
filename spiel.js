'use strict';
let phase,mode='play',q,errors=0,muted=false,started=false,timer,storyTimer,stage=1;
let first=0,misses=0,stageMisses=0,seen=new Set(),movingOn=false;
const state={level:2,streak:0},trial={level:2,streak:0};
const score=el('score'),sfx=el('foley'),modal=el('dialog');
const play=audio=>audio.play().catch(()=>{});
const song=new Audio('sieg.mp3'),engine=new Audio('boot.mp3');
const sounds=[score,sfx,song,engine];
function stop(audio){audio.pause();audio.currentTime=0}
function audioStart(){
 started=true;stop(song);stop(engine);
 if(!muted)play(score)
}
function cue(n){
 sfx.src=stages[n-1][2]+'.mp3';
 sfx.load();
 if(n===15){song.load();engine.load()}
}
function show(p){
 phase=p;
 clearTimeout(timer);clearTimeout(storyTimer);
 document.body.dataset.phase=p;
 for(const id of ['start','quiz','intro','end'])el(id).hidden=id!==p;
 el('status').hidden=p!=='quiz';
 el('home').hidden=p==='start'||p==='end';
 el('test').hidden=p!=='start';
 if(p!=='escape')stop(sfx)
}
function start(){
 if(modal.open)modal.close();
 mode='play';stage=1;seen.clear();first=misses=0;
 Object.assign(state,{level:2,streak:0});
 audioStart();show('intro');
 if(reduced.matches){puzzle();return}
 el('story').textContent='Du wurdest entführt. Rund um die Festung siehst du nur das Meer.';
 storyTimer=setTimeout(()=>{
  el('story').textContent='Unten am Steg liegt ein Boot. Doch zuerst musst du aus dem Käfig entkommen.';
  el('story').animate([{opacity:0},{opacity:1}],{duration:500})
 },3900);
 timer=setTimeout(puzzle,8700);
}
function puzzle(){
 movingOn=false;
 stageMisses=0;
 build(stage);cue(stage);show('quiz');
 newQuestion()
}
function newQuestion(){
 // Replace only the exercise. Keep the current obstacle, scene and sound.

 const level=mode==='play'?state.level:(Number(el('level').value)||trial.level);
 el('name').textContent=stages[stage-1][0];
 el('count').textContent=(mode==='play'?'Station ':'Test · ')+stage+' / 15'+(mode==='play'?'':' · Stufe '+level);
 el('mission').textContent=stages[stage-1][1];
 if(mode==='preview'){
  el('quiz').hidden=el('status').hidden=true;
  timer=setTimeout(escapeScene,850);return
 }
 const previous=q?.task;
 do{q=question(level)}while(q.task===previous||seen.has(q.task));
 if(mode==='play'){
  seen.add(q.task);
  // Keep the history smaller than the smallest pool (42 questions).
  if(seen.size>30)seen.delete(seen.values().next().value)
 }
 errors=0;
 el('task').textContent=q.task+' = ?';
 el('hint').textContent='';
 el('answers').replaceChildren();
 for(const option of q.options){
  let b=document.createElement('button');b.textContent=option;
  b.onclick=()=>{
   if(phase!=='quiz'||b.disabled||b.parentNode!==el('answers'))return;
   if(option!==q.answer){
    b.disabled=true;
    errors++;stageMisses++;
    if(mode==='play')misses++;
    if(errors===1){
     el('hint').textContent=q.hint;
     return
    }
    // Guard both pointer and keyboard input until the next exercise.
    for(const choice of el('answers').children){
     if(!choice.disabled)choice.classList.add('waiting');
     choice.disabled=true
    }
    if(mode==='play')advance(state,errors);
    else if(el('level').value==='0')advance(trial,errors);
    el('hint').textContent='Zwei Versuche vorbei. Gleich kommt eine neue Aufgabe.';
    timer=setTimeout(newQuestion,1500);
    return
   }
   if(mode==='play'){
    advance(state,errors);
    if(!stageMisses)first++;
   }else if(el('level').value==='0')advance(trial,errors);
   escapeScene()
  };
  el('answers').append(b)
 }
}
function nextStage(){
 stage++;el('stage').value=String(stage);
 if(stage===15&&mode!=='play')audioStart();
 puzzle()
}
function finishEscape(){
 if(phase!=='escape'||movingOn)return;
 movingOn=true;clearTimeout(timer);
 if(stage<15&&mode==='play'){
  el('fade').classList.add('dark');
  timer=setTimeout(()=>{
   nextStage();el('fade').classList.remove('dark')
  },reduced.matches?40:410);
  return
 }
 const won=stage===15,normal=mode==='play';
 el('end').querySelector('.eyebrow').textContent=normal?'Alle 15 Stationen geschafft':'Test · '+stage+' / 15';
 el('end').querySelector('h2').textContent=won?'Du bist frei!':'Der Weg ist frei!';
 el('solution').textContent=normal?first+' von 15 auf Anhieb richtig · '+misses+' Fehlversuch'+(misses===1?'':'e'):
   mode==='preview'?stages[stage-1][0]:q.task+' = '+q.answer;
 el('next').hidden=won;
 el('again').textContent=normal?'Noch einmal spielen':mode==='preview'?'Noch einmal ansehen':'Neue Aufgabe';
 el('again').className=won?'gold':'link';
 el('back').textContent=normal?'Zur Startseite':'Station auswählen';
 show('end');
 el('end').querySelector('h2').focus({preventScroll:true})
}
tunnel.addEventListener('animationend',event=>{
 if(event.animationName==='walk'&&stage<15&&!reduced.matches)finishEscape()
});
function escapeScene(){
 show('escape');
 sfx.currentTime=0;
 if(!muted)play(sfx);
 if(stage===15){
  score.pause();
  // Start both elements on the response gesture so mobile browsers can play them.
  if(!muted){play(song);play(engine)}
  timer=setTimeout(finishEscape,reduced.matches?1600:10200)
 }else timer=setTimeout(finishEscape,reduced.matches?800:6900)
}
function home(){
 el('fade').classList.remove('dark');
 show('start');sounds.forEach(stop);started=false;action.replaceChildren();
 delete document.body.dataset.stage
}
function openDialog(test){
 el('details').hidden=test;el('controls').hidden=!test;
 modal.setAttribute('aria-labelledby',test?'testTitle':'heading');modal.showModal()
}
function testRun(which){
 modal.close();mode=which;stage=Number(el('stage').value);
 seen.clear();audioStart();puzzle()
}
stages.forEach(([name],i)=>el('stage').add(new Option((i+1)+' · '+name,i+1)));
el('test').onclick=()=>openDialog(true);
el('guide').onclick=()=>openDialog(false);
el('close').onclick=()=>modal.close();
el('go').onclick=el('begin').onclick=start;
el('skip').onclick=puzzle;
el('home').onclick=home;
el('back').onclick=()=>{home();if(mode!=='play')openDialog(true)};
el('try').onclick=()=>testRun('test');
el('preview').onclick=()=>testRun('preview');
el('again').onclick=()=>{
 if(mode==='play'){home();start()}
 else{audioStart();puzzle()}
};
el('next').onclick=nextStage;
function resumeSound(){
 if(!started||muted||document.hidden)return;
 if(stage===15&&['end','escape'].includes(phase)){
  if(!song.ended)play(song);
  if(phase==='escape'&&!engine.ended)play(engine)
 }else play(score)
}
el('sound').onclick=()=>{
 muted=!muted;
 el('sound').setAttribute('aria-label',muted?'Ton einschalten':'Ton ausschalten');
 el('waves').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M15 8q4 4 0 8m3-11q7 7 0 14');
 if(muted)sounds.forEach(a=>a.pause());else resumeSound()
};
el('full').hidden=!document.fullscreenEnabled;
el('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{el('full').hidden=true}
};
document.onfullscreenchange=()=>el('full').setAttribute('aria-label',document.fullscreenElement?'Vollbild beenden':'Vollbild');
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)sounds.forEach(a=>a.pause());else resumeSound()
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.repeat)return;
 if(e.key==='Escape')home();
 if(phase==='quiz'&&!el('quiz').hidden&&/^[1-4]$/.test(e.key))el('answers').children[Number(e.key)-1].click()
});
show('start');
