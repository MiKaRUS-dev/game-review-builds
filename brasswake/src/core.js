import {bossDefinition,BOSS_ATTACKS} from './bosses.js';
import {roomClearedAt} from './rooms.js';
// Pure deterministic simulation. World units are metres; rendering and input share this geometry.
export const ROLES=['anchor','blast','guard','medic'];
export const KITS={standard:{cost:0},boots:{cost:22},lens:{cost:140},bandage:{cost:185},capacitor:{cost:240},scatter:{cost:165},arc:{cost:260},repeater:{cost:360},rifle:{cost:520}};
export const RULES={shotDamage:16,shotInterval:.34,shotRange:10,dashCooldown:2.8,commandCooldown:9,anchorHold:2.7,blastDamage:24,blastRadius:2.7,heal:12};
export function kitStats(id){return {health:id==='bandage'?130:100,revive:id==='bandage'?.75:.55,damage:id==='scatter'?6:id==='arc'?14:id==='lens'?28:RULES.shotDamage,interval:id==='scatter'?.75:id==='arc'?.6:id==='lens'?.46:RULES.shotInterval,dash:id==='boots'?1.7:RULES.dashCooldown,command:id==='capacitor'?6:RULES.commandCooldown,pellets:id==='scatter'?5:1,range:id==='scatter'?5.5:RULES.shotRange};}
import {firstCoverHit,lineOfFire,segmentHit,damageProp,tickBattlefield,validBattlefield,dropLoot} from './battlefield.js';
import {normalizeWorkshop,WEAPONS} from './workshop.js';
import {difficultyFor} from './campaign.js';
import {ENEMIES} from './enemies.js';
import {tickEnemyCombat,tickHazards} from './enemy-combat.js';
import {initializeExpedition,expeditionStats,tickExpedition,interactExpedition,chooseExpedition,recordExpedition,validExpedition,hasRelic,endExpedition} from './expedition.js';
import {ensureProgression,rank,gainXP,dropXP,collectXP,offerUpgrade,chooseUpgrade,validProgression,UPGRADES,pickupRadius} from './progression.js';
import {DECKS,LINKS,dist,clamp,onDeck,walkable,move,waypoint,collisionContext,toward,resolveProps,separateActors,selectTarget,faceToward,freeAt} from './navigation.js';
export {DECKS,LINKS,dist,clamp,onDeck,walkable,move,waypoint};
export function profile(){return normalizeWorkshop({version:1,intel:0,runs:0,wins:0,mastery:0,roles:['anchor'],kits:['standard'],kit:'standard',captain:'rally',contract:0,settled:[],pennant:false});}
export function normalizeProfile(p){const n=profile();if(!p||typeof p!=='object')return n;for(const k of ['intel','runs','wins','mastery'])n[k]=clamp(Math.floor(Number(p[k])||0),0,999999);n.roles=ROLES.filter(r=>r==='anchor'||(Array.isArray(p.roles)&&p.roles.includes(r)));n.kits=Object.keys(KITS).filter(r=>r==='standard'||(Array.isArray(p.kits)&&p.kits.includes(r)));n.kit=n.kits.includes(p.kit)?p.kit:'standard';n.captain=['rally',...(n.runs>0?['breaker']:[]),...(n.wins>=2?['veil']:[])].includes(p.captain)?p.captain:'rally';n.contract=clamp(Math.floor(p.contract)||0,0,Math.min(2,n.mastery));n.settled=Array.isArray(p.settled)?p.settled.filter(x=>typeof x==='string').slice(-100):[];n.pennant=!!p.pennant;for(const k of ['workshopVersion','weapon','weapons','upgrades','expeditionRecords','campaign','difficulty','protocol'])if(Object.hasOwn(p,k))n[k]=p[k];if(!p.workshopVersion){delete n.workshopVersion;if(!Object.hasOwn(p,'weapon'))delete n.weapon;}return normalizeWorkshop(n);}
export function purchase(p,id){if(!Object.hasOwn(KITS,id)||p.kits.includes(id)||p.intel<KITS[id].cost)return false;p.intel-=KITS[id].cost;p.kits.push(id);p.kit=id;return true;}
export function heroStats(s){const v=s.expedition?expeditionStats(s):kitStats(s.kit);const melee=['sabre','pike'].includes(s.kit);v.range+=melee?.6*rank(s,'reach'):3*rank(s,'longshot');v.damage*=1+.15*rank(s,'powder');v.interval*=1-.08*rank(s,'haste');v.command*=1-.1*rank(s,'tactics');v.dash*=1-.1*rank(s,'slipstream');v.regen=.15*rank(s,'fieldheal');v.reduction=1-(hasRelic(s,'plating')?.85:1)*(1-.06*rank(s,'armor'))*(s.allies.some(a=>a.role==='guard'&&a.hp>0&&dist(a,s.player)<3.8)?.65:1);return v;}
export function createExpedition(p,seed=Date.now()>>>0,starter='none'){normalizeWorkshop(p);return initializeExpedition(createRun({...p,kit:p.weapon},seed,starter),p);}
export {endExpedition,pickupRadius};
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function event(s,type,data={}){s.events.push({type,...data});if(s.events.length>80)s.events.shift();}
function enemy(s,kind,x,z){const hp={sentry:42,runner:28,gunner:34,warden:720}[kind]*(1+s.contract*.18);const e={id:++s.serial,kind,x,z,hp,maxHp:hp,face:0,cd:1.1,wind:0,pin:0,flash:0,moving:false};s.enemies.push(e);return e;}
function ally(s,role,x,z){const hp=role==='guard'?90:60;const a={id:++s.serial,role,x,z,hp,maxHp:hp,cd:.5,down:0,face:0,act:0,flash:0};s.allies.push(a);return a;}
export function createRun(p,seed=Date.now()>>>0,starter='none'){
 const s={version:1,id:`${Date.now()}-${seed}`,seed,serial:0,time:0,contract:p.contract,captain:p.captain,kit:p.kit,status:'playing',player:{id:0,x:0,z:14,hp:100,maxHp:100,face:Math.PI,cd:0,dash:0,dashLeft:0,command:0,inv:0,act:0,flash:0,moving:false},allies:[],enemies:[],shots:[],effects:[],events:[],objects:[],cargo:0,intel:0,rescued:[],kills:0,alarm:0,patrolAt:99999,boss:false,choice:null,formation:'follow',revives:0,runStats:{weaponKills:0}};
 s.seed=Math.imul(s.seed^(s.seed>>>16),2246822507)>>>0;s.seed=Math.imul(s.seed^(s.seed>>>13),3266489909)>>>0;s.seed^=s.seed>>>16;s.seed>>>=0;
 const wing=ROLES.slice(1);for(let i=wing.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[wing[i],wing[j]]=[wing[j],wing[i]];}if(p.runs===0){wing[0]='blast';wing[1]=random(s)>.5?'guard':'medic';}
 s.objects=[{id:'escape',kind:'escape',x:0,z:14},{id:'cage0',kind:'cage',x:-2,z:1,role:'anchor',done:false},{id:'cage1',kind:'cage',x:-12,z:-11,role:wing[0],done:false},{id:'cage2',kind:'cage',x:12,z:-11,role:wing[1],done:false},{id:'supply',kind:'supply',x:-8,z:-8,done:false},{id:'vault',kind:'vault',x:9,z:-8,done:false},{id:'engine',kind:'engine',x:0,z:-25,done:false}];
 s.player.hp=kitStats(s.kit).health;s.player.maxHp=s.player.hp;
 if(starter!=='none'&&p.roles.includes(starter))ally(s,starter,1,14);
 enemy(s,'sentry',2,-1);enemy(s,'runner',-2,-3);
 for(const side of [-1,1]){enemy(s,'gunner',side*(11.2+random(s)*1.2),-7.5-random(s));enemy(s,'sentry',side*(8.5+random(s)),-12);enemy(s,'runner',side*12,-13);if(s.contract>0)enemy(s,'runner',side*13,-13);}
 enemy(s,'warden',0,-23);enemy(s,'gunner',-4,-24);enemy(s,'gunner',4,-24);if(s.contract===2){enemy(s,'runner',-3,-20);enemy(s,'runner',3,-20);}
 ensureProgression(s);return s;
}
export function validRun(s){
 const num=(v,min=0,max=1e7)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 const pos=e=>e&&num(e.x,s.expedition?-70:-40,s.expedition?70:40)&&num(e.z,s.expedition?-70:-45,s.expedition?70:25)&&walkable(e.x,e.z,0,s.layout);
 const unit=e=>pos(e)&&num(e.hp)&&num(e.maxHp,1)&&e.hp<=e.maxHp&&Number.isInteger(e.id)&&num(e.cd)&&num(e.face,-1e4,1e4);
 try{return !!s&&validExpedition(s)&&validBattlefield(s)&&s.version===1&&typeof s.id==='string'&&s.id.length<100&&['playing','lost','escaped'].includes(s.status)&&unit(s.player)&&s.player.id===0&&num(s.player.dash)&&num(s.player.command)&&num(s.player.inv)&&num(s.player.dashLeft)&&(!s.player.dashLeft||(num(s.player.dashX,-1,1)&&num(s.player.dashZ,-1,1)))&&num(s.alarm,0,10)&&num(s.patrolAt)&&num(s.time)&&num(s.intel)&&num(s.cargo)&&num(s.seed,0,0xffffffff)&&Number.isInteger(s.serial)&&s.serial>=0&&[0,1,2].includes(s.contract)&&Array.isArray(s.enemies)&&s.enemies.length<=80&&s.enemies.every(e=>unit(e)&&Object.hasOwn(ENEMIES,e.kind))&&Array.isArray(s.allies)&&s.allies.length<=4&&s.allies.every(a=>unit(a)&&ROLES.includes(a.role))&&Array.isArray(s.objects)&&(s.expedition?s.objects.length>=1&&s.objects.length<=12:s.objects.length===7)&&s.objects.every(o=>pos(o)&&typeof o.id==='string'&&['escape','cage','supply','vault','engine',...(s.expedition?['gate','merchant','camp','event','relic']:[])].includes(o.kind)&&(o.kind!=='cage'||ROLES.includes(o.role)))&&new Set(s.objects.map(o=>o.id)).size===s.objects.length&&Array.isArray(s.shots)&&s.shots.length<=160&&s.shots.every(b=>b&&num(b.x,-70,70)&&num(b.z,-70,70)&&num(b.vx,-100,100)&&num(b.vz,-100,100)&&num(b.life,0,20)&&num(b.damage,0,1000))&&(!s.bombs||(Array.isArray(s.bombs)&&s.bombs.length<=8&&s.bombs.every(b=>b&&num(b.x,-70,70)&&num(b.z,-70,70)&&num(b.tx,-70,70)&&num(b.tz,-70,70)&&num(b.age,0,b.duration||(b.enemy?.95:.45)))))&&Array.isArray(s.rescued)&&s.rescued.every(r=>ROLES.includes(r))&&Array.isArray(s.effects)&&s.effects.length<=100&&s.effects.every(f=>f&&num(f.x,-70,70)&&num(f.z,-70,70)&&num(f.life,0,10)&&typeof f.type==='string')&&Array.isArray(s.events)&&s.events.length<=80&&s.events.every(e=>e&&typeof e.type==='string')&&(!s.choice||(['escape','rescue','supply','vault','upgrade',...(s.expedition?['route','shop','camp','event','artifact']:[])].includes(s.choice.type)&&(s.choice.type!=='upgrade'||(Array.isArray(s.choice.options)&&s.choice.options.length>0&&s.choice.options.length<=3&&s.choice.options.every(id=>Object.hasOwn(UPGRADES,id))))&&(s.choice.type!=='rescue'||ROLES.includes(s.choice.role))))&&['rally','breaker','veil'].includes(s.captain)&&(Object.hasOwn(KITS,s.kit)||s.expedition&&Object.hasOwn(WEAPONS,s.kit))&&validProgression(s)&&validCombatState(s);}catch{return false;}
}
export function settlementPreview(s){return {secured:s.intel+(s.boss&&!s.expedition?12:0),cargo:s.cargo};}
export function settle(p,s){if(s.status==='playing'||p.settled.includes(s.id))return null;const secured=settlementPreview(s).secured,grant=p.runs===0?14:0,cargo=s.status==='escaped'?s.cargo:0;const result={secured,cargo,lost:s.status==='lost'?s.cargo:0,grant,total:secured+cargo+grant,rescued:[...new Set(s.rescued)],boss:s.boss,escaped:s.status==='escaped',retreated:!!s.retreated&&s.player.hp>0};p.intel+=result.total;p.runs++;if(result.escaped)p.wins++;if(result.escaped&&s.boss&&(!s.expedition||s.expedition.completed))p.mastery=Math.max(p.mastery,Math.min(3,s.contract+1));p.roles=[...new Set([...p.roles,...s.rescued])];p.settled.push(s.id);p.settled=p.settled.slice(-100);normalizeWorkshop(p);recordExpedition(p,s,result);return result;}
export function nearObject(s){const targets=[...s.objects.filter(o=>!o.done),...s.allies.filter(a=>a.hp<=0).map(a=>({...a,kind:'revive'}))];return targets.filter(o=>dist(o,s.player)<2.25).sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0]||null;}
export function interact(s){if(s.status!=='playing'||s.choice)return false;const o=nearObject(s);if(!o)return false;if(s.expedition&&['gate','merchant','camp','event','relic'].includes(o.kind))return interactExpedition(s,o);if(o.kind==='escape'){if(!s.rescued.length)return false;s.choice={type:'escape'};return true;}if(o.kind==='revive'){return false;}if(o.kind==='engine'&&!s.boss)return false;
 if(o.kind==='cage'){if(s.expedition&&!roomClearedAt(s,o))return false;if(s.enemies.some(e=>e.hp>0&&dist(e,o)<3))return false;o.done=true;s.rescued.push(o.role);s.intel+=6;gainXP(s,3);if(s.allies.length<4){const a=ally(s,o.role,o.x,o.z);if(s.expedition){a.maxHp+=heroStats(s).allyHealth;a.hp=a.maxHp;}}if(s.expedition&&!s.expedition.recruited.includes(o.role))s.expedition.recruited.push(o.role);event(s,'rescue',{x:o.x,z:o.z,role:o.role});s.choice={type:'rescue',role:o.role};}
 if(o.kind==='supply'){o.done=true;s.choice={type:'supply'};}
 if(o.kind==='vault'){s.choice={type:'vault'};}
 if(o.kind==='engine'){o.done=true;s.cargo+=30;event(s,'bounty',{x:o.x,z:o.z});}
 return true;
}
export function choose(s,id){if(s.expedition&&['route','shop','camp','event','artifact'].includes(s.choice?.type))return chooseExpedition(s,id);if(s.choice?.type==='upgrade')return chooseUpgrade(s,id);const c=s.choice;if(!c)return false;if(c.type==='escape'){if(id==='leave'){s.status='escaped';event(s,'escape');}}
 if(c.type==='supply'){if(id==='repair'){for(const a of [s.player,...s.allies]){a.hp=Math.min(a.maxHp,a.hp+40);a.down=0;}event(s,'heal',{x:s.player.x,z:s.player.z});}else{s.cargo+=12;}}
 if(c.type==='vault'&&id==='take'){s.objects.find(o=>o.id==='vault').done=true;s.cargo+=24;s.alarm+=1;s.patrolAt=s.time+5;event(s,'alarm');}
 s.choice=null;return true;
}
function fx(s,type,x,z,extra={}){s.effects.push({id:++s.serial,type,x,z,life:.5,...extra});if(s.effects.length>100)s.effects.shift();}
const stunRecovery=e=>e.kind==='warden'?2:1.5;
function stun(s,e,duration){
 // A shared recovery window prevents rapid fire, pellets and different crew
 // members from refreshing each other's control indefinitely. It is simulation
 // time, so pausing or saving never spends the target's recovery window.
 if(e.hp<=0||e.pin>0||(e.stunImmuneUntil||0)>s.time)return false;
 e.pin=e.kind==='warden'?Math.min(duration,1.35):duration;
 e.stunImmuneUntil=s.time+e.pin+stunRecovery(e);return true;
}
function hurt(s,e,amount,critical=false,weapon=false,crew=false){
 if(e.hp<=0||e.id===0&&e.inv>0||(e.shield||0)>0)return;
 const hostile=!!e.kind;if(hostile&&crew&&(e.markUntil||0)>s.time)amount*=1+(rank(s,'targetmark')===2?.35:.2);if(!hostile){if(hasRelic(s,'plating'))amount*=.85;if(e.id===0)amount*=1-.06*rank(s,'armor');if(s.allies.some(a=>a.role==='guard'&&a.hp>0&&dist(a,e)<3.8))amount*=.65;}
 amount=Math.max(0,Math.min(e.hp,amount));if(!amount)return;
 if(e.id===0){const r=s.expedition?.rooms?.list.find(r=>r.state==='active');if(r)r.flawless=false;if(s.expedition?.floorState.type==='boss')s.expedition.floorState.bossDamaged=true;s.reviveAction=null;}
 e.hp-=amount;e.flash=.25;e.hitAt=s.time;fx(s,'hit',e.x,e.z,{amount,enemy:hostile,life:.22});fx(s,'damageNumber',e.x,e.z,{amount,enemy:!hostile,critical,life:.8});
 s.runStats||={};s.runStats.weaponKills??=s.kills||0;if(hostile)s.runStats.damageDealt=(s.runStats.damageDealt||0)+amount;
 if(hostile)event(s,'hit',{x:e.x,z:e.z});
 if(e.id===0){e.inv=.35;event(s,'hurt');if(hasRelic(s,'thorns'))for(const foe of s.enemies)if(foe.hp>0&&dist(e,foe)<5)hurt(s,foe,8);if(e.hp<=0&&hasRelic(s,'secondwind')&&!s.secondWindUsed){s.secondWindUsed=true;e.hp=e.maxHp*.35;e.inv=2;fx(s,'heal',e.x,e.z,{life:1});event(s,'heal');return;}}
 if(e.hp>0)return;
 if(hostile){s.kills++;if(weapon)s.runStats.weaponKills=(s.runStats.weaponKills||0)+1;s.runStats.killsByKind||={};s.runStats.killsByKind[e.kind]=(s.runStats.killsByKind[e.kind]||0)+1;
  if(s.expedition){dropLoot(s,'coins',e.x,e.z,(e.kind==='warden'?12:1)+(hasRelic(s,'magnet')&&s.kills%3===0?1:0));if(hasRelic(s,'siphon')&&s.player.hp>0&&s.kills%3===0)s.player.hp=Math.min(s.player.maxHp,s.player.hp+1);}
  dropXP(s,e.x,e.z,e.kind==='warden'?10:2);s.intel+=e.kind==='warden'?8:s.expedition?(s.kills%3===0?1:0):1;e.death=e.kind==='warden'?1.2:.6;fx(s,'defeat',e.x,e.z,{life:e.death,radius:e.kind==='warden'?3:1.3});
  if(e.kind==='splitter'&&!e.child){s.spawnQueue||=[];for(const side of [-1,1])s.spawnQueue.push({id:++s.serial,kind:'runner',x:e.x+side*.8,z:e.z,delay:1.2,total:1.2,elite:false,child:true,roomDeck:e.roomDeck});}
  if(e.kind==='warden'){s.boss=true;event(s,'warden');}
  if(rank(s,'wildfire')&&e.burn>0&&(s.wildfireAt||0)<=s.time){s.wildfireAt=s.time+1;for(const next of s.enemies.filter(v=>v.hp>0&&dist(v,e)<4&&lineOfFire(s,e,v)).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,3)){if(!(next.burn>0)||!Number.isFinite(next.burnAt))next.burnAt=s.time+.5;next.burn=3;next.burnUntil=s.time+3;next.burnPower=Math.max(next.burnPower||2,e.burnPower||2);next.burnWeapon=true;fx(s,'tether',e.x,e.z,{tx:next.x,tz:next.z,life:.3,combo:true});}}
 }else if(e.role){e.down=1;event(s,'down',{role:e.role});}else{s.status='lost';s.reviveAction=null;event(s,'lost');}
}
function attack(s,from,target,damage,speed=30,type='bullet',offset=0){
 if(s.shots.length>=160)return;
 const angle=Math.atan2(target.x-from.x,target.z-from.z)+offset,dx=Math.sin(angle),dz=Math.cos(angle),captain=from.id===0;
 s.shots.push({id:++s.serial,originX:from.x,originZ:from.z,x:from.x+dx*.6,z:from.z+dz*.6,vx:dx*speed,vz:dz*speed,life:((captain?heroStats(s).range:from.kind==='sharpshooter'?22:from.kind?16:12)-.6)/speed,damage:damage*(from.kind?(from.damageScale||1):1),enemy:!!from.kind,weapon:captain,crew:!!from.role,type,hit:[],pierce:captain?rank(s,'pierce')+(heroStats(s).pierce||0):0,bounces:captain?rank(s,'ricochet'):0,arc:captain&&s.kit==='arc',chain:captain?(heroStats(s).chain||0):0,slow:captain?(heroStats(s).slow||0):0,critical:captain&&s.kit==='rifle'&&heroStats(s).mastery>=3,storm:captain&&rank(s,'storm')>0,stun:captain&&rank(s,'concussion')>0&&(from.shotCount||0)%4===0?.3+.3*rank(s,'concussion'):0});
 if(captain)from.face=angle;from.act=.18;fx(s,'muzzle',from.x+dx*.8,from.z+dz*.8,{life:.09,face:angle,enemy:!!from.kind});
 if(from.kind)event(s,'enemyShot',{x:from.x,z:from.z});
}
function chains(s,origin,count,damage,exclude=[],weapon=false){
 let from=origin;const hit=new Set([origin.id,...exclude]);
 for(let i=0;i<count;i++){const next=s.enemies.filter(e=>e.hp>0&&!hit.has(e.id)&&dist(e,from)<4&&lineOfFire(s,from,e)).sort((a,b)=>dist(a,from)-dist(b,from))[0];if(!next)break;fx(s,'tether',from.x,from.z,{tx:next.x,tz:next.z,life:.18,combo:true});hurt(s,next,weapon?captainDamage(s,next,damage):damage,false,weapon);if(weapon)applyOnHit(s,next);hit.add(next.id);from=next;}
}
function captainDamage(s,e,base){return base*(e.hp===e.maxHp?1+.15*rank(s,'deadeye'):1)*(e.burn>0?1+.12*rank(s,'searing'):1)*(rank(s,'killzone')&&dist(e,s.player)>8?1.25:1)*(e.hp/e.maxHp<.3?1+.2*rank(s,'execution'):1)*(hasRelic(s,'precision')&&dist(e,s.player)>8?1.35:1);}
function applyOnHit(s,e,shot={}){
 if(e.hp<=0)return;
 s.player.hitCount=(s.player.hitCount||0)+1;
 let stunDuration=shot.stun||0;
 if(rank(s,'killzone')&&dist(e,s.player)>8){e.slow=Math.max(e.slow||0,1);e.slowFactor=Math.min(e.slowFactor||1,.65);}
 if(shot.slow||hasRelic(s,'ice')&&s.player.hitCount%5===0){e.slow=2;e.slowFactor=1-(shot.slow||.4);}
 if(hasRelic(s,'ember')||rank(s,'embercraft')){if(!(e.burn>0)||!Number.isFinite(e.burnAt))e.burnAt=s.time+.5;e.burn=3;e.burnUntil=s.time+3;e.burnPower=Math.max(e.burnPower||2,rank(s,'embercraft')===2?3:2);e.burnWeapon=true;}
 if(heroStats(s).mastery>=3){
  if(s.kit==='frost'){e.frostHits=(e.frostHits||0)+1;if(e.frostHits%3===0)stunDuration=Math.max(stunDuration,.8);}
  if(s.kit==='sabre')s.player.hp=Math.min(s.player.maxHp,s.player.hp+1);
  if(['pike','scatter','tesla'].includes(s.kit))stunDuration=Math.max(stunDuration,.25);
 }
 if(stunDuration>0)stun(s,e,stunDuration+(hasRelic(s,'catalyst')?.5:0));
}
function captainAttack(s,target){
 const p=s.player,v=heroStats(s),angle=Math.atan2(target.x-p.x,target.z-p.z),direction={x:Math.sin(angle),z:Math.cos(angle)};
 if((p.skirmishUntil||0)>s.time){v.damage*=1+(rank(s,'skirmisher')===2?.4:.25);p.skirmishUntil=0;}
 if((p.stillTime||0)>=.65&&rank(s,'steady'))v.damage*=rank(s,'steady')===2?1.25:1.15;
 p.shotCount=(p.shotCount||0)+1;const onHit={stun:rank(s,'concussion')&&p.shotCount%4===0?.3+.3*rank(s,'concussion'):0};p.face=angle;p.act=.25;p.cd=v.interval;
 if(v.mode==='melee'||v.mode==='thrust'){
  const thrust=v.mode==='thrust';fx(s,thrust?'thrust':'slash',p.x,p.z,{face:angle,radius:v.range,life:.28});
  for(const e of s.enemies){if(e.hp<=0||dist(e,p)>v.range||!lineOfFire(s,p,e))continue;const dx=e.x-p.x,dz=e.z-p.z,forward=dx*direction.x+dz*direction.z,side=Math.abs(dx*direction.z-dz*direction.x);if(thrust?forward>0&&side<(v.width||.9):forward>dist(e,p)*.15){hurt(s,e,captainDamage(s,e,v.damage),false,true);applyOnHit(s,e,onHit);}}
  for(const prop of s.props||[])if(!prop.broken&&dist(prop,p)<v.range&&lineOfFire(s,p,{x:prop.x-direction.x*.6,z:prop.z-direction.z*.6})){const forward=(prop.x-p.x)*direction.x+(prop.z-p.z)*direction.z;if(forward>0)damageProp(s,prop,v.damage,hurt);}
 }else if(v.mode==='tesla'){
  const e=s.enemies.filter(e=>e.hp>0&&dist(e,p)<v.range&&lineOfFire(s,p,e)).sort((a,b)=>dist(a,target)-dist(b,target))[0];
  if(e){fx(s,'tether',p.x,p.z,{tx:e.x,tz:e.z,life:.3,combo:true});hurt(s,e,captainDamage(s,e,v.damage),false,true);applyOnHit(s,e,onHit);chains(s,e,(v.chain||3)+rank(s,'chaincraft'),v.damage*.7,[],true);}
 }else if(v.mode==='mortar'){
  const range=Math.min(v.range,dist(p,target));s.bombs||=[];if(s.bombs.length<8)s.bombs.push({id:++s.serial,x:p.x,z:p.z,tx:p.x+direction.x*range,tz:p.z+direction.z*range,age:0,duration:.7,radius:v.radius||3,damage:v.damage,weapon:true,stun:onHit.stun,slow:v.mastery>=3});
 }else{
  const type=v.mode==='frost'?'frost':s.kit==='rifle'?'heavy':'bullet';for(let i=0;i<v.pellets;i++)attack(s,p,target,v.damage,30,type,(i-(v.pellets-1)/2)*.085);
  if(v.mastery>=3&&s.kit==='standard'&&p.shotCount%4===0)attack(s,p,target,v.damage*.7,30,type,.035);
  if(v.mastery>=3&&s.kit==='repeater'&&p.shotCount%8===0)s.shots.at(-1).pierce+=2;
 }
 event(s,'shot',{weapon:s.kit,x:p.x,z:p.z});
}
function tickRevive(s,input,dt){
 const p=s.player,a=s.allies.filter(a=>a.hp<=0&&dist(a,p)<2.25).sort((a,b)=>dist(a,p)-dist(b,p))[0];
 if(!input.interact||!a||input.fire||Math.hypot(input.x||0,input.z||0)>.1||p.dashLeft>0||p.hp<=0||(p.hitAt!==undefined&&s.time-p.hitAt<.4)){s.reviveAction=null;return;}
 if(s.reviveAction?.id!==a.id)s.reviveAction={id:a.id,elapsed:0,total:5};
 s.reviveAction.elapsed=Math.min(5,s.reviveAction.elapsed+dt);
 if(s.reviveAction.elapsed>=5-1e-8){a.hp=a.maxHp*heroStats(s).revive;a.down=0;a.cd=1;s.revives++;event(s,'revive',{x:a.x,z:a.z,role:a.role});fx(s,'heal',a.x,a.z,{life:.8});s.reviveAction=null;}
}
function validCombatState(s){
 const n=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 if(s.reviveAction!=null&&(!s.allies.some(a=>a.id===s.reviveAction.id&&a.hp<=0)||!n(s.reviveAction.elapsed,0,5)||s.reviveAction.total!==5))return false;
 if(s.hazards!==undefined&&(!Array.isArray(s.hazards)||s.hazards.length>32||!s.hazards.every(h=>n(h.x,-70,70)&&n(h.z,-70,70)&&n(h.radius,.1,10)&&n(h.delay,0,10)&&n(h.life,0,10)&&n(h.damage,0,1000))))return false;
 if(s.wildfireAt!==undefined&&!n(s.wildfireAt,0,1e7))return false;
 if(s.player.stillTime!==undefined&&!n(s.player.stillTime,0,1))return false;
 if(s.enemies.some(e=>e.burnPower!==undefined&&!n(e.burnPower,0,3)||e.burnAt!==undefined&&!n(e.burnAt,0,1e7)||e.wind!==undefined&&!n(e.wind,0,20)))return false;
 if(s.enemies.some(e=>e.bossId&&(!(s.expedition?.contentVersion>=4)||(e.wind>0&&!e.aim)||e.aim&&(!n(e.aim.x,-70,70)||!n(e.aim.z,-70,70))||e.cycle!==undefined&&(!Number.isInteger(e.cycle)||!n(e.cycle,0,1e7))||['chargeX','chargeZ'].some(k=>e[k]!==undefined&&!n(e[k],-1,1))||e.chargeLeft>0&&(!n(e.chargeX,-1,1)||!n(e.chargeZ,-1,1))||e.chargeHit!==undefined&&(!Array.isArray(e.chargeHit)||e.chargeHit.length>5||e.chargeHit.some(id=>!Number.isInteger(id)||id<0)))))return false;
 if(s.hazards?.some(h=>h.bossZone!==undefined&&typeof h.bossZone!=='boolean'||h.bossAttack!==undefined&&!['slam','storm','siege'].includes(h.bossAttack)))return false;

 if(s.enemies.some(e=>e.bossId!==undefined&&(!bossDefinition(e.bossId)||e.kind!=='warden')||e.bossPhase!==undefined&&![1,2].includes(e.bossPhase)||e.bossWindTotal!==undefined&&!n(e.bossWindTotal,1.2,1.8)||e.bossId&&e.attackType!==undefined&&!Object.hasOwn(BOSS_ATTACKS,e.attackType)))return false;
 if([s.player,...s.enemies].some(a=>['markUntil','skirmishUntil','stillTime','burnPower','burnUntil'].some(k=>a[k]!==undefined&&!n(a[k],0,1e7))))return false;
 return s.enemies.every(e=>e.stunImmuneUntil===undefined||n(e.stunImmuneUntil,0,1e7))&&[s.player,...s.allies,...s.enemies].every(a=>['slow','burn','shield','chargeLeft'].every(k=>a[k]===undefined||n(a[k],0,20)));
}
export function dash(s,dx,dz){const p=s.player;if(p.dash>0||s.status!=='playing'||s.choice)return false;let len=Math.hypot(dx,dz);if(len<.1){dx=Math.sin(p.face);dz=Math.cos(p.face);len=1;}p.dashX=dx/len;p.dashZ=dz/len;p.dashLeft=.22;s.reviveAction=null;if(hasRelic(s,'ward'))for(const a of s.allies)if(a.hp>0)a.shield=.8;if(rank(s,'aftershock')){for(const e of s.enemies)if(e.hp>0&&dist(e,p)<3)hurt(s,e,14*rank(s,'aftershock'));fx(s,'shock',p.x,p.z,{radius:3,life:.4});}if(rank(s,'skirmisher'))p.skirmishUntil=s.time+2;if(rank(s,'mirror')){let removed=0;s.shots=s.shots.filter(b=>{if(b.enemy&&dist(b,p)<3&&removed<6){removed++;fx(s,'coverHit',b.x,b.z,{life:.25});return false;}return true;});if(removed)fx(s,'shock',p.x,p.z,{radius:3,life:.35});}p.dash=heroStats(s).dash;p.inv=.32;fx(s,'dash',p.x,p.z,{face:Math.atan2(p.dashX,p.dashZ)});event(s,'dash');return true;}
export function command(s){const p=s.player;if(p.command>0||s.status!=='playing'||s.choice)return false;if(s.captain==='rally'&&!s.allies.some(a=>a.hp>0)&&!hasRelic(s,'capacitor')){s.reviveAction=null;return false;}p.command=heroStats(s).command;p.act=.4;s.reviveAction=null;s.runStats||={};s.runStats.commands=(s.runStats.commands||0)+1;if(hasRelic(s,'echo')&&s.runStats.commands%3===0)p.command*=.5;if(hasRelic(s,'capacitor')){const targets=s.enemies.filter(e=>e.hp>0&&dist(e,p)<9&&lineOfFire(s,p,e)).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,3);for(const e of targets){hurt(s,e,24);fx(s,'tether',p.x,p.z,{tx:e.x,tz:e.z,life:.3,combo:true});}}for(const a of s.allies)if(a.hp>0)a.cd=0;if(s.captain==='breaker'){for(const e of s.enemies)if(e.hp>0&&dist(e,p)<5){stun(s,e,e.kind==='warden'?.85:2);hurt(s,e,18);}fx(s,'shock',p.x,p.z,{radius:5,life:.65});}else if(s.captain==='veil'){p.inv=2.5;for(const a of s.allies)if(a.hp>0)a.hp=Math.min(a.maxHp,a.hp+8);fx(s,'smoke',p.x,p.z,{radius:3,life:2.5});}else{for(const a of s.allies)if(a.hp>0)a.boost=3;fx(s,'rally',p.x,p.z,{radius:4,life:.7});}const ordered=s.enemies.filter(e=>e.hp>0&&dist(e,p)<9&&lineOfFire(s,p,e)).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,3);for(const e of ordered){if(rank(s,'targetmark')){e.markUntil=s.time+5;fx(s,'tether',p.x,p.z,{tx:e.x,tz:e.z,life:.4});}if(rank(s,'broadside')){hurt(s,e,12*s.allies.filter(a=>a.hp>0).length);fx(s,'shock',e.x,e.z,{radius:1.5,life:.4});}}event(s,'command');return true;}
export function companionStats(s,a){
 const v={interval:{anchor:3,blast:2.7,guard:1.3,medic:3.5}[a.role],remaining:a.cd||0,range:a.role==='guard'?2.6:9,boosted:(a.boost||0)>0,revive:heroStats(s).revive};
 v.interval*=1-.12*rank(s,'teamwork');if(hasRelic(s,'signal'))v.interval*=.8;if(v.boosted)v.interval*=.55;
 if(a.role==='anchor')Object.assign(v,{damage:8,stun:RULES.anchorHold+(hasRelic(s,'catalyst')?.5:0),bossStun:.85+(hasRelic(s,'catalyst')?.5:0)});
 if(a.role==='blast')Object.assign(v,{damage:RULES.blastDamage*(1+.2*rank(s,'demolition'))*(hasRelic(s,'fuse')?1.25:1),radius:RULES.blastRadius*(1+.25*rank(s,'demolition'))*(1+.15*rank(s,'volatile')),stunnedMultiplier:2});
 if(a.role==='guard')Object.assign(v,{damage:14,stun:.7+(hasRelic(s,'catalyst')?.5:0),shield:.35,radius:3.8});
 if(a.role==='medic')Object.assign(v,{damage:7,heal:RULES.heal,radius:5});
 return v;
}
function allyAction(s,a,target){const stats=companionStats(s,a);a.act=.4;
 if(a.role==='anchor'&&target){stun(s,target,target.kind==='warden'?stats.bossStun:stats.stun);hurt(s,target,stats.damage,false,false,true);fx(s,'tether',a.x,a.z,{tx:target.x,tz:target.z,life:.55});event(s,'tether');}
 if(a.role==='blast'&&target){s.bombs||=[];s.bombs.push({id:++s.serial,x:a.x,z:a.z,tx:target.x,tz:target.z,age:0});event(s,'launch');}
 if(a.role==='guard'&&target&&dist(a,target)<stats.range){hurt(s,target,stats.damage,false,false,true);stun(s,target,stats.stun);fx(s,'shock',target.x,target.z,{radius:1.4,role:'guard',face:a.face});}
 if(a.role==='medic'){const friend=[s.player,...s.allies].filter(f=>f.hp>0&&f.hp<f.maxHp&&dist(f,a)<stats.radius).sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp)[0];if(friend){friend.hp=Math.min(friend.maxHp,friend.hp+stats.heal);friend.down=0;fx(s,'heal',friend.x,friend.z,{life:.8,fromX:a.x,fromZ:a.z});event(s,'heal');}else if(target)attack(s,a,target,stats.damage,16,'spark');}
 a.cd=stats.interval;
}

