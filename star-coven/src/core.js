import {experienceForLevel,encounterWave,openingComposition} from './pacing.js';
import {HEROES,FAMILIARS,BY_FAMILIAR,ENEMIES,BOSSES,CHAPTERS,ENCOUNTERS,EVENTS,UPGRADES,RELICS,REACTIONS,DOCTRINES} from './data.js';
import {nearest,waveFactor,attackClock} from './reference-rules.js';
import {selectCompanionTarget,developmentOffers,refreshedOffers,offerKey} from './companion-rules.js';
import {constrainToFloor} from './terrain.js';
export const STEP=1/60, WORLD={w:1400,h:960};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
export function sample(s,list,count){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,count);}
export function stat(s,key){return s.bonuses[key]||0;}
export function createRun(heroId='cinder',seed=1,meta={},challenge='none',layout=null){
 const hero=HEROES.find(x=>x.id===heroId)||HEROES[0];
 const maxHp=Math.round((hero.hp+(meta.boons?.health||0)*10)*(challenge==='fragile'?.75:1));
 const s={version:1,id:`${Date.now()}-${seed}`,hero:hero.id,challenge,rng:seed>>>0,phase:'fight',returnPhase:null,time:0,roomTime:0,chapter:0,room:0,encounter:'first-light',nextId:2,
  player:{id:1,x:700,y:550,r:17,hp:maxHp,maxHp,shield:0,inv:0,dash:0,dashCd:0,rallyCd:0,face:1,walk:0,cast:0,mirrorCd:0},
  squad:[],enemies:[],projectiles:[],zones:[],fx:[],gems:[],obstacles:[],objectives:[],telegraphs:[],
  doctrine:'hunt',bonuses:{power:(meta.boons?.power||0)*.05,haste:(meta.boons?.haste||0)*.04,stride:(meta.boons?.stride||0)*.04,magnet:(meta.boons?.magnet||0)*20,xp:(meta.boons?.study||0)*.05,ward:(meta.boons?.ward||0)*.1,reach:(meta.boons?.reach||0)*.05,area:(meta.boons?.area||0)*.05,dashCd:(meta.boons?.dash||0)*.05,rallyCd:(meta.boons?.rally||0)*.05,reaction:(meta.boons?.reaction||0)*.1},upgrades:{},relics:[],offers:[],offerKind:null,rerolls:1+(meta.boons?.choice||0),
  unlocked:[...new Set(['fox','owl','tortoise','ray','stag','salamander',...(meta.unlocked||[])])],level:1,xp:0,xpNeeded:28,kills:0,reactions:0,reactionKinds:{},rooms:0,bosses:[],
  knowledge:0,spawnClock:0,spawnCount:0,bossSpawned:false,objectiveDone:false,escortProgress:0,event:null,routeChoices:[],rewardQueue:[],notice:null,noticeTime:0,stats:{damage:0,healed:0,blocked:0},settled:false};
 s.layout=layout;addFamiliar(s,hero.start);setupEncounter(s,'first-light');return s;
}
export function effect(s,kind,x,y,extra={}){s.fx.push({kind,x,y,life:extra.life||.45,maxLife:extra.life||.45,...extra});if(s.fx.length>150)s.fx.shift();}
export function notice(s,key){s.notice=key;s.noticeTime=3;}
export function addFamiliar(s,id){
 const old=s.squad.find(x=>x.kind===id);if(old){if(old.rank<3)old.rank++;return old;}
 if(s.squad.length>=6||!BY_FAMILIAR[id])return null;
 const f={id:s.nextId++,kind:id,x:s.player.x+40,y:s.player.y,rank:1,evolution:null,elapsed:0,attack:0,hits:0,face:1,walk:0};s.squad.push(f);return f;
}
export function applyBonus(s,bonus){
 s.bonuses[bonus.stat]=(s.bonuses[bonus.stat]||0)+bonus.value;
 if(bonus.stat==='maxHp'){s.player.maxHp+=bonus.value;heal(s,bonus.value);}
}
export function heal(s,amount){if(s.player.hp<=0)return;const value=Math.min(s.player.maxHp-s.player.hp,amount*(1+stat(s,'mend')));s.player.hp+=value;s.stats.healed+=value;if(value>0)effect(s,'heal',s.player.x,s.player.y,{value:Math.ceil(value)});}
export function shield(s,amount){s.player.shield=Math.min(s.player.maxHp*.35, s.player.shield+amount*(1+stat(s,'ward')));}
export function draft(s,kind='upgrade',resume=s.phase){
 if(s.phase==='draft')return;
 s.returnPhase=resume;s.phase='draft';s.offerKind=kind;makeOffers(s);
}
function offerPool(s){
 const kind=s.offerKind;let pool;
 if(kind==='recruit')pool=FAMILIARS.filter(x=>s.unlocked.includes(x.id)&&(!s.squad.some(f=>f.kind===x.id)||s.squad.find(f=>f.kind===x.id).rank<3)&& (s.squad.length<6||s.squad.some(f=>f.kind===x.id))).map(x=>({kind:'familiar',id:x.id}));
 else if(kind==='relic')pool=RELICS.filter(x=>!s.relics.includes(x.id)).map(x=>({kind:'relic',id:x.id}));
 else pool=UPGRADES.filter(x=>(s.upgrades[x.id]||0)<x.max).map(x=>({kind:'upgrade',id:x.id}));
 if(kind==='upgrade')for(const f of s.squad){if(f.rank<3)pool.push({kind:'familiar',id:f.kind});else if(f.evolution===null)pool.push({kind:'evolve',id:f.kind,branch:null});}
 return pool.length?pool:[{kind:'heal',id:'heal'}];
}
export function makeOffers(s){
 const pool=offerPool(s);s.offers=s.offerKind==='upgrade'?developmentOffers(pool,()=>random(s)):sample(s,pool,3);
}
export function chooseOffer(s,index){
 if(s.phase!=='draft'||!Number.isInteger(index)||!s.offers[index])return false;
 const o=s.offers[index];
 if(o.kind==='evolve'&&o.branch===null){s.offers=[{...o,branch:0},{...o,branch:1}];return true;}
 if(o.kind==='upgrade'){const u=UPGRADES.find(x=>x.id===o.id);applyBonus(s,u);s.upgrades[u.id]=(s.upgrades[u.id]||0)+1;}
 if(o.kind==='familiar')addFamiliar(s,o.id);
 if(o.kind==='evolve'){const f=s.squad.find(x=>x.kind===o.id);if(f&&f.rank===3&&f.evolution===null)f.evolution=o.branch;}
 if(o.kind==='relic'){s.relics.push(o.id);applyBonus(s,RELICS.find(x=>x.id===o.id));}
 if(o.kind==='heal')heal(s,30);
 s.offers=[];s.phase=s.returnPhase||'fight';s.returnPhase=null;effect(s,'reward',s.player.x,s.player.y,{life:1});
 if(s.phase==='reward')advanceReward(s);return true;
}
export function canReroll(s){return s.phase==='draft'&&s.rerolls>0&&offerPool(s).some(o=>!s.offers.some(old=>offerKey(old)===offerKey(o)));}
export function reroll(s){if(!canReroll(s))return false;const next=refreshedOffers(offerPool(s),s.offers,()=>random(s),s.offerKind==='upgrade');if(!next)return false;s.rerolls--;s.offers=next;return true;}
export function setupEncounter(s,id){
 const encounter=ENCOUNTERS.find(x=>x.id===id);s.encounter=id;s.phase='fight';s.roomTime=0;s.spawnClock=0;s.spawnCount=0;s.enemies=[];s.corpses=[];s.projectiles=[];s.zones=[];s.gems=[];s.telegraphs=[];s.fx=[];s.objectives=[];s.obstacles=[];s.bossSpawned=false;s.objectiveDone=false;s.escortProgress=0;s.roomKillsStart=s.kills;s.lastVent=-1;
 s.player.x=700;s.player.y=600;s.player.inv=1;s.player.dash=0;s.focusTargetId=null;shield(s,stat(s,'reserve'));for(const f of s.squad){f.x=s.player.x;f.y=s.player.y;f.attack=0;f.pending=null;f.targetId=null;}
 // Fixed positions are later populated by the validated authored Tiled map.
 if(s.layout){s.obstacles=s.layout.obstacles.map(o=>({...o}));}
 const mode=encounter?.mode;
 if(mode==='beacons')s.objectives=[{x:400,y:340,progress:0},{x:1000,y:340,progress:0},{x:700,y:730,progress:0}];
 if(mode==='escort')s.objectives=[{x:300,y:640,progress:0}];
 if(mode==='elite'||mode==='nests')for(let i=0;i<3;i++){const e=spawnEnemy(s,mode==='nests'?'nest':s.chapter===1?'priest':s.chapter===3?'knight':'sentinel',{x:340+i*360,y:300});e.hp*=2;e.maxHp=e.hp;e.objective=true;}
 if(mode==='tide')for(let i=0;i<4;i++)s.zones.push({x:330+i*240,y:350+(i%2)*200,r:85,life:999,element:'water',damage:0,owner:'world',tick:0});
 notice(s,id);
}
export function route(s,index){
 if(s.phase!=='route'||!s.routeChoices[index])return false;
 prepareEncounter(s,s.routeChoices[index]);return true;
}
export function prepareEncounter(s,id){s.pendingEncounter=id;s.phase='briefing';}
export function beginEncounter(s){if(s.phase!=='briefing'||!(s.pendingEncounter==='boss'||ENCOUNTERS.some(e=>e.id===s.pendingEncounter)))return false;setupEncounter(s,s.pendingEncounter);s.pendingEncounter=null;s.startCountdown=2.4;return true;}
export function claimRewards(s){if(s.phase!=='cleared')return false;s.phase='reward';advanceReward(s);return true;}
export function chooseEvent(s,index){
 if(s.phase!=='event')return false;const ev=EVENTS.find(x=>x.id===s.event),choice=ev?.choices[index];if(!choice)return false;
 if(choice.kind==='blood'&&s.player.hp<=choice.value)return false;
 s.phase='route';
 switch(choice.kind){
 case 'heal':heal(s,choice.value);break;case 'shield':shield(s,choice.value);break;
 case 'knowledge':s.knowledge+=choice.value;break;
 case 'blood':s.player.hp-=choice.value;draft(s,'relic','route');break;
 case 'rank':{const f=s.squad.find(x=>x.rank<3);if(f)f.rank++;else draft(s,'upgrade','route');break;}
 case 'upgrade':case 'relic':case 'recruit':draft(s,choice.kind,'route');break;
 default:applyBonus(s,{stat:choice.kind,value:choice.value});
 }return true;
}
export function completeEncounter(s){
 if(!['fight','aftermath'].includes(s.phase))return;
 if(s.corpses?.length){s.phase='aftermath';return;}
 s.battleSummary={encounter:s.encounter,chapter:s.chapter,time:s.roomTime,kills:s.kills-(s.roomKillsStart||0),knowledge:7+s.chapter*3,heal:Math.min(s.player.maxHp-s.player.hp,12*(1+stat(s,'mend')))};
 s.rooms++;s.phase='cleared';s.knowledge+=7+s.chapter*3;s.room++;heal(s,12);s.projectiles=[];s.telegraphs=[];
 // Remaining XP belongs to this completed battle, not to an invisible field left behind.
 for(const g of s.gems)s.xp+=g.value*(1+stat(s,'xp'));s.gems=[];
 // Discovery can change the current expedition's recruitment pool immediately.
 for(const [condition,id] of [[s.kills>=30,'beetle'],[s.bosses.includes(0),'serpent'],[s.rooms>=3,'jelly'],[s.reactions>=15,'raven'],[s.bosses.includes(1),'crab'],[s.relics.length>=3,'moth']])if(condition&&!s.unlocked.includes(id))s.unlocked.push(id);
 s.rewardQueue=s.encounter==='boss'?['relic','recruit']:['recruit'];
}
function advanceReward(s){
 if(s.xp>=s.xpNeeded){s.xp-=s.xpNeeded;s.level++;s.xpNeeded=experienceForLevel(s.level);draft(s,'upgrade','reward');return;}
 if(s.rewardQueue.length){const k=s.rewardQueue.shift();draft(s,k,'reward');return;}
 if(s.encounter==='boss'){
  if(s.chapter===3){s.phase='won';return;}
  s.chapter++;s.room=0;
 }
 if(s.room===2){prepareEncounter(s,'boss');return;}
 s.routeChoices=sample(s,ENCOUNTERS.filter(x=>x.chapter===s.chapter&&x.id!==s.encounter),2).map(x=>x.id);
 if(!s.routeChoices.length)s.routeChoices=ENCOUNTERS.filter(x=>x.chapter===s.chapter).slice(0,2).map(x=>x.id);
 s.event=EVENTS[(s.chapter*2+Math.max(0,s.room-1))%EVENTS.length].id;s.phase='event';
}
export function spawnEnemy(s,id=null,point=null){
 if(s.enemies.length>=100)return null;
 const chapter=CHAPTERS[s.chapter],composition=s.encounter==='first-light'?openingComposition(s.roomTime):chapter.enemies;const selected=id||composition[Math.floor(random(s)*composition.length)];const d=ENEMIES.find(x=>x.id===selected);if(!d)return null;
 const edge=Math.floor(random(s)*4),x=100+random(s)*1200,y=130+random(s)*700;
 const p=point||[{x,y:100},{x:1300,y},{x,y:860},{x:100,y}][edge];
 const factor=waveFactor(s.chapter+1)*(1+s.room*.13);
 const e={...p,id:s.nextId++,kind:d.id,hp:d.hp*factor,maxHp:d.hp*factor,r:d.r,cd:1+random(s)*2,attack:0,face:1,walk:0,status:{},reactionCd:0,spawn:1,boss:false,objective:false,charge:0,chargeX:0,chargeY:0};
 constrainToFloor(e,s.chapter);s.enemies.push(e);effect(s,'spawn',e.x,e.y,{life:1,r:d.r+10});return e;
}
function spawnBoss(s){const d=BOSSES[s.chapter];s.enemies.push({id:s.nextId++,kind:d.id,x:700,y:260,hp:d.hp,maxHp:d.hp,r:d.r,cd:2,attack:0,face:1,walk:0,status:{},reactionCd:0,spawn:1,boss:true,objective:false,charge:0,chargeX:0,chargeY:0});s.bossSpawned=true;notice(s,d.id);}
function enemyDef(e){return (e.boss?BOSSES:ENEMIES).find(x=>x.id===e.kind);}
function move(s,o,dx,dy,dt,speed){const len=Math.hypot(dx,dy);if(len<.001)return;const mx=dx/len*speed*dt,my=dy/len*speed*dt;o.x=clamp(o.x+mx,110,WORLD.w-110);o.y=clamp(o.y+my,145,WORLD.h-110);o.face=dx<-.01?-1:dx>.01?1:o.face;o.walk+=Math.hypot(mx,my)*.07;
 for(const b of s.obstacles){const d=distance(o,b),limit=o.r+b.r;if(d<limit){const a=Math.atan2(o.y-b.y,o.x-b.x);o.x=b.x+Math.cos(a)*limit;o.y=b.y+Math.sin(a)*limit;}}
 constrainToFloor(o,s.chapter);
}
export function command(s,action,input={x:0,y:0}){
 if(s.phase!=='fight'||s.startCountdown>0)return false;const p=s.player;
 if(action==='doctrine'){s.doctrine=DOCTRINES[(DOCTRINES.findIndex(d=>d.id===s.doctrine)+1)%4].id;return true;}
 if(action==='dash'&&p.dashCd<=0){const n=Math.hypot(input.x,input.y)||1;p.dashX=input.x/n||(!input.y?p.face:0);p.dashY=input.y/n;p.dash=.2;p.inv=.32;p.dashCd=3.6*Math.max(.3,1-stat(s,'dashCd'));effect(s,'dash',p.x,p.y,{element:'moon',life:.35});if(stat(s,'dashFire'))zone(s,p.x,p.y,70,'fire',10,3);if(stat(s,'dashWater'))zone(s,p.x,p.y,90,'water',4,4);return true;}
 if(action==='rally'&&p.rallyCd<=0){p.rallyCd=11*Math.max(.35,1-stat(s,'rallyCd'));p.cast=.55;s.rally=3.5;
  s.focusTargetId=nearest(p,s.enemies.filter(e=>e.hp>0&&e.spawn<=0),500)?.id??null;
  for(const f of s.squad){f.x=p.x+(random(s)-.5)*90;f.y=p.y+(random(s)-.5)*90;f.elapsed=5;}
  if(s.hero==='aegis')shield(s,30);if(stat(s,'bell'))heal(s,stat(s,'bell'));
  for(const e of s.enemies)if(distance(p,e)<230){if(s.hero==='cinder')hit(s,e,10,'fire');if(s.hero==='glass')e.status.frozen=2;}
  effect(s,'rally',p.x,p.y,{r:230,life:.7,element:s.hero==='cinder'?'fire':s.hero==='glass'?'frost':'moon'});return true;
 }return false;
}
export function hurtPlayer(s,amount){
 const p=s.player;if(p.inv>0||s.phase!=='fight')return;
 if(stat(s,'mirror')&&p.mirrorCd<=0){p.mirrorCd=15;effect(s,'shield',p.x,p.y,{life:.5});return;}
 amount*=s.hero==='aegis'?.8:1;amount*=s.doctrine==='guard'?.8:1;
 if(s.zones.some(z=>z.owner==='ally'&&z.element==='moon'&&distance(p,z)<z.r))amount*=.7;
 const block=Math.min(p.shield,amount);p.shield-=block;amount-=block;s.stats.blocked+=block;p.hp=Math.max(0,p.hp-amount);p.inv=.65;effect(s,'hurt',p.x,p.y,{value:Math.ceil(amount),life:.5});
 if(stat(s,'thorns'))for(const e of s.enemies)if(distance(p,e)<130)hit(s,e,stat(s,'thorns'),'stone',null,true);
 if(p.hp<=0){s.phase='dying';s.deathElapsed=0;p.dash=0;p.cast=0;p.inv=0;for(const f of s.squad){f.pending=null;f.attack=0;}reapEnemies(s);}
}
function zone(s,x,y,r,element,damage,life,owner='ally'){s.zones.push({x,y,r:r*(1+stat(s,'area'))*(s.doctrine==='spread'?1.25:1),element,damage,life,owner,tick:.4});if(s.zones.length>40)s.zones.shift();}
export function hit(s,e,damage,element='stone',f=null,noReaction=false,attackOrdinal=f?.hits){
 if(!e||e.hp<=0)return;const d=enemyDef(e),status=e.status;
 let scale=1+(status.moon>0?.18+stat(s,'mark')+(s.squad.some(f=>f.kind==='stag'&&f.evolution===1)?.15:0):0)+(status.void>0?.12:0);
 if(d.ai==='shield'&&!status.frozen&&element!=='void')scale*=.6;
 if(e.boss)scale*=1+stat(s,'boss')+(s.doctrine==='focus'?.25:0);
 if(element==='void'&&f?.evolution===0&&f.kind==='raven'&&e.hp/e.maxHp<.2&&!e.boss)damage=e.hp*2;
 e.hp-=damage*scale;s.stats.damage+=damage*scale;e.flash=.12;effect(s,'hit',e.x,e.y,{element,value:Math.round(damage*scale),life:.3});
 if(!noReaction){
  if(e.reactionCd<=0){const reaction=REACTIONS.find(r=>(r.a===element&&status[r.b]>0)||(r.b===element&&status[r.a]>0));if(reaction){
    e.reactionCd=.9;status[reaction.a]=0;status[reaction.b]=0;s.reactions++;s.reactionKinds[reaction.id]=(s.reactionKinds[reaction.id]||0)+1;
    const power=(16+damage*.6)*(1+stat(s,'reaction'));effect(s,reaction.id,e.x,e.y,{element,r:105,life:.65});
    if(reaction.id==='steam'){status.weak=3;for(const t of s.enemies)if(t!==e&&distance(e,t)<105)hit(s,t,power,'water',null,true);}
    if(reaction.id==='shatter'){for(const t of s.enemies)if(distance(e,t)<105)hit(s,t,power*(1+stat(s,'shatter')),'frost',null,true);}
    if(reaction.id==='nova'){for(const t of s.enemies)if(distance(e,t)<95)hit(s,t,power*1.4,'void',null,true);}
    if(reaction.id==='eclipse'){status.weak=4;heal(s,3);hit(s,e,power,'moon',null,true);}
    if(reaction.id==='resonance'){status.stun=1.2;const dx=e.x-s.player.x,dy=e.y-s.player.y;move(s,e,dx,dy,.2,170);hit(s,e,power,'storm',null,true);}
    if(reaction.id==='conduct')chain(s,e,power,3,new Set([e.id]));
  }}
  status[element]=element==='fire'?3+(s.hero==='cinder'?2:0):element==='frost'?2.5+stat(s,'chill'):3;
  if(element==='fire')e.burnDps=Math.max(e.burnDps||0,damage*.18*(1+stat(s,'burn')));
  if(element==='stone'){const dx=e.x-s.player.x,dy=e.y-s.player.y;move(s,e,dx,dy,.08,100*(1+stat(s,'stagger')));}
  if(f?.kind==='owl'&&f.evolution===1&&attackOrdinal%3===0)status.frozen=1.1;
  if(f?.kind==='stag'&&f.evolution===1)status.moon=5;
  if(f?.kind==='moth'&&f.evolution===0)status.void=3;
 }
}
function chain(s,origin,damage,count,visited=new Set()){
 let prev=origin;for(let i=0;i<count;i++){const target=nearest(prev,s.enemies.filter(e=>e.hp>0&&!visited.has(e.id)),150);if(!target)break;visited.add(target.id);effect(s,'chain',prev.x,prev.y,{tx:target.x,ty:target.y,element:'storm',life:.22});hit(s,target,damage,'storm',null,true);target.status.storm=2;prev=target;}return prev;
}
function attack(s,f,target,repeat=false){
 const d=BY_FAMILIAR[f.kind],p=s.player;let damage=d.damage*(1+.5*(f.rank-1))*(1+stat(s,'power'))*(s.doctrine==='hunt'?1.15:1);
 if(p.hp/p.maxHp<.35)damage*=1+stat(s,'resolve');if(random(s)<stat(s,'crit'))damage*=2;
 if(f.evolution!==null)damage*=1.22;if(!repeat)f.hits++;
 const r=d.range*(1+stat(s,'reach'))*(s.doctrine==='spread'?1.25:1);
 switch(d.role){
 case 'heal':heal(s,3+f.rank);if(f.evolution===0)zone(s,p.x,p.y,90,'moon',0,3);if(target)bolt(s,f,target,damage,d.element,0,f);break;
 case 'guard':shield(s,(3+f.rank)*(f.evolution===0?2:1));if(target){hit(s,target,damage,d.element,f);if(f.evolution===1)for(const e of s.enemies)if(e!==target&&distance(e,target)<90)hit(s,e,damage*.7,d.element,f);}break;
 case 'aura':{const radius=r*(1+stat(s,'area'));for(const e of s.enemies)if(distance(f,e)<radius)hit(s,e,damage,d.element,f);effect(s,'aura',f.x,f.y,{r:radius,element:'moon',life:.55});break;}
 case 'pool':if(target)zone(s,target.x,target.y,f.evolution===0?120:65,'water',damage,4);break;
 case 'chain':if(target){hit(s,target,damage,'storm',f);effect(s,'chain',f.x,f.y,{tx:target.x,ty:target.y,element:'storm',life:.25});const last=chain(s,target,damage*.8,1+stat(s,'chain')+(s.hero==='tempest'?1:0)+(f.evolution===0?2:0),new Set([target.id]));if(f.evolution===1)last.status.stun=.6;}break;
 case 'cone':if(target){const a=Math.atan2(target.y-f.y,target.x-f.x);for(const e of s.enemies){const b=Math.atan2(e.y-f.y,e.x-f.x);const diff=Math.atan2(Math.sin(a-b),Math.cos(a-b));if(distance(f,e)<r*(1+stat(s,'area'))&&Math.abs(diff)<(f.evolution===1?1:.6))hit(s,e,damage*(f.evolution===1?1.3:1),'fire',f);}effect(s,'cone',f.x,f.y,{angle:a,r,element:'fire',life:.4});if(f.evolution===0)zone(s,target.x,target.y,60,'fire',damage*.3,3);}break;
 case 'pierce':if(target){bolt(s,f,target,damage,'frost',4,f);if(f.evolution===1)zone(s,p.x,p.y,90,'frost',damage*.25,2);}break;
 case 'bolt':if(target){bolt(s,f,target,damage,d.element,0,f);if(f.evolution===0)for(const e of sample(s,s.enemies.filter(x=>x!==target&&distance(f,x)<r),2))bolt(s,f,e,damage*.75,d.element,0,f);}break;
 case 'charge':if(target){const ox=f.x,oy=f.y,end={x:target.x,y:target.y};f.x=end.x;f.y=end.y;for(const e of s.enemies)if(segmentDistance(e,{x:ox,y:oy},end)<36)hit(s,e,damage,'stone',f);effect(s,'charge',ox,oy,{tx:f.x,ty:f.y,element:'stone',life:.35});if(f.evolution===0)zone(s,f.x,f.y,75,'stone',damage*.3,2);if(f.evolution===1)shield(s,10);}break;
 case 'reflect':if(target)hit(s,target,damage,'stone',f);for(const b of s.projectiles)if(b.enemy&&b.life>0&&distance(f,b)<100){if(f.evolution===0){b.enemy=false;b.vx=-b.vx;b.vy=-b.vy;b.life=Math.max(b.life,1.4);b.damage=damage;b.element='stone';b.familiar=f.id;b.ordinal=f.hits;b.hits=[];b.pierce=0;}else b.life=0;if(f.evolution===1)shield(s,4);effect(s,'shield',b.x,b.y,{life:.25});}break;
 default:if(target){hit(s,target,damage,d.element,f);effect(s,'slash',target.x,target.y,{element:d.element,life:.25});if(f.kind==='fox'&&f.evolution===1)hit(s,target,damage*.6,'fire',f);if(f.kind==='raven'&&f.evolution===1&&target.hp<=0){const next=nearest(f,s.enemies.filter(e=>e.hp>0),220);if(next)hit(s,next,damage,'void',f);}}
 }
 if(stat(s,'echo')&&f.hits%5===0&&!repeat)attack(s,f,target,true);
}
function bolt(s,from,to,damage,element,pierce=0,f=null,enemy=false){const a=Math.atan2(to.y-from.y,to.x-from.x);s.projectiles.push({id:s.nextId++,x:from.x,y:from.y,vx:Math.cos(a)*(enemy?200:470),vy:Math.sin(a)*(enemy?200:470),r:enemy?7:5,life:enemy?5:1.4,damage,element,pierce,hits:[],familiar:f?.id??null,ordinal:f?.hits??null,enemy});}
export function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);}
function telegraph(s,x,y,r,damage,delay=1.1,kind='blast'){s.telegraphs.push({x,y,r,damage,delay,maxDelay:delay,kind});}
function enemyAction(s,e,d,dt){
 const p=s.player,dist=distance(e,p),ai=d.ai;e.cd-=dt;
 if(e.status.frozen>0||e.status.stun>0)return;
 if(e.charge>0){move(s,e,e.chargeX,e.chargeY,dt,340);e.charge-=dt;if(distance(e,p)<e.r+p.r+5)hurtPlayer(s,d.damage);return;}
 if(e.pending){e.pending.time-=dt;if(e.pending.time<=0){const aim={x:e.pending.x,y:e.pending.y};e.pending=null;executeEnemyAttack(s,e,d,aim);}return;}
 let dx=p.x-e.x,dy=p.y-e.y,speed=d.speed*(s.challenge==='swift'?1.25:1);
 if(e.status.frost>0)speed*=s.hero==='glass'?.45:.65;
 if(['shoot','sniper','mortar','slow','heal'].includes(ai)&&dist<260){dx=-dx;dy=-dy;speed*=.45;}
 if(ai==='flank'){const a=Math.atan2(dy,dx)+.65;dx=Math.cos(a);dy=Math.sin(a);}
 move(s,e,dx,dy,dt,speed);
 if(dist<e.r+p.r+5)hurtPlayer(s,d.damage*(e.status.weak>0?.6:1));
 if(s.phase!=='fight'||e.hp<=0||e.cd>0)return;e.attack=.72;e.cd=e.boss?(e.hp/e.maxHp<.33?1.8:e.hp/e.maxHp<.66?2.4:3):ai==='spawn'?7:ai==='heal'?4:2.8;
 e.pending={time:.4,x:p.x,y:p.y};
}
function executeEnemyAttack(s,e,d,p){
 const ai=d.ai,dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy);
 if(ai==='shoot'||ai==='sniper'||ai==='slow'){if(dist<520){bolt(s,e,p,d.damage,ai==='slow'?'frost':'void',0,null,true);if(ai==='sniper'){telegraph(s,p.x,p.y,42,d.damage,.9);e.cd=4;}}}
 if(ai==='mortar'&&dist<650)telegraph(s,p.x,p.y,75,d.damage,1.4);
 if(ai==='charge'&&dist<400){const n=dist||1;e.chargeX=dx/n;e.chargeY=dy/n;telegraph(s,e.x+dx*.6,e.y+dy*.6,40,d.damage,1);e.charge=.55;}
 if(ai==='heal'){for(const other of s.enemies)if(other!==e&&other.hp>0&&!other.dead&&distance(e,other)<200){other.hp=Math.min(other.maxHp,other.hp+18);effect(s,'heal',other.x,other.y,{value:18});}}
 if(ai==='spawn'){for(let i=0;i<2;i++)spawnEnemy(s,'jackal',{x:e.x+(random(s)-.5)*80,y:e.y+(random(s)-.5)*80});}
 if(ai==='bomb'&&dist<120){telegraph(s,e.x,e.y,85,d.damage,.8);e.hp=0;}
 if(ai==='boss-ring'){for(let i=0;i<10;i++){const a=i*Math.PI/5+s.roomTime*.12;bolt(s,e,{x:e.x+Math.cos(a)*100,y:e.y+Math.sin(a)*100},d.damage,'stone',0,null,true);}telegraph(s,p.x,p.y,70,d.damage,1.2);}
 if(ai==='boss-tide'){for(let i=0;i<3;i++)telegraph(s,p.x+(i-1)*110,p.y,80,d.damage,1.3+i*.15,'tide');for(let i=0;i<2;i++)spawnEnemy(s,'manta');}
 if(ai==='boss-flame'){for(let i=0;i<5;i++)telegraph(s,200+random(s)*1000,230+random(s)*500,85,d.damage,1.5,'fire');const n=dist||1;e.chargeX=dx/n;e.chargeY=dy/n;e.charge=.65;}
 if(ai==='boss-eclipse'){for(let i=0;i<8;i++){const a=i*Math.PI/4;bolt(s,e,{x:e.x+Math.cos(a)*100,y:e.y+Math.sin(a)*100},d.damage,'void',0,null,true);}telegraph(s,p.x,p.y,105,d.damage,1.4);if(s.enemies.length<20)spawnEnemy(s,e.hp<e.maxHp/2?'knight':'binder');e.cd=e.hp<e.maxHp/3?1.7:e.hp<e.maxHp*2/3?2.2:3;}
}
// Visual remains never enter targeting, movement, collision or reward accounting.
function reapEnemies(s){
 s.corpses??=[];
 while(s.enemies.some(e=>e.hp<=0&&!e.dead))for(const e of [...s.enemies])if(e.hp<=0&&!e.dead){
  e.dead=true;s.kills++;s.gems.push({x:e.x,y:e.y,value:e.boss?70:3+s.chapter,life:120});s.corpses.push({kind:e.kind,boss:e.boss,x:e.x,y:e.y,r:e.r,face:e.face||1,life:e.boss?1.5:.9,maxLife:e.boss?1.5:.9});
  if(e.boss){s.bosses.push(s.chapter);s.knowledge+=18+s.chapter*5;}
  if(stat(s,'siphon')&&s.kills%10===0)heal(s,stat(s,'siphon'));if(stat(s,'seed')&&s.kills%12===0)heal(s,6);
  if(e.status.fire>0&&(stat(s,'detonate')||s.squad.some(f=>f.kind==='fox'&&f.evolution===0))){effect(s,'nova',e.x,e.y,{r:85,element:'fire',life:.5});for(const t of s.enemies)if(t!==e&&t.hp>0&&distance(t,e)<85)hit(s,t,18,'fire',null,true);}
  if(e.status.void>0&&stat(s,'curseSpread'))for(const t of s.enemies)if(distance(t,e)<140)t.status.void=4;
 }
 s.enemies=s.enemies.filter(e=>!e.dead);s.corpses=s.corpses.slice(-60);
}
function advanceRemains(s,dt){s.corpses??=[];for(const body of s.corpses)body.life-=dt;s.corpses=s.corpses.filter(body=>body.life>0);for(const f of s.fx)f.life-=dt;s.fx=s.fx.filter(f=>f.life>0);}
export function step(s,input={x:0,y:0},dt=STEP){
 if(!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(dt,.05);
 if(s.phase==='dying'){advanceRemains(s,dt);s.deathElapsed+=dt;if(s.deathElapsed>=1.8)s.phase='lost';return;}
 if(s.phase==='aftermath'){advanceRemains(s,dt);if(!s.corpses.length)completeEncounter(s);return;}
 if(s.phase!=='fight')return;
 s.corpses??=[];for(const body of s.corpses)body.life-=dt;s.corpses=s.corpses.filter(body=>body.life>0);
 if(s.startCountdown>0){s.startCountdown=Math.max(0,s.startCountdown-Math.min(dt,.05));return;}
 constrainToFloor(s.player,s.chapter);
 dt=Math.min(dt,.05);s.time+=dt;s.roomTime+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);s.rally=Math.max(0,(s.rally||0)-dt);
 const p=s.player;for(const k of ['inv','dashCd','rallyCd','cast','mirrorCd'])p[k]=Math.max(0,p[k]-dt);
 let speed=HEROES.find(h=>h.id===s.hero).speed*(1+stat(s,'stride'));if(s.squad.some(f=>f.kind==='moth'&&f.evolution===1))speed*=1.12;
 if(p.slow>0){p.slow-=dt;speed*=.6;}
 if(p.dash>0){move(s,p,p.dashX,p.dashY,dt,600);p.dash-=dt;}else move(s,p,clamp(input.x||0,-1,1),clamp(input.y||0,-1,1),dt,speed);
 const enc=ENCOUNTERS.find(x=>x.id===s.encounter),mode=enc?.mode;
 if(s.encounter==='boss'&&!s.bossSpawned)spawnBoss(s);
 const wave=encounterWave(s.chapter,s.roomTime,s.encounter==='boss');
 s.spawnClock+=dt;const cadence=wave.interval/(s.challenge==='swarm'?1.35:1);
 if(s.spawnClock>=cadence&&s.enemies.length<wave.cap){s.spawnClock-=cadence;spawnEnemy(s);s.spawnCount++;if(s.chapter>=2&&s.spawnCount%3===0)spawnEnemy(s);}
 for(const e of [...s.enemies]){
  e.flash=Math.max(0,(e.flash||0)-dt);e.attack=Math.max(0,e.attack-dt);e.reactionCd=Math.max(0,e.reactionCd-dt);
  if(e.spawn>0){e.spawn-=dt;continue;}
  if(e.status.fire>0)e.hp-=(e.burnDps||0)*dt;
  for(const k of Object.keys(e.status))e.status[k]=Math.max(0,e.status[k]-dt);
  if(e.hp>0)enemyAction(s,e,enemyDef(e),dt);
  if(s.phase==='dying')return;
 }
 for(let i=0;i<s.squad.length;i++){
  const f=s.squad[i],d=BY_FAMILIAR[f.kind];f.attack=Math.max(0,f.attack-dt);
  const orbit=2*Math.PI*i/s.squad.length;const formation=s.doctrine==='spread'?135:70;const home={x:p.x+Math.cos(orbit)*formation,y:p.y+Math.sin(orbit)*formation};
  const reach=d.range*(1+stat(s,'reach'))*(s.doctrine==='spread'?1.25:1);
  const melee=['melee','execute','charge'].includes(d.role);
  let candidates=s.enemies.filter(e=>e.hp>0&&e.spawn<=0);if(s.doctrine==='guard')candidates=candidates.filter(e=>distance(e,p)<330);
  // Stationary ranged/support roles must not stay locked on an unreachable enemy.
  if(!melee)candidates=candidates.filter(e=>distance(f,e)<=reach+e.r);
  let target=selectCompanionTarget({companion:f,owner:p,enemies:candidates,range:s.doctrine==='guard'?330:500,preferredId:s.rally>0?s.focusTargetId:null,previousId:f.targetId,mode:s.doctrine==='focus'?'focus':d.role==='execute'?'execute':'nearest',visible:(a,b)=>!s.obstacles.some(o=>segmentDistance(o,a,b)<o.r)});
  f.targetId=target?.id??null;
  const goal=target&&melee&&distance(target,p)<(s.doctrine==='guard'?230:480)?target:home;
  if(distance(f,goal)>(goal===target?reach*.75:12)){f.r=12;move(s,f,goal.x-f.x,goal.y-f.y,dt,d.speed*(distance(f,p)>450?2:1));}
  if(target&&distance(f,target)>reach+target.r)target=null;
  const ready=!!target||d.role==='heal'||d.role==='guard'||d.role==='aura'||(d.role==='reflect'&&s.projectiles.some(b=>b.enemy&&b.life>0&&distance(b,f)<100));
  const clock=attackClock(f.elapsed,dt,(1+stat(s,'haste')+(s.rally>0?(s.hero==='tempest'?.65:.3):0))/d.interval,ready);f.elapsed=clock.elapsed;
  if(f.pending){f.pending.time-=dt;if(f.pending.time<=0){const locked=s.enemies.find(e=>e.id===f.pending.targetId&&e.hp>0&&e.spawn<=0);attack(s,f,locked&&distance(f,locked)<=reach+locked.r?locked:null);f.pending=null;}}
  else if(clock.fire){f.attack=.52;f.pending={targetId:target?.id??null,time:.18};}
 }
 for(const b of s.projectiles){
  if(b.life<=0)continue;
  const old={x:b.x,y:b.y};b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(b.enemy){if(segmentDistance(p,old,b)<p.r+b.r){const wet=s.zones.some(z=>z.element==='water'&&distance(p,z)<z.r);hurtPlayer(s,b.damage*(wet?1.3:1));if(wet)effect(s,'conduct',p.x,p.y,{element:'storm',r:55,life:.5});if(b.element==='frost')p.slow=1.5;b.life=0;if(s.phase==='dying')return;}}
  else for(const e of s.enemies){if(e.hp<=0||e.spawn>0||b.hits.includes(e.id))continue;if(segmentDistance(e,old,b)<e.r+b.r){b.hits.push(e.id);const f=s.squad.find(f=>f.id===b.familiar);hit(s,e,b.damage,b.element,f,false,b.ordinal);if(f?.kind==='serpent'&&f.evolution===0)for(const t of s.enemies)if(t!==e&&distance(e,t)<70)hit(s,t,b.damage*.35,'frost',null,true);if(b.pierce--<=0){b.life=0;break;}}}
 }
 for(const z of s.zones){z.life-=dt;z.tick-=dt;if(z.tick<=0){z.tick=.5;if(z.owner==='enemy'){if(distance(p,z)<z.r)hurtPlayer(s,z.damage);if(s.phase==='dying')return;}else for(const e of s.enemies)if(e.hp>0&&distance(z,e)<z.r){hit(s,e,z.damage,z.element);if(z.element==='water'&&s.squad.some(f=>f.kind==='jelly'&&f.evolution===1))move(s,e,z.x-e.x,z.y-e.y,.2,90);}}}
 for(const t of s.telegraphs){t.delay-=dt;if(t.delay<=0&&!t.fired){t.fired=true;if(distance(p,t)<t.r+p.r)hurtPlayer(s,t.damage);if(s.phase==='dying')return;effect(s,'blast',t.x,t.y,{r:t.r,element:t.kind==='fire'?'fire':'void',life:.5});if(t.kind==='fire')zone(s,t.x,t.y,t.r,'fire',8,3,'enemy');if(t.kind==='tide')zone(s,t.x,t.y,t.r,'water',8,3,'enemy');}}
 reapEnemies(s);
 s.enemies=s.enemies.filter(e=>!e.dead);s.projectiles=s.projectiles.filter(b=>b.life>0).slice(-220);s.telegraphs=s.telegraphs.filter(t=>t.delay>0);s.zones=s.zones.filter(z=>z.life>0);
 for(const g of s.gems){g.life-=dt;const dist=distance(p,g);if(dist<90+stat(s,'magnet')){const n=dist||1;g.x+=(p.x-g.x)/n*420*dt;g.y+=(p.y-g.y)/n*420*dt;if(distance(p,g)<25){s.xp+=g.value*(1+stat(s,'xp'));g.life=0;effect(s,'pickup',p.x,p.y,{life:.2});}}}
 s.gems=s.gems.filter(g=>g.life>0).slice(-220);for(const fx of s.fx)fx.life-=dt;s.fx=s.fx.filter(f=>f.life>0);
 if(mode==='beacons'){for(const o of s.objectives)if(distance(p,o)<65)o.progress=Math.min(1,o.progress+dt/5);s.objectiveDone=s.objectives.every(o=>o.progress>=1);}
 else if(mode==='escort'){const o=s.objectives[0];if(distance(p,o)<150){o.progress=Math.min(1,o.progress+dt/42);o.x=300+o.progress*800;o.y=640-Math.sin(o.progress*Math.PI)*240;}s.escortProgress=o.progress;s.objectiveDone=o.progress>=1;}
 else if(mode==='elite'||mode==='nests')s.objectiveDone=!s.enemies.some(e=>e.objective);
 else s.objectiveDone=true;
 if(mode==='vents'&&Math.floor(s.roomTime/4)!==s.lastVent){s.lastVent=Math.floor(s.roomTime/4);telegraph(s,350+(s.lastVent%3)*350,430,95,20,1.4,'fire');}
 if(s.phase!=='fight')return;
 if(s.encounter==='boss'&&s.bossSpawned&&!s.enemies.some(e=>e.boss)){completeEncounter(s);return;}
 if(enc&&s.roomTime>=enc.duration&&s.objectiveDone){completeEncounter(s);return;}
 if(s.xp>=s.xpNeeded){s.xp-=s.xpNeeded;s.level++;s.xpNeeded=experienceForLevel(s.level);heal(s,p.maxHp*.06);draft(s,'upgrade','fight');}
}
