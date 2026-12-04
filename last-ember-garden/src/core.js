import {wavePressure,experienceForLevel} from './waves.js';
import {owlBeam,beamHits} from './beam.js';
import {RELICS,EVOLUTIONS,hasRelic,evolved,evolutionStatus,eligibleEvolutions,milestoneStatus} from './relics.js';
import {updateArenaEvents,interactArenaEvent,declineArenaEvent,arenaEnemyTarget,validArenaEvents,migrateArenaEvents} from './arena-events.js';
import {spiritStats,spiritPreview,damageMultiplier,statValue} from './combat-stats.js';
import {HEROES,heroForRole,heroStats,heroSkill} from './heroes.js';
import {EQUIPMENT,equipmentChoices,equipmentChoice,equipmentEffects,equipmentStatus,gearLevel,equip,stepEquipment} from './equipment.js';
import {PATHS,pathChoices,pathEffects,pathStatus,applyPath,updatePaths,migratePaths,validPaths} from './paths.js';
export {RELICS,EVOLUTIONS,evolutionStatus,eligibleEvolutions,milestoneStatus,HEROES,heroForRole,EQUIPMENT,equipmentChoices,equipmentStatus,gearLevel,PATHS,pathStatus};
export const WORLD=1400, BOSS_TIME=600;
export const ROLES={
 guard:{name:'Корневик',subtitle:'Держит стаю',frame:1,color:0x8bdfb5,info:'Провоцирует ближайших врагов и замедляет их. Щит блокирует снаряды.'},
 salamander:{name:'Уголёк',subtitle:'Сжигает скопления',frame:2,color:0xffb45e,info:'Наносит урон по области. +60% урона по замедленным или обездвиженным врагам.'},
 fox:{name:'Белолис',subtitle:'Охотится на опасных',frame:3,color:0xf5e8c7,info:'Атакует в первую очередь стрелков и босса. +70% урона по отмеченным целям; убийство такой цели восстанавливает 2 ОЗ.'},
 owl:{name:'Сумерница',subtitle:'Открывает слабости',frame:4,color:0x8ee9e2,info:'Атакует лучом и накладывает метку на цель. Метка усиливает атаки Белолиса.'},
 hare:{name:'Грозовой заяц',subtitle:'Связывает молнией',frame:8,color:0x96caff,info:'Подвижный дух: молния перескакивает между соседними врагами.'},
 boar:{name:'Камнеклык',subtitle:'Прокладывает путь',frame:9,color:0xc4a685,info:'Атакует с разбега и отталкивает врагов от призывателя.'},
 moth:{name:'Лунная моль',subtitle:'Возвращает силы',frame:10,color:0xd6b5ff,info:'Световой импульс наносит урон ближайшим врагам и восстанавливает ОЗ призывателя.'},
 serpent:{name:'Малахит',subtitle:'Отравляет стаю',frame:11,color:0xa5e586,info:'Отравляет цель и ближайших врагов. Отравление наносит периодический урон.'}
};
export const ENEMIES={
 beetle:{name:'Терновый жук',frame:5,info:'Идёт прямо на тебя. Опасен плотной группой.',hp:28,speed:62,r:15,xp:1},
 runner:{name:'Багряный бегун',frame:5,info:'Быстро сокращает расстояние. Оставляй путь для отхода.',hp:22,speed:112,r:14,xp:1},
 shaman:{name:'Споровый шаман',frame:6,info:'Останавливается вдали и стреляет спорами.',hp:62,speed:40,r:18,xp:3},
 bat:{name:'Сумрачный крылан',frame:12,info:'Заходит сбоку, затем бросается к тебе.',hp:25,speed:118,r:14,xp:1},
 brute:{name:'Мшистый громила',frame:13,info:'Готовит тяжёлый удар. Выйди из отмеченного круга.',hp:150,speed:44,r:25,xp:5},
 spider:{name:'Паучиха-прядильщица',frame:14,info:'Плетёт ловушки под ногами. Паутина замедляет и наносит урон.',hp:70,speed:48,r:19,xp:3},
 wisp:{name:'Блуждающий огонёк',frame:15,info:'Выпускает веер из трёх снарядов.',hp:50,speed:55,r:16,xp:3},
 boss:{name:'Владыка терний',frame:7,info:'Чередует рывок, кольцо терний и корни. Следи за подготовкой.',hp:17000,speed:45,r:42,xp:0}
};
export const ENCOUNTERS=[
 {name:'Тихая опушка',hint:'Изучи способности духа и собирай искры',kinds:['beetle','beetle','runner'],interval:2.4,count:2},
 {name:'Споровый ветер',hint:'Шаманы и крыланы заходят с флангов',kinds:['beetle','runner','shaman','bat','brute'],interval:2.4,count:3},
 {name:'Паучьи тропы',hint:'Обходи паутину и тяжёлые удары',kinds:['beetle','spider','brute','bat'],interval:2.5,count:4},
 {name:'Огни в тумане',hint:'Огоньки простреливают пути отхода',kinds:['runner','shaman','wisp','spider','beetle'],interval:2.1,count:5},
 {name:'Сердце чащи',hint:'Сохрани силы перед Владыкой терний',kinds:['runner','brute','wisp','spider','bat','beetle'],interval:2,count:5}
];
for(let i=0;i<ENCOUNTERS.length;i++){ENCOUNTERS[i].start=i*120;ENCOUNTERS[i].info=ENCOUNTERS[i].hint;}
export const RECRUIT_GATES=[{level:4,time:90},{level:8,time:240},{level:12,time:420}];
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rand(s){s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296;}
function event(s,type,x,y,extra={}){s.events.push({type,x,y,...extra});}
function entity(s,data){return {id:s.nextId++,...data};}
function move(a,b,speed,dt,stop=0){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>stop){const step=Math.min(d-stop,speed*dt);a.x+=dx/d*step;a.y+=dy/d*step;a.face=dx<0?-1:1;a.moving=true;}else a.moving=false;}
export const ARENA={x:700,y:700,rx:590,ry:565};
export function insideArena(e){return Math.hypot((e.x-ARENA.x)/ARENA.rx,(e.y-ARENA.y)/ARENA.ry)<=1+1e-9;}
export function bound(e){const x=(e.x-ARENA.x)/ARENA.rx,y=(e.y-ARENA.y)/ARENA.ry,d=Math.hypot(x,y);if(d>1){e.x=ARENA.x+x/d*ARENA.rx;e.y=ARENA.y+y/d*ARENA.ry;}return e;}
export function restoreArena(s){for(const e of [s.player,...s.allies,...s.enemies,...s.orbs])bound(e);return s;}
export function createRun(starter='guard',seed=Date.now()>>>0,options={}){
 const hero=Object.hasOwn(HEROES,options.heroId)?HEROES[options.heroId]:null;if(hero)starter=hero.role;
 const bonuses=Object.fromEntries(['health','damage','speed','magnet','cooldown','regen','rerolls'].map(k=>[k,Math.max(0,Number(options.bonuses?.[k])||0)]));
 const unlocked=[...new Set((options.unlocked||['guard','salamander','fox','owl']).filter(r=>ROLES[r]))];if(hero&&!unlocked.includes(hero.role))unlocked.push(hero.role);if(!unlocked.includes(starter))starter=unlocked[0]||'guard';if(!unlocked.length)unlocked.push(starter);
 const s={version:2,pacingVersion:3,gearVersion:1,heroId:hero?.id||heroForRole(starter),heroBonusesApplied:!!hero,...(hero?{discoveryVersion:1}:{}),weapons:[],items:[],equipmentUnlocked:[...new Set((options.equipmentUnlocked||[]).filter(id=>Object.hasOwn(EQUIPMENT,id)))],buildVersion:1,relics:[],evolutions:[],trophies:[],rewardQueue:[],claimedRewards:[],choiceType:'level',firstRelicGranted:false,runId:`${Date.now().toString(36)}-${(seed>>>0).toString(36)}-${Math.random().toString(36).slice(2,9)}`,seed:seed>>>0,nextId:1,t:0,phase:'play',starter,difficulty:clamp(Math.floor(options.difficulty||0),0,2),bonuses,unlocked,rerolls:Math.floor(bonuses.rerolls),recruitments:[],elitesKilled:0,eliteWaves:[],seenEnemies:[],player:{id:0,x:700,y:760,hp:100+bonuses.health,maxHp:100+bonuses.health,speed:175*(1+bonuses.speed),inv:0,dash:0,dashCd:0,callCd:0,skillShield:0,skillShieldTime:0,thornGuard:0,face:1,web:0},allies:[],enemies:[],bolts:[],zones:[],orbs:[],events:[],level:1,xp:0,nextXp:experienceForLevel(1),kills:0,combos:0,damage:0,spawnCd:1,bossSpawned:false,wave:0,choices:[],boons:{speed:0,magnet:0,heart:0},call:0,ritual:0,shrine:{x:700,y:700,charge:0,done:0,interval:120,max:5},stats:{peakEnemies:0,retargets:0,guardCombos:0,huntCombos:0,levelTimes:[]},toast:'Один дух, одна связь. Собирай искры и изучай его атаки.',toastUntil:8};
 if(hero){s.player.maxHp=Math.max(1,s.player.maxHp+(hero.stats.health||0));s.player.hp=s.player.maxHp;s.player.speed*=1+(hero.stats.speed||0);}migratePaths(s,!!hero);recruit(s,starter);migrateArenaEvents(s);return s;
}
function recruit(s,role){s.allies.push(entity(s,{role,level:1,joinedAt:s.t,evoCount:0,x:s.player.x+45,y:s.player.y+25,cd:.3,wind:0,target:0,face:1,attack:0,returning:0}));s.recruitments.push({role,time:s.t,level:s.level});event(s,'summon',s.player.x,s.player.y,{role});}
export function recruitmentStatus(s){const gate=RECRUIT_GATES[s.allies.length-1];return {count:s.allies.length,capacity:4,next:gate||null,ready:canRecruit(s)};}
export function canRecruit(s){const gate=RECRUIT_GATES[s.allies.length-1];return !!gate&&s.level>=gate.level&&s.t>=gate.time;}
const AWAKEN={guard:'Щит обездвиживает обычных врагов в области атаки на 2 с.',salamander:'Через 0,6 с после попадания происходит повторный взрыв.',fox:'Укус поражает ещё одну ближайшую цель.',owl:'Луч проходит сквозь врагов и помечает каждого.',hare:'Молния поражает до четырёх целей.',boar:'Таран оглушает обычных врагов на 1,2 с.',moth:'Импульс восстанавливает 2 ОЗ и накладывает метки на врагов.',serpent:'Увеличивает область отравления и замедляет поражённых врагов.'};
const MASTERY={guard:'Древний корень: увеличенная область атаки щитом и +30% урона.',salamander:'Сердце пламени: увеличенная область взрыва и урон повторного взрыва.',fox:'Лунная охота: до трёх целей за один прыжок.',owl:'Всевидящая: +50% урона по основной цели с меткой. Луч атакует чаще.',hare:'Грозовая цепь: до шести целей. Последний удар наносит на 50% больше урона.',boar:'Несокрушимый: увеличенная ширина тарана и сила отталкивания.',moth:'Лунный сад: импульс восстанавливает 4 ОЗ и даёт неуязвимость на 0,25 с.',serpent:'Чёрный нектар: отравление действует 6 с и наносит больше урона.'};
const BOON_CHOICES=[{id:'heart',kind:'boon',name:'Живое сердце',tag:'Максимальное ОЗ',desc:'+20 к максимальному ОЗ. Восстанавливает 35 ОЗ.'},{id:'magnet',kind:'boon',name:'Золотая нить',tag:'Радиус сбора',desc:'+45 к радиусу сбора искр. Навык героя притягивает искры вокруг.'},{id:'speed',kind:'boon',name:'Лёгкий шаг',tag:'Скорость передвижения',desc:'+10% к базовой скорости передвижения. −0,3 с к перезарядке рывка.'}];
export function choiceDetails(s,choice){
 if(choice.id.startsWith('gear:')){const gear=equipmentChoice(s,choice.id.slice(5),{damageMultiplier:damageMultiplier(s,'gear:'+choice.id.slice(5)),cooldownFactor:cooldownFactor(s),healingMultiplier:1+equipmentEffects(s).healing});if(gear)return {...choice,...gear};}
 const reward=rewardDetails(choice.id);if(reward)return {...choice,...reward,...rewardPreview(s,choice.id)};
 const role=ROLES[choice.id],ally=s.allies.find(a=>a.role===choice.id);
 if(role)return {...choice,...spiritPreview(s,choice.id,ally?.level||0,Math.min(5,(ally?.level||0)+1),cooldownFactor(s)),name:role.name,kind:ally?'upgrade':'recruit',tag:ally?`Уровень ${ally.level+1} / 5`:'Новый дух',desc:!ally?role.info:ally.level===2?`Пробуждение: ${AWAKEN[choice.id]}`:ally.level===4?`Мастерство: ${MASTERY[choice.id]}`:'Увеличивает урон и скорость атаки.'};
 const boon=BOON_CHOICES.find(b=>b.id===choice.id);return boon?{...choice,...boon,stats:boonPreview(s,choice.id)}:{...choice};
}
export function upgrades(s){
 const entries=[];
 for(const role of s.unlocked||Object.keys(ROLES)){const a=s.allies.find(a=>a.role===role);if((!a&&canRecruit(s))||(a&&milestoneStatus(s,a).ready))entries.push(choiceDetails(s,{id:role}));}
 entries.push(...BOON_CHOICES.map(c=>choiceDetails(s,c)));const gear=s.level>=2?equipmentChoices(s):[];entries.push(...gear);
 const choices=[],recruits=entries.filter(e=>e.kind==='recruit'),own=entries.filter(e=>e.kind==='upgrade');
 const partner={guard:'salamander',salamander:'guard',fox:'owl',owl:'fox',hare:'boar',boar:'hare',moth:'serpent',serpent:'moth'}[s.starter];
 if(recruits.length){choices.push(recruits.find(e=>e.id===partner)||recruits[Math.floor(rand(s)*recruits.length)]);const other=recruits.filter(e=>!choices.includes(e));if(other.length&&!gear.length)choices.push(other[Math.floor(rand(s)*other.length)]);}
 if(own.length)choices.push(own[Math.floor(rand(s)*own.length)]);
 if(gear.length){const firstWeapon=s.level===2&&!s.weapons.length&&gear.find(c=>c.kind==='weapon');choices.push(firstWeapon||gear[Math.floor(rand(s)*gear.length)]);}
 const utilities=entries.filter(e=>e.kind==='boon');choices.push(utilities[Math.floor(rand(s)*utilities.length)]);
 while(choices.length<(recruits.length?4:3)){const rest=entries.filter(e=>!choices.includes(e)&&!(s.level<5&&['weapon','item'].includes(e.kind)&&choices.some(c=>['weapon','item'].includes(c.kind))));if(!rest.length)break;choices.push(rest[Math.floor(rand(s)*rest.length)]);}
 return choices.map(c=>choiceDetails(s,c));
}
function rewardDetails(id){if(id.startsWith('path:'))return pathChoices().find(c=>c.id===id)||null;if(id.startsWith('relic:')){const r=Object.hasOwn(RELICS,id.slice(6))?RELICS[id.slice(6)]:null;return r?{id,kind:'relic',name:r.name,tag:'Реликвия',desc:r.desc,role:r.role,icon:r.icon}:null;}if(id.startsWith('evolve:')){const e=Object.hasOwn(EVOLUTIONS,id.slice(7))?EVOLUTIONS[id.slice(7)]:null;return e?{id,kind:'evolution',name:e.name,tag:'Эволюция',desc:e.desc,role:e.id,icon:RELICS[e.relic].icon}:null;}return id==='reward:heal'?{id,kind:'heal',name:'Живая роса',tag:'Восстановление',desc:'Восстанавливает 45 ОЗ и даёт 12 искр.'}:null;}
export function rewardChoices(s,type='relic'){
 if(type==='path')return pathChoices();
 const choices=type==='trophy'?eligibleEvolutions(s).map(r=>rewardDetails(`evolve:${r}`)):[];
 const pool=Object.values(RELICS).filter(r=>!hasRelic(s,r.id));
 const matching=pool.filter(r=>s.allies.some(a=>a.role===r.role));
 while(choices.length<3&&pool.length){const preferred=matching.find(r=>pool.includes(r));const r=preferred||pool[Math.floor(rand(s)*pool.length)];choices.push(rewardDetails(`relic:${r.id}`));pool.splice(pool.indexOf(r),1);if(preferred)matching.splice(matching.indexOf(preferred),1);}
 choices.push(rewardDetails('reward:heal'));return choices.map(c=>choiceDetails(s,c));
}
export function queueReward(s,type,source){if(!['relic','trophy','path'].includes(type)||typeof source!=='string'||s.claimedRewards.includes(source)||s.rewardQueue.some(r=>r.source===source)||s.activeReward?.source===source)return false;s.rewardQueue.push({type,source});return true;}
function nextReward(s){if(s.phase!=='play'||!s.rewardQueue.length)return false;s.activeReward=s.rewardQueue.shift();s.choiceType=s.activeReward.type;s.choices=rewardChoices(s,s.choiceType);s.phase='choice';event(s,'reward',s.player.x,s.player.y,{kind:s.choiceType});return true;}
export function choose(s,id,replaceId){
 if(s.phase!=='choice'||!s.choices.some(c=>c.id===id))return false;
 const type=s.choiceType||'level',a=s.allies.find(a=>a.role===id);
 if(type!=='level'){
  if(!s.activeReward)return false;
  if(type==='path'){if(!id.startsWith('path:')||!applyPath(s,id.slice(5)))return false;}
  else if(id.startsWith('relic:')){const r=id.slice(6);if(!Object.hasOwn(RELICS,r)||hasRelic(s,r))return false;if(s.relics.length>=3){const index=s.relics.indexOf(replaceId);if(index<0)return false;s.relics[index]=r;}else s.relics.push(r);}
  else if(id.startsWith('evolve:')){const role=id.slice(7);if(type!=='trophy'||!evolutionStatus(s,role).ready)return false;s.evolutions.push(role);event(s,'evolution',s.player.x,s.player.y,{role});}
  else if(id==='reward:heal'){s.player.hp=Math.min(s.player.maxHp,s.player.hp+45);s.xp+=12;}else return false;
  s.claimedRewards.push(s.activeReward.source);delete s.activeReward;
 }else if(id.startsWith('gear:')){if(!equip(s,id.slice(5)))return false;}else if(ROLES[id]){if(a){if(a.level>=5)return false;a.level++;}else{if(!canRecruit(s)||!s.unlocked.includes(id))return false;recruit(s,id);}}
 else if(id==='heart'){s.boons.heart++;s.player.maxHp+=20;s.player.hp=Math.min(s.player.maxHp,s.player.hp+35);}else if(id==='magnet')s.boons.magnet++;else if(id==='speed'){s.boons.speed++;s.player.speed+=17.5;}else return false;
 s.phase='play';s.player.inv=Math.max(s.player.inv,.6);s.choices=[];s.choiceType='level';delete s.grandfatheredChoice;event(s,'upgrade',s.player.x,s.player.y);
 if(type==='level'&&s.level>=3&&!s.firstRelicGranted){s.firstRelicGranted=true;queueReward(s,'relic','level:3');}nextReward(s);return true;
}
export function skipReward(s){if(s.phase!=='choice'||!['relic','trophy'].includes(s.choiceType)||!s.activeReward)return false;const skipped=s.choiceType;s.claimedRewards.push(s.activeReward.source);delete s.activeReward;s.phase='play';s.choiceType='level';s.choices=[];s.player.inv=Math.max(s.player.inv,.6);const stat=skipped==='relic'?'skippedRelics':'skippedTrophies';s.stats[stat]=(s.stats[stat]||0)+1;nextReward(s);return true;}
export function cooldownFactor(s){return 1-Math.min(.55,Math.min(.35,s.bonuses.cooldown)+(heroStats(s).cooldown||0)+equipmentEffects(s).cooldown);}
export function canReroll(s){if(s.phase!=='choice'||(s.choiceType||'level')!=='level'||s.rerolls<=0)return false;const count=3+equipmentChoices(s).length+s.allies.filter(a=>milestoneStatus(s,a).ready).length+(canRecruit(s)?s.unlocked.filter(r=>!s.allies.some(a=>a.role===r)).length:0);return count>s.choices.length;}
function arenaApi(s){return {spawn:(kind,angle,position)=>{const e=spawn(s,kind,angle);if(position){Object.assign(e,bound({x:position.x,y:position.y}));const arrival=s.events.findLast(v=>v.type==='arrival');if(arrival){arrival.x=e.x;arrival.y=e.y;}}return e;},reward:source=>queueReward(s,'relic',source),emit:(type,x,y,extra)=>event(s,type,x,y,extra)};}
export function interactEvent(s){return s.phase==='play'&&interactArenaEvent(s,arenaApi(s));}
export function declineEvent(s){return s.phase==='play'&&declineArenaEvent(s,arenaApi(s));}
export function reroll(s){if(!canReroll(s))return false;const before=s.choices.map(c=>c.id).sort().join(','),seed=s.seed;for(let i=0;i<12;i++){const choices=upgrades(s);if(choices.map(c=>c.id).sort().join(',')!==before){s.rerolls--;s.choices=choices;return true;}}s.seed=seed;return false;}
export function dash(s,dx,dy){const p=s.player;if(s.phase!=='play'||p.dashCd>0)return false;const len=Math.hypot(dx,dy)||1;p.dashX=dx/len||p.face;p.dashY=dy/len;p.dash=.22;p.inv=.42;p.web=0;p.dashCd=Math.max(1.5,3.2-s.boons.speed*.3)*cooldownFactor(s);event(s,'dash',p.x,p.y);return true;}
export function call(s){if(s.phase!=='play'||s.player.callCd>0)return false;return useHeroSkill(s);}
function spawn(s,kind='beetle',angle,elite=false){const p=s.player,a=angle??rand(s)*Math.PI*2;let position=bound({x:p.x+Math.cos(a)*470,y:p.y+Math.sin(a)*470});if(dist(position,p)<260){const opposite=Math.atan2(p.y-700,p.x-700)+Math.PI;position={x:700+Math.cos(opposite)*570,y:700+Math.sin(opposite)*540};}const data=ENEMIES[kind],power=(1+s.t/650)*(1+s.difficulty*.22),hp=data.hp*(kind==='boss'?1+s.difficulty*.3:power)*(elite?4:1);const e=entity(s,{kind,...position,hp,maxHp:hp,r:data.r*(elite?1.3:1),cd:1.8+rand(s),speed:data.speed*(1+s.difficulty*.07)*(elite?1.1:1),slow:0,root:0,mark:0,hit:0,face:1,attack:0,action:0,tele:0,elite,poison:0,poisonDmg:0,poisonTick:0,flank:rand(s)<.5?-1:1});s.enemies.push(e);if(!s.seenEnemies.includes(kind))s.seenEnemies.push(kind);event(s,'arrival',e.x,e.y,{boss:kind==='boss',elite});return e;}
function hurt(s,e,dmg,source){if(e.hp<=0)return;dmg*=damageMultiplier(s,source,e);if(source==='salamander'&&(e.slow>0||e.root>0)){s.combos++;s.stats.guardCombos++;event(s,'combo',e.x,e.y,{text:'Корни + огонь'});}if(source==='fox'&&e.mark>0){s.combos++;s.stats.huntCombos++;event(s,'combo',e.x,e.y,{text:'Метка + укус'});}e.hp-=dmg;e.hit=.12;s.damage+=dmg;const role=source==='poison'?'serpent':source;if(source.startsWith('gear:')){s.stats.gearDamage??={};s.stats.gearDamage[source.slice(5)]=(s.stats.gearDamage[source.slice(5)]||0)+dmg;}else if(source.startsWith('skill:')){s.stats.skillDamage??={};s.stats.skillDamage[source.slice(6)]=(s.stats.skillDamage[source.slice(6)]||0)+dmg;}else{s.stats.roleDamage??={};s.stats.roleDamage[role]=(s.stats.roleDamage[role]||0)+dmg;}event(s,'hit',e.x,e.y,{dmg,source});if(e.hp<=0){s.kills++;if(e.poison>0&&evolved(s,'serpent')){for(const f of s.enemies)if(f.hp>0&&f.id!==e.id&&dist(e,f)<130){f.poison=Math.max(f.poison||0,6);if((e.poisonDmg||15)>=(f.poisonDmg||0)){if(e.poisonSource)f.poisonSource=e.poisonSource;else delete f.poisonSource;}f.poisonDmg=Math.max(f.poisonDmg||0,e.poisonDmg||15);f.poisonTick=Math.min(f.poisonTick||0,.5);}event(s,'venom',e.x,e.y,{r:130});}if(e.elite){s.trophies.push(entity(s,{x:e.x,y:e.y,source:`elite:${e.id}`}));s.elitesKilled++;s.stats.eliteKills=s.elitesKilled;event(s,'eliteKill',e.x,e.y);if(s.phase==='play')s.player.hp=Math.min(s.player.maxHp,s.player.hp+12);}if(source==='fox'&&e.mark>0&&s.player.hp>0){const healing=Math.min(2*(1+equipmentEffects(s).healing),s.player.maxHp-s.player.hp);s.player.hp+=healing;s.stats.huntHealing=(s.stats.huntHealing||0)+healing;event(s,'mend',e.x,e.y);}const value=e.elite?12:ENEMIES[e.kind].xp;if(value)s.orbs.push(entity(s,{x:e.x,y:e.y,value,magnet:false}));event(s,'death',e.x,e.y,{kind:e.kind});if(e.kind==='boss'&&s.phase==='play'){s.phase='won';event(s,'victory',e.x,e.y);}}}
function playerHit(s,dmg,cause='Вражеская атака'){
 const p=s.player;if(p.inv>0||s.phase!=='play')return;
 let taken=dmg*(1+s.difficulty*.15)*(1-equipmentEffects(s).armor)*(1-(heroStats(s).armor||0))*(1-pathEffects(s).armor)*(p.thornGuard>0?.45:1);
 const absorbed=Math.min(p.skillShield||0,taken);p.skillShield=Math.max(0,(p.skillShield||0)-absorbed);taken-=absorbed;
 p.hp=Math.max(0,p.hp-taken);p.inv=.8;event(s,taken>0?'hurt':'shield',p.x,p.y,{r:65});
 if(p.hp<=0){s.phase='lost';s.deathCause=cause;return;}
 if(taken>0&&equipmentEffects(s).retaliation){for(const e of s.enemies)if(e.hp>0&&dist(p,e)<135)hurt(s,e,equipmentEffects(s).retaliation,'gear:thorn_mirror');event(s,'roots',p.x,p.y,{r:135});}
 if(p.thornGuard>0){for(const e of s.enemies)if(e.hp>0&&dist(p,e)<150)hurt(s,e,45,'skill:thorn');event(s,'roots',p.x,p.y,{r:150});}
}
function preferred(s,a){let best=null,bestScore=Infinity;for(const e of s.enemies){if(e.hp<=0||dist(e,s.player)>=360)continue;const score=dist(a,e)-(['fox','owl'].includes(a.role)?(e.kind==='boss'?210:['shaman','wisp','spider'].includes(e.kind)?170:0)+e.mark*8:0);if(score<bestScore){best=e;bestScore=score;}}return best;}
function attack(s,a,e){const l=a.level,power=1+(l-1)*.36,values=spiritStats(s,a.role,l);a.attack=.36;a.evoCount=(a.evoCount||0)+1;
 if(a.role==='guard'){for(const f of s.enemies)if(f.hp>0&&dist(f,a)<(102+l*9)*(hasRelic(s,'thornseed')?1.4:1)){f.slow=2.1+l*.3;if(l>=3&&f.kind!=='boss')f.root=2;hurt(s,f,values.damage,'guard');}event(s,'shield',a.x,a.y,{r:(102+l*9)*(hasRelic(s,'thornseed')?1.4:1),level:l});a.cd=values.cooldown;}
 else if(a.role==='salamander'){a.wind=.48;a.tx=e.x;a.ty=e.y;a.target=e.id;a.cd=values.cooldown;event(s,'prepare',a.x,a.y,{toX:e.x,toY:e.y});}
 else if(a.role==='fox'){hurt(s,e,values.damage,'fox');event(s,'bite',e.x,e.y,{x0:a.x,y0:a.y});if(l>=3){const next=s.enemies.filter(f=>f.id!==e.id&&f.hp>0&&dist(f,e)<140).slice(0,l===5?2:1);for(const f of next){hurt(s,f,values.secondaryDamage,'fox');event(s,'bite',f.x,f.y,{x0:e.x,y0:e.y});}}a.returning=.5;a.cd=values.cooldown;}
 else if(a.role==='owl'){const base=owlBeam(a,e,l),split=hasRelic(s,'prism'),angle=Math.atan2(e.y-a.y,e.x-a.x),beams=split?[0,.26].map(offset=>({...base,toX:a.x+Math.cos(angle+offset)*(base.piercing?520:Math.hypot(e.x-a.x,e.y-a.y)+30),toY:a.y+Math.sin(angle+offset)*(base.piercing?520:Math.hypot(e.x-a.x,e.y-a.y)+30)})):[base];
  if(evolved(s,'owl')){const dx=Math.cos(angle+Math.PI/2)*170,dy=Math.sin(angle+Math.PI/2)*170;beams.push({x:e.x-dx,y:e.y-dy,toX:e.x+dx,toY:e.y+dy,width:38,piercing:true,cross:true});}
  const marked=e.mark>0;for(const beam of beams){const first=!beam.piercing?s.enemies.filter(f=>f.hp>0&&beamHits(beam,f)).sort((f,g)=>dist(a,f)-dist(a,g))[0]:null;for(const f of s.enemies){if(f.hp<=0||((split||beam.cross)?(!beamHits(beam,f)||(!beam.piercing&&f.id!==first?.id)):(f.id!==e.id&&(!beam.piercing||!beamHits(beam,f)))))continue;f.mark=4.5;hurt(s,f,values.damage*(f.id===e.id&&l===5&&marked?1.5:1)*(beam.cross?.45/(split?.65:1):1),'owl');event(s,'beamImpact',f.x,f.y,{r:f.r});}event(s,'beam',beam.x,beam.y,{toX:beam.toX,toY:beam.toY,width:beam.width,piercing:beam.piercing});}a.cd=values.cooldown;}
 else if(a.role==='hare'){let from=a,target=e;const seen=new Set(),chainLimit=(l===5?6:l>=3?4:2)+(hasRelic(s,'stormcoil')?2:0);for(let n=0;n<chainLimit&&target;n++){seen.add(target.id);const next=s.enemies.filter(f=>f.hp>0&&!seen.has(f.id)&&dist(f,target)<175).sort((f,g)=>dist(f,target)-dist(g,target))[0];hurt(s,target,values.damage*(l===5&&(n===chainLimit-1||!next)?1.5:1),'hare');event(s,'lightning',from.x,from.y,{toX:target.x,toY:target.y});from=target;target=next;}a.returning=.3;a.cd=values.cooldown;}
 else if(a.role==='boar'){const dx=e.x-a.x,dy=e.y-a.y,len=Math.max(1,Math.hypot(dx,dy));for(const f of s.enemies){const along=((f.x-a.x)*dx+(f.y-a.y)*dy)/len,across=Math.abs((f.x-a.x)*dy-(f.y-a.y)*dx)/len;if(f.hp>0&&along>-35&&along<len+75&&across<(l===5?95:65)*(hasRelic(s,'stone')?1.5:1)){hurt(s,f,values.damage,'boar');if(f.kind!=='boss'){const awayX=f.x-s.player.x,awayY=f.y-s.player.y,awayLength=Math.hypot(awayX,awayY);f.x+=(awayLength>0?awayX/awayLength:dx/len)*(l===5?95:50);f.y+=(awayLength>0?awayY/awayLength:dy/len)*(l===5?95:50);if(l>=3)f.root=1.2;bound(f);}}}event(s,'charge',a.x,a.y,{toX:e.x,toY:e.y});move(a,e,900,.18,20);a.returning=.65;a.cd=values.cooldown;}
 else if(a.role==='moth'){const r=155+l*8;for(const f of s.enemies)if(f.hp>0&&dist(f,a)<r){hurt(s,f,values.damage,'moth');if(l>=3)f.mark=3;}if(s.phase==='play'&&dist(a,s.player)<240){heal(s,values.healing,'moth');if(l===5)s.player.inv=Math.max(s.player.inv,.25);}event(s,'moonpulse',a.x,a.y,{r});a.cd=values.cooldown;}
 else if(a.role==='serpent'){for(const f of s.enemies)if(f.hp>0&&dist(f,e)<(l>=3?105:60)){hurt(s,f,values.damage,'serpent');f.poison=values.poisonDuration;if(values.poisonDamage>=(f.poisonDmg||0))delete f.poisonSource;f.poisonDmg=Math.max(f.poisonDmg||0,values.poisonDamage);f.poisonTick=Math.min(f.poisonTick||0,.5);if(l>=3)f.slow=2;}event(s,'venom',e.x,e.y,{r:l>=3?105:60});a.cd=values.cooldown;}
 evolutionAttack(s,a,e,power);
}
function heal(s,amount,role){const value=Math.min(amount*(1+equipmentEffects(s).healing),s.player.maxHp-s.player.hp);if(s.phase==='play'&&s.player.hp>0){s.player.hp+=value;s.stats.roleHealing??={};s.stats.roleHealing[role]=(s.stats.roleHealing[role]||0)+value;}}
function evolutionAttack(s,a,e,power){if(!evolved(s,a.role))return;
 if(a.role==='guard'){for(const f of s.enemies)if(f.hp>0&&dist(f,s.player)<190){if(f.kind!=='boss')f.root=Math.max(f.root,3);f.mark=Math.max(f.mark,3);}event(s,'roots',s.player.x,s.player.y,{r:190});}
 if(a.role==='fox'){for(const f of s.enemies.filter(f=>f.hp>0&&f.id!==e.id&&dist(f,e)<230).slice(0,2)){f.mark=4;hurt(s,f,20*power,'fox');event(s,'bite',f.x,f.y,{x0:e.x,y0:e.y});}}
 if(a.role==='hare'){for(const f of s.enemies)if(f.hp>0&&dist(f,s.player)<135){hurt(s,f,16*power,'hare');if(f.kind!=='boss')f.root=Math.max(f.root,.8);}event(s,'moonpulse',s.player.x,s.player.y,{r:135});}
 if(a.role==='boar')s.zones.push(entity(s,{kind:'afterfire',x:e.x,y:e.y,r:115,wait:0,life:3,dmg:14,hit:false,pulse:1,pulseCd:0,source:'boar',slow:true}));
 if(a.role==='moth'&&a.evoCount%3===0){heal(s,8,'moth');for(const f of s.enemies)if(f.hp>0&&f.kind!=='boss'&&dist(f,s.player)<190){const d=Math.max(1,dist(f,s.player));f.x+=(f.x-s.player.x)/d*90;f.y+=(f.y-s.player.y)/d*90;bound(f);}event(s,'bloom',s.player.x,s.player.y,{r:190});}
}

