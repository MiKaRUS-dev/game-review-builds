import {levels} from './levels.js';
import {special,clone,won,undo,preview,suggest} from './rules.js';
export const KEY='lantern-tide.save.v1';
export const SHOP=Object.freeze([{id:'hammer',price:20},{id:'beam',price:35},{id:'sun',price:40},{id:'shuffle',price:15},{id:'rewind',price:15}].map(Object.freeze));
const BOOSTERS=SHOP.map(item=>item.id),ACTION_BOOSTERS=BOOSTERS.filter(id=>id!=='rewind'),OLD_BOOSTERS=['hammer','beam','shuffle'],LIMIT=100000000;
const HINT_FIELDS=['level','board','ice','buds','crates','vines','bells','seed','colors','moves','turn','collected','direction','wind','usedReward','score','combo'];
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const arr=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
function stateValid(s,history=true,legacy=false,refundTypes=ACTION_BOOSTERS){
  if(!s||!int(s.level,0,legacy?23:levels.length-1)||!levels[s.level])return false;
  const l=levels[s.level];
  if(!arr(s.board,36,t=>special(t)||int(t,0,(l.colors||4)-1))||!arr(s.ice,36,n=>int(n,0,2))||!arr(s.buds,36,n=>int(n,0,2)))return false;
  if(!int(s.seed,1,4294967295)||s.colors!==(l.colors||4)||!int(s.moves,0,l.moves+3)||!int(s.turn,0,l.moves+3))return false;
  if(!arr(s.collected,4,n=>int(n,0,legacy?36*(l.moves+3):LIMIT))||!['up','down'].includes(s.direction)||s.wind!==!!l.wind||typeof s.usedReward!=='boolean')return false;
  const initialDirection=l.gravity||'down';
  const direction=s.wind&&s.turn%2?(initialDirection==='down'?'up':'down'):initialDirection;
  if(s.direction!==direction)return false;
  if(JSON.stringify(s.bells)!==JSON.stringify(l.bells||[]))return false;
  const buds=new Map(l.buds||[]),ice=new Map(l.ice||[]);
  if(s.buds.some((n,i)=>n>(buds.get(i)||0))||s.ice.some((n,i)=>n>(ice.get(i)||0)))return false;
  if(!legacy){
    if(!arr(s.crates,36,n=>int(n,0,2))||!arr(s.vines,36,n=>int(n,0,1))||!int(s.score,0,LIMIT)||!int(s.combo,0,5))return false;
    const crates=new Map(l.crates||[]);
    if(s.crates.some((n,i)=>n>(crates.get(i)||0)))return false;
    if(s.vines.some((n,i)=>n&&(s.ice[i]||s.crates[i]||s.buds[i]||s.bells.includes(i))))return false;
    if(s.crates.some((n,i)=>n&&(s.ice[i]||s.vines[i]||s.buds[i]||s.bells.includes(i))))return false;
    if(s.refundBooster!==undefined&&(history||!refundTypes.includes(s.refundBooster)))return false;
    if(s.refundedBooster!==undefined)return false;
  }
  if(s.moves+s.turn!==l.moves+(s.usedReward?3:0))return false;
  if(history&&(!Array.isArray(s.history)||s.history.length>40||s.history.some(h=>!h||h.level!==s.level||!stateValid(h,false,legacy,refundTypes))))return false;
  return true;
}
export function validState(s,history=true){return stateValid(s,history,false);}
export function freshSave(){return {version:4,hintUsage:Array(levels.length).fill(0),hintCache:Array(levels.length).fill(null),rewardProgress:-1,best:Array(levels.length).fill(null),highScores:Array(levels.length).fill(0),coins:80,inventory:{hammer:2,beam:1,sun:1,shuffle:2,rewind:3},active:null,prefs:{lang:null,sound:true,music:true,motion:false},seen:[]};}
function saveValid(v,version=4){
  const legacy=version===1;
  if(!v||v.version!==version||!arr(v.best,legacy?24:levels.length,(n,i)=>n===null||int(n,0,levels[i].moves+3)))return false;
  let gap=false;for(const n of v.best){if(n===null)gap=true;else if(gap)return false;}
  const p=v.prefs;if(!p||![null,'ru','en'].includes(p.lang)||!['sound','music','motion'].every(k=>typeof p[k]==='boolean'))return false;
  if(!Array.isArray(v.seen)||v.seen.length>32||v.seen.some(s=>typeof s!=='string'||s.length>24))return false;
  if(!legacy&&(!arr(v.highScores,levels.length,n=>int(n,0,LIMIT))||!int(v.coins,0,LIMIT)||!v.inventory||(version===2?OLD_BOOSTERS:BOOSTERS).some(id=>!int(v.inventory[id],0,99))))return false;
  const cleared=v.best.filter(n=>n!==null).length;
  if(version>=3&&!int(v.rewardProgress,-1,cleared))return false;
  if(version===4&&(!arr(v.hintUsage,levels.length,n=>int(n,0,LIMIT))||!arr(v.hintCache,levels.length,(cache,i)=>cache===null||(v.hintUsage[i]>0&&hintCacheValid(cache,i)))))return false;
  const unlocked=Math.min(cleared,legacy?23:levels.length-1);
  return v.active===null||(stateValid(v.active,true,legacy,version===2?OLD_BOOSTERS:ACTION_BOOSTERS)&&v.active.level<=unlocked);
}
export function validSave(v){return saveValid(v,4);}
export function migrateSave(v){
  if(validSave(v))return clone(v);
  if(saveValid(v,3)||saveValid(v,2)){
    const next=clone(v);next.version=4;next.hintUsage=Array(levels.length).fill(0);next.hintCache=Array(levels.length).fill(null);
    if(v.version===2){next.inventory.sun=1;next.inventory.rewind=3;next.rewardProgress=-1;}
    return validSave(next)?next:null;
  }
  if(!saveValid(v,1))return null;
  const next=freshSave();
  next.best.splice(0,24,...v.best);next.prefs=clone(v.prefs);next.seen=clone(v.seen);
  next.coins+=v.best.reduce((n,b,i)=>n+(b===null?0:30+(b>=levels[i].star?15:0)),0);
  const upgrade=s=>({...clone(s),crates:Array(36).fill(0),vines:Array(36).fill(0),score:0,combo:0});
  if(v.active){next.active=upgrade(v.active);next.active.history=v.active.history.map(upgrade);}
  return validSave(next)?next:null;
}
export function createStorage(storage){
  let warning=false,stale=false;
  function load(){
    try{
      const primary=storage.getItem(KEY);
      if(primary){try{const v=JSON.parse(primary);if(validSave(v))return v;const migrated=migrateSave(v);if(migrated){save(migrated);return migrated;}}catch{} warning=true;try{storage.setItem(KEY+'.recovery',primary.slice(0,250000));}catch{}}
      const backup=storage.getItem(KEY+'.backup');
      if(backup){warning=true;try{const v=JSON.parse(backup);if(validSave(v))return v;const migrated=migrateSave(v);if(migrated){save(migrated);return migrated;}}catch{}}
    }catch{warning=true;}
    return freshSave();
  }
  function save(v){
    if(stale)return false;
    if(!validSave(v)){warning=true;return false;}
    try{
      const old=storage.getItem(KEY);if(old){try{const parsed=JSON.parse(old);if(validSave(parsed)||saveValid(parsed,3)||saveValid(parsed,2)||saveValid(parsed,1))storage.setItem(KEY+'.backup',old);}catch{}}
      storage.setItem(KEY,JSON.stringify(v));return true;
    }catch{warning=true;return false;}
  }
  // Refuse a stale reward view (including another tab's already committed claim).
  // One synchronous primary write contains both the item/effect and the claim.
  function commit(next,expected){
    try{if(JSON.stringify(JSON.parse(storage.getItem(KEY)))!==JSON.stringify(expected)){warning=true;stale=true;return false;}}
    catch{warning=true;return false;}
    return save(next);
  }
  return {load,save,commit,get warning(){return warning;}};
}
export function recordClear(save,state){
  if(!validSave(save))return {save,first:false,improved:false,coinsEarned:0};
  if(!validState(state)||!won(state,levels[state.level])||state.level>Math.min(save.best.filter(n=>n!==null).length,levels.length-1))return {save:clone(save),first:false,improved:false,coinsEarned:0};
  const v=clone(save),previous=v.best[state.level];
  const first=previous===null,star=state.moves>=levels[state.level].star&&(previous===null||previous<levels[state.level].star);
  const previousScore=v.highScores[state.level];
  const scoreCoins=Math.max(0,Math.floor(Math.min(state.score,10000)/500)-Math.floor(Math.min(previousScore,10000)/500));
  const earned=(first?30:0)+(star?15:0)+scoreCoins;
  v.highScores[state.level]=Math.max(previousScore,state.score);
  v.coins=Math.min(LIMIT,v.coins+earned);
  v.best[state.level]=Math.max(previous??-1,state.moves);v.active=null;
  return {save:v,first,improved:state.moves>(previous??-1),coinsEarned:v.coins-save.coins};
}
export function purchase(save,id){
  if(!validSave(save))return {save,ok:false,reason:'invalid-save'};
  const next=clone(save),item=SHOP.find(item=>item.id===id);
  if(!item)return {save:next,ok:false,reason:'unknown-item'};
  // Undo must be able to refund every booster still represented in history.
  const refundable=(save.active?.history||[]).filter(snapshot=>snapshot.refundBooster===id).length;
  if(save.inventory[id]+refundable>=99)return {save:next,ok:false,reason:'stock-full'};
  if(save.coins<item.price)return {save:next,ok:false,reason:'insufficient-funds'};
  next.coins-=item.price;next.inventory[id]++;
  return {save:next,ok:true,reason:null};
}

