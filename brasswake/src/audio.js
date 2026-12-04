// Downloaded recordings only: source and license details are in ASSETS.md.
const MUSIC={menu:'assets/music/lord-of-the-land.mp3',explore:'assets/music/the-descent.mp3',combat:'assets/music/the-descent.mp3',boss:'assets/music/five-armies.mp3'};
const EFFECTS={shot:'assets/sfx/carbine.wav',enemyShot:'assets/sfx/enemy-rifle.wav',hit:'assets/hit.wav',blast:'assets/blast.wav',rescue:'assets/rescue.wav',command:'assets/sfx/command-brass.wav',tether:'assets/sfx/tether-chain.wav',coin:'assets/sfx/coin.wav',xp:'assets/sfx/xp.wav',hurt:'assets/sfx/hurt.wav',break:'assets/sfx/break-wood.wav'};
// Each cue uses an existing licensed recording, with a short envelope rather than
// synthesized notes. Important information keeps four voices clear of gunfire.
const CUES={
 shot:{sample:'shot',volume:.42,priority:0,gap:.055,jitter:.04,rate:.98},
 enemyShot:{sample:'enemyShot',volume:.3,priority:1,gap:.065,jitter:.08,rate:.9},
 hit:{sample:'hit',volume:.23,priority:0,gap:.075},
 hurt:{sample:'hurt',volume:.38,priority:2,gap:.15,rate:.9},
 down:{sample:'hit',volume:.46,priority:3,gap:.4,rate:.62},
 blast:{sample:'blast',volume:.32,priority:1,gap:.15},
 command:{sample:'command',volume:.28,priority:3,gap:.3,duration:.38},
 tether:{sample:'tether',volume:.2,priority:1,gap:.16,duration:.36},
 rescue:{sample:'rescue',volume:.32,priority:3,gap:.2},
 roomEnter:{sample:'hit',volume:.32,priority:2,gap:.6,rate:.62,duration:.42},
 wave:{sample:'blast',volume:.3,priority:3,gap:.6,rate:.78,duration:.65,delay:.1},
 roomClear:{sample:'rescue',volume:.38,priority:3,gap:.8,rate:1,duration:.55,repeat:.19,secondRate:1.25},
 xp:{sample:'xp',volume:.11,priority:0,gap:.085,duration:.18},
 coin:{sample:'coin',volume:.17,priority:0,gap:.09,duration:.24},
 break:{sample:'break',volume:.3,priority:1,gap:.08,duration:.42},
 heart:{sample:'rescue',volume:.3,priority:2,gap:.2,rate:.88},
};
const ALIASES={lost:'down',combo:'blast',supply:'rescue',extract:'rescue',upgrade:'rescue',levelup:'rescue',floorClear:'roomClear',ambush:'wave',heal:'heart',pickup:'coin',coins:'coin'};
const MUSIC_LEVEL={menu:.9,explore:.62,combat:1,boss:1};
const clamp=(n,fallback)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
export class Sound{
 constructor(){
  this._mute=false;this.paused=true;this.unlocked=false;this.buffers={};this.last={};this.ready=false;
  this.scene='menu';this.masterVolume=.8;this.musicVolume=.42;this.sfxVolume=.8;this.active=true;
  this.music=new Map();this.voices=new Set();this.errors=[];this.revision=0;this.destroyed=false;
 }
 get mute(){return this._mute;}
 set mute(v){const next=!!v;if(this._mute===next)return;this._mute=next;this._applyVolumes();this._syncPlayback();}
 // Call from a real pointer/key gesture, including menus. State changes never create a context.
 async unlock(){
  if(this.destroyed||this.mute||this.paused||!this.active)return;
  try{
   if(!this.ctx){
    const AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AudioContext)return;
    this.ctx=new AudioContext();this.master=this.ctx.createGain();this.musicBus=this.ctx.createGain();this.musicDuck=this.ctx.createGain();this.musicDuck.gain.value=1;this.sfxBus=this.ctx.createGain();
    this.musicBus.connect(this.musicDuck).connect(this.master);this.sfxBus.connect(this.master);this.master.connect(this.ctx.destination);this._applyVolumes(true);
   }
   this.unlocked=true;
   // resume() is invoked inside the gesture before any fetch/await.
   await this._syncPlayback();
   this.loading||=Promise.all(Object.entries(EFFECTS).map(async([name,url])=>{
    try{const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);const data=await r.arrayBuffer();if(!this.destroyed){const buffer=await this.ctx.decodeAudioData(data);if(!this.destroyed)this.buffers[name]=buffer;}}
    catch(e){this.errors.push(url+': '+e.message);}
   })).then(()=>{if(!this.destroyed)this.ready=true;});
   await this.loading;
  }catch(e){this.errors.push('Audio: '+e.message);}
 }
 setPaused(v){if(this.paused===!!v)return;this.paused=!!v;this._syncPlayback();}
 setMix({scene=this.scene,musicVolume=this.musicVolume,sfxVolume=this.sfxVolume,masterVolume=this.masterVolume,active=this.active}={}){
  const oldScene=this.scene,oldActive=this.active;
  if(MUSIC[scene])this.scene=scene;
  this.musicVolume=clamp(musicVolume,this.musicVolume);this.sfxVolume=clamp(sfxVolume,this.sfxVolume);this.masterVolume=clamp(masterVolume,this.masterVolume);this.active=!!active;
  this._applyVolumes();
  if(oldActive!==this.active)this._syncPlayback();else if(oldScene!==this.scene)this._selectMusic();
 }
 _applyVolumes(immediate=false){
  if(!this.ctx)return;
  for(const[node,value]of [[this.master,this.mute?0:this.masterVolume],[this.musicBus,this.musicVolume*MUSIC_LEVEL[this.scene]],[this.sfxBus,this.sfxVolume]]){
   const p=node.gain,t=this.ctx.currentTime;p.cancelScheduledValues(t);
   if(immediate)p.setValueAtTime(value,t);else p.setTargetAtTime(value,t,node===this.musicBus?.45:.035);
  }
 }
 _canPlay(){return !this.destroyed&&this.unlocked&&!this.mute&&!this.paused&&this.active;}
 async _syncPlayback(){
  if(!this.ctx)return;const revision=++this.revision;
  if(!this._canPlay()){
   for(const track of this.music.values()){clearTimeout(track.timer);track.element.pause();}
   for(const voice of [...this.voices])this._stopVoice(voice);
   this.musicDuck.gain.cancelScheduledValues(this.ctx.currentTime);this.musicDuck.gain.setValueAtTime(1,this.ctx.currentTime);
   this.last={};
   // Mute is a mix switch, not a lifecycle pause. Suspending here races a rapid
   // unmute and can require another gesture on browsers with delayed suspension.
   // Keep the silent context ready; genuine host/game pauses still release it.
   try{if(this.ctx.state==='running'&&(this.paused||!this.active))await this.ctx.suspend();}catch{}
   if(revision!==this.revision&&!this.destroyed)this._syncPlayback();
   return;
  }
  try{if(this.ctx.state!=='running')await this.ctx.resume();if(revision!==this.revision||!this._canPlay()){if(!this.destroyed)this._syncPlayback();return;}this._selectMusic();}catch{}
 }
 _selectMusic(){
  if(!this.ctx||this.ctx.state!=='running'||!this._canPlay())return;
  const url=MUSIC[this.scene];let target=this.music.get(url);
  // HUD synchronization and held-key gestures must not restart fades or postpone cleanup.
  if(this.selectedMusic===url&&target&&!target.element.paused)return;
  if(!target){
   const element=new Audio(url);element.loop=true;element.preload='auto';
   const source=this.ctx.createMediaElementSource(element),gain=this.ctx.createGain();gain.gain.value=0;source.connect(gain).connect(this.musicBus);
   target={element,source,gain,timer:null};this.music.set(url,target);
   element.addEventListener('error',()=>this.errors.push(url+': media decode/load error'));
  }
  const resumeSameTrack=this.selectedMusic===url;
  this.selectedMusic=url;
  const now=this.ctx.currentTime;
  for(const [trackUrl,track]of this.music){
   clearTimeout(track.timer);const param=track.gain.gain;
   if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);else{param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);}
   // Only changing recordings deserves a crossfade. Unmute/resume must restore
   // the existing recording immediately; the master bus already softens clicks.
   if(resumeSameTrack)param.setValueAtTime(track===target?1:0,now);
   else param.linearRampToValueAtTime(track===target?1:0,now+1.35);
   if(track===target){if(track.element.paused)track.element.play().then(()=>{if(!this._canPlay())track.element.pause();}).catch(e=>{if(e.name!=='AbortError')this.errors.push(trackUrl+': '+e.message);});}
   else if(resumeSameTrack)track.element.pause();
   else track.timer=setTimeout(()=>{if(MUSIC[this.scene]!==trackUrl)track.element.pause();},1450);
  }
 }
 play(type,event={}){
  if(!this._canPlay()||this.ctx?.state!=='running'||this.sfxVolume<=0)return;
  const name=Object.hasOwn(CUES,type)?type:ALIASES[type],cue=CUES[name];
  if(!cue||!this.buffers[cue.sample])return;
  const now=this.ctx.currentTime;
  if(now-(this.last[name]??-Infinity)<cue.gap)return;
  // AudioContext time handles deferred accents: pausing stops them together with
  // current effects; no timeout can fire an old clear cue after returning to play.
  const played=this._cueVoice(name,cue,event,now+(cue.delay||0));
  if(!played)return;this.last[name]=now;
  if(cue.repeat)this._cueVoice(name,{...cue,rate:cue.secondRate,volume:cue.volume*.75},event,now+cue.repeat);
  if(cue.priority>=2){
   const p=this.musicDuck.gain;
   if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);else{p.cancelScheduledValues(now);p.setValueAtTime(p.value,now);}
   p.setTargetAtTime(.56,now,.035);p.setTargetAtTime(1,now+.65,.23);
  }
 }
 _cueVoice(name,cue,event,at){
  // Prefer the oldest least-important voice. Routine effects cannot steal a
  // warning or reward; enemy shots can replace player fire when necessary.
  const ordinary=[...this.voices].filter(v=>v.priority<2);
  if(this.voices.size>=18||(cue.priority<2&&ordinary.length>=14)){
   const candidates=(cue.priority<2?ordinary:[...this.voices]).filter(v=>v.priority<=cue.priority).sort((a,b)=>a.priority-b.priority||a.at-b.at);
   if(!candidates.length)return false;
   this._stopVoice(candidates[0]);
  }
  const source=this.ctx.createBufferSource(),gain=this.ctx.createGain(),pan=this.ctx.createStereoPanner?.();
  source.buffer=this.buffers[cue.sample];source.playbackRate.value=(cue.rate||1)+Math.random()*(cue.jitter||0);
  const distance=Number.isFinite(event.distance)?Math.max(0,event.distance):0;
  const volume=cue.volume/(1+distance*.075),duration=Math.min(source.buffer.duration/source.playbackRate.value,cue.duration||3);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+Math.min(.004,duration/4));
  gain.gain.setValueAtTime(volume,at+Math.max(.004,duration-.045));gain.gain.linearRampToValueAtTime(0,at+duration);source.connect(gain);
  if(pan){pan.pan.value=clamp((Number(event.pan)||0)/2+.5,.5)*2-1;gain.connect(pan).connect(this.sfxBus);}else gain.connect(this.sfxBus);
  const voice={source,gain,pan,name,priority:cue.priority,at};this.voices.add(voice);source.onended=()=>this._releaseVoice(voice);
  source.start(at);source.stop(at+duration);return true;
 }
 _releaseVoice(voice){if(!this.voices.delete(voice))return;voice.source.disconnect();voice.gain.disconnect();voice.pan?.disconnect();}
 _stopVoice(voice){try{voice.source.stop();}catch{}this._releaseVoice(voice);}
 destroy(){
  this.destroyed=true;++this.revision;for(const voice of [...this.voices])this._stopVoice(voice);
  for(const track of this.music.values()){clearTimeout(track.timer);track.element.pause();track.element.removeAttribute('src');track.element.load();track.source.disconnect();track.gain.disconnect();}
  this.music.clear();this.buffers={};this.ready=false;this.ctx?.close().catch(()=>{});
 }
}
