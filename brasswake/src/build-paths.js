// Pure build definitions. Runtime combat and progression own application and
// timers; this module never spends resources, advances RNG, or mutates actors.
const freeze=value=>{if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;};
export const BUILD_UPGRADES=freeze({embercraft:2,searing:2,wildfire:1,tactics:2,targetmark:2,broadside:1,slipstream:2,skirmisher:2,mirror:1,deadeye:2,steady:2,killzone:1});
export const BUILD_FAMILIES=freeze({
 fire:{ru:'Огонь',en:'Fire'},crew:{ru:'Командование',en:'Command'},mobility:{ru:'Манёвры',en:'Maneuvers'},precision:{ru:'Меткая стрельба',en:'Marksmanship'}
});
export const BUILD_META=freeze({
 embercraft:{id:'embercraft',family:'fire',evolution:false,requires:{}},
 searing:{id:'searing',family:'fire',evolution:false,requires:{}},
 wildfire:{id:'wildfire',family:'fire',evolution:true,requires:{embercraft:2,searing:1}},
 tactics:{id:'tactics',family:'crew',evolution:false,requires:{}},
 targetmark:{id:'targetmark',family:'crew',evolution:false,requires:{}},
 broadside:{id:'broadside',family:'crew',evolution:true,requires:{tactics:1,targetmark:2}},
 slipstream:{id:'slipstream',family:'mobility',evolution:false,requires:{}},
 skirmisher:{id:'skirmisher',family:'mobility',evolution:false,requires:{}},
 mirror:{id:'mirror',family:'mobility',evolution:true,requires:{slipstream:2,skirmisher:1}},
 deadeye:{id:'deadeye',family:'precision',evolution:false,requires:{}},
 steady:{id:'steady',family:'precision',evolution:false,requires:{}},
 killzone:{id:'killzone',family:'precision',evolution:true,requires:{deadeye:2,longshot:1}}
});
export const BUILD_COPY=freeze({
 ru:{
  embercraft:['Пиротехник','Попадания оружием капитана поджигают цель на 3 с: 4 урона в секунду. Уровень II: 6 урона в секунду. Повторное попадание обновляет горение.'],
  searing:['Жаркий бой','Оружие капитана наносит горящим целям на 12% больше урона за уровень.'],
  wildfire:['Цепное возгорание','При гибели горящего врага его огонь переходит максимум на трёх противников в радиусе 4 м. Срабатывает не чаще раза в секунду. Требует Пиротехника II и Жаркого боя I.'],
  tactics:['Тактик','Время восстановления приказа сокращается на 10% за уровень. Требуется союзник в отряде.'],
  targetmark:['Указание цели','Приказ помечает до трёх видимых врагов в радиусе 9 м на 5 с. Союзники наносят отмеченным целям на 20% больше урона. Уровень II: на 35%.'],
  broadside:['Общий залп','Приказ поражает до трёх видимых врагов в радиусе 9 м, нанося каждому по 12 урона за каждого союзника в сознании. Требует Тактика I, Указания цели II и союзника в отряде.'],
  slipstream:['Попутный ветер','Время восстановления рывка сокращается на 10% за уровень.'],
  skirmisher:['Наскок','Первая атака капитана в течение 2 с после рывка наносит на 25% больше урона. Уровень II: на 40%.'],
  mirror:['Зеркальный след','Рывок уничтожает до шести вражеских пуль в радиусе 3 м. Требует Попутного ветра II и Наскока I.'],
  deadeye:['Первый выстрел','Оружие капитана наносит целям с полным здоровьем на 15% больше урона. Уровень II: на 30%. Только для стрелкового оружия.'],
  steady:['Твёрдая рука','После 0,65 с без движения атаки капитана наносят на 15% больше урона, пока он стоит на месте. Уровень II: на 25%. Только для стрелкового оружия.'],
  killzone:['Зона поражения','Попадания капитана с расстояния больше 8 м наносят на 25% больше урона и замедляют цель на 35% на 1 с. Требует Первого выстрела II и Удлинённого ствола I. Только для стрелкового оружия.']
 },
 en:{
  embercraft:['Pyrotechnician','Captain weapon hits ignite the target for 3 s, dealing 4 damage per second. Rank II: 6 damage per second. Further hits refresh the burn.'],
  searing:['Searing fire','Captain weapons deal 12% more damage per rank to burning targets.'],
  wildfire:['Wildfire','When a burning enemy dies, its existing fire spreads to up to three enemies within 4 m. Triggers at most once per second. Requires Pyrotechnician II and Searing fire I.'],
  tactics:['Tactician','Command cooldown is reduced by 10% per rank. Requires a companion in the crew.'],
  targetmark:['Target designation','Command marks up to three visible enemies within 9 m for 5 s. Companions deal 20% more damage to marked targets. Rank II: 35%.'],
  broadside:['Broadside','Command deals 12 damage per conscious companion to up to three visible enemies within 9 m. Requires Tactician I, Target designation II and a companion in the crew.'],
  slipstream:['Slipstream','Dash cooldown is reduced by 10% per rank.'],
  skirmisher:['Skirmisher','The captain’s first attack within 2 s after dashing deals 25% more damage. Rank II: 40%.'],
  mirror:['Mirror wake','Dashing destroys up to six enemy bullets within 3 m. Requires Slipstream II and Skirmisher I.'],
  deadeye:['Opening shot','Captain weapons deal 15% more damage to targets at full health. Rank II: 30%. Ranged weapons only.'],
  steady:['Steady hand','After standing still for 0.65 s, captain attacks deal 15% more damage until movement resumes. Rank II: 25%. Ranged weapons only.'],
  killzone:['Kill zone','Captain hits from beyond 8 m deal 25% more damage and slow the target by 35% for 1 s. Requires Opening shot II and Long barrel I. Ranged weapons only.']
 }
});

