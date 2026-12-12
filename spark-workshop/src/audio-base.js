export class Sound {
 constructor(settings){this.settings=settings;this.ctx=null;this.paused=false;this.beat=0;this.next=0;}
 async unlock(){try{if(!this.ctx){this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);}this.master.gain.value=this.settings.sound?this.settings.volume*.16:0;if(!this.paused)await this.ctx.resume();}catch{}}
 pause(on){this.paused=on;if(this.master)this.master.gain.value=this.settings.sound?this.settings.volume*.16:0;if(this.ctx)(on?this.ctx.suspend():this.ctx.resume()).catch(()=>{});}
 tone(freq,dur=.15,type='sine',gain=.5,delay=0){if(!this.ctx||this.paused||!this.settings.sound)return;const t=this.ctx.currentTime+delay;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+dur+.01);o.onended=()=>{o.disconnect();g.disconnect();};}
 hit(speed){if(!this.ctx)return;const t=this.ctx.currentTime;if(t-(this.lastHit||0)<.07)return;this.lastHit=t;this.tone(170+Math.min(speed,15)*30,.08,'triangle',.3);}
 contact(i){this.tone([523,659,784][i%3],.4,'sine',.7);}
 win(){[523,659,784,1046].forEach((f,i)=>this.tone(f,.55,'sine',.6,i*.12));}
 tick(time){if(!this.settings.music||!this.settings.sound||!this.ctx||this.paused||time<this.next)return;this.next=time+1.2;const notes=[196,0,294,0,246.94,0,329.63,294];const n=notes[this.beat++%notes.length];if(n)this.tone(n,.65,'sine',.13);}
}
