// The silent entrance and the decoded violin share a score position. Unlocking
// audio joins the phrase already on screen, even on a direct file:// visit.
(() => {
  const button=document.getElementById("music"),Engine=window.AudioContext||window.webkitAudioContext;
  const epoch=()=>performance.now()/1000;
  let origin=epoch(), context, gain, buffer, source, pending, startedAt=0, muted=false, away=false;
  try{muted=sessionStorage.getItem("elsewhere-muted")==="yes";}catch{}
  if(Engine){try{context=new Engine({latencyHint:"playback"});gain=context.createGain();gain.connect(context.destination);gain.gain.value=muted?0:.48;}catch{}}
  if(!context)button.hidden=true;
  const description="Mozart · K. 219. Ben Goldstein, violin · Bendik Eide, piano.";
  function audioTime(){
    if(!source||context.state!=="running")return Math.max(0,epoch()-origin);
    const stamp=context.getOutputTimestamp?.().contextTime;
    return Math.max(0,(stamp>0?stamp:context.currentTime)-startedAt);
  }
  function drawButton(){
    const on=!!source&&!muted&&context?.state==="running";
    button.setAttribute("aria-pressed",String(on));
    button.title=(on?"Mute music. ":"Play music. ")+description;
  }
  function join(){
    if(!context||!buffer||source||away||context.state!=="running")return;
    const time=Math.max(0,epoch()-origin);
    source=context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);
    startedAt=context.currentTime-time;source.start(context.currentTime,time%buffer.duration);drawButton();
  }
  function release(){if(source){source.stop();source.disconnect();source=null;}}
  function start(){
    if(!context||away)return;
    if(context.state!=="running")context.resume().then(join).catch(drawButton);
    if(!pending)pending=(async()=>{
      const response=await fetch(button.dataset.track);
      if(!response.ok)throw new Error("Missing music");
      buffer=await context.decodeAudioData(await response.arrayBuffer());join();
    })().catch(()=>{pending=null;document.getElementById("live").textContent="Music unavailable. Select the note to retry.";});
    join();
  }
  window.elsewhereConcert={
    get time(){return audioTime();},
    get duration(){return buffer?.duration||48.45;},
    replay(){release();origin=epoch();start();}
  };
  button.addEventListener("click",()=>{
    muted=!muted&&!!source&&context.state==="running";
    try{sessionStorage.setItem("elsewhere-muted",muted?"yes":"no");}catch{}
    gain.gain.setTargetAtTime(muted?0:.48,context.currentTime,.025);start();drawButton();
  });
  function unlock(e){if(!button.contains(e.target)&&context?.state!=="running")start();}
  document.addEventListener("click",unlock,true);document.addEventListener("keydown",unlock,true);
  context?.addEventListener("statechange",()=>{join();drawButton();});
  window.addEventListener("pagehide",()=>{away=true;release();context?.suspend().catch(drawButton);});
  window.addEventListener("pageshow",()=>{away=false;start();});
  drawButton();start();
})();
