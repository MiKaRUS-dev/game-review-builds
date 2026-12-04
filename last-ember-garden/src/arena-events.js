// Optional detours use the run clock, so menus and background suspension never consume their timers.
export const ARENA_EVENT_CATALOG = Object.freeze({
 nest: {name:'Терновое гнездо',description:'Победи 6 стражей гнезда за 35 с. Они отмечены золотым светом.',difficulty:'Небольшой отряд · 35 с',reward:'Реликвия на выбор, 12 искр и восстановление 8 ОЗ',time:90,duration:35,goal:6,xp:12,heal:8},
 firefly: {name:'Заблудший светлячок',description:'Защищай светлячка и проведи рядом с ним 20 с. Враги могут погасить его свет.',difficulty:'Защита области · не более 45 с',reward:'Реликвия на выбор, 20 искр и восстановление 12 ОЗ',time:270,duration:45,goal:20,xp:20,heal:12},
 trial: {name:'Испытание чащи',description:'Выдержи дополнительный натиск в течение 25 с. Можно свободно двигаться по арене.',difficulty:'Сильный натиск · 25 с',reward:'Реликвия на выбор, 28 искр и восстановление 16 ОЗ',time:450,duration:25,goal:25,xp:28,heal:16}
});
const KINDS=Object.keys(ARENA_EVENT_CATALOG), TERMINAL=['won','lost'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const finite=(n,min=0,max=7200)=>Number.isFinite(n)&&n>=min&&n<=max;
function inside(e){return finite(e?.x,0,1400)&&finite(e?.y,0,1400)&&Math.hypot((e.x-700)/590,(e.y-700)/565)<=1.00001;}
function bound(p){const dx=(p.x-700)/560,dy=(p.y-700)/535,d=Math.hypot(dx,dy);return d<=1?p:{x:700+dx/d*560,y:700+dy/d*535};}
function notify(s,api,type,a,text){s.toast=text;s.toastUntil=s.t+5;api.emit?.(type,a.x,a.y,{kind:a.kind,text});}

export function validArenaEvents(v){
 if(!v||v.version!==1||!Number.isInteger(v.index)||v.index<0||v.index>3)return false;
 for(const key of ['completed','failed','skipped'])if(!Array.isArray(v[key])||v[key].length>3||v[key].some(k=>!KINDS.includes(k))||new Set(v[key]).size!==v[key].length)return false;
 const finished=[...v.completed,...v.failed,...v.skipped];if(new Set(finished).size!==finished.length)return false;
 const a=v.active;if(a===null)return finished.every(k=>KINDS.indexOf(k)<v.index);
 if(!a||!KINDS.includes(a.kind)||a.id!==`event:${a.kind}`||KINDS.indexOf(a.kind)!==v.index-1||finished.includes(a.kind)||!['available','active'].includes(a.state)||!inside(a))return false;
 if(!['availableUntil','elapsed','progress','hp','maxHp','spawnCd','spawned','contactCd'].every(k=>finite(a[k],k==='spawnCd'? -1:0,k==='spawned'?100:7200)))return false;
 const def=ARENA_EVENT_CATALOG[a.kind];
 return a.availableUntil===def.time+45&&a.elapsed<=def.duration+.11&&a.progress<=def.goal+.11&&a.maxHp===40&&a.hp<=a.maxHp&&a.contactCd<=1&&a.spawnCd<=5&&Number.isInteger(a.spawned)&&Array.isArray(a.guardIds)&&a.guardIds.length<=6&&a.guardIds.every(id=>Number.isInteger(id)&&id>0)&&new Set(a.guardIds).size===a.guardIds.length&&(a.kind!=='nest'||(a.spawned<=6&&a.guardIds.length===a.spawned&&Number.isInteger(a.progress)))&&finished.every(k=>KINDS.indexOf(k)<v.index);
}

export function migrateArenaEvents(s){
 if(validArenaEvents(s.arenaEvents))return s.arenaEvents;
 const v={version:1,index:0,active:null,completed:[],failed:[],skipped:[]};
 // Old saves do not suddenly receive events whose acceptance window has already passed.
 while(v.index<KINDS.length&&ARENA_EVENT_CATALOG[KINDS[v.index]].time+45<=s.t)v.skipped.push(KINDS[v.index++]);
 s.arenaEvents=v;return v;
}
function site(s,index){
 const candidates=Array.from({length:8},(_,i)=>{const angle=(i+index*.5)*Math.PI/4;return {x:700+Math.cos(angle)*330,y:700+Math.sin(angle)*300};});
 // A short visible detour, with enough space to fight on either side of the object.
 return candidates.filter(p=>distance(p,s.player)>=280).sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0]||candidates[0];
}
function offer(s,v,api){
 const kind=KINDS[v.index],def=ARENA_EVENT_CATALOG[kind];if(!def||s.t<def.time)return;
 if(s.t>=def.time+45){v.skipped.push(kind);v.index++;return;}
 const p=site(s,v.index);v.index++;v.active={id:`event:${kind}`,kind,state:'available',...p,availableUntil:def.time+45,elapsed:0,progress:0,hp:40,maxHp:40,spawnCd:0,spawned:0,guardIds:[],contactCd:0};
 notify(s,api,'arenaOffer',v.active,`${def.name} · необязательное событие. Подойди к отметке, чтобы начать.`);
}
function finish(s,v,api,result){
 const a=v.active;if(!a)return;const def=ARENA_EVENT_CATALOG[a.kind];
 v.active=null;v[result].push(a.kind);
 for(const e of s.enemies)if(e.arenaEventId===a.id)delete e.arenaEventId;
 if(result==='completed'){
  s.xp+=def.xp;s.player.hp=Math.min(s.player.maxHp,s.player.hp+def.heal);
  api.reward?.(a.id);
  notify(s,api,'arenaComplete',a,`${def.name}: выполнено · выбери реликвию`);
 }else if(result==='failed')notify(s,api,'arenaFailed',a,`${def.name}: не удалось · продолжай защищать сад`);
}

