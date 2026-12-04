const bounded=(v,max=1e7)=>Math.min(max,Math.max(0,Math.floor(Number(v)||0)));
export const DIFFICULTIES={
 easy:{name:{ru:'Лёгкая',en:'Easy'},description:{ru:'Враги слабее, двигаются и атакуют медленнее.',en:'Weaker enemies with slower movement and attacks.'},health:.85,damage:.65,count:0,speed:.92,attackRate:.9,bossPattern:0},
 normal:{name:{ru:'Средняя',en:'Normal'},description:{ru:'Базовое здоровье, урон и темп атак врагов.',en:'Baseline enemy health, damage and attack rate.'},health:1,damage:1,count:0,speed:1,attackRate:1,bossPattern:0},
 hard:{name:{ru:'Сложная',en:'Hard'},description:{ru:'Более стойкие и опасные враги. Меньше времени между их атаками.',en:'Tougher, more dangerous enemies with shorter attack cooldowns.'},health:1.18,damage:1.25,count:1,speed:1.05,attackRate:1.08,bossPattern:1},
 nightmare:{name:{ru:'Кошмар',en:'Nightmare'},description:{ru:'Враги ещё сильнее, быстрее двигаются и чаще атакуют.',en:'Even stronger enemies that move faster and attack more often.'},health:1.32,damage:1.45,count:1,speed:1.08,attackRate:1.13,bossPattern:2,requires:'hard'},
 tempest:{name:{ru:'Буря',en:'Tempest'},description:{ru:'Ещё выше здоровье, урон и темп атак врагов.',en:'Even higher enemy health, damage and attack rate.'},health:1.48,damage:1.6,count:2,speed:1.1,attackRate:1.16,bossPattern:3,requires:'nightmare'},
 abyss:{name:{ru:'Бездна',en:'Abyss'},description:{ru:'Самые стойкие и опасные враги с самым высоким темпом атак.',en:'The toughest and most dangerous enemies with the highest attack rate.'},health:1.65,damage:1.8,count:2,speed:1.13,attackRate:1.2,bossPattern:4,requires:'tempest'}
};
const weaponGates={standard:null,scatter:['floors',3],repeater:['kills',80],arc:['bosses',1],rifle:['flawless',12],sabre:['rescues',2],pike:['weaponTypes',3],tesla:['bosses',4],mortar:['elites',8],frost:['completions',2]};
const relicGates={thorns:['floors',6],ice:['bosses',2],capacitor:['commands',20],overdrive:['elites',3],precision:['flawless',10],ward:['revives',3],medkit:['rescues',3],echo:['commands',60],ember:['kills',300],shrapnel:['propsBroken',35],compass:['floors',12],secondwind:['completions',1]};
const metricNames={hardWins:['Побед на сложной','Hard victories'],nightmareWins:['Побед в Кошмаре','Nightmare victories'],tempestWins:['Побед в Буре','Tempest victories'],floors:['Зачищено этажей','Floors cleared'],kills:['Побеждено врагов','Enemies defeated'],bosses:['Побеждено боссов','Bosses defeated'],flawless:['Комнат без урона капитану','Flawless rooms'],rescues:['Освобождено союзников','Companions rescued'],weaponTypes:['Виды оружия, которыми пройдено по три этапа','Weapons with three cleared floors'],elites:['Зачищено броненосцев','Elite floors cleared'],completions:['Завершено экспедиций','Expeditions completed'],commands:['Отдано приказов','Orders given'],revives:['Поднято союзников','Companions revived'],propsBroken:['Разбито предметов','Objects broken']};
const metricGoals={floors:n=>[`Зачисти ${n} ${n===3?'этажа':'этажей'}.`,`Clear ${n} floors.`],kills:n=>[`Победи ${n} врагов.`,`Defeat ${n} enemies.`],bosses:n=>[`Победи ${n} ${n===1?'босса':'боссов'}.`,`Defeat ${n} boss${n===1?'':'es'}.`],flawless:n=>[`Зачисти ${n} комнат без урона капитану.`,`Clear ${n} rooms without captain damage.`],rescues:n=>[`Освободи ${n} союзников.`,`Rescue ${n} companions.`],weaponTypes:n=>[`Зачисти по три этажа с ${n} разными видами оружия.`,`Clear three floors with each of ${n} different weapons.`],elites:n=>[`Зачисти ${n} ${n===3?'броненосца':'броненосцев'}.`,`Clear ${n} elite floors.`],completions:n=>[`Заверши ${n} ${n===1?'экспедицию':'экспедиции'}.`,`Complete ${n} expedition${n===1?'':'s'}.`],commands:n=>[`Отдай ${n} приказов.`,`Give ${n} orders.`],revives:n=>[`Подними союзника без сознания ${n} раза.`,`Revive a downed companion ${n} times.`],propsBroken:n=>[`Разбей ${n} предметов.`,`Break ${n} objects.`],hardWins:()=>['Заверши экспедицию на уровне сложности «Сложная».','Complete an expedition on Hard.'],nightmareWins:()=>['Заверши экспедицию на сложности «Кошмар».','Complete an expedition on Nightmare.'],tempestWins:()=>['Заверши экспедицию на сложности «Буря».','Complete an expedition on Tempest.']};
const contract=(id,name,en,metric,target,reward)=>{const [ru,english]=metricGoals[metric](target);return {id,name:{ru:name,en},description:{ru,en:english},metric,target,reward};};
export const CONTRACTS=[
 contract('first_route','Первый маршрут','First route','floors',3,'scatter'),contract('boarding','Абордаж','Boarding','kills',80,'repeater'),contract('captain','Дуэль капитанов','Captain duel','bosses',1,'arc'),contract('steady','Верный прицел','Steady aim','flawless',12,'rifle'),contract('rescue','Свои люди','Rescue party','rescues',2,'sabre'),contract('arsenal','Мастер оружия','Weapon specialist','weaponTypes',3,'pike'),contract('storm','Укротитель грозы','Storm tamer','bosses',4,'tesla'),contract('siege','Осадный инженер','Siege engineer','elites',8,'mortar'),contract('horizon','За горизонтом','Beyond the horizon','completions',2,'frost'),
 ...Object.entries(relicGates).map(([id,[metric,target]])=>contract(`relic_${id}`,{thorns:'Ответный удар',ice:'Холодный расчёт',capacitor:'Цепная реакция',overdrive:'На пределе',precision:'Дальняя цель',ward:'Плечом к плечу',medkit:'Полевая медицина',echo:'Чёткая связь',ember:'Жаркая схватка',shrapnel:'Разбор завалов',compass:'Искатель',secondwind:'Второе дыхание'}[id],{thorns:'Return fire',ice:'Cold calculation',capacitor:'Chain reaction',overdrive:'At the limit',precision:'Distant target',ward:'Shoulder to shoulder',medkit:'Field medicine',echo:'Clear signal',ember:'Heated battle',shrapnel:'Clear the wreckage',compass:'Wayfinder',secondwind:'Second wind'}[id],metric,target,id)),
 contract('nightmare','Врата Кошмара','Nightmare gate','hardWins',1,'nightmare'),contract('tempest','Навстречу Буре','Into the Tempest','nightmareWins',1,'tempest'),contract('abyss','На краю Бездны','Edge of the Abyss','tempestWins',1,'abyss')
];
export function normalizeCampaign(p){
 const old=p.campaign||{},stats=old.stats||{};
 p.campaign={version:1,stats:Object.fromEntries(Object.keys(metricNames).map(k=>[k,bounded(stats[k])])),wins:Object.fromEntries(Object.keys(DIFFICULTIES).map(k=>[k,bounded(old.wins?.[k])])),weapons:{},seen:{enemies:[],relics:[],weapons:[]}};
 for(const id of Object.keys(weaponGates))p.campaign.weapons[id]={kills:bounded(old.weapons?.[id]?.kills),clears:bounded(old.weapons?.[id]?.clears)};
 for(const category of Object.keys(p.campaign.seen))p.campaign.seen[category]=[...new Set(Array.isArray(old.seen?.[category])?old.seen[category].filter(id=>typeof id==='string'&&id.length<40):[])].slice(0,100);
 p.difficulty=Object.hasOwn(DIFFICULTIES,p.difficulty)?p.difficulty:'normal';
 if(!availableDifficulties(p).includes(p.difficulty))p.difficulty='normal';
 return p;
}
export function availableDifficulties(p){return Object.keys(DIFFICULTIES).filter(id=>!DIFFICULTIES[id].requires||(p?.campaign?.wins?.[DIFFICULTIES[id].requires]||0)>0);}
export function setDifficulty(p,id){if(!availableDifficulties(p).includes(id))return false;p.difficulty=id;return true;}
export function difficultyFor(p){const id=p?.loadout?.difficulty||p?.difficulty||'normal';return {id:Object.hasOwn(DIFFICULTIES,id)?id:'normal',...(DIFFICULTIES[id]||DIFFICULTIES.normal)};}
function gate(p,g){return !g||(p?.campaign?.stats?.[g[0]]||0)>=g[1];}
function requirement(g){return g?{ru:`${metricNames[g[0]][0]}: ${g[1]}`,en:`${metricNames[g[0]][1]}: ${g[1]}`}:{ru:'Доступно сразу',en:'Available from the start'};}
export function weaponAccess(p,id){return {unlocked:!!p?.weapons?.includes(id)||gate(p,weaponGates[id]),requirement:requirement(weaponGates[id])};}
export function relicAvailable(p,id){return gate(p,relicGates[id]);}
export function relicRequirement(id){return requirement(relicGates[id]);}
export function masteryFor(p,id){const w=p?.campaign?.weapons?.[id]||{},kills=bounded(w.kills),clears=bounded(w.clears),rank=kills>=350&&clears>=24?3:kills>=150&&clears>=12?2:kills>=30&&clears>=3?1:0;return {rank,kills,clears,nextKills:[30,150,350,null][rank],nextClears:[3,12,24,null][rank]};}
export function contractProgress(p,id){const c=CONTRACTS.find(c=>c.id===id);if(!c)return null;const value=bounded(p?.campaign?.stats?.[c.metric]);return {value,target:c.target,complete:value>=c.target};}
export function discovery(p,category,id){return !!p?.campaign?.seen?.[category]?.includes(id);}
export function recordCampaign(p,s){
 normalizeCampaign(p);const c=p.campaign,e=s.expedition;if(!e)return;
 const r=s.runStats||{},clears=e.history.length-(e.floorState.cleared?0:1),weapon=s.loadout?.weapon||'standard';
 c.stats.floors+=clears;c.stats.kills+=s.kills||0;c.stats.bosses+=e.bosses||0;c.stats.completions+=e.completed?1:0;c.stats.rescues+=new Set(s.rescued||[]).size;
 c.stats.flawless+=r.flawless||0;c.stats.revives+=s.revives||0;c.stats.commands+=r.commands||0;c.stats.propsBroken+=r.propsBroken||0;
 c.stats.elites+=e.history.slice(0,clears).filter(n=>n.type==='elite').length;
 if(c.weapons[weapon]){c.weapons[weapon].kills+=r.weaponKills??s.kills??0;c.weapons[weapon].clears+=clears;}
 c.stats.weaponTypes=Object.values(c.weapons).filter(w=>w.clears>=3).length;
 if(e.completed){const difficulty=difficultyFor(s).id;c.wins[difficulty]++;if(Object.hasOwn(c.stats,`${difficulty}Wins`))c.stats[`${difficulty}Wins`]++;}
 c.seen.weapons=[...new Set([...c.seen.weapons,weapon])];c.seen.relics=[...new Set([...c.seen.relics,...e.relics])];c.seen.enemies=[...new Set([...c.seen.enemies,...Object.keys(r.killsByKind||{}),...(Array.isArray(r.seenBosses)?r.seenBosses.filter(id=>typeof id==='string'&&id.length<40):[])])];
}
