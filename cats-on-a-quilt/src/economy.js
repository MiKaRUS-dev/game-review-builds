import {solve,won} from './rules.js';
export const PRICES={paw:25,untangle:15};
export const START_COINS=60;
export const claimKey=(mode,index,kind)=>`${mode}:${index}:${kind}`;
export function claim(s,key){s.adClaims??={};if(s.adClaims[key])return false;s.adClaims[key]=true;return true;}
// Earnings derive from best saved results: reloads and replays cannot mint another reward.
export function earnings(s){return START_COINS+Object.values(s.done).reduce((n,m)=>n+20+(m===2?10:0),0)+Object.values(s.walk?.done||{}).reduce((n,r)=>n+20+(r.medal===2?10:0),0);}
export const balance=s=>earnings(s)-(s.wallet?.spent||0);
export function spend(s,kind){const cost=PRICES[kind];if(!cost||balance(s)<cost)return false;s.wallet??={spent:0};s.wallet.spent+=cost;return true;}
export function quiltOffer(level,placed,kind){
 if(won(level,placed))return {reason:'boostFinished'};
 const current=solve(level,placed,1,100000);
 if(kind==='paw'){
  if(!current.solutions.length)return {reason:current.exhausted?'boostBusy':'boostDead'};
  const id=level.pieces.findIndex((_,i)=>!placed[i]);return {kind,id,next:{...placed,[id]:current.solutions[0][id]}};
 }
 if(kind!=='untangle')return {reason:'boostBusy'};
 if(current.solutions.length)return {reason:'boostUnneeded'};
 if(current.exhausted)return {reason:'boostBusy'};
 const ids=Object.keys(placed),candidates=[];
 for(let mask=1;mask<2**ids.length;mask++){const removed=ids.filter((_,i)=>mask&(1<<i));if(removed.length<ids.length||ids.length===1)candidates.push(removed);}
 candidates.sort((a,b)=>a.length-b.length);let remaining=150000;
 for(const removed of candidates.slice(0,32)){const next={...placed};removed.forEach(i=>delete next[i]);const result=solve(level,next,1,Math.min(remaining,15000));remaining-=result.nodes;
  if(result.solutions.length)return {kind,removed:removed.map(Number),next};if(remaining<=0)break;
 }
 return {reason:'boostBusy'};
}