// The active snapshot must match: a previously consumed history cannot be replayed
// with a newer inventory. The caller persists the returned save atomically.
function undoReason(save,state){
  if(!validSave(save))return 'invalid-save';
  if(!validState(state))return 'invalid-state';
  if(!save.active||JSON.stringify(save.active)!==JSON.stringify(state))return 'stale-state';
  if(!state.history.length)return 'no-history';
  if(!save.inventory.rewind)return 'empty-stock';
  const previous=state.history.at(-1),refund=previous.refundBooster;
  const moveCost=refund?0:1,bonus=state.usedReward&&!previous.usedReward?3:0;
  if((previous.usedReward&&!state.usedReward)||state.turn!==previous.turn+moveCost||state.moves!==previous.moves-moveCost+bonus||state.score<previous.score)return 'invalid-history';
  if(refund&&save.inventory[refund]>=99)return 'stock-full';
  return null;
}
export function canUndo(save,state=save?.active){return undoReason(save,state)===null;}
export function consumeUndo(save,state=save?.active){
  const reason=undoReason(save,state);
  if(reason)return {save,state,ok:false,reason};
  const next=clone(save),prior=undo(state),refund=prior.refundedBooster;
  delete prior.refundedBooster;
  next.inventory.rewind--;
  if(ACTION_BOOSTERS.includes(refund))next.inventory[refund]++;
  next.active=prior;
  if(!validSave(next))return {save,state,ok:false,reason:'invalid-history'};
  return {save:next,state:prior,ok:true,reason:null};
}
export function canWorkshopReward(save,item='coins'){
  if(!validSave(save)||save.rewardProgress>=save.best.filter(n=>n!==null).length)return false;
  if(item==='coins')return save.coins<LIMIT;
  if(!BOOSTERS.includes(item))return false;
  const refundable=(save.active?.history||[]).filter(snapshot=>snapshot.refundBooster===item).length;
  return save.inventory[item]+refundable<99;
}
export function grantWorkshopReward(save,item='coins',milestone=save?.best?.filter(n=>n!==null).length){
  if(!validSave(save))return {save,ok:false,coinsEarned:0,reason:'invalid-save'};
  if(milestone!==save.best.filter(n=>n!==null).length)return {save,ok:false,coinsEarned:0,reason:'stale-offer'};
  if(!canWorkshopReward(save,item))return {save,ok:false,coinsEarned:0,reason:save.coins>=LIMIT?'coin-limit':'already-claimed'};
  const next=clone(save);next.rewardProgress=save.best.filter(n=>n!==null).length;
  if(item==='coins')next.coins=Math.min(LIMIT,next.coins+20);
  else next.inventory[item]++;
  return {save:next,ok:true,coinsEarned:next.coins-save.coins,reason:null};
}

