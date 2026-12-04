import {difficultyFor} from './campaign.js';
import {enemyPool} from './enemies.js';
import {gainXP} from './progression.js';
import {encounterFor,encounterRounds,encounterFormation,authoredEncounters} from './encounters.js';
import {roomPlanFor} from './room-plans.js';
import {resolveEventPact} from './raid-events.js';

export const ROOM_COPY={
 ambush:{ru:'Абордажная группа',en:'Boarding party'},
 firing:{ru:'Огневая позиция',en:'Firing line'},
 fortified:{ru:'Укреплённая палуба',en:'Fortified deck'}
};
const emit=(s,type,data={})=>{s.events.push({type,...data});if(s.events.length>80)s.events.shift();};
const inside=(p,d,factor=1)=>Math.hypot(p.x-d.x,p.z-d.z)<d.r*factor;
export function roomBounds(s){const rooms=s.expedition?.rooms;return rooms?.active!=null?s.layout.decks[rooms.active]:null;}
export function roomClearedAt(s,point){
 const rooms=s.expedition?.rooms;if(!rooms)return !!s.expedition?.floorState.cleared;
 const nearest=rooms.list.reduce((best,room)=>{const d=s.layout.decks[room.deck],b=s.layout.decks[best.deck];return Math.hypot(point.x-d.x,point.z-d.z)<Math.hypot(point.x-b.x,point.z-b.z)?room:best;});
 return nearest.state==='cleared';
}
export function roomStatus(s){
 const rooms=s.expedition?.rooms;if(!rooms)return null;
 const active=rooms.list.find(r=>r.deck===rooms.active),next=rooms.list.filter(r=>r.state==='unvisited').sort((a,b)=>{
  const da=s.layout.decks[a.deck],db=s.layout.decks[b.deck];return Math.hypot(da.x-s.player.x,da.z-s.player.z)-Math.hypot(db.x-s.player.x,db.z-s.player.z);
 })[0];
 return {active:rooms.active,cleared:rooms.list.filter(r=>r.state==='cleared').length,total:rooms.list.length,wave:active?.wave||0,waves:active?.waves||0,variant:active?.variant||null,nextDeck:next?.deck??null};
}
export function initRooms(s){
 const f=s.expedition.floorState;
 if(!['combat','rescue','elite','survival'].includes(f.type)){delete s.expedition.rooms;return;}
 const seed=s.expedition.history.at(-1).seed,variants=Object.keys(ROOM_COPY);
 const entryAmbush=s.expedition.floor>0&&f.type!=='survival'&&((seed>>>4)%13===0);f.entryAmbush=entryAmbush;
 s.expedition.rooms={version:1,active:null,list:s.layout.decks.map((d,i)=>({deck:i,state:'unvisited',variant:i===0&&s.expedition.floor===0?'ambush':variants[((seed>>>8)+i)%variants.length],wave:0,waves:f.type==='survival'?3:f.type==='elite'&&i>0?2:1,nextWaveAt:0,entryHp:0,lastHp:0,flawless:true,rewarded:false}))};
 if(authoredEncounters(s))for(const room of s.expedition.rooms.list){const encounter=encounterFor(s,room.deck);if(encounter)Object.assign(room,{encounter:encounter.id,variant:encounter.variant,waves:encounterRounds(s,encounter)});}
 if(f.type!=='survival'&&!entryAmbush){const entrance=s.expedition.rooms.list[0];Object.assign(entrance,{state:'cleared',waves:0,rewarded:true,safe:true});}
 if(entryAmbush)emit(s,'ambush');
}

