import {earnings} from './economy.js';
import {WALKS} from './walk-levels.js';import {validWalk,escaped} from './walk-rules.js';
import {LEVELS} from './levels.js';import {validPlacement} from './rules.js';
import {LEVELS as LEGACY} from './legacy-levels.js';import {earnedThemes} from './progression.js';
export const KEY='cats-on-a-quilt-v1';
const clone=x=>JSON.parse(JSON.stringify(x));
export const fresh=()=>({v:1,campaign:2,theme:0,wallet:{spent:0},walk:{done:{},current:null},done:{},current:null,lang:'ru',music:true,effects:true,updated:0});
export function migrate(x){const y=x.campaign===2?clone(x):{...clone(x),campaign:2,theme:0,current:null};y.walk??={done:{},current:null};y.wallet??={spent:0};y.adClaims??={};return y;}
export function validate(x){
 if(!x||x.v!==1||!['ru','en'].includes(x.lang)||typeof x.music!=='boolean'||typeof x.effects!=='boolean'||!Number.isSafeInteger(x.updated)||x.updated<0||!x.done||Array.isArray(x.done)||typeof x.done!=='object')return false;
 const keys=Object.keys(x.done).map(Number).sort((a,b)=>a-b);if(keys.some((k,i)=>k!==i||![1,2].includes(x.done[k]))||keys.length>LEVELS.length)return false;
 if(x.campaign!==undefined&&x.campaign!==2)return false;
 if(x.campaign===2&&(!Number.isInteger(x.theme)||x.theme<0||x.theme>=earnedThemes(keys.length)))return false;
 if(x.current!==null){const c=x.current,levels=x.campaign===2?LEVELS:LEGACY;if(!c||!Number.isInteger(c.index)||c.index<0||c.index>=levels.length||c.index>keys.length||!validPlacement(levels[c.index],c.placed)||typeof c.assisted!=='boolean')return false;}
 if(x.walk!==undefined){const w=x.walk;if(!w||!w.done||typeof w.done!=='object'||Array.isArray(w.done))return false;
  const ids=Object.keys(w.done).map(Number).sort((a,b)=>a-b);if(ids.length>WALKS.length||ids.some((k,i)=>k!==i||!w.done[k]||![1,2].includes(w.done[k].medal)||!Number.isSafeInteger(w.done[k].moves)||w.done[k].moves<WALKS[k].par))return false;
  if(w.current!==null){const c=w.current;if(!c||!Number.isInteger(c.index)||c.index<0||c.index>=WALKS.length||c.index>ids.length||!validWalk(WALKS[c.index],c.positions)||escaped(WALKS[c.index],c.positions)||!Number.isSafeInteger(c.moves)||c.moves<0||typeof c.assisted!=='boolean')return false;}
 }
 if(x.wallet!==undefined&&(!x.wallet||!Number.isSafeInteger(x.wallet.spent)||x.wallet.spent<0||x.wallet.spent>earnings(x)))return false;
 if(x.adClaims!==undefined){if(!x.adClaims||typeof x.adClaims!=='object'||Array.isArray(x.adClaims))return false;
  for(const [key,value]of Object.entries(x.adClaims)){const m=/^(quilt|walk):(\d+):(paw|untangle)$/.exec(key);if(!m||value!==true||String(Number(m[2]))!==m[2]||Number(m[2])>=(m[1]==='quilt'?36:12)||(m[1]==='walk'&&m[3]!=='paw'))return false;}
 }
 return true;
}
export class Saves {
 get status(){return this.localOK===false&&!(this._status==='synced'&&!this.dirty)?'storage':this._status==='synced'&&this.dirty?'pending':this._status;}
 set status(value){this._status=value;if(value==='storage')this.localOK=false;}
 constructor(storage=globalThis.localStorage){this.storage=storage;this.state=fresh();this.status='local';this.cloudOK=false;this.conflict=null;this.serial=Promise.resolve();this.dirty=false;this.generation=0;this.backups=[];
  try{const recovery=storage.getItem(KEY+'-recovery');if(recovery){try{const a=JSON.parse(recovery);if(Array.isArray(a))this.backups=a.slice(-3);}catch{}}
   const raw=storage.getItem(KEY);if(raw){let x;try{x=JSON.parse(raw);}catch{}if(validate(x)){this.state=migrate(x);if(x.campaign!==2){this.backup(x);this.migrated=true;this.dirty=true;this.generation++;this.local();}}else {this.backup(raw);this.status='corrupt';}}}catch{this.status='storage';}
 }
 backup(value){this.backups.push(value);this.backups=this.backups.slice(-3);try{this.storage.setItem(KEY+'-recovery',JSON.stringify(this.backups));}catch{}}
 local(){try{this.storage.setItem(KEY,JSON.stringify(this.state));this.localOK=true;return true;}catch{this.status='storage';return false;}}
 update(fn){fn(this.state);this.state.updated=Date.now();this.generation++;this.dirty=true;this.local();if(this.cloudOK&&!this.conflict)this.queue();}
 // Paid/rewarded effects commit as one local snapshot before the visible board changes.
 transact(fn){if(this.conflict)return false;const next=clone(this.state);if(fn(next)===false)return false;next.updated=Date.now();if(!validate(next))return false;
  try{this.storage.setItem(KEY,JSON.stringify(next));}catch{this.status='storage';return false;}
  this.state=next;this.localOK=true;this.generation++;this.dirty=true;if(this.cloudOK)this.queue();return true;
 }
 async connect(platform){this.platform=platform;this.cloudOK=false;const start=this.generation;try{const r=await platform.read();if(r.local){if(!['storage','corrupt'].includes(this.status))this.status='local';return;}
   if(r.data!==null&&!validate(r.data)){this.backup(r.data);this.status='invalid-cloud';return;}
   if(r.data&&r.data.campaign!==2){this.backup(r.data);this.migrated=true;}
   const remote=r.data?migrate(r.data):null,empty=Object.keys(this.state.done).length===0&&!this.state.current&&!Object.keys(this.state.walk.done).length&&!this.state.walk.current&&!this.state.wallet.spent&&!Object.keys(this.state.adClaims||{}).length;
   if(remote&&JSON.stringify(remote)!==JSON.stringify(this.state)){
    if(empty&&!this.dirty&&this.generation===start){this.backup(this.state);this.state=clone(remote);this.local();this.cloudOK=true;this.status='synced';}
    else {this.conflict={local:clone(this.state),remote:clone(remote)};this.backup(this.conflict);this.status='conflict';}
   }else {this.cloudOK=true;this.status='synced';if(!remote||this.dirty)this.queue();}
  }catch{this.status='offline';}
 }
 resolve(which){if(!this.conflict)return;this.backup({local:clone(this.state),remote:this.conflict.remote});if(which==='remote')this.state=clone(this.conflict.remote);this.conflict=null;this.cloudOK=true;this.status='synced';this.update(()=>{});}
 recovery(){return this.backups.flatMap(x=>validate(x)?[x]:x&&typeof x==='object'?[x.local,x.remote].filter(validate):[]).map(migrate).filter((x,i,a)=>a.findIndex(y=>JSON.stringify(y)===JSON.stringify(x))===i);}
 restore(value){if(!validate(value))return false;this.backup(clone(this.state));this.state=migrate(value);this.update(()=>{});return true;}
 queue(){const snapshot=clone(this.state),gen=this.generation;this.serial=this.serial.then(async()=>{if(!this.cloudOK||this.conflict||gen!==this.generation)return;try{await this.platform.write(snapshot);if(gen===this.generation){this.dirty=false;this.status='synced';}}catch{this.cloudOK=false;this.status='offline';}});return this.serial;}
}