// Keep only gameplay context: history and rendering annotations must not turn a
// repeated recommendation into a new purchase. Explicit ordering survives reload.
function hintKey(state){return JSON.stringify(Object.fromEntries(HINT_FIELDS.map(key=>[key,state[key]])));}
function hintCacheValid(cache,level){
  if(!cache||typeof cache.key!=='string'||cache.key.length>8192||!int(cache.index,0,35)||!['h','v'].includes(cache.orientation))return false;
  try{
    const state=JSON.parse(cache.key);
    return state?.level===level&&stateValid({...state,history:[]})&&state.moves>0&&!won(state,levels[level])&&hintKey(state)===cache.key&&preview(state,cache.index,cache.orientation).valid;
  }catch{return false;}
}
function hintOffer(save,state){
  const denied=(reason,freeLeft=0,cost=0)=>({available:false,cost,freeLeft,cached:false,reason,action:null});
  if(!validSave(save))return denied('invalid-save');
  if(!validState(state))return denied('invalid-state');
  const freeLeft=Math.max(0,3-save.hintUsage[state.level]);
  if(!save.active||JSON.stringify(save.active)!==JSON.stringify(state))return denied('stale-state',freeLeft);
  if(won(state,levels[state.level]))return denied('already-won',freeLeft);
  if(state.moves<=0)return denied('no-moves',freeLeft);
  const key=hintKey(state),last=save.hintCache[state.level],cached=last?.key===key;
  const action=cached?{index:last.index,orientation:last.orientation,preview:preview(state,last.index,last.orientation)}:suggest(state,levels[state.level]);
  if(!action?.preview.valid)return denied('no-legal-action',freeLeft);
  const cost=cached||freeLeft>0?0:5;
  if(save.coins<cost)return denied('insufficient-funds',freeLeft,cost);
  return {available:true,cost,freeLeft,cached,reason:null,action,key};
}
export function quoteHint(save,state=save?.active){
  const {action,key,...quote}=hintOffer(save,state);return quote;
}
export function consumeHint(save,state=save?.active){
  const offer=hintOffer(save,state),{cost,freeLeft,cached,reason}=offer;
  if(!offer.available)return {save,action:null,ok:false,cost,freeLeft,cached,reason};
  const next=clone(save);
  if(!cached){
    next.coins-=cost;next.hintUsage[state.level]=Math.min(LIMIT,next.hintUsage[state.level]+1);
    next.hintCache[state.level]={key:offer.key,index:offer.action.index,orientation:offer.action.orientation};
  }
  return {save:next,action:offer.action,ok:true,cost,freeLeft:Math.max(0,3-next.hintUsage[state.level]),cached,reason:null};
}
