import {protocolAvailable} from './protocols.js';
import {normalizeCampaign,weaponAccess,masteryFor} from './campaign.js';
// Permanent ship improvements. A run takes its own snapshot at departure.
const freeze = value => {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
};
export const WEAPONS = freeze({
  standard: {cost:0,name:{ru:'Карабин',en:'Carbine'},description:{ru:'Точные одиночные выстрелы. Универсальное оружие для средней дистанции.',en:'Accurate single shots. A versatile medium-range weapon.'},damage:16,interval:.34,pellets:1,range:18},
  scatter: {cost:280,name:{ru:'Дробовик',en:'Scattergun'},description:{ru:'Пять дробин за выстрел. Особенно силён вблизи.',en:'Five pellets per shot. Most effective up close.'},damage:8,interval:.75,pellets:5,range:10},
  arc: {cost:420,name:{ru:'Дуговая винтовка',en:'Arc rifle'},description:{ru:'Разряд перескакивает ещё на двух врагов в пределах 4 м от предыдущей цели. Каждое дополнительное попадание наносит 55% урона.',en:'Chains to two more enemies within 4 m of the previous target. Each chain hit deals 55% damage.'},damage:22,interval:.65,pellets:1,range:15,chain:2},
  repeater: {cost:360,name:{ru:'Скорострел',en:'Repeater'},description:{ru:'Автоматический огонь с высокой скорострельностью. Позволяет быстро менять цель.',en:'Fast automatic fire. Quick to switch between targets.'},damage:8,interval:.14,pellets:1,range:16},
  rifle: {cost:520,name:{ru:'Дальнобойная винтовка',en:'Marksman rifle'},description:{ru:'Мощный дальний выстрел пробивает ещё две цели. Между выстрелами требуется время.',en:'A powerful long-range shot pierces two additional targets. Fires slowly.'},damage:66,interval:.95,pellets:1,range:28,pierce:2},
  sabre:{cost:320,name:{ru:'Абордажная сабля',en:'Boarding sabre'},description:{ru:'Широкий взмах поражает всех врагов перед капитаном.',en:'A wide sweep hits every enemy in front of the captain.'},damage:34,interval:.55,pellets:1,range:3.4,mode:'melee',radius:3.4},
  pike:{cost:480,name:{ru:'Паровая пика',en:'Steam pike'},description:{ru:'Длинный выпад пробивает весь строй врагов.',en:'A long thrust pierces an entire enemy formation.'},damage:48,interval:.75,pellets:1,range:5.2,mode:'thrust',width:.9,pierce:99},
  tesla:{cost:620,name:{ru:'Катушка Теслы',en:'Tesla coil'},description:{ru:'Молния мгновенно поражает цель и перескакивает ещё на три в пределах 4 м от предыдущей. Каждое дополнительное попадание наносит 70% урона.',en:'Instant lightning chains to three more enemies within 4 m of the previous target. Each chain hit deals 70% damage.'},damage:24,interval:.7,pellets:1,range:12,mode:'tesla',chain:3},
  mortar:{cost:720,name:{ru:'Палубная мортира',en:'Deck mortar'},description:{ru:'Навесной выстрел перелетает укрытия и взрывается в точке прицеливания.',en:'Lobs a shell over cover to explode at the aimed location.'},damage:64,interval:1.3,pellets:1,range:18,mode:'mortar',radius:3},
  frost:{cost:820,name:{ru:'Криомёт',en:'Frost projector'},description:{ru:'Попадания замедляют врага на 35% на 2 с.',en:'Hits slow the target by 35% for 2 s.'},damage:18,interval:.32,pellets:1,range:17,mode:'frost',slow:.35}
});
export const WORKSHOP = freeze({
  optics: {name:{ru:'Дальномер',en:'Rangefinder'},description:{ru:'Дальность стрелкового оружия увеличивается на 2 м за уровень. Не влияет на саблю и пику.',en:'Ranged weapons gain 2 m of range per rank. Does not affect sabres or pikes.'},costs:[45,80,125,180],stat:'range',perRank:2},
  vitality: {name:{ru:'Усиленный жилет',en:'Reinforced vest'},description:{ru:'Максимальное здоровье капитана увеличивается на 12 ОЗ за уровень.',en:'Captain maximum health increases by 12 HP per rank.'},costs:[40,70,110,160,210],stat:'health',perRank:12},
  ballistics: {name:{ru:'Оружейная мастерская',en:'Gunsmith'},description:{ru:'Урон любого оружия выше на 8% за уровень.',en:'All weapons gain 8% damage per rank.'},costs:[45,75,115,160,210,260],stat:'damageMultiplier',perRank:.08},
  engineering: {name:{ru:'Командный передатчик',en:'Command transmitter'},description:{ru:'Время восстановления приказа сокращается на 0,7 с за уровень.',en:'Command cooldown is reduced by 0.7 s per rank.'},costs:[45,80,120,170,220],stat:'command',perRank:-.7},
  dodge: {name:{ru:'Маневровые приводы',en:'Maneuvering gear'},description:{ru:'Время восстановления рывка сокращается на 0,25 с за уровень.',en:'Dash cooldown is reduced by 0.25 s per rank.'},costs:[35,65,100,150,200],stat:'dash',perRank:-.25},
  medicine: {name:{ru:'Полевая аптечка',en:'Field medicine'},description:{ru:'Каждый уровень добавляет 5% от максимального здоровья союзника при поднятии.',en:'Each rank restores an extra 5% of maximum health when reviving a companion.'},costs:[30,60,100,150,200],stat:'revive',perRank:.05},
  crew: {name:{ru:'Защита отряда',en:'Crew armor'},description:{ru:'Максимальное здоровье каждого союзника увеличивается на 8 ОЗ за уровень.',en:'Each companion gains 8 maximum HP per rank.'},costs:[40,70,110,160,210],stat:'allyHealth',perRank:8}
});

