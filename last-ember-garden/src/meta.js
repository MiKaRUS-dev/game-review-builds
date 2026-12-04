// Permanent garden progression. Combat reads a snapshot when a new night starts.
import {EQUIPMENT} from './equipment.js';
import {HEROES} from './heroes.js';
import {normalizeDiscoveries,discoveryProgress,qualifiesForDiscovery} from './discoveries.js';
export const SHOP = Object.freeze([
 {id:'health',name:'Сердце рощи',description:'+8 к максимальному ОЗ за уровень.',max:5,costs:[40,65,100,150,220],effect:8},
 {id:'damage',name:'Дикий огонь',description:'+4% к урону духов, оружия и навыка героя за уровень.',max:5,costs:[50,80,125,185,270],effect:.04},
 {id:'speed',name:'Тихая тропа',description:'+3% к скорости передвижения за уровень.',max:4,costs:[45,75,120,180],effect:.03},
 {id:'magnet',name:'Золотые корни',description:'+18 к радиусу сбора искр за уровень.',max:4,costs:[40,65,100,150],effect:18},
 {id:'cooldown',name:'Ритм стаи',description:'Сокращает время перезарядки атак духов, оружия, навыка героя и рывка на 3% за уровень.',max:5,costs:[60,90,135,200,290],effect:.03},
 {id:'regen',name:'Живая роса',description:'+0,1 ОЗ/с к регенерации за уровень.',max:4,costs:[55,85,130,195],effect:.1},
 {id:'rerolls',name:'Шёпот семян',description:'Каждый уровень даёт одно дополнительное обновление вариантов за ночь.',max:3,costs:[45,85,145],effect:1}
].map(item=>Object.freeze({...item,costs:Object.freeze(item.costs)})));

const BASE_ROLES=['guard','fox','salamander','owl'];
const ACHIEVEMENT_ROLES=['hare','boar','moth','serpent'];
const KILL_GOAL=4500,COMBO_GOAL=1800;
const ENEMIES=['beetle','runner','shaman','bat','brute','spider','wisp','boss'];
const LIMIT=1_000_000_000, LEDGER_LIMIT=20000;
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v:{};
const integer=(v,max=LIMIT)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
const seconds=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=36000?v:0;
const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{8,96}$/.test(v);
const unique=(values,predicate,max)=>Array.isArray(values)?[...new Set(values.filter(predicate))].slice(0,max):[];

export function freshMeta(){
 return {version:2,progressionVersion:3,dust:0,lifetimeDust:0,runs:0,wins:0,bestTime:0,totalKills:0,combos:0,
  achievementKills:0,achievementCombos:0,totalEliteKills:0,masteredWeapons:[],journeyHeroes:[],earnedRoles:[],discoveryVersion:1,completedJourneys:0,firstJourneyBonusClaimed:false,earnedDiscoveries:['hero:warden'],
  upgrades:Object.fromEntries(SHOP.map(item=>[item.id,0])),difficultyWins:[0,0,0],
  discoveredEnemies:[],settledRunIds:[],legacyImported:false};
}

// Version 1 saved its result both as the terminal run and the last history row.
// That already-recorded night must not be settled again during migration.
export function legacyRunRecorded(rawRun,history){
 const run=record(rawRun);
 if(run.version!==1||!['won','lost'].includes(run.phase)||!Array.isArray(history)||!history.length)return false;
 const last=record(history[history.length-1]);
 if(last.won!==(run.phase==='won')||typeof run.starter!=='string'||last.starter!==run.starter)return false;
 for(const key of ['t','kills','combos']){
  if(typeof run[key]!=='number'||!Number.isFinite(run[key])||run[key]<0||last[key]!==run[key])return false;
 }
 if(!Number.isSafeInteger(run.kills)||!Number.isSafeInteger(run.combos))return false;
 if(!Array.isArray(run.allies)||!run.allies.length||!Array.isArray(last.team)||last.team.length!==run.allies.length)return false;
 return run.allies.every((rawAlly,index)=>{
  const ally=record(rawAlly),previous=record(last.team[index]);
  return typeof ally.role==='string'&&Number.isInteger(ally.level)&&ally.level>=1&&ally.level<=4&&previous.role===ally.role&&previous.level===ally.level;
 });
}