const enabled=s=>(s.expedition?.contentVersion??0)>=4;
const rank=(s,id)=>{const value=s.progress?.upgrades?.[id];return Number.isInteger(value)&&value>0?Math.min(value,BUILD_UPGRADES[id]??2):0;};
const activeRank=(s,id)=>enabled(s)?rank(s,id):0;
const ranged=s=>['standard','scatter','arc','repeater','rifle','tesla','mortar','frost'].includes(s.kit);
const ownedCrew=s=>Array.isArray(s.allies)&&s.allies.length>0;

export function buildEligible(s,id){
 const meta=Object.hasOwn(BUILD_META,id)?BUILD_META[id]:null;
 if(!enabled(s)||!meta||rank(s,id)>=BUILD_UPGRADES[id])return false;
 if(meta.family==='crew'&&!ownedCrew(s)||meta.family==='precision'&&!ranged(s))return false;
 return Object.entries(meta.requires).every(([required,minimum])=>rank(s,required)>=minimum);
}

export function selectBuildOffers(s,pool){
 const ordered=[...pool];if(!enabled(s))return ordered;
 const candidates=ordered.filter(id=>buildEligible(s,id));if(!candidates.length)return ordered;
 const scores=Object.fromEntries(Object.keys(BUILD_FAMILIES).map(family=>[family,Object.values(BUILD_META).filter(m=>m.family===family).reduce((sum,m)=>sum+rank(s,m.id),0)]));
 // Ties use the already-shuffled offer order, never fixed family preference.
 const familyOrder=[...new Set([...candidates.map(id=>BUILD_META[id].family),...Object.keys(BUILD_FAMILIES)])];
 const dominant=familyOrder.reduce((best,family)=>scores[family]>scores[best]?family:best,familyOrder[0]);
 const promoted=[];
 const promote=id=>{if(id&&!promoted.includes(id))promoted.push(id);};
 promote(candidates.find(id=>BUILD_META[id].evolution));
 if(scores[dominant]>0)promote(candidates.find(id=>BUILD_META[id].family===dominant&&!BUILD_META[id].evolution));
 const current=scores[dominant]>0?dominant:promoted.length?BUILD_META[promoted[0]].family:null;
 promote(candidates.find(id=>!promoted.includes(id)&&!BUILD_META[id].evolution&&BUILD_META[id].family!==current));
 return [...promoted,...ordered.filter(id=>!promoted.includes(id))];
}

export function fireBuild(s,target={}){
 const burn=activeRank(s,'embercraft'),searing=activeRank(s,'searing'),spread=activeRank(s,'wildfire')>0;
 return {burnDamagePerSecond:burn===2?6:burn===1?4:0,burnDuration:burn?3:0,
  damageMultiplier:target.burn>0?1+.12*searing:1,
  spreadOnKill:spread,spreadTargets:spread?3:0,spreadRadius:4,spreadCooldown:1};
}

export function crewBuild(s){
 const available=ownedCrew(s),tactics=available?activeRank(s,'tactics'):0,mark=available?activeRank(s,'targetmark'):0;
 const living=(s.allies||[]).filter(a=>a.hp>0).length,broadside=available&&activeRank(s,'broadside')>0;
 return {commandCooldownMultiplier:1-.1*tactics,markTargets:mark&&living?3:0,markRange:9,markDuration:mark?5:0,
  markedDamageMultiplier:mark===2?1.35:mark===1?1.2:1,
  broadsideDamage:broadside?12*living:0,broadsideTargets:broadside&&living?3:0,broadsideRange:9};
}

export function mobilityBuild(s){
 const dash=activeRank(s,'slipstream'),attack=activeRank(s,'skirmisher'),mirror=activeRank(s,'mirror')>0;
 return {dashCooldownMultiplier:1-.1*dash,firstAttackMultiplier:attack===2?1.4:attack===1?1.25:1,
  firstAttackWindow:attack?2:0,bulletClearLimit:mirror?6:0,bulletClearRadius:3};
}

export function precisionBuild(s,{fullHealth=false,stationarySeconds=0,distance=0}={}){
 const available=ranged(s),opening=available?activeRank(s,'deadeye'):0,steady=available?activeRank(s,'steady'):0,zone=available&&activeRank(s,'killzone')>0&&distance>8;
 const openingMultiplier=fullHealth?1+.15*opening:1,steadyMultiplier=stationarySeconds>=.65?(steady===2?1.25:steady===1?1.15:1):1,rangeMultiplier=zone?1.25:1;
 return {openingMultiplier,steadyMultiplier,rangeMultiplier,damageMultiplier:openingMultiplier*steadyMultiplier*rangeMultiplier,slowDuration:zone?1:0,slowFactor:zone?.65:1};
}