function wave(s,room,spawn){
 const e=s.expedition,act=Math.floor(e.floor/6),deck=s.layout.decks[room.deck];room.wave++;room.nextWaveAt=0;
 e.floorState.wave=room.wave;e.floorState.waves=room.waves;e.floorState.nextWaveAt=0;
 const encounter=authoredEncounters(s)&&encounterFor(s,room.deck);
 if(encounter){
  const formation=encounterFormation(s,room.deck,room.wave-1,roomPlanFor(s,room.deck));
  // Difficulty adds at most two late arrivals, retaining the authored role mix.
  // The opening floor still teaches only boarders and gunners.
  for(let i=0;i<difficultyFor(s).count;i++){const source=formation[(i+room.wave)%formation.length];formation.push({...source,point:{x:deck.x+(source.point.x-deck.x)*.82,z:deck.z+(source.point.z-deck.z)*.82},delay:Math.max(3,source.delay+.8+i*.35)});}
  formation.forEach((slot,i)=>{const unit=spawn(slot.kind,slot.point,e.floorState.type==='elite'&&i===0,slot.delay);Object.assign(unit,{roomDeck:room.deck,aggro:true,cd:1.5});});
  emit(s,'wave',{wave:room.wave,total:room.waves,deck:room.deck});return;
 }
 const first=e.floor===0,count=(first?3:room.variant==='ambush'?5:4)+act+(room.wave>1?1:0)+difficultyFor(s).count,pool=enemyPool(e.floor,difficultyFor(s));
 // Place each group on this deck, choosing the far side of the captain. There
 // is no background wave on previously visited decks or beyond another bridge.
 const away=Math.atan2(deck.x-s.player.x,deck.z-s.player.z),radius=deck.r*.57;
 for(let i=0;i<count;i++){
  const angle=away+(i-(count-1)/2)*.42,point={x:deck.x+Math.sin(angle)*radius,z:deck.z+Math.cos(angle)*radius};
  let kind=pool[(i+e.floor+room.deck+room.wave)%pool.length];
  if(first)kind=i%2?'gunner':'runner';
  // Introduce the newest opponent prominently rather than hiding it in a large table.
  if(!first&&i===0)kind=pool.at(-1);
  const unit=spawn(kind,point,e.floorState.type==='elite'&&i===0,room.deck===0?3:1.5+i*.12);
  Object.assign(unit,{roomDeck:room.deck,aggro:true,cd:1.5+i*.12});
 }
 emit(s,'wave',{wave:room.wave,total:room.waves,deck:room.deck});
}
export function tickRooms(s,spawn,regroup=()=>{}){
 const rooms=s.expedition?.rooms;if(!rooms)return false;
 let room=rooms.list.find(r=>r.deck===rooms.active);
 if(!room){
  room=rooms.list.find(r=>r.state==='unvisited'&&inside(s.player,s.layout.decks[r.deck],.6));
  if(!room)return rooms.list.every(r=>r.state==='cleared');
  rooms.active=room.deck;room.state='active';room.entryHp=room.lastHp=s.player.hp;room.flawless=true;
  // Sealing a room must never strand a trailing or downed crew member outside.
  regroup(s.layout.decks[room.deck]);
  emit(s,'roomEnter',{deck:room.deck,variant:room.variant});wave(s,room,spawn);return false;
 }
 if(s.player.hp<room.lastHp-.001)room.flawless=false;room.lastHp=s.player.hp;
 if(s.enemies.some(e=>e.hp>0)||(s.spawnQueue||[]).some(q=>q.roomDeck===room.deck)){room.nextWaveAt=0;return false;}
 if(room.wave<room.waves){
  if(!room.nextWaveAt)room.nextWaveAt=s.time+1.5;
  else if(s.time>=room.nextWaveAt)wave(s,room,spawn);
  s.expedition.floorState.nextWaveAt=room.nextWaveAt;return false;
 }
 room.state='cleared';rooms.active=null;
 if(!room.rewarded){
  room.rewarded=true;s.runStats ||= {};s.runStats.rooms=(s.runStats.rooms||0)+1;if(room.flawless)s.runStats.flawless=(s.runStats.flawless||0)+1;const coins=1+(room.flawless?1:0);s.expedition.coins+=coins;
  for(const pickup of s.pickups)gainXP(s,pickup.value);s.pickups=[];
  // A cleared room is safe to inspect. Expiring enemy fire cannot punish the
  // player after the wave is over or break the just-awarded flawless bonus.
  s.hazards=[];s.shots=s.shots.filter(shot=>!shot.enemy);s.bombs=(s.bombs||[]).filter(bomb=>!bomb.enemy);
  emit(s,'roomClear',{deck:room.deck,flawless:room.flawless,coins});
  resolveEventPact(s,room,{gainXP});
 }
 s.expedition.floorState.nextWaveAt=0;
 return rooms.list.every(r=>r.state==='cleared');
}
export function validRooms(s){
 const rooms=s.expedition?.rooms;if(rooms===undefined)return true; // Existing 2.0 floor finishes under its original rules.
 const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max,number=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 if(!rooms||rooms.version!==1||!['combat','rescue','elite','survival'].includes(s.expedition.floorState.type)||!Array.isArray(rooms.list)||rooms.list.length!==s.layout.decks.length)return false;
 if(rooms.active!==null&&!integer(rooms.active,0,s.layout.decks.length-1))return false;
 if(!rooms.list.every((r,index)=>r&&r.deck===index&&['unvisited','active','cleared'].includes(r.state)&&Object.hasOwn(ROOM_COPY,r.variant)&&integer(r.wave,0,3)&&integer(r.waves,0,3)&&r.wave<=r.waves&&number(r.nextWaveAt,0,1e7)&&number(r.entryHp,0,10000)&&number(r.lastHp,0,10000)&&typeof r.flawless==='boolean'&&typeof r.rewarded==='boolean'&&(r.state==='active')===(r.deck===rooms.active)&&(r.state!=='unvisited'||r.wave===0&&!r.rewarded)&&(r.state!=='cleared'||r.wave===r.waves&&r.rewarded)))return false;
 if(authoredEncounters(s)&&!rooms.list.every(r=>{const e=encounterFor(s,r.deck);return e&&r.encounter===e.id&&r.variant===e.variant&&r.waves===(r.safe?0:encounterRounds(s,e));}))return false;
 if(s.expedition.floorState.cleared!==rooms.list.every(r=>r.state==='cleared'))return false;
 return true;
}
