'use strict';
Nexo.audio = (() => {
  let context, master, beat=0, nextBeat=0, welcomed=false, lastBlip=-1;
  const tune=[0,7,12,10,7,3,5,0,-2,5,10,7,5,2,3,7];
  const running=()=>context?.state==='running';
  const gain=()=>Nexo.state.muted?0:0.85*(Nexo.state.volume/100)**1.3;

  function note(hz,duration,level,type,delay=0) {
    if(!running() || Nexo.state.muted)return;
    const start=context.currentTime+delay,osc=context.createOscillator(),env=context.createGain();
    osc.type=type;osc.frequency.value=hz;
    env.gain.setValueAtTime(0.0001,start);
    env.gain.linearRampToValueAtTime(level,start+0.009);
    env.gain.exponentialRampToValueAtTime(level*0.65,start+duration*0.55);
    env.gain.exponentialRampToValueAtTime(0.0001,start+duration);
    osc.connect(env);env.connect(master);osc.start(start);osc.stop(start+duration);
    osc.onended=()=>{osc.disconnect();env.disconnect();};
  }
  function chime(){note(523.25,.14,.32,'triangle');note(783.99,.24,.32,'triangle',.13);}

  async function unlock(welcome=true){
    try{
      if(!context || context.state==='closed'){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return false;
        context=new Audio();
        master=context.createGain();master.gain.value=gain();master.connect(context.destination);
      }
      if(!running())await context.resume();
      if(running() && !welcomed && !Nexo.state.muted){
        welcomed=true;if(welcome)chime();nextBeat=context.currentTime+.55;
      }
      return running();
    }catch{return false;}
  }
  function update(){
    if(!running()||Nexo.state.muted||context.currentTime<nextBeat)return;
    nextBeat=context.currentTime+.48;
    note(329.63*2**(tune[beat%tune.length]/12),.32,.26,'triangle');
    if(beat%4===0)note(164.81,.38,.17,'sine');
    beat++;
  }
  function applyGain(){
    if(master)master.gain.setTargetAtTime(gain(),context.currentTime,.012);
    Nexo.save();
  }
  function mute(value){Nexo.state.muted=value;applyGain();}
  function volume(value){Nexo.state.volume=Nexo.clamp(value,1,100);applyGain();}
  async function test(){
    mute(false);
    if(!await unlock(false)||Nexo.state.muted)return false;
    nextBeat=context.currentTime+1;
    [392,523.25,659.25].forEach((hz,i)=>note(hz,.23,.48,'triangle',i*.26));
    return true;
  }
  function blip(){
    if(!running() || context.currentTime-lastBlip<.075)return;
    lastBlip=context.currentTime;note(554.37,.048,.13,'square');
  }
  function answer(correct){
    note(correct?523.25:349.23,.12,.31,'triangle');
    note(correct?698.46:293.66,.21,.31,'triangle',.13);
  }
  return {unlock,running,update,mute,volume,test,blip,chime,answer};
})();
