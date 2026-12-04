import {dist,toward,faceToward,selectTarget,move,freeAt,clearPath} from './navigation.js';
import {lineOfFire} from './battlefield.js';
import {bossDefinition,BOSS_ATTACKS,bossAttackGeometry} from './bosses.js';

const living=s=>[s.player,...s.allies].filter(a=>a.hp>0);
function hazard(s,p,radius,delay,damage){s.hazards||=[];if(s.hazards.length>=32)return;s.hazards.push({id:++s.serial,x:p.x,z:p.z,radius,delay,total:delay,life:.6,damage,enemy:true});}
function volley(s,e,aim,h,offsets,speed=8){for(const offset of offsets){const a=Math.atan2(aim.x-e.x,aim.z-e.z)+offset;h.attack(s,e,{x:e.x+Math.sin(a)*10,z:e.z+Math.cos(a)*10},14,speed,'enemy');}}
function spawnGuards(s,e){s.spawnQueue||=[];if(s.enemies.filter(v=>v.hp>0).length+s.spawnQueue.length>12)return;for(const side of [-1,1])s.spawnQueue.push({id:++s.serial,kind:e.bossAct>1?'sharpshooter':'gunner',x:e.x+side*2,z:e.z+1,delay:2,total:2,elite:false,roomDeck:e.roomDeck});}