function alliesStep(s,dt){for(let i=0;i<s.allies.length;i++){const a=s.allies[i];a.moving=false;a.cd-=dt*(s.call>0?1.65:1)/cooldownFactor(s);a.attack=Math.max(0,a.attack-dt);a.returning=Math.max(0,a.returning-dt);if(a.wind>0){a.wind-=dt;if(a.wind<=0){a.attack=.3;const l=a.level;s.bolts.push(entity(s,{kind:'fire',x:a.x,y:a.y,tx:a.tx,ty:a.ty,speed:360,r:85+l*12,dmg:spiritStats(s,'salamander',l).damage,level:l,afterfireOnImpact:true}));event(s,'shoot',a.x,a.y);}continue;}let e=s.enemies.find(e=>e.id===a.target&&e.hp>0&&dist(e,s.player)<380);if(!e||a.cd<0){const next=preferred(s,a);if(next&&next.id!==a.target)s.stats.retargets++;e=next;a.target=e?.id||0;}const angle=i/s.allies.length*Math.PI*2,home={x:s.player.x+Math.cos(angle)*65,y:s.player.y+Math.sin(angle)*48};if(dist(a,s.player)>420){a.x=home.x;a.y=home.y;event(s,'summon',a.x,a.y);}if(a.returning>0||!e){move(a,home,a.role==='hare'?300:240,dt,12);bound(a);continue;}if(a.role==='guard'){if(dist(e,s.player)>270)move(a,home,195,dt,10);else move(a,e,155,dt,40);if(dist(a,e)<100&&a.cd<=0)attack(s,a,e);}else if(['fox','boar'].includes(a.role)){if(a.cd>0)move(a,home,220,dt,30);else{move(a,e,a.role==='fox'?410:320,dt,24);if(dist(a,e)<(a.role==='boar'?140:35))attack(s,a,e);}}else{const away={x:s.player.x+(s.player.x-e.x)/Math.max(1,dist(s.player,e))*45,y:s.player.y+(s.player.y-e.y)/Math.max(1,dist(s.player,e))*45+(i%2?28:-28)};if(a.role==='moth')move(a,{x:(s.player.x+e.x)*.5,y:(s.player.y+e.y)*.5},200,dt,15);else move(a,away,a.role==='hare'?280:190,dt,15);if(dist(a,e)<(a.role==='moth'?175:440)&&a.cd<=0)attack(s,a,e);}bound(a);}}
function enemyBolt(s,e,angle,kind='spore',speed=140){s.bolts.push(entity(s,{kind,x:e.x,y:e.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:4,r:9}));}
function bossStep(s,e,dt){if(e.tele>0){e.tele-=dt;if(e.tele<=0){if(e.action%3===0){e.charge=.8;e.dx=(e.tx-e.x)/Math.max(1,Math.hypot(e.tx-e.x,e.ty-e.y));e.dy=(e.ty-e.y)/Math.max(1,Math.hypot(e.tx-e.x,e.ty-e.y));event(s,'roar',e.x,e.y);}else if(e.action%3===1){for(let i=0;i<14;i++)enemyBolt(s,e,i/14*Math.PI*2+s.t*.1,'thorn',140);event(s,'roar',e.x,e.y);}else for(const q of e.spots)s.zones.push(entity(s,{kind:'root',x:q.x,y:q.y,r:64,wait:0,life:1,dmg:18,hit:false}));e.attack=.5;e.action++;e.cd=e.hp<e.maxHp*.45?2:3;}}else if(e.charge>0){e.charge-=dt;e.x+=e.dx*440*dt;e.y+=e.dy*440*dt;bound(e);}else{move(e,s.player,e.speed,dt,145);e.cd-=dt;if(e.cd<=0){e.tele=1.25;e.tx=s.player.x;e.ty=s.player.y;e.spots=[{x:s.player.x,y:s.player.y},{x:s.player.x+100,y:s.player.y-80},{x:s.player.x-100,y:s.player.y+80}];event(s,'warning',e.x,e.y);}}}
function enemiesStep(s,dt){const guard=s.allies.find(a=>a.role==='guard');for(const e of s.enemies){if(e.hp<=0)continue;e.moving=false;e.attack=Math.max(0,(e.attack||0)-dt);e.slow=Math.max(0,e.slow-dt);e.root=Math.max(0,e.root-dt);e.mark=Math.max(0,e.mark-dt);e.hit=Math.max(0,e.hit-dt);if(e.poison>0){e.poison-=dt;e.poisonTick-=dt;if(e.poisonTick<=0){e.poisonTick=.5;hurt(s,e,e.poisonDmg*.5,e.poisonSource||'poison');}if(e.hp<=0)continue;}if(e.kind==='boss')bossStep(s,e,dt);else{const taunted=guard&&dist(e,guard)<160+guard.level*15,target=taunted?guard:(arenaEnemyTarget(s,e)||s.player),d=dist(e,target),speed=e.speed*(e.slow>0?.38:1);if(!e.root){if(e.kind==='brute'){if(e.tele>0){e.tele-=dt;if(e.tele<=0){s.zones.push(entity(s,{kind:'root',x:e.tx,y:e.ty,r:88,wait:0,life:.35,dmg:20,hit:false}));e.attack=.5;e.cd=3.8;}}else{e.cd-=dt;move(e,target,speed,dt,65);if(d<145&&e.cd<=0){e.tele=.95;e.tx=target.x;e.ty=target.y;event(s,'slamWarning',e.tx,e.ty,{r:88});}}}else if(['shaman','wisp','spider'].includes(e.kind)&&d<290){e.cd-=dt;if(e.cd<.65)e.attack=.65;if(e.cd<=0){const angle=Math.atan2(s.player.y-e.y,s.player.x-e.x);if(e.kind==='spider'){if(s.zones.length<35)s.zones.push(entity(s,{kind:'web',x:s.player.x,y:s.player.y,r:60,wait:1,life:4,dmg:5,hit:false}));event(s,'web',s.player.x,s.player.y,{r:60});e.cd=4.8;}else{enemyBolt(s,e,angle);if(e.kind==='wisp'){enemyBolt(s,e,angle-.32);enemyBolt(s,e,angle+.32);}event(s,'spore',e.x,e.y);e.cd=e.kind==='wisp'?3.8:2.8;}e.attack=.3;}}else if(e.kind==='bat'&&d>140){const angle=Math.atan2(target.y-e.y,target.x-e.x)+e.flank*.65;move(e,{x:e.x+Math.cos(angle)*100,y:e.y+Math.sin(angle)*100},speed,dt);}else move(e,target,speed,dt,taunted?32:0);}}if(dist(e,s.player)<e.r+15){if((e.meleeCd||0)<=0){e.attack=.4;e.meleeCd=.7;}playerHit(s,e.kind==='boss'?22:e.elite?16:10,ENEMIES[e.kind].name);}e.meleeCd=Math.max(0,(e.meleeCd||0)-dt);}
 // At most 84 regular enemies; short-range soft separation remains inexpensive.
 for(let i=0;i<s.enemies.length;i++)for(let j=i+1;j<s.enemies.length;j++){const a=s.enemies[i],b=s.enemies[j],dx=a.x-b.x,dy=a.y-b.y,r=(a.r+b.r)*.8;if(Math.abs(dx)>=r||Math.abs(dy)>=r)continue;const d=Math.hypot(dx,dy);if(d>0&&d<r){const push=(r-d)*.12/d;a.x+=dx*push;a.y+=dy*push;b.x-=dx*push;b.y-=dy*push;}}
}
export function step(s,dt,input={}){s.events=[];if(s.phase!=='play')return;dt=clamp(dt,0,.1);s.t+=dt;const p=s.player;p.inv=Math.max(0,p.inv-dt);p.dashCd=Math.max(0,p.dashCd-dt);p.callCd=Math.max(0,p.callCd-dt);p.web=Math.max(0,(p.web||0)-dt);p.hp=Math.min(p.maxHp,p.hp+(s.bonuses.regen+equipmentEffects(s).regen+(p.hp<p.maxHp*.5?(equipmentEffects(s).lowHealthRegen||0):0))*dt);s.call=Math.max(0,s.call-dt);stepHeroSkill(s,dt);let dx=input.x||0,dy=input.y||0,len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}p.moving=len>.1;if(dx)p.face=dx<0?-1:1;if(p.dash>0){p.dash-=dt;p.x+=p.dashX*600*dt;p.y+=p.dashY*600*dt;}else{p.x+=dx*p.speed*(1+equipmentEffects(s).speed)*dt*(p.web>0?.65:1);p.y+=dy*p.speed*(1+equipmentEffects(s).speed)*dt*(p.web>0?.65:1);}bound(p);
 const wave=Math.min(5,1+Math.floor(s.t/120)),encounter=ENCOUNTERS[wave-1];if(wave!==s.wave){s.wave=wave;s.encounter=wave-1;s.toast=`${encounter.name} · ${encounter.hint}`;s.toastUntil=s.t+5;event(s,'wave',p.x,p.y);}
 const pressure=wavePressure(s.t,s.difficulty),density=pathEffects(s).density;pressure.minimum=Math.ceil(pressure.minimum*density);pressure.cap=Math.min(100,Math.ceil(pressure.cap*density));const pulse=pressure.minute*3+(pressure.phase==='build'?0:pressure.phase==='surge'?1:2);
 if(s.pressurePulse!==pulse){const first=s.pressurePulse===undefined;s.pressurePulse=pulse;if(!first&&pressure.phase!=='build'){s.toast=pressure.phase==='surge'?'Набег · сдержи натиск и собери искры':'Передышка · добей врагов и собери опыт';s.toastUntil=s.t+3;}}
 s.spawnCd-=dt;if(s.spawnCd<=0&&!s.bossSpawned){const count=Math.min(pressure.batch,Math.max(pressure.trickle,pressure.minimum-s.enemies.length)),angle=rand(s)*Math.PI*2;for(let i=0;i<count&&s.enemies.length<pressure.cap;i++){const kind=pressure.kinds[Math.floor(rand(s)*pressure.kinds.length)];spawn(s,kind,angle+i*2.399963);}s.spawnCd=pressure.interval;}
 for(let n=1;n<=4;n++)if(s.t>=n*120&&!s.eliteWaves.includes(n)){s.eliteWaves.push(n);spawn(s,['runner','shaman','brute','wisp'][n-1],undefined,true);s.toast=`Хранитель чащи · победи элиту и подбери трофей`;s.toastUntil=s.t+5;event(s,'elite',p.x,p.y);}
 if(s.t>=BOSS_TIME&&!s.bossSpawned){s.bossSpawned=true;spawn(s,'boss');s.toast='Владыка терний · разбей сердце сада';s.toastUntil=s.t+6;event(s,'boss',p.x,p.y);}if(s.bossSpawned&&s.spawnCd<=0){if(s.enemies.length<20)spawn(s,rand(s)<.25?'wisp':'beetle');s.spawnCd=4;}
 s.stats.peakEnemies=Math.max(s.stats.peakEnemies,s.enemies.length);stepEquipment(s,dt,{dist,cooldownFactor:cooldownFactor(s),hurt:(e,dmg,source)=>hurt(s,e,dmg,source),heal:amount=>{if(s.phase==='play'&&p.hp>0)p.hp=Math.min(p.maxHp,p.hp+amount*(1+equipmentEffects(s).healing));},emit:(type,x,y,extra)=>event(s,type,x,y,extra)});if(s.phase==='play')alliesStep(s,dt);for(const a of s.allies){for(const b of [p,...s.allies]){if(a===b)continue;const d=dist(a,b),min=b===p?42:35;if(d<min){const dx=d>.01?(a.x-b.x)/d:1,dy=d>.01?(a.y-b.y)/d:0;a.x+=dx*(min-d)*Math.min(1,dt*14);a.y+=dy*(min-d)*Math.min(1,dt*14);}}bound(a);}enemiesStep(s,dt);for(const e of s.enemies)bound(e);
 // Older saved firebolts can already own an afterfire zone; do not duplicate that pending strike.
 for(const b of s.bolts){if(b.kind==='fire'){const d=Math.hypot(b.tx-b.x,b.ty-b.y);move(b,{x:b.tx,y:b.ty},b.speed,dt);if(d<b.speed*dt+3){for(const e of s.enemies)if(e.hp>0&&Math.hypot(e.x-b.tx,e.y-b.ty)<b.r)hurt(s,e,b.dmg,'salamander');event(s,'fire',b.tx,b.ty,{r:b.r});if(hasRelic(s,'ember')||evolved(s,'salamander'))s.zones.push(entity(s,{kind:'afterfire',x:b.tx,y:b.ty,r:b.r,wait:.5,life:evolved(s,'salamander')?4:3,dmg:evolved(s,'salamander')?18:12,hit:false,pulse:1,pulseCd:0,source:'salamander',slow:evolved(s,'salamander')}));if(b.level>=3&&(b.afterfireOnImpact||!s.zones.some(z=>z.kind==='afterfire'&&z.x===b.tx&&z.y===b.ty)))s.zones.push(entity(s,{kind:'afterfire',x:b.tx,y:b.ty,r:95+b.level*10,wait:.6,life:1.2,dmg:b.level===5?52:29,hit:false}));b.dead=true;}}else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;const shield=s.allies.find(a=>a.role==='guard'&&dist(a,b)<36);if(shield){b.dead=true;s.stats.blocks=(s.stats.blocks||0)+1;event(s,'shield',shield.x,shield.y,{r:40});}if(!b.dead&&dist(b,p)<b.r+13){playerHit(s,b.kind==='thorn'?14:12,b.kind==='thorn'?'Тернии Владыки':'Споровый снаряд');b.dead=true;}if(b.life<=0)b.dead=true;}}
 for(const z of s.zones){z.wait-=dt;if(z.wait<=0){z.life-=dt;if(z.pulse){z.pulseCd-=dt;if(z.pulseCd<=0){z.pulseCd+=z.pulse;for(const e of s.enemies)if(e.hp>0&&dist(e,z)<z.r){hurt(s,e,z.dmg,z.source||'salamander');if(z.slow)e.slow=Math.max(e.slow,1.2);}event(s,z.source==='boar'?'roots':'fire',z.x,z.y,{r:z.r});}z.hit=true;}if(!z.hit){z.hit=true;event(s,z.kind==='afterfire'?'fire':'roots',z.x,z.y,{r:z.r});if(z.kind==='afterfire')for(const e of s.enemies)if(e.hp>0&&dist(e,z)<z.r)hurt(s,e,z.dmg,'salamander');}if(z.kind==='root'&&dist(z,p)<z.r)playerHit(s,z.dmg,'Удар корнями');if(z.kind==='web'&&dist(z,p)<z.r&&p.dash<=0){p.web=.4;playerHit(s,z.dmg,'Паучья ловушка');}}}
 for(const o of s.orbs){const d=dist(p,o);if(d<95+s.boons.magnet*45+s.bonuses.magnet+(heroStats(s).magnet||0)+equipmentEffects(s).magnet)o.magnet=true;if(o.magnet)move(o,p,340,dt);if(d<24){s.xp+=o.value*(1+(heroStats(s).xp||0)+equipmentEffects(s).xp+pathEffects(s).xp);o.dead=true;event(s,'pickup',p.x,p.y);}}
 const sh=s.shrine;if(s.phase==='play'&&sh.done<Math.floor(s.t/120)&&sh.done<5){if(!sh.announced){sh.announced=true;s.toast='Святилище: постой в центре 3 с — восстановление 24 ОЗ и сбор искр';s.toastUntil=s.t+6;}if(dist(p,sh)<75)sh.charge+=dt;else sh.charge=Math.max(0,sh.charge-dt*.3);if(sh.charge>=3){sh.charge=0;sh.done++;sh.announced=false;p.hp=Math.min(p.maxHp,p.hp+24);s.xp+=8;for(const o of s.orbs)o.magnet=true;event(s,'bloom',sh.x,sh.y);s.toast='Святилище ожило · восстановлено 24 ОЗ, искры притянуты';s.toastUntil=s.t+4;}}
 s.enemies=s.enemies.filter(e=>e.hp>0);s.bolts=s.bolts.filter(b=>!b.dead);s.zones=s.zones.filter(z=>z.life>0);s.orbs=s.orbs.filter(o=>!o.dead);
 // Merge nearby uncollected sparks rather than discarding experience in long runs.
 if(s.orbs.length>350){const merged=new Map();for(const o of s.orbs){const key=`${Math.floor(o.x/60)},${Math.floor(o.y/60)}`;const first=merged.get(key);if(first)first.value+=o.value;else merged.set(key,o);}s.orbs=[...merged.values()];}
 for(const trophy of s.trophies)if(s.phase==='play'&&dist(trophy,p)<38){if(queueReward(s,'trophy',trophy.source)){trophy.dead=true;event(s,'trophy',p.x,p.y);}}s.trophies=s.trophies.filter(t=>!t.dead);
 updateArenaEvents(s,dt,arenaApi(s));if(s.phase==='play')updatePaths(s,(type,source)=>queueReward(s,type,source));
 if(nextReward(s))return;
 if(s.xp>=s.nextXp&&s.phase==='play'){s.xp-=s.nextXp;s.level++;s.nextXp=experienceForLevel(s.level);s.stats.levelTimes.push({level:s.level,time:s.t});s.phase='choice';s.choiceType='level';s.choices=upgrades(s);event(s,'level',p.x,p.y);}
}
export function migrateRun(old){if(!validRun(old))return null;const s=JSON.parse(JSON.stringify(old));if(s.version===1){s.version=2;s.runId=`legacy-${s.seed}-${s.nextId}-${Math.floor(s.t*1000)}`;s.difficulty=0;s.bonuses={health:0,damage:0,speed:0,magnet:0,cooldown:0,regen:0,rerolls:0};s.unlocked=['guard','salamander','fox','owl'];s.rerolls=0;s.recruitments=s.allies.map(a=>({role:a.role,time:0,level:1}));s.elitesKilled=0;s.seenEnemies=[...new Set(s.enemies.map(e=>e.kind))];s.eliteWaves=[1,2,3,4].filter(n=>s.t>=n*120);s.stats.levelTimes=[];s.player.web=0;s.shrine.interval=120;s.shrine.max=5;for(const e of s.enemies){e.poison=0;e.poisonDmg=0;e.poisonTick=0;e.flank=1;}if(s.phase==='choice')s.choices=upgrades(s);}if(s.buildVersion===undefined){s.buildVersion=1;s.relics=[];s.evolutions=[];s.trophies=[];s.rewardQueue=[];s.claimedRewards=[];s.firstRelicGranted=false;s.choiceType='level';if(s.phase==='choice')s.grandfatheredChoice=true;}for(const a of s.allies){a.joinedAt??=s.recruitments.find(r=>r.role===a.role)?.time||0;a.evoCount??=0;}migrateArenaEvents(s);migrateExpedition(s);migrateHeroSkills(s);if(s.phase==='choice')s.choices=s.choices.map(c=>choiceDetails(s,c));return restoreArena(s);}
export function validRun(s){try{return validateRunData(s);}catch{return false;}}
function validateRunData(s){const finite=(o,keys)=>o&&keys.every(k=>Number.isFinite(o[k])),xy=e=>finite(e,['x','y'])&&e.x>=-2000&&e.x<=3400&&e.y>=-2000&&e.y<=3400;
 const common=!!([1,2].includes(s?.version)&&['play','choice','won','lost'].includes(s.phase)&&ROLES[s.starter]&&finite(s,['t','seed','nextId','level','xp','nextXp','kills','combos','spawnCd','call'])&&s.t>=0&&s.t<7200&&s.level>=1&&s.nextXp>0&&xy(s.player)&&finite(s.player,['hp','maxHp','speed','inv','dash','dashCd','callCd'])&&s.player.maxHp>0&&s.player.hp>=0&&s.player.hp<=s.player.maxHp&&Array.isArray(s.allies)&&s.allies.length>0&&s.allies.length<=4&&new Set(s.allies.map(a=>a.role)).size===s.allies.length&&s.allies.every(a=>ROLES[a.role]&&a.level>=1&&a.level<=(s.version===1?4:5)&&xy(a)&&finite(a,['id','cd','wind','attack','returning']))&&['enemies','bolts','zones','orbs','events','choices'].every(k=>Array.isArray(s[k])&&s[k].length<3000)&&s.enemies.every(e=>ENEMIES[e.kind]&&xy(e)&&finite(e,['id','hp','maxHp','r','speed','cd','slow','root','mark','hit','action','tele']))&&s.bolts.every(e=>['fire','spore','thorn'].includes(e.kind)&&xy(e)&&Number.isFinite(e.id))&&s.zones.every(e=>['root','afterfire','web'].includes(e.kind)&&xy(e)&&finite(e,['wait','life','r','dmg']))&&s.orbs.every(e=>xy(e)&&finite(e,['id','value']))&&s.choices.every(c=>c&&typeof c.id==='string'&&typeof c.name==='string'&&typeof c.desc==='string'&&typeof c.tag==='string')&&finite(s.stats,['peakEnemies','retargets','guardCombos','huntCombos'])&&finite(s.boons,['speed','magnet','heart'])&&xy(s.shrine)&&finite(s.shrine,['charge','done']));
 if(!common||!validHeroSkills(s))return false;if(!validBuildState(s,xy,finite)||!validExpedition(s))return false;if(s.version===1)return common;
 return typeof s.runId==='string'&&s.runId.length>0&&Number.isInteger(s.difficulty)&&s.difficulty>=0&&s.difficulty<=2&&Number.isInteger(s.rerolls)&&s.rerolls>=0&&finite(s.bonuses,['health','damage','speed','magnet','cooldown','regen','rerolls'])&&Object.values(s.bonuses).every(v=>v>=0)&&Array.isArray(s.unlocked)&&s.unlocked.every(r=>ROLES[r])&&s.allies.every(a=>s.unlocked.includes(a.role))&&Array.isArray(s.recruitments)&&Array.isArray(s.eliteWaves)&&Array.isArray(s.seenEnemies)&&s.seenEnemies.every(k=>ENEMIES[k])&&Array.isArray(s.stats.levelTimes)&&Number.isFinite(s.elitesKilled);
}