export function step(s,input,dt){if(s.status!=='playing'||s.choice)return;dt=clamp(dt,0,.05);s.time+=dt;ensureProgression(s);s.runStats||={};const p=s.player,collision=collisionContext(s);
 for(const entity of [p,...s.allies,...s.enemies])resolveProps(entity,collision);
 // Older saves can contain a stunned ordinary enemy without a recovery timer.
 for(const e of s.enemies)if(e.pin>0&&!(e.stunImmuneUntil>s.time))e.stunImmuneUntil=s.time+e.pin+stunRecovery(e);
 for(const a of [p,...s.allies,...s.enemies])for(const k of ['cd','dash','command','inv','act','flash','pin','boost','death'])if(a[k]>0)a[k]=Math.max(0,a[k]-dt);
 for(const a of [p,...s.allies,...s.enemies])for(const k of ['slow','shield'])if(a[k]>0)a[k]=Math.max(0,a[k]-dt);
 let dx=input.x||0,dz=input.z||0,l=Math.hypot(dx,dz);p.moving=l>.1;p.stillTime=l>.1||p.dashLeft>0?0:Math.min(1,(p.stillTime||0)+dt);if(p.dashLeft>0){move(p,p.dashX*19*dt,p.dashZ*19*dt,collision);p.dashLeft=Math.max(0,p.dashLeft-dt);}else if(l>.1){move(p,dx/Math.max(1,l)*5*dt,dz/Math.max(1,l)*5*dt,collision);p.face=Math.atan2(dx,dz);}
 const active=s.enemies.filter(e=>e.hp>0);const nearest=active.filter(e=>dist(e,p)<heroStats(s).range&&lineOfFire(s,p,e)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
 if(input.fire&&input.aim)p.face=Math.atan2(input.aim.x-p.x,input.aim.z-p.z);
 if(input.fire&&p.cd<=0){const target=input.aim||nearest||{x:p.x+Math.sin(p.face)*10,z:p.z+Math.cos(p.face)*10};captainAttack(s,target);}
 tickRevive(s,input,dt);
 for(let i=0;i<s.allies.length;i++){
  const a=s.allies[i];if(a.hp<=0){a.moving=false;continue;}
  const target=selectTarget(a,active.filter(e=>dist(e,p)<14&&(a.role==='blast'||lineOfFire(s,a,e))),{range:a.role==='guard'?5:9,preferPinned:a.role==='blast'});
  let dest={x:p.x+Math.cos(i*2.4)*1.7,z:p.z+Math.sin(i*2.4)*1.7};
  if(target){
   const d=dist(a,target),preferred=a.role==='guard'?1.7:a.role==='anchor'?4.2:a.role==='blast'?5:4.8;
   if(a.role==='guard'||d<preferred-.7||d>preferred+1.1){
    // A ranged crewmate holds a firing position instead of orbiting the captain
    // through the target. The fallback formation still keeps them in the squad.
    const vx=a.x-target.x,vz=a.z-target.z,len=Math.hypot(vx,vz),angle=(a.id%8)*Math.PI/4;
    const position={x:target.x+(len>.1?vx/len:Math.cos(angle))*preferred,z:target.z+(len>.1?vz/len:Math.sin(angle))*preferred};
    if(dist(position,p)<8&&freeAt(position.x,position.z,collision))dest=position;else if(d<=9)dest={x:a.x,z:a.z};
   }else dest={x:a.x,z:a.z};
  }
  if(dist(a,dest)>.55)toward(a,dest,5.8,dt,collision,!target);else a.moving=false;
  if(target)faceToward(a,target,dt,8);if(a.cd<=0&&(target||a.role==='medic'))allyAction(s,a,target);
 }
 for(const e of active){if(e.burn>0){e.burnUntil??=s.time+e.burn;if((e.burnAt||0)<=s.time+1e-8&&(e.burnAt||0)<=e.burnUntil+1e-8){e.burnAt=(e.burnAt||s.time)+.5;hurt(s,e,e.burnPower||2,false,e.burnWeapon!==false);}e.burn=Math.max(0,e.burnUntil-s.time);}if(e.hp>0)tickEnemyCombat(s,e,dt,collision,{hurt,attack,fx,event});}
 tickHazards(s,dt,{hurt,fx,event});
 s.bombs||=[];for(const b of s.bombs){b.age+=dt;if(b.age>=(b.duration||.45)){
  const point={x:b.tx,z:b.tz},radius=b.enemy?b.radius:(b.radius||RULES.blastRadius*(1+.25*rank(s,'demolition')))*(1+.15*rank(s,'volatile')),damage=b.enemy?b.damage:(b.damage||RULES.blastDamage*(1+.2*rank(s,'demolition')))*(hasRelic(s,'fuse')?1.25:1);let combo=false;
  for(const e of b.enemy?[p,...s.allies]:s.enemies)if(e.hp>0&&dist(e,point)<radius){if(e.pin>0)combo=true;hurt(s,e,(b.weapon?captainDamage(s,e,damage):damage)*(!b.enemy&&e.pin>0?2:1),false,!!b.weapon,!b.enemy&&!b.weapon);if(b.weapon)applyOnHit(s,e,b);if(!b.enemy&&b.slow){e.slow=2;e.slowFactor=.6;}}
  for(const prop of s.props||[])if(!prop.broken&&dist(prop,point)<radius)damageProp(s,prop,damage,hurt);
  fx(s,'blast',b.tx,b.tz,{radius,life:.65,combo,enemy:!!b.enemy});event(s,combo?'combo':'blast');
 }}s.bombs=s.bombs.filter(b=>b.age<(b.duration||.45));
 for(const b of s.shots){
  const travel=Math.min(dt,b.life),old={x:b.originX??b.x,z:b.originZ??b.z},next={x:b.x+b.vx*travel,z:b.z+b.vz*travel};delete b.originX;delete b.originZ;b.life-=dt;b.hit||=[];
  const cover=firstCoverHit(s,old,next),targets=(b.enemy?[p,...s.allies]:active).filter(e=>e.hp>0&&!b.hit.includes(e.id)).map(e=>({e,t:segmentHit(old,next,{x:e.x,z:e.z,radius:e.kind==='warden'?1:.52})})).filter(v=>v.t!==null&&(!cover||v.t<cover.t)).sort((a,b)=>a.t-b.t);
  b.x=next.x;b.z=next.z;let redirected=false,stopped=false;
  for(const {e}of targets){
   const pinned=e.pin>0,weapon=b.weapon===true||(b.weapon===undefined&&!b.enemy&&b.type!=='spark');let amount=b.damage;if(weapon){amount=captainDamage(s,e,amount);if(b.critical&&b.hit.length===0)amount*=1.5;}if(!b.enemy&&e.kind==='bulwark'&&Math.cos(Math.atan2(p.x-e.x,p.z-e.z)-e.face)>.35)amount*=.4;hurt(s,e,amount,b.critical,weapon,!!b.crew);b.hit.push(e.id);if(weapon)applyOnHit(s,e,b);
   if(b.arc)chains(s,e,(b.chain||2)+rank(s,'chaincraft')+(heroStats(s).mastery>=3?1:0),b.damage*.55,b.hit,true);if(b.storm&&pinned)chains(s,e,3,b.damage*.75,b.hit,true);
   if(b.bounces>0){const nextTarget=active.filter(v=>v.hp>0&&!b.hit.includes(v.id)&&dist(v,e)<4&&lineOfFire(s,e,v)).sort((a,c)=>dist(a,e)-dist(c,e))[0];if(nextTarget){const d=dist(e,nextTarget)||1,speed=Math.hypot(b.vx,b.vz);b.x=e.x;b.z=e.z;b.vx=(nextTarget.x-e.x)/d*speed;b.vz=(nextTarget.z-e.z)/d*speed;b.damage*=.6;b.bounces--;b.life=Math.max(b.life,4/speed);redirected=true;break;}}
   if(b.pierce>0){b.pierce--;continue;}b.life=0;stopped=true;break;
  }
  if(cover&&!redirected&&!stopped){b.x=cover.x;b.z=cover.z;b.life=0;damageProp(s,cover.prop,b.damage,hurt);fx(s,'coverHit',b.x,b.z,{life:.18});}
 }
 tickBattlefield(s,dt);
 if(rank(s,'orbit'))for(let i=0;i<rank(s,'orbit');i++){const a=s.time*2.8+i*Math.PI,pos={x:p.x+Math.sin(a)*1.5,z:p.z+Math.cos(a)*1.5};for(const e of active)if(e.hp>0&&dist(e,pos)<.7&&(e.orbitAt||0)<=s.time){hurt(s,e,12);e.orbitAt=s.time+.7;}}
 if(p.hp>0)p.hp=Math.min(p.maxHp,p.hp+heroStats(s).regen*dt);
 collectXP(s,dt);offerUpgrade(s);
 separateActors(s,collision);
s.shots=s.shots.filter(b=>b.life>0);s.effects.forEach(f=>f.life-=dt);s.effects=s.effects.filter(f=>f.life>0);s.enemies=s.enemies.filter(e=>e.hp>0||e.flash>0||e.death>0);
 tickExpedition(s);
 if(!s.expedition&&s.time>=s.patrolAt&&s.alarm>0&&s.enemies.length<24){enemy(s,'runner',0,0);enemy(s,'runner',-2,0);enemy(s,'sentry',1,-2);enemy(s,'gunner',2,-1);s.patrolAt=s.time+22;event(s,'patrol');}
 // Contract wind sweeps are visible before damage and always use the same fixed world geometry.
 if(!s.expedition&&s.contract>0){const phase=s.time%12;if(phase>10.8&&phase<11.2&&Math.abs(p.x)>7&&p.inv<=0){hurt(s,p,8);p.inv=.6;}}
}