// Every attack commits to a displayed aim before it deals damage. Difficulty changes
// the moves available, never removes the anticipation or bypasses physical cover.
export function tickEnemyCombat(s,e,dt,ctx,h){
 if(e.kind==='warden'&&bossDefinition(e.bossId))return tickChapterBoss(s,e,dt,ctx,h);
 const candidates=living(s),target=e.kind==='warden'?s.player:selectTarget(e,candidates);e.moving=false;if(!target)return;
 const d=dist(e,target),speed=e.speed||1,rate=e.attackRate||1,scale=e.damageScale||1;
 if(d>11&&!e.aggro&&e.kind!=='warden')return;
 if(e.kind==='warden'&&d<18)s.bossEngaged=true;
 if(e.pin>0&&e.kind!=='warden'){e.wind=0;e.chargeLeft=0;return;}
 if(e.chargeLeft>0){
  const before={x:e.x,z:e.z};move(e,e.chargeX*12*speed*dt,e.chargeZ*12*speed*dt,ctx);e.chargeLeft=Math.max(0,e.chargeLeft-dt);e.moving=true;
  for(const a of candidates)if(dist(a,e)<1.15&&!(e.chargeHit||[]).includes(a.id)){h.hurt(s,a,(e.kind==='assassin'?15:20)*scale);(e.chargeHit||=[]).push(a.id);}
  if(dist(before,e)<.01)e.chargeLeft=0;return;
 }
 if(e.burstAt&&s.time>=e.burstAt){volley(s,e,e.aim,h,[-.55,-.18,.18,.55],9);e.burstAt=0;}
 if(e.kind==='healer'&&e.cd<=0&&e.wind<=0){const friend=s.enemies.filter(a=>a.id!==e.id&&a.hp>0&&a.hp<a.maxHp&&dist(a,e)<7&&lineOfFire(s,e,a)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(friend){e.healTarget=friend.id;e.wind=1;e.attackType='heal';e.aim={x:friend.x,z:friend.z};}}
 faceToward(e,e.wind>0&&e.aim?e.aim:target,dt,e.kind==='warden'?4:7);
 if(e.wind>0){
  e.wind=Math.max(0,e.wind-dt);if(e.wind>0)return;e.act=e.kind==='warden'?.55:.3;
  if(e.attackType==='heal'){const a=s.enemies.find(a=>a.id===e.healTarget&&a.hp>0);if(a&&dist(a,e)<8){a.hp=Math.min(a.maxHp,a.hp+22);h.fx(s,'heal',a.x,a.z,{life:.7,fromX:e.x,fromZ:e.z});}e.cd=4/rate;return;}
  if(['charger','assassin'].includes(e.kind)){const length=dist(e,e.aim)||1;e.chargeX=(e.aim.x-e.x)/length;e.chargeZ=(e.aim.z-e.z)/length;e.chargeLeft=Math.min(.65,length/(12*speed));e.chargeHit=[];e.cd=(e.kind==='assassin'?2.5:3.2)/rate;return;}
  if(['gunner','sharpshooter','healer'].includes(e.kind)){h.attack(s,e,e.aim,e.kind==='sharpshooter'?19:e.kind==='healer'?8:11,e.kind==='sharpshooter'?16:9,'enemy');if(e.elite&&e.kind==='gunner')volley(s,e,e.aim,h,[-.2,.2],9);}
  else if(e.kind==='bomber'){s.bombs||=[];if(s.bombs.length<8)s.bombs.push({id:++s.serial,x:e.x,z:e.z,tx:e.aim.x,tz:e.aim.z,age:0,enemy:true,duration:.95,radius:e.elite?2.9:2.3,damage:16*scale});h.event(s,'launch');}
  else if(e.kind==='stormcaller')hazard(s,e.aim,e.elite?2.8:2.2,.8,20*scale);
  else if(e.kind==='warden'){
   const pattern=e.bossPattern||0,attack=e.attackType||(e.volley?'volley':'slam');
   if(attack==='ring'){for(let i=0;i<12;i++){const a=i*Math.PI/6+(e.cycle%2)*.13;h.attack(s,e,{x:e.x+Math.sin(a)*10,z:e.z+Math.cos(a)*10},12,7,'enemy');}}
   else if(attack==='summon'){spawnGuards(s,e);h.fx(s,'rally',e.x,e.z,{radius:4,enemy:true,life:.8});}
   else if(attack==='storm'){for(const [x,z]of [[0,0],[-3,1.5],[3,-1.5]])hazard(s,{x:e.aim.x+x,z:e.aim.z+z},2.4,1.3,22*scale);}
   else if(attack==='volley'||attack==='barrage'){volley(s,e,e.aim,h,e.bossAct===2?[-.65,-.32,0,.32,.65]:[-.38,0,.38]);if(pattern>=1)e.burstAt=s.time+.45;}
   else {h.fx(s,'blast',e.aim.x,e.aim.z,{radius:e.slamRadius||3.2,enemy:true,life:.5});for(const a of candidates)if(dist(a,e.aim)<(e.slamRadius||3.2))h.hurt(s,a,28*scale);if(pattern>=2)hazard(s,e.aim,2.2,1.1,14*scale);}
  }else if(dist(e,target)<2.1&&lineOfFire(s,e,target))h.hurt(s,target,(e.kind==='runner'?10:e.kind==='bulwark'?22:16)*scale);
  e.cd=(e.kind==='warden'?2.7:e.kind==='gunner'?2.2:e.kind==='sharpshooter'?3:e.kind==='bomber'?3.6:e.kind==='stormcaller'?4:1.25)/rate;return;
 }
 const reach={sharpshooter:13,bomber:10,gunner:8,healer:8,stormcaller:11,warden:6,charger:7,assassin:6}[e.kind]||1.5;
 const blocked=['runner','sentry','splitter','bulwark','gunner','sharpshooter','healer','charger','assassin'].includes(e.kind)&&!lineOfFire(s,e,target);
 if((d>reach||blocked)&&e.pin<=0){
  let dest=target;if(e.kind==='assassin'&&d>5){const a=Math.atan2(e.x-target.x,e.z-target.z)+.8;const flank={x:target.x+Math.sin(a)*4,z:target.z+Math.cos(a)*4};if(freeAt(flank.x,flank.z,ctx))dest=flank;}
  toward(e,dest,({runner:3.7,assassin:4.2,charger:2.7,warden:1.9,bulwark:1.8}[e.kind]||2.5)*speed*(e.slow>0?(e.slowFactor||.6):1),dt,ctx,false);
 }else if(e.cd<=0&&e.pin<=0){
  e.aim={x:target.x,z:target.z};e.attackType=['charger','assassin'].includes(e.kind)?'charge':e.kind==='stormcaller'?'storm':'attack';e.wind=e.kind==='warden'||e.kind==='sharpshooter'?1.15:e.kind==='charger'?1.05:e.kind==='assassin'?.85:e.kind==='stormcaller'?1.1:e.kind==='bomber'?.95:e.kind==='gunner'?.8:.5;
  if(e.kind==='warden'){e.cycle=(e.cycle||0)+1;const pattern=e.bossPattern||0;e.volley=(e.bossAct>0||s.contract===2||e.hp<e.maxHp*.5)&&e.cycle%2===0;e.attackType=pattern>=4&&e.cycle%5===0?'ring':pattern>=3&&e.cycle%4===0?'summon':pattern>=2&&e.cycle%3===0?'storm':e.volley?(pattern>=1?'barrage':'volley'):'slam';e.wind=e.attackType==='summon'?1.5:1.15;}
 }
}
export function tickHazards(s,dt,h){
 s.hazards||=[];for(const zone of s.hazards){if(zone.delay>0){zone.delay=Math.max(0,zone.delay-dt);continue;}if(!zone.fired){zone.fired=true;h.fx(s,zone.bossAttack==='storm'?'shock':'blast',zone.x,zone.z,{radius:zone.radius,enemy:true,life:.45});for(const a of living(s))if(dist(a,zone)<zone.radius&&(!zone.bossZone||lineOfFire(s,zone,a)))h.hurt(s,a,zone.damage);}zone.life=Math.max(0,zone.life-dt);}s.hazards=s.hazards.filter(zone=>zone.life>0);
}

// Chapter bosses keep a single committed attack: phase changes affect the next choice,
// never cancel a warning or stack a second attack on top of the first.
export function tickChapterBoss(s,e,dt,ctx,h){
 const definition=bossDefinition(e.bossId);if(!definition)return;
 const target=s.player,candidates=living(s);e.moving=false;if(!target||target.hp<=0)return;
 const d=dist(e,target),scale=e.damageScale||1;if(d<18)s.bossEngaged=true;
 if(e.chargeLeft>0){
  const before={x:e.x,z:e.z},next={x:e.x+e.chargeX*11*dt,z:e.z+e.chargeZ*11*dt};if(!clearPath(e,next,ctx,.7)){e.chargeLeft=0;return;}move(e,e.chargeX*11*dt,e.chargeZ*11*dt,ctx);e.chargeLeft=Math.max(0,e.chargeLeft-dt);e.moving=true;
  for(const a of candidates)if(dist(e,a)<1.15&&lineOfFire(s,e,a)&&!(e.chargeHit||[]).includes(a.id)){h.hurt(s,a,22*scale);(e.chargeHit||=[]).push(a.id);}
  if(dist(before,e)<.01)e.chargeLeft=0;return;
 }
 faceToward(e,e.wind>0&&e.aim?e.aim:target,dt,4);
 if(e.wind>0){
  e.wind=Math.max(0,e.wind-dt);if(e.wind>0)return;
  const attack=BOSS_ATTACKS[e.attackType];if(!attack){e.cd=2;return;}
  const geometry=bossAttackGeometry(e);e.act=.55;
  // Attack rate affects recovery within a floor; it cannot erase anticipation.
  e.cd=Math.max(1.6,attack.recovery/(e.attackRate||1));
  if(e.attackType==='charge'){const length=Math.min(8,dist(e,e.aim));e.chargeX=Math.sin(geometry.angle);e.chargeZ=Math.cos(geometry.angle);e.chargeLeft=length/11;e.cd+=e.chargeLeft;e.chargeHit=[];}
  for(const ray of geometry.rays)if((s.shots?.length||0)<160)h.attack(s,e,{x:e.x+Math.sin(ray.angle)*20,z:e.z+Math.cos(ray.angle)*20},attack.damage,ray.speed,'enemy');
  for(const zone of geometry.zones){
   s.hazards||=[];if(s.hazards.length>=32)break;
   s.hazards.push({id:++s.serial,...zone,delay:.45,total:.45,life:.6,damage:attack.damage*scale,enemy:true,bossZone:true,bossAttack:e.attackType});
  }
  if(e.attackType==='summon'){
   s.spawnQueue||=[];const active=s.enemies.filter(a=>a.hp>0),guards=active.filter(a=>a.kind!=='warden').length+s.spawnQueue.length;
   for(let i=0;i<2&&guards+i<6&&active.length+s.spawnQueue.length<80;i++){
    const side=i?-1:1,kind=e.bossPhase===2?(i?'healer':'sharpshooter'):(i?'charger':'gunner');
    let point={x:e.x+side*2.4,z:e.z+1};if(!freeAt(point.x,point.z,ctx))point={x:e.x,z:e.z+side*2.4};
    if(freeAt(point.x,point.z,ctx))s.spawnQueue.push({id:++s.serial,kind,...point,delay:2,total:2,elite:false,roomDeck:e.roomDeck});
   }h.fx(s,'rally',e.x,e.z,{radius:4,enemy:true,life:.8});
  }
  return;
 }
 if(e.pin>0)return;
 const phase=e.hp<e.maxHp*.5?2:1,sequence=definition.sequences[phase-1],next=sequence[(e.cycle||0)%sequence.length],attack=BOSS_ATTACKS[next];
 if(d>attack.reach||(['charge','fan','crossfire'].includes(next)&&!lineOfFire(s,e,target))){toward(e,target,1.9*(e.speed||1)*(e.slow>0?(e.slowFactor||.6):1),dt,ctx,false);return;}
 if(e.cd>0)return;
 e.bossPhase=phase;e.cycle=(e.cycle||0)+1;e.attackType=next;e.aim={x:target.x,z:target.z};
 e.wind=attack.wind;e.bossWindTotal=attack.wind;e.volley=['fan','crossfire','wheel'].includes(next);
}