const count = (value,max=999999) => Math.min(max,Math.max(0,Math.floor(Number(value)||0)));
const level = (p,id) => count(p?.upgrades?.[id],WORKSHOP[id].costs.length);
const owns = (catalog,id) => typeof id==='string' && Object.hasOwn(catalog,id);

export function normalizeWorkshop(profile) {
  const p=profile && typeof profile==='object' && !Array.isArray(profile) ? profile : {};
  const migrating=p.workshopVersion!==2;
  const old=p.upgrades;
  p.upgrades=Object.fromEntries(Object.keys(WORKSHOP).map(id=>[id,count(old?.[id],WORKSHOP[id].costs.length)]));
  p.weapons=Object.keys(WEAPONS).filter(id=>id==='standard'||(Array.isArray(p.weapons)&&p.weapons.includes(id)));
  if(migrating) {
    const kits=new Set(Array.isArray(p.kits)?p.kits:[]);
    // Preserve every bought benefit, including items that were not equipped.
    const grants={boots:{dodge:5},lens:{ballistics:6},bandage:{vitality:3,medicine:4},capacitor:{engineering:5}};
    for(const [kit,ranks] of Object.entries(grants))if(kits.has(kit))for(const [id,value] of Object.entries(ranks))p.upgrades[id]=Math.max(p.upgrades[id],value);
    for(const id of ['scatter','arc'])if(kits.has(id)&&!p.weapons.includes(id))p.weapons.push(id);
    if(!p.weapon&&owns(WEAPONS,p.kit)&&p.weapons.includes(p.kit))p.weapon=p.kit;
  }
  p.weapon=p.weapons.includes(p.weapon)?p.weapon:'standard';
  const records=p.expeditionRecords;
  p.expeditionRecords={bestFloor:count(records?.bestFloor,99),completions:count(records?.completions),bosses:count(records?.bosses)};
  p.workshopVersion=2;
  normalizeCampaign(p);p.protocol=protocolAvailable(p,p.protocol)?p.protocol:'none';return p;
}

