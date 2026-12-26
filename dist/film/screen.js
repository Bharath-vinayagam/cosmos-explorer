'use strict';
const $=s=>document.querySelector(s), video=$('video'),stage=$('#stage'),range=$('input');
const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
async function init(){
 const shots=await fetch('story.json?v=6').then(r=>r.json());
 const chapters=shots.filter((s,i)=>s.chapter!==shots[i-1]?.chapter);
 let mode='',idx=-1,pos=0,frame=0,anchor=0,high="auto",direct=false,stream=null;
 function fallback(){
  if(direct){change('read');return}checkpoint();direct=true;
  high="hd";change(mode,true);
  $('#help').textContent='Streaming was unavailable. Continuing in HD.';
 }
 const levels=['auto','hd','full','uhd'];
 levels.forEach(id=>$('#'+id).onclick=()=>{
  if(high===id&&!direct)return;
  high=id;direct=false;
  checkpoint();
  change(mode,!video.paused);
 });
 function mark(){levels.forEach(id=>$('#'+id).setAttribute('aria-pressed',String(high===id)))}
 $('#wide').onclick=()=>{
  const wide=document.body.classList.toggle('wide');
  $('#wide').setAttribute('aria-pressed',String(wide));
  $('#wide').textContent=wide?'Exit':'Cinema';
  if(wide)stage.scrollIntoView({block:'center'});
 };
 $('#watch').onclick=()=>change('movie',true);
 $('details').open=innerWidth>940;
 let waitTimer, recoveryTimer, sample=-1, since=0, resumeAt=null;
 function checkpoint(){
  if(resumeAt!==null)pos=resumeAt;
  else if(video.currentTime>0)pos=video.currentTime;
 }
 function restore(){
  if(resumeAt===null||video.readyState<1)return;
  if(Math.abs(video.currentTime-resumeAt)>1){
   video.currentTime=resumeAt;
  }else if(!video.seeking)resumeAt=null;
 }
 video.addEventListener('loadedmetadata',restore);
 video.addEventListener('playing',restore);
 video.addEventListener('seeked',restore);
 // Some decoders signal canplay repeatedly while the playback clock is stuck.
 // Only advancing media time resets the independent watchdog.
 setInterval(()=>{
  const now=performance.now(), t=video.currentTime;
  if(video.paused||video.ended||document.hidden||!['movie','preview'].includes(mode)){
   sample=-1;return;
  }
  if(sample<0||Math.abs(t-sample)>.04){sample=t;since=now;return}
  if(now-since>5500){sample=-1;recover()}
 },500);
 function recover(){
  if(video.paused||video.ended||!['movie','preview'].includes(mode))return;
  checkpoint();
  if(direct){$('#load').hidden=true;$('#retry').hidden=false;return}
  if(high==='auto'||high==='hd')return fallback();
  high='auto';
  change(mode,true);
  $('#help').textContent='Slow connection. Resuming in Auto at '+fmt(pos)+'. You can select 4K again.';
 }
 function clearWait(){clearTimeout(waitTimer);clearTimeout(recoveryTimer);$('#load').hidden=true;$('#retry').hidden=true}
 $('#retry').onclick=()=>{if(video.currentTime>0)pos=video.currentTime;direct=false;high='auto';change(mode,true)};
 video.onwaiting=()=>{
  clearWait();
  if(video.paused||mode==='scroll')return;
  $('#load').hidden=false;
  waitTimer=setTimeout(()=>{$('#load').hidden=true;$('#retry').hidden=false},4000);
  recoveryTimer=setTimeout(recover,6000);
 };
 for(const event of ['playing','pause','canplay','error'])video.addEventListener(event,clearWait);
 const modes=['movie','preview','scroll','read'];
 const buttons=chapters.map(s=>{
  const b=document.createElement('button'),pic=new Image(),title=document.createElement('span'),time=document.createElement('time');
  pic.src=shots.indexOf(s)+'.webp';pic.alt='';time.textContent=fmt(s.t);title.append(time,s.chapter);b.append(pic,title);
  b.onclick=()=>{if(mode==='preview')change('movie');seek(s.t);if(mode==="movie")video.play().catch(()=>{});stage.scrollIntoView({block:'nearest'})};
  $('#list').append(b);return b
 });
 function update(t){
  pos=t;range.value=t;$('output').textContent=fmt(t);range.setAttribute('aria-valuetext',fmt(t));
  $('#end').hidden=!(mode==='movie'&&t>=307);
  const context=$('#context');
  const line=mode==='preview'?(t>=21&&t<23?'Apollo 11 · July 1969':t>=33?'Here We Are · Watch the film':''):
   mode==='movie'?t>=15&&t<40?'Early universe · Simulated density and particles':
   t>=133&&t<140?'Moon formation · Impact hypothesis, time compressed':
   t>=147&&t<168?'Early life · Artistic reconstruction':
   t>=185&&t<190?'Mars orbiter · Illustrative spacecraft':
   t>=251&&t<260?'Black hole · Simulated light and gas':
   t>=65&&t<69?'Carina Nebula · An example of star birth today':
   t>=72&&t<77?'Our Sun today · Solar and Heliospheric Observatory':
   t>=182&&t<185?'Apollo 11 · Sea of Tranquility, July 1969':
   t>=213&&t<220?'Andromeda · Ultraviolet view from GALEX':
   t>=268&&t<290?(t<275?'Big Rip · Hypothesis':t<282?'Big Crunch · Speculative':'Big Bounce · Speculative'):
   t>=304?'COSMOS · Still searching for answers':'':'';
  if(context.textContent!==line)context.textContent=line;
  context.hidden=!line;
  const i=mode==='preview'?0:shots.findLastIndex(s=>s.t<=t);
  if(idx===i||i<0)return;
  idx=i;const s=shots[i];
  buttons.forEach((b,k)=>b.setAttribute('aria-current',String(mode!=='preview'&&chapters[k].chapter===s.chapter)));
  $('#age').textContent=mode==='preview'?'TRAILER · MUSIC ONLY':s.age===s.status?s.status:s.age+'　/　'+s.status;
  $('h2').textContent=mode==='preview'?'Here We Are':s.title;
  $('#story').textContent=mode==='preview'?'A journey from the first light to the last stars. Choose Film for the narrated story.':s.text;
  $('#source').hidden=mode==='preview';$('#source').href=s.source;
  if(mode==='read'){$('#still').src=i+'.webp';$('#still').alt=s.title}
 }
 function seek(t){resumeAt=null;$('#watch').hidden=true;
  t=Math.max(0,Math.min(+range.max,t));update(t);
  if(mode!=='read'){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{video.currentTime=pos})}
 }
 function change(next,play=false){
  sample=-1;
  const reset=(mode==='preview')!==(next==='preview');mode=next;idx=-1;
  if(resumeAt!==null&&!reset)pos=resumeAt;
  resumeAt=null;
  if(stream){stream.destroy();stream=null}
  video.onplay=()=>$('#watch').hidden=true;
  clearWait();video.pause();cancelAnimationFrame(frame);
  modes.forEach(m=>$('#'+m).setAttribute('aria-pressed',String(next===m)));
  const read=next==='read',trailer=next==='preview',scrub=next==='scroll';
  $('#quality').hidden=read||scrub;
  mark();$('.bar').hidden=!read&&!scrub;$('#watch').hidden=true;$('#load').hidden=true;
  if(reset||pos>=309.95||trailer&&pos>=35.96)pos=0;
  // Retain the requested time across empty media events and cascading retries.
  if(pos>0&&!read&&!scrub)resumeAt=pos;
  video.hidden=read;$('#still').hidden=!read;range.max=trailer?36:309.96;
  video.controls=!scrub;video.muted=scrub;
  if((read||scrub)&&document.body.classList.contains('wide'))$('#wide').click();
  stage.style.touchAction=scrub?'none':'auto';
  $('#help').textContent={movie:'Use Cinema to hide chapters. Auto adjusts quality if your connection slows.',preview:'Music only · Choose Film for the narrated story.',scroll:'Scroll or swipe over the film to travel through time. Use the arrows for individual scenes.',read:'Still frames and transcript · Use the arrows to move through the story.'}[mode];
  if(read){video.removeAttribute('src');video.load()}
  else{
   const base=trailer?'teaser':'uhd';
   const path=direct||scrub?(trailer?'intro.mp4?v=11':'cosmos.mp4?v=11'):
    base+'/'+high+'.m3u8';
   if(path.endsWith('m3u8')&&(window.Hls?.isSupported()||!video.canPlayType('application/vnd.apple.mpegurl'))){
    if(!window.Hls?.isSupported())return fallback();
    const session=new Hls({startLevel:high==='auto'&&!navigator.connection?.saveData&&navigator.connection?.effectiveType!=='2g'?1:0,startPosition:pos,maxBufferLength:innerWidth<700?24:36,maxBufferSize:68000000,maxMaxBufferLength:48,backBufferLength:6,autoStartLoad:false,abrEwmaDefaultEstimate:1800000});
    stream=session;
    let ready=false,started=false;
    function start(){
     if(!ready||started||stream!==session)return;
     started=true;session.startLoad(pos);
    }
    video.onplay=()=>{$('#watch').hidden=true;start()};
    session.on(Hls.Events.MANIFEST_PARSED,()=>{
     if(stream!==session)return;
     ready=true;
     if(high==='auto'){
      const cap=()=>{session.autoLevelCapping=navigator.connection?.saveData?1:
       (document.fullscreenElement||video.clientWidth*devicePixelRatio>1920)?3:2};
      cap();
      const observer=new ResizeObserver(cap);
      observer.observe(video);
      session.on(Hls.Events.DESTROYING,()=>observer.disconnect());
     }
     if(!video.paused||play||pos>0)start();
    });

    session.on(Hls.Events.ERROR,(_,event)=>{if(event.fatal&&stream===session)fallback()});
    session.attachMedia(video);session.loadSource(path);
   }else if(video.getAttribute('src')!==path)video.src=path;
   $('#cc').track.mode=trailer||scrub?'disabled':'showing';
  }
  if(stream||resumeAt!==null){update(pos);if(!stream)restore()}else if(pos||scrub||video.ended)seek(pos);else update(0);
  if(play&&!read&&!scrub)video.play().catch(()=>{});
 }
 modes.forEach(m=>$('#'+m).onclick=()=>{
  if(m===mode&&['movie','preview'].includes(m)){video.play().catch(()=>{});return}
  change(m,true)
 });
 range.oninput=()=>seek(+range.value);
 $('#back').onclick=()=>seek(mode==='preview'?pos-5:shots[Math.max(0,idx-1)].t);
 $('#forward').onclick=()=>seek(mode==='preview'?pos+5:shots[Math.min(shots.length-1,idx+1)].t);
 video.onplay=()=>$('#watch').hidden=true;video.ontimeupdate=()=>{if(resumeAt===null&&['movie','preview'].includes(mode)&&!video.seeking&&!video.paused)update(video.currentTime)};
 video.onseeked=()=>{if(resumeAt!==null)return;if(mode==='movie'||mode==='preview')update(video.currentTime)};
 video.onended=()=>{if(mode==='preview')$('#watch').hidden=false;else update(310)};
 video.onerror=()=>{if(!direct&&mode!=='scroll')return fallback();if(mode!=='read'&&video.hasAttribute('src')){change('read');$('#help').textContent='Video unavailable. Continue with the illustrated transcript.'}};
 stage.addEventListener('wheel',e=>{if(mode!=='scroll'||e.ctrlKey)return;e.preventDefault();seek(pos+e.deltaY*(e.deltaMode?1:.035))},{passive:false});
 stage.onpointerdown=e=>{if(mode==='scroll'){anchor=e.clientY;stage.setPointerCapture(e.pointerId)}};
 stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId)&&mode==='scroll'){seek(pos+(anchor-e.clientY)*.09);anchor=e.clientY}};
 document.onkeydown=e=>{if(e.key==='Escape'&&document.body.classList.contains('wide'))$('#wide').click();if(e.target.matches('input,video,button,a'))return;if(e.key==='ArrowRight')$('#forward').click();if(e.key==='ArrowLeft')$('#back').click()};
 const watch=new URLSearchParams(location.search).get('watch');
 if(watch==='trailer'||watch==='film')change(watch==='trailer'?'preview':'movie');
 else change(matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData?'read':'movie');
}
init().catch(()=>$('#help').textContent='Story unavailable. Please reload the page.');
