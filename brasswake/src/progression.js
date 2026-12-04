import {BUILD_UPGRADES,BUILD_COPY,BUILD_META,buildEligible,selectBuildOffers} from './build-paths.js';
// Temporary raid builds are separate from permanent equipment and never spend saved currency.
export const UPGRADES = Object.freeze({...BUILD_UPGRADES,pierce:2,ricochet:2,orbit:2,teamwork:2,demolition:2,powder:2,fieldheal:2,magnet:2,storm:1,longshot:2,concussion:2,haste:2,execution:2,armor:2,reach:2,aftershock:2,chaincraft:2,volatile:2});
export const XP_STEPS = [5,8,11,15,20,26,34,44];
export function ensureProgression(s) {
  s.progress ||= {level:1,xp:0,picks:0,upgrades:{}};
  s.pickups ||= [];
  return s.progress;
}
export function rank(s,id) { const m=BUILD_META[id];if(m&&(!(s.expedition?.contentVersion>=4)||m.family==='precision'&&['sabre','pike'].includes(s.kit)||m.family==='crew'&&!s.allies.length))return 0;return s.progress?.upgrades?.[id] || 0; }
export function eligible(s,id){if(Object.hasOwn(BUILD_UPGRADES,id))return buildEligible(s,id);return Object.hasOwn(UPGRADES,id)&&rank(s,id)<UPGRADES[id]&&(id!=='demolition'||s.allies.some(a=>a.role==='blast'))&&(!['pierce','ricochet','storm'].includes(id)||!['sabre','pike','tesla','mortar'].includes(s.kit))&&(id!=='longshot'||!['sabre','pike'].includes(s.kit))&&(id!=='reach'||['sabre','pike'].includes(s.kit))&&(id!=='chaincraft'||['arc','tesla'].includes(s.kit))&&(id!=='volatile'||s.kit==='mortar'||s.allies.some(a=>a.role==='blast'))&&(id!=='storm'||rank(s,'pierce')===2&&rank(s,'ricochet')===2&&s.allies.some(a=>a.role==='anchor'));}
export const pickupRadius=s=>2.2+rank(s,'magnet')*2+(s.expedition?.relics.includes('compass')?2:0);
export function upgradeSlots(s){return Object.keys(UPGRADES).filter(id=>eligible(s,id)).reduce((total,id)=>total+UPGRADES[id]-rank(s,id),0);}
export function xpNeeded(s) { const level=s.progress?.level||1,base=XP_STEPS[Math.min(XP_STEPS.length-1,level-1)];return s.expedition?Math.round(base*1.8+Math.max(0,level-5)*8):base; }
function nextRandom(s) {s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
export function gainXP(s,amount) {
  const p=ensureProgression(s);p.xp+=amount;
  while(p.xp>=xpNeeded(s)){p.xp-=xpNeeded(s);p.level++;p.picks++;}
}
export function dropXP(s,x,z,amount) {
  ensureProgression(s);
  // Large patrols merge nearby drops rather than growing an unbounded collectible list.
  const near=s.pickups.find(v=>Math.hypot(v.x-x,v.z-z)<1);
  if(near){near.value+=amount;return;}
  s.pickups.push({id:++s.serial,x,z,value:amount,age:0});
  if(s.pickups.length>100){const a=s.pickups.shift();s.pickups[0].value+=a.value;}
}
export function collectXP(s,dt) {
  ensureProgression(s);if(s.player.hp<=0)return;const radius=pickupRadius(s);
  s.pickups=s.pickups.filter(o=>{o.age+=dt;const dx=s.player.x-o.x,dz=s.player.z-o.z,d=Math.hypot(dx,dz);
    if(d<.6){gainXP(s,o.value);s.events.push({type:'xp',x:o.x,z:o.z});if(s.events.length>80)s.events.shift();return false;}
    if(d<radius){const speed=Math.min(d,dt*(6+o.age));o.x+=dx/(d||1)*speed;o.z+=dz/(d||1)*speed;}return true;});
}
export function offerUpgrade(s) {
  const p=ensureProgression(s);if(s.choice||s.status!=='playing'||!p.picks)return false;
  const evolution=rank(s,'pierce')===2&&rank(s,'ricochet')===2&&s.allies.some(a=>a.role==='anchor');
  let pool=Object.keys(UPGRADES).filter(id=>eligible(s,id));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(nextRandom(s)*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  pool=selectBuildOffers(s,pool);
  if(evolution&&!rank(s,'storm'))pool.sort((a,b)=>(b==='storm')-(a==='storm'));
  if(!pool.length){p.picks=0;s.player.hp=Math.min(s.player.maxHp,s.player.hp+20);return false;}
  s.choice={type:'upgrade',options:pool.slice(0,3)};return true;
}
export function chooseUpgrade(s,id) {
  if(s.choice?.type!=='upgrade'||!Array.isArray(s.choice.options)||!s.choice.options.includes(id)||!eligible(s,id)||!(s.progress?.picks>0))return false;
  const p=ensureProgression(s);p.upgrades[id]=rank(s,id)+1;p.picks--;s.choice=null;
  if(id==='fieldheal')for(const a of [s.player,...s.allies])if(a.hp>0)a.hp=Math.min(a.maxHp,a.hp+10);
  s.events.push({type:'upgrade',upgrade:id});return true;
}
export function validProgression(s) {
  if(s.choice?.type==='upgrade'&&(!(s.progress?.picks>0)||!Array.isArray(s.choice.options)||new Set(s.choice.options).size!==s.choice.options.length||s.choice.options.some(id=>!eligible(s,id))))return false;
  if(!s.progress&&!s.pickups)return true; // 1.0 saves migrate lazily without losing awards or raid state.
  const p=s.progress,n=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  return !!p&&typeof p==='object'&&!Array.isArray(p)&&typeof p.upgrades==='object'&&!Array.isArray(p.upgrades)&&Number.isInteger(p.level)&&n(p.level,1,1000)&&n(p.xp,0,10000)&&Number.isInteger(p.picks)&&n(p.picks,0,1000)&&p.upgrades&&Object.entries(p.upgrades).every(([k,v])=>Object.hasOwn(UPGRADES,k)&&Number.isInteger(v)&&n(v,0,UPGRADES[k]))&&Array.isArray(s.pickups)&&s.pickups.length<=100&&s.pickups.every(o=>o&&n(o.x,s.expedition?-70:-40,s.expedition?70:40)&&n(o.z,s.expedition?-70:-45,s.expedition?70:25)&&n(o.value,1,10000)&&n(o.age,0,1e7));
}
export const PROGRESSION_COPY={
 ru:{title:'Выбери усиление',hint:'Действует до конца рейда. Подбирай усиления под оружие и состав отряда.',level:'Уровень отряда',xp:'Опыт',build:'Усиления рейда',evolution:'Особое улучшение',
 haste:['Быстрый темп','Время между атаками капитана сокращается на 8% за уровень.'],execution:['Добивание','+20% урона по врагам с менее чем 30% здоровья.'],armor:['Закалённая броня','Получаемый капитаном урон снижен на 6%.'],reach:['Длинный выпад','Дальность ближнего боя +0,6 м.'],aftershock:['Ударная волна','В начале рывка враги в радиусе 3 м получают 14 урона за уровень.'],chaincraft:['Проводник','Электрическая атака перескакивает ещё на одну цель.'],volatile:['Радиус поражения','Радиус взрывов оружия и Подрывника +15%.'],longshot:['Удлинённый ствол','Дальность выстрелов капитана увеличивается на 3 м.'],concussion:['Оглушающий удар','Каждая четвёртая атака оглушает цель на 0,6 с. Второй уровень: 0,9 с. После окончания оглушения цель защищена от повторного на 1,5 с (босс — на 2 с).'],pierce:['Бронебойные пули','Пуля пробивает ещё одну цель.'],ricochet:['Рикошет','После попадания пуля отскакивает к ещё одному врагу в радиусе 4 м с 60% урона.'],orbit:['Защитная шестерня','Добавляет вращающееся лезвие. При касании враг получает 12 урона, не чаще раза в 0,7 с.'],teamwork:['Слаженная работа','Время между атаками и лечением союзников сокращается на 12% за уровень.'],demolition:['Осколочный заряд','Гранаты Подрывника: +25% к радиусу и +20% к урону.'],powder:['Усиленное оружие','Урон оружия капитана увеличивается на 15%.'],fieldheal:['Полевая аптечка','Восстанавливает каждому бойцу в сознании 10 ОЗ. Капитан также восстанавливает 0,15 ОЗ в секунду за уровень.'],magnet:['Сборщик трофеев','Радиус сбора опыта, монет и аптечек увеличивается на 2 м.'],storm:['Грозовая цепь','Попадания по оглушённой цели передают 75% урона ещё трём врагам. Требует Ловчего, Бронебойных пуль II и Рикошета II.']},
 en:{title:'Choose an upgrade',hint:'Lasts for this raid. Combine upgrades with your weapon and crew.',level:'Crew level',xp:'Experience',build:'Raid upgrades',evolution:'Evolution',
 haste:['Rapid tempo','Time between captain attacks is reduced by 8% per rank.'],execution:['Execution','Deal 20% more damage to enemies below 30% health.'],armor:['Tempered armor','Captain takes 6% less damage.'],reach:['Long lunge','Melee reach increases by 0.6 m.'],aftershock:['Aftershock','Starting a dash deals 14 damage per rank to enemies within 3 m.'],chaincraft:['Conductor','Electric attacks chain to one extra target.'],volatile:['Blast radius','Weapon and Bombardier blast radius increases by 15%.'],longshot:['Long barrel','Captain weapon range increases by 3 m.'],concussion:['Concussive strike','Every fourth attack stuns for 0.6 s. Rank II: 0.9 s. After a stun ends, the target resists further stuns for 1.5 s (bosses: 2 s).'],pierce:['Piercing rounds','Bullets pass through one additional target.'],ricochet:['Ricochet','A hit bounces to one more enemy within 4 m for 60% damage.'],orbit:['Guardian gear','Adds an orbiting blade. Deals 12 damage on contact, at most once every 0.7 s to each enemy.'],teamwork:['Teamwork','Time between companion attacks and healing is reduced by 12% per rank.'],demolition:['Shrapnel charge','Bombardier grenades gain 25% radius and 20% damage.'],powder:['Reinforced weapon','Captain weapon damage increases by 15%.'],fieldheal:['Field medicine','Restores 10 HP to each conscious crew member. The captain also regenerates 0.15 HP per second per rank.'],magnet:['Salvage magnet','Experience, coin and medkit pickup radius grows by 2 m.'],storm:['Storm chain','Hits on stunned targets arc to three more enemies for 75% damage. Requires Trapper, Piercing rounds II and Ricochet II.']}
};

for(const lang of ['ru','en'])Object.assign(PROGRESSION_COPY[lang],BUILD_COPY[lang]);