export function eventStatus(s){
 const a=s.arenaEvents?.active;if(!a)return null;const def=ARENA_EVENT_CATALOG[a.kind];if(!def)return null;
 const near=distance(s.player,a)<=105;
 return {...a,...def,remaining:Math.max(0,a.state==='available'?a.availableUntil-s.t:def.duration-a.elapsed),near,canInteract:a.state==='available'&&near&&s.phase==='play',defendRadius:150};
}
export function interactArenaEvent(s,api={}){
 if(s.phase!=='play'||s.bossSpawned)return false;const v=migrateArenaEvents(s),a=v.active;
 if(!a||a.state!=='available'||s.t>=a.availableUntil||distance(s.player,a)>105)return false;
 a.state='active';a.spawnCd=0;
 notify(s,api,'arenaStart',a,`${ARENA_EVENT_CATALOG[a.kind].name} · ${ARENA_EVENT_CATALOG[a.kind].description}`);
 return true;
}
export function declineArenaEvent(s,api={}){
 if(s.phase!=='play')return false;const v=migrateArenaEvents(s);
 if(v.active?.state!=='available')return false;finish(s,v,api,'skipped');return true;
}
export function arenaEnemyTarget(s,e){const a=s.arenaEvents?.active;return a?.state==='active'&&a.kind==='firefly'&&e.arenaEventId===a.id?a:null;}

function addEnemies(s,a,api,count){
 if(typeof api.spawn!=='function')return;
 for(let i=0;i<count;i++){
  const living=s.enemies.filter(e=>e.hp>0&&e.kind!=='boss');
  if(living.length>=84||living.filter(e=>e.arenaEventId===a.id).length>=12)break;
  // Groups enter from a changing half-circle; the opposite half remains an escape route.
  const angle=(a.spawned*.71+Math.floor(a.elapsed/5)*1.2)%(Math.PI*2);
  let p=bound({x:a.x+Math.cos(angle)*260,y:a.y+Math.sin(angle)*260});
  if(distance(p,s.player)<180){const away=Math.atan2(a.y-s.player.y,a.x-s.player.x);p=bound({x:a.x+Math.cos(away+Math.PI*.3*(i%2?1:-1))*300,y:a.y+Math.sin(away+Math.PI*.3*(i%2?1:-1))*300});}
  // Do not materialize a guardian on top of a player who moved to the spawn edge.
  if(distance(p,s.player)<150)continue;
  const pool=a.kind==='nest'?['beetle','runner','beetle','beetle','runner','beetle']:a.kind==='firefly'?['beetle','runner','beetle']:['runner','bat','beetle','brute'];
  const e=api.spawn(pool[a.spawned%pool.length],angle,p);if(!e)break;
  e.x=p.x;e.y=p.y;e.arenaEventId=a.id;
  if(a.kind==='nest')a.guardIds.push(e.id);
  a.spawned++;api.emit?.('arenaGuardian',e.x,e.y,{kind:a.kind,id:e.id});
 }
}

export function updateArenaEvents(s,dt,api={}){
 const v=migrateArenaEvents(s);
 if(TERMINAL.includes(s.phase)||s.bossSpawned||s.player.hp<=0){if(v.active)finish(s,v,api,'skipped');return;}
 if(s.phase!=='play'||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(.1,dt);
 if(!v.active){offer(s,v,api);return;}
 const a=v.active,def=ARENA_EVENT_CATALOG[a.kind];
 if(a.state==='available'){if(s.t>=a.availableUntil)finish(s,v,api,'skipped');return;}
 a.elapsed+=dt;a.spawnCd-=dt;a.contactCd=Math.max(0,a.contactCd-dt);
 if(a.spawnCd<=0){
  addEnemies(s,a,api,a.kind==='nest'?Math.min(2,6-a.spawned):a.kind==='trial'?3:2);
  a.spawnCd=a.kind==='nest'?1.5:a.kind==='trial'?4:5;
 }
 if(a.kind==='nest'){
  a.progress=a.guardIds.filter(id=>!s.enemies.some(e=>e.id===id&&e.hp>0)).length;
  if(a.spawned===6&&a.progress===6){finish(s,v,api,'completed');return;}
 }else if(a.kind==='firefly'){
  if(a.contactCd<=0&&s.enemies.some(e=>e.hp>0&&distance(e,a)<(e.r||15)+24)){
   a.hp=Math.max(0,a.hp-5);a.contactCd=1;api.emit?.('arenaDamage',a.x,a.y,{kind:a.kind,hp:a.hp});
  }
  if(a.hp<=0){finish(s,v,api,'failed');return;}
  if(distance(s.player,a)<=150)a.progress=Math.min(def.goal,a.progress+dt);
  if(a.progress>=def.goal-1e-8){finish(s,v,api,'completed');return;}
 }else{
  a.progress=Math.min(def.goal,a.elapsed);
  if(a.elapsed>=def.goal-1e-8){finish(s,v,api,'completed');return;}
 }
 if(a.elapsed>=def.duration-1e-8)finish(s,v,api,'failed');
}