export function buyUpgrade(profile,id) {
  if(!profile||!owns(WORKSHOP,id))return false;
  const p=normalizeWorkshop(profile),cost=WORKSHOP[id].costs[p.upgrades[id]];
  if(cost===undefined||!Number.isFinite(p.intel)||p.intel<cost)return false;
  p.intel-=cost;p.upgrades[id]++;return true;
}
export function buyWeapon(profile,id) {
  if(!profile||!owns(WEAPONS,id))return false;
  const p=normalizeWorkshop(profile),cost=WEAPONS[id].cost;
  if(!weaponAccess(p,id).unlocked||p.weapons.includes(id)||!Number.isFinite(p.intel)||p.intel<cost)return false;
  p.intel-=cost;p.weapons.push(id);return true;
}
export function equipWeapon(profile,id) {
  if(!profile||!owns(WEAPONS,id))return false;
  const p=normalizeWorkshop(profile);
  if(!p.weapons.includes(id))return false;
  p.weapon=id;return true;
}

export function snapshotWorkshop(profile) {
  const p=normalizeWorkshop({...profile});
  return freeze({workshopVersion:2,protocol:p.protocol,weapon:p.weapon,weapons:[...p.weapons],upgrades:{...p.upgrades},difficulty:p.difficulty,campaign:JSON.parse(JSON.stringify(p.campaign))});
}
export function combatStats(profileOrSnapshot) {
  const p=normalizeWorkshop({...profileOrSnapshot}),weapon=WEAPONS[p.weapon],mastery=masteryFor(p,p.weapon).rank;
  const damageMultiplier=1+.08*level(p,'ballistics'),mastered=mastery>=2;
  const pellets=weapon.pellets+(p.weapon==='scatter'&&mastered?2:0);
  return {weapon:p.weapon,health:100+12*level(p,'vitality'),damage:weapon.damage*damageMultiplier*(1+.05*mastery)*weapon.pellets/pellets,damageMultiplier,
    interval:weapon.interval*(p.weapon==='repeater'&&mastered?.9:1),dash:2.8-.25*level(p,'dodge'),command:9-.7*level(p,'engineering'),
    revive:.55+.05*level(p,'medicine'),pellets,range:weapon.range+(['melee','thrust'].includes(weapon.mode)?0:2*level(p,'optics'))+(mastered&&p.weapon==='sabre'?.5:0),allyHealth:8*level(p,'crew'),
    mode:weapon.mode||'bullet',pierce:(weapon.pierce||0)+(mastered&&['standard','rifle'].includes(p.weapon)?1:0),chain:(weapon.chain||0)+(mastered&&['arc','tesla'].includes(p.weapon)?1:0),
    radius:(weapon.radius||0)+(mastered&&['sabre','mortar'].includes(p.weapon)?.5:0),width:(weapon.width||0)+(mastered&&p.weapon==='pike'?.6:0),slow:(weapon.slow||0)+(mastered&&p.weapon==='frost'?.15:0),mastery,weaponMastery:mastery};
}

export function workshopCopy(lang,id,rank=0) {
  if(!owns(WORKSHOP,id))return null;
  const def=WORKSHOP[id],locale=lang==='en'?'en':'ru',n=count(rank,def.costs.length),next=Math.min(n+1,def.costs.length);
  const value=r=>({optics:`+${2*r} ${locale==='ru'?'м':'m'}`,vitality:`${100+12*r} ${locale==='ru'?'ОЗ':'HP'}`,ballistics:`+${8*r}%`,engineering:`${(9-.7*r).toFixed(1)} ${locale==='ru'?'с':'s'}`,dodge:`${(2.8-.25*r).toFixed(2)} ${locale==='ru'?'с':'s'}`,medicine:`${Math.round((.55+.05*r)*100)}%`,crew:`+${8*r} ${locale==='ru'?'ОЗ':'HP'}`}[id]);
  return {name:def.name[locale],description:def.description[locale],current:value(n),next:value(next),cost:def.costs[n]??null,maxed:n===def.costs.length,rank:n,maxRank:def.costs.length};
}

