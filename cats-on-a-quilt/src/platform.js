export const bounded=(promise,ms=7000)=>Promise.race([promise,new Promise((_,reject)=>{const id=setTimeout(()=>reject(Error('timeout')),ms);promise.finally(()=>clearTimeout(id)).catch(()=>{});})]);
import {AdPacing} from './ad-policy.js';
export class Platform {
 constructor(pause,timeout=7000,minWriteInterval=3500){this.pause=pause;this.sdk=null;this.player=null;this.ads=new Set();this.pacing=new AdPacing();this.playing=false;this.language=null;this.timeout=timeout;this.minWriteInterval=minWriteInterval;this.lastWrite=0;this.writeTail=Promise.resolve();}
 get pending(){return [...this.ads].some(token=>token.blocking);}
 get fullscreenBusy(){return this.ads.size>0;}
 async init(){if(['localhost','127.0.0.1',''].includes(location.hostname))return;
  try{await bounded(new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/sdk.js';s.onload=resolve;s.onerror=reject;document.head.append(s);}));this.sdk=await bounded(globalThis.YaGames.init());this.language=this.sdk.environment?.i18n?.lang;this.sdk.on?.('game_api_pause',()=>this.pause('host',true));this.sdk.on?.('game_api_resume',()=>this.pause('host',false));}catch{this.sdk=null;}
 }
 ready(){this.sdk?.features?.LoadingAPI?.ready();}
 gameplay(on){this.pacing.setActive(on);if(on===this.playing)return;this.playing=on;const api=this.sdk?.features?.GameplayAPI;try{on?api?.start():api?.stop();}catch{}}
 async read(){if(!this.sdk)return {local:true};await bounded(this.writeTail.catch(()=>{}),this.timeout);if(!this.player)this.player=await bounded(this.sdk.getPlayer({scopes:false}),this.timeout);const d=await bounded(this.player.getData(['quilt']),this.timeout);return {data:d.quilt??null};}
 async write(value){if(!this.player)throw Error('no player');const actual=this.writeTail.catch(()=>{}).then(async()=>{const wait=this.minWriteInterval-(Date.now()-this.lastWrite);if(wait>0)await new Promise(r=>setTimeout(r,wait));this.lastWrite=Date.now();return this.player.setData({quilt:value},true);});this.writeTail=actual;await bounded(actual,this.timeout);}
 rewarded(timeout=7000,grant=()=>true){this.pacing.interaction();return this.fullscreen('showRewardedVideo',timeout,grant);}
 interstitial(){if(!this.pacing.transition()||this.fullscreenBusy||!this.sdk?.adv?.showFullscreenAdv)return Promise.resolve(false);this.pacing.interaction();return this.fullscreen('showFullscreenAdv',7000);}
 fullscreen(method,timeout,grant){
  if(this.fullscreenBusy||typeof this.sdk?.adv?.[method]!=='function')return Promise.resolve(false);
  const token={blocking:true};this.ads.add(token);this.pause('ad',true);
  return new Promise(resolve=>{
   let opened=false,closed=false,expired=false,failed=false,rewarded=false,delivered=false;
   const release=()=>{this.ads.delete(token);this.pause('ad',this.pending);};
   // Inventory waiting may expire; an opened overlay owns its pause until onClose.
   // Expiry releases the waiting UI, not the SDK slot: late inventory may still open.
   const timer=setTimeout(()=>{expired=true;this.pacing.interaction();token.blocking=false;this.pause('ad',this.pending);resolve(false);},timeout);
   const callbacks={
    onOpen:()=>{if(closed)return;opened=true;clearTimeout(timer);token.blocking=true;this.pause('ad',true);},
    onRewarded:()=>{if(closed||expired||failed||delivered||!grant)return;delivered=true;opened=true;clearTimeout(timer);token.blocking=true;this.pause('ad',true);try{rewarded=grant()===true;}catch{rewarded=false;}},
    onClose:shown=>{if(closed)return;closed=true;this.pacing.interaction();clearTimeout(timer);release();resolve(!expired&&(grant?rewarded:!failed&&shown===true));},
    onError:()=>{if(closed||failed)return;failed=true;this.pacing.interaction();clearTimeout(timer);if(!opened){closed=true;release();resolve(false);}}
   };
   try{Promise.resolve(this.sdk.adv[method]({callbacks})).catch(callbacks.onError);}catch{callbacks.onError();}
  });
 }
}
