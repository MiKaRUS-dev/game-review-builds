import {HEROES} from './heroes.js';
import {EQUIPMENT} from './equipment.js';

// These goals use settled lifetime results. A run keeps its own unlocked equipment snapshot.
const GOALS=Object.freeze([
 {heroId:'warden',stat:'completedJourneys',target:0,description:'Доступен с самого начала.'},
 {heroId:'ranger',stat:'completedJourneys',target:1,description:'Заверши первую ночь: победа или поражение. При досрочном возвращении проведи в бою хотя бы 30 с.'},
 {heroId:'ember',stat:'totalKills',target:100,description:'Победи 100 врагов за все ночи.'},
 {heroId:'seer',stat:'bestTime',target:90,description:'Продержись 1 минуту 30 секунд за одну ночь.'},
 {heroId:'storm',stat:'bestTime',target:240,description:'Продержись 4 минуты за одну ночь.'},
 {heroId:'thorn',stat:'achievementKills',target:4500,description:'Победи 4500 врагов за все ночи. Прогресс старых ночей сохранён.'},
 {equipmentId:'thorn_wand',stat:'completedJourneys',target:1,description:'Заверши первую ночь. При досрочном возвращении проведи в бою хотя бы 30 с.'},
 {equipmentId:'ember_censer',stat:'totalKills',target:300,description:'Победи 300 врагов за все ночи.'},
 {equipmentId:'moon_blade',stat:'bestTime',target:180,description:'Продержись 3 минуты за одну ночь.'},
 {equipmentId:'storm_bell',stat:'completedJourneys',target:2,description:'Заверши 2 ночи. Досрочное возвращение засчитывается после 30 с боя.'},
 {equipmentId:'moss_cloak',stat:'completedJourneys',target:1,description:'Заверши первую ночь. При досрочном возвращении проведи в бою хотя бы 30 с.'},
 {equipmentId:'amber_lens',stat:'totalKills',target:150,description:'Победи 150 врагов за все ночи.'},
 {equipmentId:'wind_boots',stat:'bestTime',target:60,description:'Продержись 1 минуту за одну ночь.'},
 {equipmentId:'moon_dew',stat:'completedJourneys',target:3,description:'Заверши 3 ночи. Досрочное возвращение засчитывается после 30 с боя.'},
 {equipmentId:'root_charm',stat:'totalKills',target:750,description:'Победи 750 врагов за все ночи.'},
 {equipmentId:'echo_charm',stat:'wins',target:1,description:'Впервые победи Владыку терний.'},
 {equipmentId:'dawn_lantern',stat:'completedJourneys',target:2,description:'Заверши 2 ночи. Досрочное возвращение засчитывается после 30 с боя.'},
 {equipmentId:'frost_bow',stat:'bestTime',target:420,description:'Продержись 7 минут за одну ночь.'},
 {equipmentId:'venom_sickle',stat:'masteredWeaponCount',target:1,description:'Улучши любое оружие до 3-го уровня и заверши ночь.'},
 {equipmentId:'sunseed_staff',stat:'wins',target:2,description:'Победи Владыку терний в двух ночах.'},
 {equipmentId:'heartwood_talisman',stat:'completedJourneys',target:4,description:'Заверши 4 ночи. Досрочное возвращение засчитывается после 30 с боя.'},
 {equipmentId:'sunstone',stat:'totalEliteKills',target:12,description:'Победи 12 элитных врагов за все ночи.'},
 {equipmentId:'hourglass',stat:'journeyHeroCount',target:3,description:'Заверши ночи за 3 разных героев. Досрочное возвращение засчитывается после 30 с боя.'},
 {equipmentId:'hunters_clasp',stat:'totalEliteKills',target:25,description:'Победи 25 элитных врагов за все ночи.'},
 {equipmentId:'thorn_mirror',stat:'wins',target:3,description:'Победи Владыку терний в трёх ночах.'},
 {equipmentId:'spring_seed',stat:'completedJourneys',target:8,description:'Заверши 8 ночей. Досрочное возвращение засчитывается после 30 с боя.'}
].map(goal=>Object.freeze({...goal,id:`${goal.heroId?'hero':'equipment'}:${goal.heroId||goal.equipmentId}`})));
const KNOWN_IDS=new Set(GOALS.map(goal=>goal.id));
const goalValue=(meta,stat)=>stat==='masteredWeaponCount'?(Array.isArray(meta.masteredWeapons)?meta.masteredWeapons:[]).length:stat==='journeyHeroCount'?(Array.isArray(meta.journeyHeroes)?meta.journeyHeroes:[]).length:number(meta[stat]);
const number=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0?Math.min(1_000_000_000,value):0;

export function qualifiesForDiscovery(run){return ['won','lost'].includes(run?.phase)&&Number.isFinite(run.t)&&run.t>0&&(run.abandoned!==true||run.t>=30);}

export function normalizeDiscoveries(meta,source={}){
 const current=source.discoveryVersion===1;
 meta.discoveryVersion=1;
 meta.completedJourneys=current?Math.min(meta.runs,Math.floor(number(source.completedJourneys))):meta.runs;
 // Existing completed nights receive unlocks, never a second currency payout.
 meta.firstJourneyBonusClaimed=source.firstJourneyBonusClaimed===true||meta.completedJourneys>0;
 meta.earnedDiscoveries=Array.isArray(source.earnedDiscoveries)?[...new Set(source.earnedDiscoveries.filter(id=>KNOWN_IDS.has(id)))]:[];
 for(const goal of GOALS)if(goalValue(meta,goal.stat)>=goal.target&&!meta.earnedDiscoveries.includes(goal.id))meta.earnedDiscoveries.push(goal.id);
 return meta;
}

export function discoveryProgress(meta){
 const m=meta&&typeof meta==='object'?meta:{},earned=new Set(Array.isArray(m.earnedDiscoveries)?m.earnedDiscoveries.filter(id=>KNOWN_IDS.has(id)):[]);
 const journeys=m.discoveryVersion===1?number(m.completedJourneys):number(m.runs);
 return GOALS.map(goal=>{
  const catalog=goal.heroId?HEROES:EQUIPMENT,key=goal.heroId||goal.equipmentId,entry=Object.hasOwn(catalog,key)?catalog[key]:null;
  const value=goal.stat==='completedJourneys'?journeys:goalValue(m,goal.stat),unlocked=goal.target===0||earned.has(goal.id)||value>=goal.target;
  return {...goal,name:entry?.name||key,kind:goal.heroId?'hero':entry?.kind||'item',progress:unlocked?goal.target:Math.min(value,goal.target),unlocked};
 });
}
export function unlockedHeroes(meta){return discoveryProgress(meta).filter(goal=>goal.heroId&&goal.unlocked).map(goal=>goal.heroId);}
export function unlockedEquipment(meta){return discoveryProgress(meta).filter(goal=>goal.equipmentId&&goal.unlocked).map(goal=>goal.equipmentId);}
