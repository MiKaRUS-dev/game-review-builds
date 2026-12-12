import {Sound as OriginalSound} from './audio-base.js';
export class Sound extends OriginalSound{
 constructor(settings){super(settings);}
 reset(){if(this.ctx)this.ctx.close().catch(()=>{});this.ctx=null;this.master=null;this.lastHit=0;this.beat=0;this.next=0;this.paused=false;}
 launch(){this.tone(146.83,.11,'triangle',.35);this.tone(293.66,.075,'sine',.16,.025);}
 wood(i){this.tone(300+i*45,.055,'triangle',.28);this.tone(105+i*7,.07,'sine',.2);}
 hit(speed){{const t=this.ctx?.currentTime||0;if(t-(this.lastHit||0)<.075)return;this.lastHit=t;this.tone(155+Math.min(speed,15)*12,.065,'triangle',.22);}}
 contact(i){{this.tone(659.25,.32,'sine',.52);this.tone(1318.5,.18,'sine',.12,.025);}}
 win(){[392,493.88,587.33,783.99].forEach((f,i)=>{this.tone(f,.42,'sine',.42,i*.095);this.tone(f*2,.18,'sine',.07,i*.095);});}
}
