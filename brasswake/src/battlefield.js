import {collisionContext,freeAt,dist} from './navigation.js';
import {pickupRadius} from './progression.js';
import {roomPlanFor} from './room-plans.js';

const emit=(s,e)=>{s.events.push(e);if(s.events.length>80)s.events.shift();};
const rewardSeed=(seed,i)=>((Math.imul(seed^i,1664525)+1013904223)>>>0)/4294967296;
const defining=p=>p.kind==='wall'||p.kind==='explosive';
const planScore=props=>100*Number(props.some(p=>p.kind==='wall'))+100*Number(props.some(p=>p.kind==='explosive'))+props.length;
function placeRoomPlan(s,room,placements,turn,base){
 const d=s.layout.decks[room],accepted=[];
 // Candidate geometry never enters shared navigation caches. All four trials
 // start with the same real colliders and have their own temporary collider list.
 const ctx={layout:base.layout,colliders:[...base.colliders]};
 const rotated=placements.map((placement,index)=>{
  let {x,z}=placement;for(let i=0;i<turn;i++)[x,z]=[-z,x];
  return {...placement,index,x,z,width:turn%2?placement.depth:placement.width,depth:turn%2?placement.width:placement.depth};
 }).sort((a,b)=>Number(defining(b))-Number(defining(a))||a.index-b.index);
 for(const placement of rotated){
  const {kind,width,depth,index}=placement,radius=Math.hypot(width,depth)/2;
  const p={id:`prop-${room}-${index}`,kind,x:d.x+placement.x,z:d.z+placement.z,width,depth,hp:kind==='wall'?1:kind==='crate'?28:20,maxHp:kind==='wall'?1:kind==='crate'?28:20,broken:false,room,drop:rewardSeed(s.seed,room*23+index+1)};
  if(s.props.length+accepted.length>=64)break;
  if(Math.abs(placement.x)+width/2>d.r-.15||Math.abs(placement.z)+depth/2>d.r-.15||Math.abs(placement.x)+Math.abs(placement.z)+(width+depth)/2>d.r*1.42-.21)continue;
  if(s.objects.some(o=>dist(o,p)<radius+1.6)||dist(s.layout.spawn,p)<radius+1.2||dist(s.layout.exit,p)<radius+1.2)continue;
  // Keep the complete footprint out of bridge approach lanes and objectives.
  if(s.layout.links.some(([a,b])=>(a===room||b===room)&&segmentHit(s.layout.decks[a],s.layout.decks[b],p,.75)!==null))continue;
  if(!freeAt(p.x,p.z,ctx,radius+.18))continue;
  accepted.push(p);ctx.colliders.push(p);
 }
 return accepted;
}
export function initBattlefield(s){
 s.props=[];s.loot=[];
 const dressing=s.layout.scenery.filter(o=>['crate','barrel'].includes(o.kind));s.layout.scenery=s.layout.scenery.filter(o=>!['crate','barrel'].includes(o.kind));s.layout.key+=':props2:plans32';
 for(const [i,o]of dressing.entries()){const d=s.layout.decks[o.deck];s.props.push({id:o.id,kind:o.kind,x:d.x+o.x,z:d.z+o.z,width:o.width||o.radius*2||.85,depth:o.depth||o.radius*2||.85,hp:28,maxHp:28,broken:false,room:o.deck,drop:rewardSeed(s.seed,i+301)});}
 for(const [room]of s.layout.decks.entries()){
  const placements=roomPlanFor(s,room).props,base=collisionContext(s);let best=[],score=-1;
  // A fixed, bounded order breaks ties reproducibly. Prefer retaining the plan's
  // useful cover/explosive choices over a larger pile of decorative containers.
  for(let turn=0;turn<4;turn++){
   const candidate=placeRoomPlan(s,room,placements,turn,base),value=planScore(candidate);
   if(value>score){best=candidate;score=value;}
  }
  s.props.push(...best);
 }
}
// Exact first point of impact, used for both cover and target ordering.
export function segmentHit(a,b,o,pad=0){
 const vx=b.x-a.x,vz=b.z-a.z;
 if(o.radius!==undefined){const dx=a.x-o.x,dz=a.z-o.z,r=o.radius+pad,c=dx*dx+dz*dz-r*r;if(c<=0)return 0;const q=vx*vx+vz*vz;if(!q)return null;const h=dx*vx+dz*vz,disc=h*h-q*c;if(disc<0)return null;const t=(-h-Math.sqrt(disc))/q;return t>=0&&t<=1?t:null;}
 let lo=0,hi=1;for(const [start,v,center,half]of [[a.x,vx,o.x,o.width/2+pad],[a.z,vz,o.z,o.depth/2+pad]]){if(Math.abs(v)<1e-9){if(Math.abs(start-center)>half)return null;}else{const p=(center-half-start)/v,q=(center+half-start)/v;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));if(lo>hi)return null;}}return lo;
}
export function firstCoverHit(s,a,b){
 let hit=null;
 for(const o of collisionContext(s).colliders){const t=segmentHit(a,b,o,.04);if(t!==null&&(!hit||t<hit.t))hit={t,prop:(s.props||[]).find(p=>p.id===o.id),x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};}
 return hit;
}
export function lineOfFire(s,a,b){return !firstCoverHit(s,a,b);}
function effect(s,type,p,extra={}){s.effects.push({id:++s.serial,type,x:p.x,z:p.z,life:.5,...extra});if(s.effects.length>100)s.effects.shift();}
export function damageProp(s,p,damage,hurt){
 if(!p||p.broken||p.kind==='wall')return false;
 p.hp=Math.max(0,p.hp-damage);p.hitAt=s.time;if(p.hp>0)return false;
 p.broken=true;s.runStats||={};s.runStats.propsBroken=(s.runStats.propsBroken||0)+1;effect(s,'break',p,{kind:p.kind,life:.65});
 if(p.kind==='explosive'){
  const radius=s.expedition?.relics.includes('shrapnel')?3.9:3;
  effect(s,'blast',p,{radius,life:.65});emit(s,{type:'blast',x:p.x,z:p.z});
  for(const actor of [s.player,...s.allies,...s.enemies])if(actor.hp>0&&dist(actor,p)<radius)hurt(s,actor,actor.kind?48:18);
  for(const other of s.props)if(other!==p&&!other.broken&&dist(other,p)<radius)damageProp(s,other,48,hurt);
 }else{
  emit(s,{type:'break',x:p.x,z:p.z});
  const guaranteed=s.expedition?.relics.includes('salvage'),kind=p.drop<.14?'heal':p.drop<.42||guaranteed?'coins':null;
  if(kind)dropLoot(s,kind,p.x,p.z,kind==='heal'?18:1);
 }
 return true;
}
export function tickBattlefield(s,dt){
 if(!s.loot||s.player.hp<=0)return;
 s.loot=s.loot.filter(o=>{o.life-=dt;const d=dist(o,s.player),canHeal=[s.player,...s.allies].some(a=>a.hp>0&&a.hp<a.maxHp);if(o.kind==='heal'&&!canHeal)return o.life>0;
  if(d<.65){if(o.kind==='heal'){healSquad(s,o.value*(s.expedition?.relics.includes('medkit')?1.5:1));emit(s,{type:'heal'});}else if(s.expedition){s.expedition.coins+=o.value;emit(s,{type:'coin',x:o.x,z:o.z});}return false;}
  if(d<pickupRadius(s)){const travel=Math.min(d,dt*8);o.x+=(s.player.x-o.x)/(d||1)*travel;o.z+=(s.player.z-o.z)/(d||1)*travel;}return o.life>0;});
}
export function dropLoot(s,kind,x,z,value){
 s.loot||=[];const same=s.loot.find(o=>o.kind===kind&&dist(o,{x,z})<1.2&&o.value+value<=100);
 if(same){same.value+=value;same.life=120;return;}
 if(s.loot.length>=64){const merge=s.loot.find(o=>o.kind===kind&&o.value+value<=100);if(merge){merge.value+=value;return;}return;}
 s.loot.push({id:++s.serial,kind,x,z,value,life:120});
}
// Share a finite healing pool equally; a full ally's share goes to the remaining wounded.
// Downed allies require a deliberate revive and never consume or receive this pool.
export function healSquad(s,amount){
 let remaining=amount,healed=0,targets=[s.player,...s.allies].filter(a=>a.hp>0&&a.hp<a.maxHp);
 while(remaining>.001&&targets.length){const share=remaining/targets.length;let used=0;for(const a of targets){const n=Math.min(a.maxHp-a.hp,share);a.hp+=n;used+=n;effect(s,'heal',a,{life:.7});}remaining-=used;healed+=used;targets=targets.filter(a=>a.hp<a.maxHp-.001);if(used<=.001)break;}
 s.runStats||={};s.runStats.healing=(s.runStats.healing||0)+healed;return healed;
}
export function validBattlefield(s){
 if(s.props===undefined&&s.loot===undefined)return true;
 const n=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b,pos=p=>p&&n(p.x,-70,70)&&n(p.z,-70,70);
 return Array.isArray(s.props)&&s.props.length<=64&&new Set(s.props.map(p=>p.id)).size===s.props.length&&s.props.every(p=>pos(p)&&typeof p.id==='string'&&['crate','barrel','explosive','wall'].includes(p.kind)&&n(p.width,.1,4)&&n(p.depth,.1,4)&&n(p.hp,0,p.maxHp)&&n(p.maxHp,1,100)&&typeof p.broken==='boolean'&&Number.isInteger(p.room)&&p.room>=0&&p.room<s.layout.decks.length&&n(p.drop,0,1))&&Array.isArray(s.loot)&&s.loot.length<=64&&s.loot.every(p=>pos(p)&&['coins','heal'].includes(p.kind)&&n(p.value,1,100)&&n(p.life,0,120));
}