export function normalizeMeta(raw,legacyHistory=[]){
 const source=record(raw),meta=freshMeta();
 for(const key of ['dust','lifetimeDust','runs','wins','totalKills','combos'])meta[key]=integer(source[key]);
 meta.wins=Math.min(meta.wins,meta.runs);
 meta.bestTime=seconds(source.bestTime);
 meta.totalEliteKills=integer(source.totalEliteKills);
 meta.masteredWeapons=unique(source.masteredWeapons,id=>typeof id==='string'&&Object.hasOwn(EQUIPMENT,id)&&EQUIPMENT[id].kind==='weapon',Object.values(EQUIPMENT).filter(e=>e.kind==='weapon').length);
 meta.journeyHeroes=unique(source.journeyHeroes,id=>typeof id==='string'&&Object.hasOwn(HEROES,id),Object.keys(HEROES).length);
 const ranks=record(source.upgrades);
 for(const item of SHOP)meta.upgrades[item.id]=integer(ranks[item.id],item.max);
 meta.difficultyWins=[0,1,2].map(i=>Math.min(integer(source.difficultyWins?.[i]),meta.wins));
 meta.discoveredEnemies=unique(source.discoveredEnemies,v=>ENEMIES.includes(v),ENEMIES.length);
 meta.settledRunIds=unique(source.settledRunIds,validId,LEDGER_LIMIT);
 meta.legacyImported=source.legacyImported===true;
 // Import old accomplishments once, without fabricating currency for old nights.
 if(!meta.legacyImported){
  const history=Array.isArray(legacyHistory)?legacyHistory.slice(-2000):[];
  for(const value of history){
   const entry=record(value);
   if(typeof entry.won!=='boolean'||typeof entry.t!=='number'||!Number.isFinite(entry.t)||entry.t<0||entry.t>36000)continue;
   meta.runs=Math.min(LIMIT,meta.runs+1);
   if(entry.won){meta.wins=Math.min(LIMIT,meta.wins+1);meta.difficultyWins[0]=Math.min(LIMIT,meta.difficultyWins[0]+1);}
   meta.bestTime=Math.max(meta.bestTime,entry.t);
   meta.totalKills=Math.min(LIMIT,meta.totalKills+integer(entry.kills,1_000_000));
   meta.combos=Math.min(LIMIT,meta.combos+integer(entry.combos,1_000_000));
  }
  meta.legacyImported=true;
 }
 // Old sparse nights count triple toward the denser director's new goals.
 // Keep true lifetime statistics unchanged and persist this conversion once.
 const migrated=source.progressionVersion===3;
 meta.achievementKills=migrated?Math.max(integer(source.achievementKills),meta.totalKills):Math.min(LIMIT,meta.totalKills*3);
 meta.achievementCombos=migrated?Math.max(integer(source.achievementCombos),meta.combos):Math.min(LIMIT,meta.combos*3);
 meta.earnedRoles=unique(source.earnedRoles,role=>ACHIEVEMENT_ROLES.includes(role),ACHIEVEMENT_ROLES.length);
 for(const [role,earned] of [['hare',meta.bestTime>=240],['boar',meta.achievementKills>=KILL_GOAL],['moth',meta.achievementCombos>=COMBO_GOAL],['serpent',meta.wins>=1]]){
  if(earned&&!meta.earnedRoles.includes(role))meta.earnedRoles.push(role);
 }
 // Lifetime earnings include invested dust; an inconsistent save cannot mint a refund.
 let invested=SHOP.reduce((sum,item)=>sum+item.costs.slice(0,meta.upgrades[item.id]).reduce((a,b)=>a+b,0),0);
 if(invested>meta.lifetimeDust){
  for(const item of [...SHOP].reverse())while(meta.upgrades[item.id]>0&&invested>meta.lifetimeDust){meta.upgrades[item.id]--;invested-=item.costs[meta.upgrades[item.id]];}
 }
 meta.dust=Math.min(meta.dust,Math.max(0,meta.lifetimeDust-invested));
 return normalizeDiscoveries(meta,source);
}