// Player-facing descriptions of the permanent weapon perks used by combatStats/core.
export function weaponMasteryCopy(id,lang='ru') {
 const ru=lang!=='en';
 const second={
  standard:['Пули пробивают ещё одну цель.','Shots pierce one additional target.'],
  scatter:['Семь дробин вместо пяти; общий урон выстрела распределяется между ними.','Seven pellets instead of five; total shot damage is shared between them.'],
  arc:['Разряд переходит ещё на одну цель.','The discharge chains to one additional target.'],
  repeater:['Перерыв между выстрелами короче на 10%.','The interval between shots is 10% shorter.'],
  rifle:['Пули пробивают ещё одну цель.','Shots pierce one additional target.'],
  sabre:['Дальность взмаха больше на 0,5 м.','Sweep reach increases by 0.5 m.'],
  pike:['Ширина выпада больше на 1,2 м.','The thrust becomes 1.2 m wider.'],
  tesla:['Молния переходит ещё на одну цель.','Lightning chains to one additional target.'],
  mortar:['Радиус взрыва больше на 0,5 м.','Blast radius increases by 0.5 m.'],
  frost:['Замедление сильнее: 50% вместо 35%.','Stronger slow: 50% instead of 35%.']
 };
 const third={
  standard:['Каждый четвёртый выстрел выпускает дополнительную пулю с 70% урона.','Every fourth shot fires an additional bullet dealing 70% damage.'],
  scatter:['Попадания по выжившим врагам оглушают их на 0,25 с. После окончания оглушения цель защищена от повторного на 1,5 с (босс — на 2 с).','Hits stun surviving enemies for 0.25 s. After a stun ends, the target resists further stuns for 1.5 s (bosses: 2 s).'],
  arc:['Разряд переходит ещё на одну цель сверх бонуса ранга II.','The discharge gains another chain jump beyond the rank II bonus.'],
  repeater:['Каждая восьмая пуля пробивает ещё две цели.','Every eighth bullet pierces two additional targets.'],
  rifle:['Первое попадание каждой пули наносит на 50% больше урона.','The first hit of each bullet deals 50% more damage.'],
  sabre:['Попадание по выжившему врагу восстанавливает капитану 1 ОЗ.','Hitting a surviving enemy restores 1 captain HP.'],
  pike:['Попадания по выжившим врагам оглушают их на 0,25 с. После окончания оглушения цель защищена от повторного на 1,5 с (босс — на 2 с).','Hits stun surviving enemies for 0.25 s. After a stun ends, the target resists further stuns for 1.5 s (bosses: 2 s).'],
  tesla:['Попадания по выжившим врагам оглушают их на 0,25 с. После окончания оглушения цель защищена от повторного на 1,5 с (босс — на 2 с).','Hits stun surviving enemies for 0.25 s. After a stun ends, the target resists further stuns for 1.5 s (bosses: 2 s).'],
  mortar:['Взрыв замедляет врагов на 40% на 2 с.','Blasts slow enemies by 40% for 2 s.'],
  frost:['Каждое третье попадание по одному выжившему врагу оглушает его на 0,8 с. После окончания оглушения цель защищена от повторного на 1,5 с (босс — на 2 с).','Every third hit against the same surviving enemy stuns it for 0.8 s. After a stun ends, the target resists further stuns for 1.5 s (bosses: 2 s).']
 };
 if(!WEAPONS[id])return [];
 return [
  {rank:1,kills:30,floors:3,effect:ru?'Урон оружия +5%.':'Weapon damage +5%.'},
  {rank:2,kills:150,floors:12,effect:(ru?'Общий бонус к урону оружия: +10%. ':'Weapon damage +10% total. ')+second[id][ru?0:1]},
  {rank:3,kills:350,floors:24,effect:(ru?'Общий бонус к урону оружия: +15%. ':'Weapon damage +15% total. ')+third[id][ru?0:1]}
 ];
}