function validBuildState(s,xy,finite){
 const known=['buildVersion','relics','evolutions','trophies','rewardQueue','claimedRewards','choiceType','firstRelicGranted','activeReward','grandfatheredChoice'];
 if(s.buildVersion===undefined){if(known.some(k=>k in s))return false;return !('arenaEvents' in s)||validArenaEvents(s.arenaEvents);}
 if(s.buildVersion!==1||!Array.isArray(s.relics)||s.relics.length>3||new Set(s.relics).size!==s.relics.length||!s.relics.every(r=>Object.hasOwn(RELICS,r))||!Array.isArray(s.evolutions)||new Set(s.evolutions).size!==s.evolutions.length||!s.evolutions.every(r=>Object.hasOwn(EVOLUTIONS,r)&&s.allies.some(a=>a.role===r&&a.level===5))||!Array.isArray(s.trophies)||s.trophies.length>20||!s.trophies.every(t=>xy(t)&&Number.isInteger(t.id)&&typeof t.source==='string')||!Array.isArray(s.rewardQueue)||s.rewardQueue.length>30||!Array.isArray(s.claimedRewards)||s.claimedRewards.length>100||!s.claimedRewards.every(r=>typeof r==='string')||new Set(s.claimedRewards).size!==s.claimedRewards.length||!['level','relic','trophy','path'].includes(s.choiceType)||typeof s.firstRelicGranted!=='boolean')return false;
 const reward=r=>r&&['relic','trophy','path'].includes(r.type)&&typeof r.source==='string'&&r.source.length>0&&r.source.length<100;
 if(!s.rewardQueue.every(reward)||('activeReward'in s&&!reward(s.activeReward))||('grandfatheredChoice'in s&&typeof s.grandfatheredChoice!=='boolean'))return false;
 const sources=[...s.claimedRewards,...s.rewardQueue.map(r=>r.source),...(s.activeReward?[s.activeReward.source]:[]),...s.trophies.map(t=>t.source)];if(new Set(sources).size!==sources.length)return false;
 if(s.phase==='choice'&&s.choiceType!=='level'&&(!s.activeReward||s.activeReward.type!==s.choiceType||!s.choices.length||!s.choices.every(c=>rewardDetails(c.id))))return false;
 if(s.activeReward&&(s.phase!=='choice'||s.choiceType==='level'))return false;
 if(s.phase==='choice'&&s.choiceType==='level'&&(!s.choices.length||!s.choices.every(c=>ROLES[c.id]||BOON_CHOICES.some(b=>b.id===c.id)||(c.id.startsWith('gear:')&&Object.hasOwn(EQUIPMENT,c.id.slice(5))))))return false;
 if(s.phase==='choice'&&s.choiceType!=='level'&&s.choices.some(c=>c.id.startsWith('evolve:')&&(s.choiceType!=='trophy'||!evolutionStatus(s,c.id.slice(7)).ready)))return false;
 if(!s.allies.every(a=>Number.isInteger(a.level)&&(a.joinedAt===undefined||Number.isFinite(a.joinedAt)&&a.joinedAt>=0&&a.joinedAt<=s.t)&&(a.evoCount===undefined||Number.isInteger(a.evoCount)&&a.evoCount>=0)))return false;
 for(const z of s.zones)if('pulse'in z&&(!(z.pulse>0)||!finite(z,['pulse','pulseCd'])||!['salamander','boar','skill:ember'].includes(z.source)||typeof z.slow!=='boolean'))return false;
 for(const key of ['roleDamage','roleHealing'])if(key in s.stats&&(!s.stats[key]||typeof s.stats[key]!=='object'||Object.entries(s.stats[key]).some(([role,v])=>!ROLES[role]||!Number.isFinite(v)||v<0)))return false;
 return validArenaEvents(s.arenaEvents);
}