export function achievements(meta){
 const m=normalizeMeta(meta);
 return [
  {id:'long_night',name:'Тропа Грозового зайца',description:'Продержись 4 минуты за одну ночь.',progress:m.bestTime,target:240,role:'hare'},
  {id:'thorn_hunter',name:'Клятва Камнеклыка',description:`Победи ${KILL_GOAL} врагов за все ночи.`,progress:m.achievementKills,target:KILL_GOAL,role:'boar'},
  {id:'kindred',name:'Свет Лунной моли',description:`Нанеси ${COMBO_GOAL} попаданий с бонусом от сочетания огня и замедления или метки и укуса.`,progress:m.achievementCombos,target:COMBO_GOAL,role:'moth'},
  {id:'garden_keeper',name:'Пробуждение Малахита',description:'Впервые победи Владыку терний.',progress:m.wins,target:1,role:'serpent'}
 ].map(entry=>({...entry,progress:m.earnedRoles.includes(entry.role)?entry.target:Math.min(entry.progress,entry.target),unlocked:m.earnedRoles.includes(entry.role)}));
}

export function unlockedRoles(meta){return [...BASE_ROLES,...achievements(meta).filter(a=>a.unlocked).map(a=>a.role)];}
export function maxDifficulty(meta){const m=normalizeMeta(meta);return m.difficultyWins[0]>0?(m.difficultyWins[1]>0?2:1):0;}
export function bonuses(meta){const m=normalizeMeta(meta);return Object.fromEntries(SHOP.map(item=>[item.id,Number((m.upgrades[item.id]*item.effect).toFixed(6))]));}

export function purchase(meta,id){
 const item=SHOP.find(item=>item.id===id);
 if(!item)return {ok:false,reason:'Неизвестное улучшение.'};
 if(!meta||typeof meta!=='object'||Array.isArray(meta))return {ok:false,reason:'Сохранение недоступно.'};
 const m=normalizeMeta(meta),rank=m.upgrades[id];
 if(rank>=item.max)return {ok:false,reason:'Достигнут максимальный уровень.'};
 const cost=item.costs[rank];
 if(m.dust<cost)return {ok:false,reason:'Не хватает лунной пыли.'};
 m.dust-=cost;m.upgrades[id]++;
 Object.assign(meta,m);
 return {ok:true,reason:'',cost,rank:rank+1};
}

export function refund(meta){
 if(!meta||typeof meta!=='object'||Array.isArray(meta))return 0;
 const m=normalizeMeta(meta);
 const returned=SHOP.reduce((sum,item)=>sum+item.costs.slice(0,m.upgrades[item.id]).reduce((a,b)=>a+b,0),0);
 m.dust=Math.min(LIMIT,m.dust+returned);
 for(const item of SHOP)m.upgrades[item.id]=0;
 Object.assign(meta,m);return returned;
}

export function previewReward(run){
 const r=record(run),difficulty=integer(r.difficulty,2);
 const survival=Math.floor(Math.min(seconds(r.t),1800)/6),kills=Math.floor(integer(r.kills,1_000_000)/(r.pacingVersion===3?36:12));
 const elites=Math.min(integer(r.stats?.eliteKills,10000),100)*4,victory=r.phase==='won'?50:0;
 const base=survival+kills+elites+victory,multiplier=1+difficulty*.2;
 return {survival,kills,elites,victory,base,multiplier,earned:Math.floor(base*multiplier)};
}

