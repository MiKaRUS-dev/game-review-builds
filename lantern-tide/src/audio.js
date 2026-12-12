// Original synthesized glass/paper chimes; no audio files, streams or sampled works.
export function createAudio(){
  let ctx=null,master=null,paused=false,sound=true,music=true,timer=null,step=0;
  const voices=new Set();
  function context(){
    if(!ctx){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=.22;master.connect(ctx.destination);}
    return ctx;
  }
  function tone(freq,start=0,duration=.4,volume=.35,type='sine'){
    if(!ctx||ctx.state!=='running'||paused)return;
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+start;
    o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+duration);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.03);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};
  }
  function ambient(){
    if(!music||paused||ctx?.state!=='running')return;
    const chords=[[220,329.63,440],[196,293.66,392],[174.61,261.63,349.23],[196,329.63,440]];
    chords[step++%4].forEach((n,i)=>tone(n,i*.4,2.4,.055));
  }
  function schedule(){if(timer){clearInterval(timer);timer=null;}if(music&&!paused&&ctx?.state==='running'){ambient();timer=setInterval(ambient,6500);}}
  async function unlock(){if(paused||(!sound&&!music))return;try{const c=context();if(c?.state==='suspended')await c.resume();if(!paused){if(!timer)schedule();}else await c?.suspend();}catch{}}
  function sync(p,prefs){
    const changed=paused!==p||music!==prefs.music;paused=p;sound=prefs.sound;music=prefs.music;
    if(paused||(!sound&&!music)){
      if(timer){clearInterval(timer);timer=null;}
      for(const o of voices){try{o.stop();}catch{}}voices.clear();ctx?.suspend().catch(()=>{});
    }else if(changed){ctx?.resume().then(schedule).catch(()=>{});}
  }
  function play(kind,size=1){
    if(!sound||paused)return;
    if(kind==='select'){tone(440,.0,.09,.16);return;}
    if(kind==='invalid'){tone(180,0,.12,.15);return;}
    if(kind==='fall'){[392,329.63,293.66].forEach((n,i)=>tone(n,i*.035,.11,.065));return;}
    if(kind==='coin'){tone(1174.66,0,.12,.13);tone(1567.98,.065,.25,.10);return;}
    if(kind==='booster'){[196,392,587.33,783.99].forEach((n,i)=>tone(n,i*.045,.3,.14,i===0?'triangle':'sine'));return;}
    if(kind==='combo'){[261.63,392,523.25,659.25,783.99].forEach((n,i)=>tone(n,i*.045,.38,.16));tone(1046.5,.22,.48,.09);return;}
    const notes=kind==='win'?[523.25,659.25,783.99,1046.5]:kind==='bloom'?[587.33,739.99,880]:size>10?[261.63,392,523.25,659.25]:[329.63,440,523.25];
    notes.forEach((n,i)=>tone(n,i*.065,kind==='win'?.8:.45,.25));
  }
  return {unlock,sync,play,dispose(){clearInterval(timer);ctx?.close().catch(()=>{});}};
}
