import {contracts} from './contracts.js';
import {has,machineEdges} from './layouts.js';
export const EDGE={feed:['source','assembly'],toA:['assembly','a'],paintIn:['a','paint'],paintOut:['paint','b'],polishIn:['a','polish'],polishOut:['polish','b'],bypass:['a','b'],testIn:['b','test'],stampIn:['test','stamp'],packIn:['b','pack'],ship:['pack','ship'],hold:['b','buffer'],release:['buffer','b'],reject:['ship','buffer'],repair:['buffer','source']};
export function newRun(index=0){const c=contracts[index];return {schema:2,index,items:[],queue:c.feed.map((kind,i)=>({id:i+1,kind,paint:false,polished:false,mark:0,tested:false,stage:0})),buffer:[],delivered:[],deliveredIds:[],feed:false,routePaint:true,routeShip:true,testKind:0,stampMark:1,fast:false,clock:0,spawn:0,nextId:c.feed.length+1,returns:0,changes:0,done:false,events:[],blocked:false};}
export function capacity(upgrades){return upgrades.includes('buffer')?5:3;}
export function route(s,key){if(s.done)return;s[key]=!s[key];s.changes++;s.events.push({type:'switch',key});}
export function tune(s,key){if(s.done)return;if(key==='testKind')s.testKind=(s.testKind+1)%3;else s.stampMark=s.stampMark===1?2:1;s.changes++;s.events.push({type:'switch',key});}
export function returnBuffer(s){if(s.done||!s.buffer.length)return false;for(const [i,p] of s.buffer.entries()){Object.assign(p,{delay:i*.5,paint:false,polished:false,mark:0,tested:false,stage:0});move(p,'repair');s.items.push(p);}s.returns+=s.buffer.length;s.buffer=[];s.blocked=false;s.events.push({type:'return'});return true;}
export function sortQueue(s){s.queue.sort((a,b)=>a.kind-b.kind);s.events.push({type:'sort'});}
export function releaseBuffer(s,index=0){if(s.done||!s.buffer[index]||s.items.some(p=>p.edge==='release'&&p.t<.34))return false;const [p]=s.buffer.splice(index,1);p.stage=p.paint?2:1;move(p,'release');s.items.push(p);s.events.push({type:'release',id:p.id});return true;}
const move=(p,edge)=>{p.edge=edge;p.t=0;p.work=0;delete p.setting;};
export function feedOne(s){if(s.done||!s.queue.length||s.spawn>0||s.items.length>=7||s.items.some(p=>p.edge==='feed'&&p.t<.7))return false;const p=s.queue.shift();move(p,'feed');s.items.push(p);s.spawn=2.7;s.events.push({type:'feed',id:p.id});return true;}
export function duration(edge,upgrades=[]){if(edge==='polishIn')return upgrades.includes('brush')?.7:1.4;if(edge==='testIn')return 1.6;if(edge==='stampIn')return upgrades.includes('stamp')?.55:1.1;return (edge==='feed'?1.15:.8)*(upgrades.includes('drive')?.7:1);}
export function advance(s,dt,upgrades=[]){
 if(s.done)return;s.clock+=dt;s.spawn=Math.max(0,s.spawn-dt);s.blocked=false;
 if(s.feed)feedOne(s);
 const removed=new Set();const ordered=[...s.items].sort((a,b)=>b.t-a.t),features=k=>has(s.index,k);
 const downstream=()=>features('test')?'testIn':'packIn';
 for(const p of ordered){
  if(p.delay>0){p.delay=Math.max(0,p.delay-dt);continue;}
  if(s.items.some(q=>q!==p&&q.edge===p.edge&&q.t>p.t&&q.t-p.t<.32))continue;
  p.t=Math.min(1,p.t+dt/(p.edge==='bypass'?1.8:1.35)*(s.fast&&upgrades.includes('express')?1.25:1));if(p.t<1)continue;
  const busy=edge=>s.items.some(q=>q!==p&&q.edge===edge&&q.t<.34);
  const next=edge=>{if(!busy(edge))move(p,edge);};
  if(['feed','paintIn','polishIn','testIn','stampIn','packIn'].includes(p.edge)){
   if(p.edge==='testIn'&&p.work===0&&p.kind!==s.testKind&&!upgrades.includes('jig'))continue;
   if(p.edge==='testIn'&&p.work===0&&upgrades.includes('jig'))s.testKind=p.kind;
   // Latch the die at contact. Changing a knob cannot repaint a moving stamp.
   if(p.edge==='stampIn'&&p.setting===undefined)p.setting=s.stampMark;
   p.work+=dt;if(p.work<duration(p.edge,upgrades))continue;
   let edge,type;
   if(p.edge==='feed'){edge='toA';type='assemble';}
   if(p.edge==='paintIn'){edge='paintOut';type='paint';}
   if(p.edge==='polishIn'){edge='polishOut';type='polish';}
   if(p.edge==='testIn'){edge='packIn';type='test';}
   if(p.edge==='stampIn'){edge='ship';type='stamp';}
   if(p.edge==='packIn'){edge=features('stamp')?'stampIn':'ship';type='pack';}
   if(busy(edge))continue;
   if(type==='assemble')p.stage=1;
   if(type==='paint'){p.paint=true;p.polished=false;p.stage=2;}
   if(type==='polish')p.polished=true;
   if(type==='test')p.tested=true;
   if(type==='stamp')p.mark=p.setting;
   if(type==='pack')p.stage=3;
   s.events.push({type,id:p.id,kind:p.kind});move(p,edge);
  }else if(p.edge==='toA'){
   const edge=features('paint')?(s.routePaint?'paintIn':features('polish')?'polishIn':'bypass'):features('polish')?(s.routePaint?'polishIn':'bypass'):'bypass';next(edge);
  }else if(['paintOut','polishOut','bypass'].includes(p.edge))next(features('hold')&&!s.routeShip?'hold':downstream());
  else if(p.edge==='ship'){
   const c=contracts[s.index],match=c.orders.findIndex((o,i)=>!s.delivered.includes(i)&&o.kind===p.kind&&o.paint===p.paint&&!!o.polished===!!p.polished&&(o.mark||0)===(p.mark||0)&&(!features('test')||p.tested)&&(!c.priority||i===s.delivered.length));
   if(match>=0){s.delivered.push(match);s.deliveredIds.push(p.id);removed.add(p.id);s.events.push({type:'deliver',kind:p.kind,paint:p.paint,id:p.id});}
   else{move(p,'reject');s.events.push({type:'reject',kind:p.kind,id:p.id});}
  }else if(p.edge==='release')next(downstream());
  else if(p.edge==='repair'){s.queue.push({...p});removed.add(p.id);s.events.push({type:'repaired',id:p.id});}
  else if(p.edge==='hold'||p.edge==='reject'){
   if(s.buffer.length<capacity(upgrades)){s.buffer.push({...p});removed.add(p.id);s.events.push({type:'hold',id:p.id});}else{s.blocked=true;s.feed=false;}
  }
 }
 s.items=s.items.filter(p=>!removed.has(p.id));
 if(s.delivered.length===contracts[s.index].orders.length){s.done=true;s.feed=false;s.events.push({type:'win'});}
 if(!s.queue.length&&!s.items.some(p=>p.edge==='repair'))s.feed=false;
}
export function validRun(r){
 if(!r||r.schema!==2||!Number.isInteger(r.index)||!contracts[r.index]||!['items','queue','buffer','delivered','deliveredIds','events'].every(k=>Array.isArray(r[k])))return false;
 const c=contracts[r.index],parts=[...r.items,...r.queue,...r.buffer];
 if(parts.length+r.delivered.length!==c.feed.length||r.deliveredIds.length!==r.delivered.length||new Set([...parts.map(p=>p.id),...r.deliveredIds]).size!==c.feed.length||new Set(r.delivered).size!==r.delivered.length)return false;
 if(!r.deliveredIds.every((id,i)=>Number.isInteger(id)&&id>0&&id<=c.feed.length&&c.feed[id-1]===c.orders[r.delivered[i]]?.kind)||!parts.every(p=>p.kind===c.feed[p.id-1]))return false;
 if(!r.delivered.every(i=>Number.isInteger(i)&&c.orders[i])||!parts.every(p=>Number.isInteger(p.id)&&p.id>0&&p.id<=c.feed.length&&[0,1,2].includes(p.kind)&&['paint','polished','tested'].every(k=>typeof p[k]==='boolean')&&[0,1,2].includes(p.mark)&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=3))return false;
 if(!r.items.every(p=>machineEdges(r.index)[p.edge]&&Number.isFinite(p.t)&&p.t>=0&&p.t<=1&&Number.isFinite(p.work)&&p.work>=0&&(!('setting' in p)||[1,2].includes(p.setting))))return false;
 return ['clock','spawn','returns','changes'].every(k=>Number.isFinite(r[k])&&r[k]>=0)&&['feed','routePaint','routeShip','done','fast'].every(k=>typeof r[k]==='boolean')&&[0,1,2].includes(r.testKind)&&[1,2].includes(r.stampMark)&&r.done===(r.delivered.length===c.orders.length);
}