function migrateExpedition(s){if(s.gearVersion===undefined){s.gearVersion=1;s.heroId=heroForRole(s.starter);s.heroBonusesApplied=false;s.weapons=[];s.items=[];s.equipmentUnlocked=[];}migratePaths(s,false);return s;}
function validExpedition(s){
 if('deathCause'in s&&(typeof s.deathCause!=='string'||s.deathCause.length>120))return false;
 const known=['gearVersion','heroId','heroBonusesApplied','weapons','items','equipmentUnlocked','paths','discoveryVersion'];
 if(s.gearVersion===undefined)return !known.some(k=>k in s);
 if(s.gearVersion!==1||!Object.hasOwn(HEROES,s.heroId)||typeof s.heroBonusesApplied!=='boolean'||(s.heroBonusesApplied&&HEROES[s.heroId].role!==s.starter)||('discoveryVersion'in s&&(s.discoveryVersion!==1||!s.heroBonusesApplied))||!Array.isArray(s.equipmentUnlocked)||new Set(s.equipmentUnlocked).size!==s.equipmentUnlocked.length||!s.equipmentUnlocked.every(id=>Object.hasOwn(EQUIPMENT,id))||!validPaths(s.paths))return false;
 const check=(list,kind,cap)=>Array.isArray(list)&&list.length<=cap&&new Set(list.map(g=>g?.id)).size===list.length&&list.every(g=>g&&Object.hasOwn(EQUIPMENT,g.id)&&EQUIPMENT[g.id].kind===kind&&s.equipmentUnlocked.includes(g.id)&&Number.isInteger(g.level)&&g.level>=1&&g.level<=3&&(kind!=='weapon'||Number.isFinite(g.cd)));
 if(!check(s.weapons,'weapon',2)||!check(s.items,'item',3))return false;
 for(const g of s.weapons)if(g.burst&&(g.id!=='sunseed_staff'||!['x','y','left','cd'].every(k=>Number.isFinite(g.burst[k]))||!Number.isInteger(g.burst.left)||g.burst.left<1||g.burst.left>2||g.burst.cd<-.1||g.burst.cd>.35))return false;
 for(const e of s.enemies)if('poisonSource'in e&&e.poisonSource!=='gear:venom_sickle')return false;
 if(s.stats.gearDamage&&Object.entries(s.stats.gearDamage).some(([id,v])=>!Object.hasOwn(EQUIPMENT,id)||!Number.isFinite(v)||v<0))return false;
 if(s.phase==='choice'&&s.choiceType==='level'&&s.choices.some(c=>c.id.startsWith('gear:')&&!equipmentChoices(s).some(g=>g.id===c.id)))return false;
 if(s.phase==='choice'&&s.choiceType==='path'&&!s.choices.every(c=>c.id.startsWith('path:')&&Object.hasOwn(PATHS,c.id.slice(5))))return false;
 if(s.phase==='choice'&&s.choiceType!=='path'&&s.choices.some(c=>c.id.startsWith('path:')))return false;
 return true;
}
export function skillDetails(s){const skill=heroSkill(s),multiplier=damageMultiplier(s,'skill:'+skill.id,skill.id==='ranger'?{mark:1}:{});let description=skill.description;for(const raw of skill.id==='ranger'?[75]:skill.id==='ember'?[55,18]:skill.id==='storm'?[40]:skill.id==='thorn'?[45]:[])description=description.replace(`${raw} урона`,`${statValue(raw*multiplier)} урона`);return {...skill,description,cooldown:skill.cooldown*cooldownFactor(s)*(1-(equipmentEffects(s).skillCooldown||0))};}
function useHeroSkill(s){
 const skill=skillDetails(s),p=s.player;p.callCd=skill.cooldown;s.call=skill.id==='legacy'?3.5:0;
 for(const a of s.allies){a.cd=Math.min(a.cd,.25);a.returning=.6;a.target=0;}
 if(s.boons.magnet)for(const o of s.orbs)if(dist(o,p)<420+s.boons.magnet*80)o.magnet=true;
 if(skill.id==='warden'){p.skillShield=30;p.skillShieldTime=5;for(const e of s.enemies)if(e.hp>0&&e.kind!=='boss'&&dist(e,p)<220)e.root=Math.max(e.root,3);event(s,'roots',p.x,p.y,{r:220});event(s,'shield',p.x,p.y,{r:75});}
 if(skill.id==='ranger'){
  const target=s.enemies.filter(e=>e.hp>0&&dist(e,p)<520).sort((a,b)=>dist(a,p)-dist(b,p))[0]||{x:p.x+p.face*520,y:p.y};
  const angle=Math.atan2(target.y-p.y,target.x-p.x),beam={x:p.x,y:p.y,toX:p.x+Math.cos(angle)*520,toY:p.y+Math.sin(angle)*520,width:48,piercing:true};
  for(const e of s.enemies)if(e.hp>0&&(beamHits(beam,e)||(e.id===target.id&&dist(e,p)<.001))){e.mark=Math.max(e.mark,6);hurt(s,e,75,'skill:ranger');event(s,'beamImpact',e.x,e.y,{r:e.r});}event(s,'beam',p.x,p.y,beam);
 }
 if(skill.id==='ember'){for(const e of s.enemies)if(e.hp>0&&dist(e,p)<190)hurt(s,e,55,'skill:ember');s.zones.push(entity(s,{kind:'afterfire',x:p.x,y:p.y,r:190,wait:0,life:4,dmg:18,hit:false,pulse:1,pulseCd:1,source:'skill:ember',slow:false}));event(s,'fire',p.x,p.y,{r:190});}
 if(skill.id==='seer'){s.heroField={x:p.x,y:p.y,life:5,pulse:0};for(const o of s.orbs)o.magnet=true;stepHeroSkill(s,0);}
 if(skill.id==='storm'){p.dashCd=0;let from=p;const seen=new Set();for(let n=0;n<7;n++){const target=s.enemies.filter(e=>e.hp>0&&!seen.has(e.id)&&dist(e,from)<(n===0?350:200)).sort((a,b)=>dist(a,from)-dist(b,from))[0];if(!target)break;seen.add(target.id);if(target.kind!=='boss')target.root=Math.max(target.root,.8);hurt(s,target,40,'skill:storm');event(s,'lightning',from.x,from.y,{toX:target.x,toY:target.y});from=target;}}
 if(skill.id==='thorn'){p.thornGuard=5;event(s,'shield',p.x,p.y,{r:90});}
 s.stats.skillUses??={};s.stats.skillUses[skill.id]=(s.stats.skillUses[skill.id]||0)+1;
 event(s,'call',p.x,p.y,{skill:skill.id});s.toast=skill.name;s.toastUntil=s.t+2;return true;
}
function stepHeroSkill(s,dt){
 const p=s.player;p.skillShieldTime=Math.max(0,(p.skillShieldTime||0)-dt);if(!p.skillShieldTime)p.skillShield=0;p.thornGuard=Math.max(0,(p.thornGuard||0)-dt);
 const field=s.heroField;if(!field)return;field.life-=dt;field.pulse-=dt;
 if(field.life<=0){delete s.heroField;return;}
 for(const e of s.enemies)if(e.hp>0&&dist(e,field)<250){if(e.kind!=='boss')e.slow=Math.max(e.slow,.25);e.mark=Math.max(e.mark,.25);}
 if(field.pulse<=0){field.pulse=.7;event(s,'moonpulse',field.x,field.y,{r:250});}
}
function migrateHeroSkills(s){s.player.skillShield??=0;s.player.skillShieldTime??=0;s.player.thornGuard??=0;}
function validHeroSkills(s){
 for(const [key,max]of [['skillShield',30],['skillShieldTime',5],['thornGuard',5]])if(key in s.player&&(!Number.isFinite(s.player[key])||s.player[key]<0||s.player[key]>max))return false;
 if('heroField'in s&&(!s.heroField||!['x','y','life','pulse'].every(k=>Number.isFinite(s.heroField[k]))||s.heroField.life<=0||s.heroField.life>5||s.heroField.pulse<0||s.heroField.pulse>.7))return false;
 for(const key of ['skillUses','skillDamage'])if(s.stats[key]&&Object.entries(s.stats[key]).some(([id,n])=>(!Object.hasOwn(HEROES,id)&&id!=='legacy')||!Number.isFinite(n)||n<0))return false;
 return true;
}
function boonPreview(s,id){
 const row=(label,before,after,unit='')=>({label,before:statValue(before,unit),after:statValue(after,unit)}),p=s.player,gear=equipmentEffects(s);
 if(id==='heart')return [row('Максимальное ОЗ',p.maxHp,p.maxHp+20),row('Текущее ОЗ',p.hp,Math.min(p.maxHp+20,p.hp+35))];
 if(id==='speed')return [row('Скорость',p.speed*(1+gear.speed),(p.speed+17.5)*(1+gear.speed)),row('Перезарядка рывка',Math.max(1.5,3.2-s.boons.speed*.3)*cooldownFactor(s),Math.max(1.5,3.2-(s.boons.speed+1)*.3)*cooldownFactor(s),'с')];
 const radius=95+s.boons.magnet*45+s.bonuses.magnet+(heroStats(s).magnet||0)+gear.magnet;return [row('Радиус сбора',radius,radius+45),row('Сбор при навыке',s.boons.magnet?420+s.boons.magnet*80:0,420+(s.boons.magnet+1)*80)];
}
function rewardPreview(s,id){
 if(id==='reward:heal')return {stats:[{label:'ОЗ',before:statValue(s.player.hp),after:statValue(Math.min(s.player.maxHp,s.player.hp+45))},{label:'Опыт',before:statValue(s.xp),after:statValue(s.xp+12)}]};
 if(id.startsWith('relic:')){
  const relic=RELICS[id.slice(6)],ally=s.allies.find(a=>a.role===relic?.role);if(!ally)return {};
  const projected={...s,relics:[...s.relics,relic.id]},before=spiritPreview(s,ally.role,ally.level,ally.level,cooldownFactor(s)),after=spiritPreview(projected,ally.role,ally.level,ally.level,cooldownFactor(projected));
  const stats=after.stats.map((r,i)=>({...r,before:before.stats[i].after})).filter(r=>r.before!==r.after);return {stats,statsNote:before.statsNote};
 }
 return {};
}