export function settleRun(meta,run){
 const empty=reason=>({earned:0,unlocks:[],discoveries:[],firstWinBonus:0,firstJourneyBonus:0,settled:false,reason});
 const r=record(run);
 if(!meta||typeof meta!=='object'||Array.isArray(meta)||r.version!==2||!validId(r.runId)||!['won','lost'].includes(r.phase))return empty('invalid');
 if(typeof r.t!=='number'||!Number.isFinite(r.t)||r.t<0||r.t>36000||
  !Number.isSafeInteger(r.kills)||r.kills<0||r.kills>1_000_000||
  !Number.isSafeInteger(r.combos)||r.combos<0||r.combos>1_000_000||
  !Number.isInteger(r.difficulty)||r.difficulty<0||r.difficulty>2)return empty('invalid');
 const m=normalizeMeta(meta);
 if(m.settledRunIds.includes(r.runId))return empty('already-settled');
 if(m.settledRunIds.length>=LEDGER_LIMIT)return empty('ledger-full');
 if(r.difficulty>maxDifficulty(m))return empty('difficulty-locked');
 const before=new Set(unlockedRoles(m)),beforeDiscoveries=new Set(discoveryProgress(m).filter(goal=>goal.unlocked).map(goal=>goal.id)),reward=previewReward(r),won=r.phase==='won';
 const qualifies=qualifiesForDiscovery(r),firstJourneyBonus=qualifies&&!m.firstJourneyBonusClaimed&&r.discoveryVersion===1?40:0;
 const firstWinBonus=won&&m.wins===0?40:0,earned=Math.min(reward.earned+firstWinBonus+firstJourneyBonus,LIMIT-m.lifetimeDust);
 m.dust+=earned;m.lifetimeDust+=earned;m.runs=Math.min(LIMIT,m.runs+1);
 if(qualifies){
  m.completedJourneys=Math.min(LIMIT,m.completedJourneys+1);m.firstJourneyBonusClaimed=true;
  if(r.heroBonusesApplied===true&&typeof r.heroId==='string'&&Object.hasOwn(HEROES,r.heroId)&&!m.journeyHeroes.includes(r.heroId))m.journeyHeroes.push(r.heroId);
  for(const weapon of Array.isArray(r.weapons)?r.weapons:[])if(weapon?.level===3&&typeof weapon.id==='string'&&Object.hasOwn(EQUIPMENT,weapon.id)&&EQUIPMENT[weapon.id].kind==='weapon'&&!m.masteredWeapons.includes(weapon.id))m.masteredWeapons.push(weapon.id);
 }
 m.totalEliteKills=Math.min(LIMIT,m.totalEliteKills+Math.min(integer(r.stats?.eliteKills,10000),r.kills));
 m.bestTime=Math.max(m.bestTime,seconds(r.t));
 m.totalKills=Math.min(LIMIT,m.totalKills+integer(r.kills,1_000_000));
 m.combos=Math.min(LIMIT,m.combos+integer(r.combos,1_000_000));
 const progressWeight=r.pacingVersion===3?1:3;
 m.achievementKills=Math.min(LIMIT,m.achievementKills+r.kills*progressWeight);
 m.achievementCombos=Math.min(LIMIT,m.achievementCombos+r.combos*progressWeight);
 if(won){m.wins=Math.min(LIMIT,m.wins+1);const difficulty=integer(r.difficulty,2);m.difficultyWins[difficulty]=Math.min(LIMIT,m.difficultyWins[difficulty]+1);}
 m.discoveredEnemies=unique([...m.discoveredEnemies,...(Array.isArray(r.seenEnemies)?r.seenEnemies:[])],v=>ENEMIES.includes(v),ENEMIES.length);
 m.settledRunIds.push(r.runId);
 const settled=normalizeMeta(m);Object.assign(meta,settled);
 return {...reward,earned,firstWinBonus,firstJourneyBonus,discoveries:discoveryProgress(settled).filter(goal=>goal.unlocked&&!beforeDiscoveries.has(goal.id)),unlocks:unlockedRoles(settled).filter(role=>!before.has(role)),settled:true,reason:''};
}
