import {difficultyFor,relicAvailable,recordCampaign} from './campaign.js';
import {assignBoss} from './bosses.js';
import {selectRaidEvent,raidEventDetails,applyRaidEvent,validEventState,resolveEventPact} from './raid-events.js';
import {applyProtocol} from './protocols.js';
import {enemyStats,ENEMIES} from './enemies.js';
import {initBattlefield} from './battlefield.js';
import {initRooms,tickRooms,validRooms} from './rooms.js';
import {makeLayout,repairLayoutBridges} from './world-layouts.js';
import {collisionContext,resolveProps,dist,freeAt,actorRadius} from './navigation.js';
import {gainXP,offerUpgrade,upgradeSlots} from './progression.js';
import {snapshotWorkshop,combatStats,WORKSHOP,WEAPONS} from './workshop.js';

export const EXPEDITION_LENGTH=18;
export const CHAPTERS={ru:['Вольные причалы','Грозовой пояс','Имперский флот'],en:['Free harbours','Storm belt','Imperial fleet']};
export const FLOOR_COPY={
 combat:{ru:['Патрульный караван','Зачищай палубы по очереди. Побеждённая охрана больше не возвращается.'],en:['Patrol convoy','Clear decks one by one. Defeated guards never return.']},
 elite:{ru:['Броненосец','Более сильная охрана. Больше монет и артефакт за победу.'],en:['Ironclad','Elite guards. More coins and an artifact on victory.']},
 survival:{ru:['Засада','Три волны на одной палубе. Используй укрытия и не дай себя окружить.'],en:['Ambush','Three waves on one deck. Use cover and avoid getting surrounded.']},
 rescue:{ru:['Тюремный транспорт','Одного специалиста держат под охраной. Освободи его после боя.'],en:['Prison transport','One specialist is held under guard. Free them after the fight.']},
 boss:{ru:['Капитанский корабль','Бой с боссом главы. На высоких сложностях босс может вызвать подкрепление.'],en:['Captain’s ship','Face the chapter boss. Higher difficulties let bosses call reinforcements.']},
 shop:{ru:['Торговая стоянка','Потрать монеты этого забега на лечение, усиления или артефакт.'],en:['Trading post','Spend this run’s coins on healing, upgrades or an artifact.']},
 rest:{ru:['Тихая пристань','Без врагов. Восстанови отряд или получи боевой опыт.'],en:['Quiet anchorage','No enemies. Restore the crew or gain combat experience.']},
 event:{ru:['Заброшенная мастерская','Без охраны. Выбери, чем рискнуть ради полезной находки.'],en:['Abandoned workshop','No guards. Choose what to risk for a useful discovery.']},
 treasure:{ru:['Дрейфующий грузовик','Без врагов. Найди артефакт и запас монет.'],en:['Drifting freighter','No enemies. Find an artifact and a stash of coins.']}
};
export const RELICS={
 secondwind:{"ru": ["Неприкосновенный запас", "Один раз за рейд спасает капитана от гибели: восстанавливает 35% здоровья и даёт неуязвимость на 2 с."], "en": ["Emergency reserve", "Once per raid, prevents captain death: restores 35% health and grants 2 s of invulnerability."]},
 compass:{"ru": ["Трофейный компас", "Радиус сбора всех предметов больше на 2 м."], "en": ["Salvage compass", "All pickup collection radii increase by 2 m."]},
 shrapnel:{"ru": ["Осколочный кожух", "Радиус взрыва бочек больше на 30%."], "en": ["Fragment casing", "Explosive barrels have a 30% larger blast radius."]},
 ember:{"ru": ["Зажигательные заряды", "Попадания оружием капитана поджигают врага: 4 урона в секунду в течение 3 с."], "en": ["Incendiary charges", "Captain weapon hits burn enemies for 4 damage per second for 3 s."]},
 echo:{"ru": ["Эхо-передатчик", "Время восстановления каждого третьего приказа сокращается вдвое."], "en": ["Echo transmitter", "Every third command has half its usual cooldown."]},
 medkit:{"ru": ["Сумка хирурга", "Аптечки восстанавливают на 50% больше здоровья."], "en": ["Surgeon’s bag", "Medical pickups restore 50% more health."]},
 ward:{"ru": ["Защитный импульс", "Рывок даёт союзникам в сознании неуязвимость на 0,8 с."], "en": ["Shield pulse", "Dashing makes conscious companions invulnerable for 0.8 s."]},
 precision:{"ru": ["Линза наводчика", "Оружие капитана наносит на 35% больше урона целям дальше 8 м."], "en": ["Gunner lens", "Captain weapons deal 35% more damage to targets beyond 8 m."]},
 overdrive:{"ru": ["Аварийный привод", "При здоровье ниже 40% урон оружия выше на 30%."], "en": ["Emergency drive", "Weapon damage increases by 30% below 40% health."]},
 capacitor:{"ru": ["Разрядник", "Приказ поражает до трёх врагов в радиусе 9 м: 24 урона каждому. Молния не проходит сквозь укрытия."], "en": ["Discharger", "Command strikes up to three enemies within 9 m for 24 damage each. Cover blocks the lightning."]},
 ice:{"ru": ["Холодный затвор", "Каждое пятое попадание капитана замедляет врага на 40% на 2 с."], "en": ["Cold breech", "Every fifth captain hit slows the target by 40% for 2 s."]},
 thorns:{"ru": ["Шипованный жилет", "Когда капитан получает урон, все враги в радиусе 5 м получают 8 урона."], "en": ["Spiked vest", "When the captain is hurt, all enemies within 5 m take 8 damage."]},
 scope:{ru:['Оптический прицел','Дальность стрелкового оружия выше на 4 м, ближнего боя — на 0,8 м.'],en:['Optical sight','Ranged weapon reach increases by 4 m; melee reach by 0.8 m.']},
 catalyst:{ru:['Грозовой сердечник','Оглушение от атак капитана и союзников длится на 0,5 с дольше (босс: максимум 1,35 с). Защита от повторного оглушения сохраняется.'],en:['Storm core','Stuns from captain and companion attacks last 0.5 s longer (boss cap: 1.35 s). Recovery immunity still applies.']},
 salvage:{ru:['Ключ снабженца','Разбитые ящики и обычные бочки всегда оставляют добычу.'],en:['Quartermaster key','Broken crates and non-explosive barrels always drop loot.']},
 spring:{ru:['Возвратная пружина','Время восстановления рывка сокращается на 20%.'],en:['Return spring','Dash cooldown is reduced by 20%.']},
 siphon:{ru:['Кровяной насос','Каждый третий побеждённый отрядом враг восстанавливает капитану 1 ОЗ.'],en:['Siphon pump','Every third enemy defeated by the crew restores 1 captain HP.']},
 battery:{ru:['Резервный генератор','Время восстановления приказа сокращается на 20%.'],en:['Reserve generator','Command cooldown is reduced by 20%.']},
 plating:{ru:['Слоёная броня','Весь получаемый отрядом урон снижен на 15%.'],en:['Layered plating','All damage taken by the crew is reduced by 15%.']},
 powder:{ru:['Пороховой пресс','Урон оружия капитана выше на 20%.'],en:['Powder press','Captain weapon damage increases by 20%.']},
 signal:{ru:['Боевой передатчик','Время между атаками и лечением союзников сокращается на 20%.'],en:['Combat transmitter','Time between companion attacks and healing is reduced by 20%.']},
 magnet:{ru:['Трофейный магнит','Каждый третий побеждённый враг оставляет дополнительную монету.'],en:['Salvage magnet','Every third defeated enemy drops an additional coin.']},
 fuse:{ru:['Усиленный запал','Гранаты Подрывника и снаряды мортиры наносят на 25% больше урона.'],en:['Reinforced fuse','Bombardier grenades and mortar shells deal 25% more damage.']},
 heart:{ru:['Запасной сердечник','+20 к максимальному здоровью капитана и лечение на 20 ОЗ.'],en:['Spare heart','+20 maximum captain HP and heal 20 HP.']}
};
const rng=s=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;};
const emit=(s,type,data={})=>{s.events.push({type,...data});if(s.events.length>80)s.events.shift();};
export const hasRelic=(s,id)=>!!s.expedition?.relics.includes(id);
export function expeditionStats(s){const v=combatStats(s.loadout);if(hasRelic(s,'powder'))v.damage*=1.2;if(hasRelic(s,'battery'))v.command*=.8;if(hasRelic(s,'heart'))v.health+=20;if(hasRelic(s,'scope'))v.range+=['melee','thrust'].includes(v.mode)?.8:4;if(hasRelic(s,'spring'))v.dash*=.8;if(hasRelic(s,'overdrive')&&s.player.hp/s.player.maxHp<.4)v.damage*=1.3;return v;}
export function routeOptions(s,index=s.expedition.floor+1){
 if(index>=EXPEDITION_LENGTH)return [];
 let types=index%6===5?['boss']:index%6===1?['rescue']:index%6===3?['shop','rest']:index%6===4?['survival','event']:index%6===2?['combat','elite']:['combat','treasure'];
 if(index===0)types=['combat'];
 if(s.expedition.contentVersion>=4&&index>0&&index%6!==5){
  const chapter=Math.floor(index/6),slot=index%6,order=(s.expedition.routeSeed>>>((chapter*5)%24))%3;
  // A rescue, a resupply decision and a risk/reward fork occur each chapter,
  // but their order changes between routes. The first rescue remains early.
  const schedules=[[['combat','treasure'],['rescue'],['combat','elite'],['shop','rest'],['survival','event']],
   [['combat','event'],['rescue'],['shop','rest'],['elite','event'],['combat','treasure']],
   [['combat','treasure'],['rescue'],['survival','event'],['combat','elite'],['shop','rest']]];
  types=schedules[order][slot];
 }
 return types.map((type,i)=>({id:`${index}-${i}`,type,seed:(Math.imul(s.expedition.routeSeed+index*7919+i*104729,1664525)+1013904223)>>>0,reward:type==='elite'?'artifact':type==='combat'||type==='survival'?'coins':type}));
}
export function spawnEnemy(s,kind,point,elite=false){const stats=enemyStats(kind,s.expedition.floor,difficultyFor(s),elite),e={id:++s.serial,kind,...point,...stats,maxHp:stats.hp,face:0,cd:1.4,wind:0,pin:0,flash:0,moving:false,elite,aggro:true,spawnAt:s.time};assignBoss(s,e);s.enemies.push(e);resolveProps(e,collisionContext(s));return e;}
export function queueEnemy(s,kind,point,elite=false,delay=1.6){
 const position={...point,kind};resolveProps(position,collisionContext(s));const q={id:++s.serial,kind,x:position.x,z:position.z,elite,delay,total:delay,at:s.time+delay};s.spawnQueue ||= [];s.spawnQueue.push(q);return q;
}
export function tickSpawnQueue(s){
 const pending=[];for(const q of s.spawnQueue||[]){if(q.roomDeck===undefined&&s.expedition.rooms?.active!=null)q.roomDeck=s.expedition.rooms.active;q.at??=s.time+q.delay;q.delay=Math.max(0,q.at-s.time);if(q.delay>0){pending.push(q);continue;}const unit=spawnEnemy(s,q.kind,{x:q.x,z:q.z},q.elite);const deck=q.roomDeck??s.expedition.rooms?.active;if(deck!=null)unit.roomDeck=deck;if(q.child)unit.child=true;unit.cd=1.3;}
 s.spawnQueue=pending;
}

function wave(s){const e=s.expedition,f=e.floorState,act=Math.floor(e.floor/6);f.wave++;const count=(f.type==='elite'?6:5)+act*2+f.wave*2,spots=s.layout.spots;
 for(let i=0;i<count;i++){const p=spots[(Math.floor(i*spots.length/count)+f.wave)%spots.length],a=rng(s)*Math.PI*2;const point={x:p.x+Math.sin(a)*1.7,z:p.z+Math.cos(a)*1.7};if(dist(point,s.player)<4){const far=[...spots].sort((a,b)=>dist(b,s.player)-dist(a,s.player))[0];point.x=far.x+Math.sin(a);point.z=far.z+Math.cos(a);}spawnEnemy(s,(i+f.wave)%4===0?'gunner':i%3===0?'sentry':'runner',point,f.type==='elite'&&i%3===0);}
 emit(s,'wave',{wave:f.wave,total:f.waves});
}
export function artifactFits(s,id){return (id!=='fuse'||s.kit==='mortar'||s.allies.some(a=>a.role==='blast'))&&(id!=='precision'||!['sabre','pike'].includes(s.kit));}
function artifactOffer(s){const available=Object.keys(RELICS).filter(id=>!hasRelic(s,id)&&relicAvailable(s.loadout,id)&&artifactFits(s,id));for(let i=available.length-1;i>0;i--){const j=Math.floor(rng(s)*(i+1));[available[i],available[j]]=[available[j],available[i]];}return available.slice(0,3);}
export function addRelic(s,id){if(!Object.hasOwn(RELICS,id)||hasRelic(s,id)||s.expedition.relics.length>=5)return false;s.expedition.relics.push(id);if(id==='heart'){s.player.maxHp+=20;s.player.hp=Math.min(s.player.maxHp,s.player.hp+20);}emit(s,'artifact',{id});return true;}
export function enterFloor(s,node){
 const e=s.expedition,index=e.floor+1;e.floor=index;e.history.push({floor:index,type:node.type,seed:node.seed});s.layout=makeLayout(node.seed,node.type,Math.floor(index/6));if(e.contentVersion>=4)s.layout.key+=':encounters34';
 s.player.x=s.layout.spawn.x;s.player.z=s.layout.spawn.z;s.player.inv=1.2;s.player.dashLeft=0;s.player.moving=false;s.shots=[];s.bombs=[];s.hazards=[];s.reviveAction=null;s.effects=[];s.pickups=[];s.enemies=[];s.spawnQueue=[];s.objects=[];delete e.rooms;s.choice=null;s.boss=false;s.bossEngaged=false;s.alarm=0;s.patrolAt=9999999;
 for(const [i,a]of s.allies.entries()){a.x=s.layout.spawn.x+(i%2?1:-1)*.9;a.z=s.layout.spawn.z-1-Math.floor(i/2);a.cd=.6;a.moving=false;}
 const peaceful=['shop','rest','event','treasure'].includes(node.type);e.floorState={type:node.type,wave:0,waves:node.type==='survival'?3:node.type==='boss'||peaceful?0:2,cleared:peaceful,rewarded:false,nextWaveAt:0,enteredAt:s.time,shopBought:[],artifactOptions:artifactOffer(s)};
 s.objects.push({id:'gate',kind:'gate',...s.layout.exit,done:false});
 const at=s.layout.spots[Math.floor(s.layout.spots.length/2)]||s.layout.exit;
 if(node.type==='rescue'){const known=new Set([...e.recruited,...s.allies.map(a=>a.role)]),order=['anchor',...['blast','guard','medic'].sort((a,b)=>((Math.imul(e.routeSeed+a.length*171+a.charCodeAt(0),1664525)>>>0)%997)-((Math.imul(e.routeSeed+b.length*171+b.charCodeAt(0),1664525)>>>0)%997))];const role=order.find(r=>!known.has(r))||order[index%4];s.objects.push({id:'prisoner',kind:'cage',x:at.x-1.5,z:at.z,role,done:false});}
 if(node.type==='shop'){s.objects.push({id:'merchant',kind:'merchant',x:at.x-1.5,z:at.z,done:false});e.floorState.shopArtifact=e.floorState.artifactOptions[0]||null;}
 if(node.type==='rest')s.objects.push({id:'camp',kind:'camp',...at,done:false});
 if(node.type==='event'){s.objects.push({id:'event',kind:'event',...at,done:false});e.floorState.eventVariant=e.contentVersion>=4?selectRaidEvent(s,node.seed):['workshop','reactor','infirmary'][(node.seed>>>6)%3];}
 if(node.type==='treasure'){s.objects.push({id:'relic',kind:'relic',...at,done:false});e.coins+=12;}
 initBattlefield(s);
 initRooms(s);
 if(node.type==='boss'){const p=s.layout.spots.at(-1)||s.layout.exit;queueEnemy(s,'warden',p,false,3.5);}
 else if(!peaceful)tickRooms(s,(kind,point,elite,delay)=>queueEnemy(s,kind,point,elite,delay),deck=>regroupRoom(s,deck));
 const ctx=collisionContext(s);resolveProps(s.player,ctx);for(const a of s.allies)resolveProps(a,ctx);emit(s,'floor',{floor:index,floorType:node.type});
}
function regroupRoom(s,deck){
 const ctx=collisionContext(s);
 for(const [index,ally]of s.allies.entries()){
  // Bring the whole crew through the door before it closes, including downed allies.
  const candidates=[];for(let radius=1;radius<deck.r*.55;radius+=.6)for(let j=0;j<16;j++){const angle=(j+index*3)*Math.PI/8;candidates.push({x:s.player.x+Math.sin(angle)*radius,z:s.player.z+Math.cos(angle)*radius});}
  const point=candidates.find(p=>Math.hypot(p.x-deck.x,p.z-deck.z)<deck.r*.62&&freeAt(p.x,p.z,ctx,actorRadius(ally))&&!s.allies.slice(0,index).some(a=>dist(a,p)<.8));
  if(point){ally.x=point.x;ally.z=point.z;}else{ally.x=deck.x;ally.z=deck.z;resolveProps(ally,ctx);}ally.moving=false;
 }
}
export function initializeExpedition(s,p){s.loadout=snapshotWorkshop(p);s.kit=s.loadout.weapon;s.player.maxHp=s.player.hp=combatStats(s.loadout).health;s.expedition={version:1,contentVersion:4,floor:-1,routeSeed:s.seed,coins:0,relics:[],history:[],recruited:[],completed:false,extracted:false,bosses:0,floorState:null};for(const a of s.allies){a.maxHp+=combatStats(s.loadout).allyHealth;a.hp=a.maxHp;}applyProtocol(s,p);enterFloor(s,routeOptions(s,0)[0]);return s;}
export function tickExpedition(s){
 if(!s.expedition||s.status!=='playing')return;const e=s.expedition,f=e.floorState;tickSpawnQueue(s);if(f.cleared)return;
 if(e.rooms){if(!tickRooms(s,(kind,point,elite,delay)=>queueEnemy(s,kind,point,elite,delay),deck=>regroupRoom(s,deck)))return;}
 else {
 if(s.enemies.some(a=>a.hp>0)||s.spawnQueue?.length){f.nextWaveAt=0;return;}
 if(f.wave<f.waves){if(!f.nextWaveAt)f.nextWaveAt=s.time+2.2;else if(s.time>=f.nextWaveAt){wave(s);f.nextWaveAt=0;}return;}
 }
 f.cleared=true;if(f.type==='boss'){e.bosses++;s.boss=true;resolveEventPact(s,{state:'cleared',waves:1,safe:false,flawless:!f.bossDamaged},{gainXP});}
 if(!f.rewarded){f.rewarded=true;const act=Math.floor(e.floor/6);e.coins+=(f.type==='elite'?9:f.type==='boss'?16:5)+act*2;s.intel+=f.type==='boss'?18:5+act*2;for(const p of s.pickups)gainXP(s,p.value);s.pickups=[];emit(s,'floorClear');}
 if((f.type==='elite'||f.type==='boss')&&e.relics.length<5&&f.artifactOptions.length)s.objects.push({id:'reward',kind:'relic',...s.layout.spots.at(-1),done:false});
}
export function floorCanLeave(s){const f=s.expedition?.floorState;return !!f?.cleared&&!s.objects.some(o=>o.kind==='cage'&&!o.done);}
export function interactExpedition(s,o){
 if(!s.expedition)return false;const e=s.expedition,f=e.floorState;
 if(o.kind==='gate'){if(!floorCanLeave(s))return false;s.choice={type:'route',options:routeOptions(s)};return true;}
 if(o.kind==='merchant'){s.choice={type:'shop'};return true;}
 if(o.kind==='camp'||o.kind==='event'){s.choice={type:o.kind};return true;}
 if(o.kind==='relic'){if(e.relics.length>=5||!f.artifactOptions.length){e.coins+=12;o.done=true;emit(s,'coins');return true;}s.choice={type:'artifact',options:f.artifactOptions,objectId:o.id};return true;}
 return false;
}
export function shopPrice(s,id){const base={heal:35,upgrade:65,artifact:95}[id];return base?Math.round(base*(1+Math.floor((s.expedition?.floor||0)/6)*.2)):null;}
export function buyAtShop(s,id){const f=s.expedition?.floorState,e=s.expedition;if(s.choice?.type!=='shop'||!f||f.type!=='shop'||f.shopBought.includes(id))return false;const cost=shopPrice(s,id);if(!cost||e.coins<cost)return false;
 if(id==='upgrade'&&upgradeSlots(s)===0)return false;
 if(id==='heal'&&![s.player,...s.allies].some(a=>a.hp<a.maxHp))return false;
 if(id==='artifact'&&(!f.shopArtifact||e.relics.length>=5||hasRelic(s,f.shopArtifact)))return false;
 e.coins-=cost;f.shopBought.push(id);
 if(id==='heal')for(const a of [s.player,...s.allies]){a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.4);a.down=0;}
 if(id==='upgrade'){s.progress.picks++;s.choice=null;offerUpgrade(s);}
 if(id==='artifact')addRelic(s,f.shopArtifact);return true;
}
export function endExpedition(s,extract=false){if(s.status!=='playing')return false;if(extract&&s.expedition&&!floorCanLeave(s))return false;s.choice=null;s.retreated=!extract;s.status=extract?'escaped':'lost';if(s.expedition){s.expedition.extracted=extract;s.expedition.completed=extract&&s.expedition.floor===EXPEDITION_LENGTH-1&&s.expedition.floorState.cleared;}emit(s,extract?'escape':'retreat');return true;}
export function eventDetails(s,lang='ru'){
 if(s.expedition.contentVersion>=4)return raidEventDetails(s,lang);
 const en=lang==='en',f=s.expedition.floorState,id=f.eventVariant||'workshop',canHeal=[s.player,...s.allies].some(a=>a.hp<a.maxHp),artifact=f.artifactOptions.find(id=>!hasRelic(s,id));
 if(id==='reactor')return {name:en?'Unstable reactor':'Повреждённый реактор',description:en?'An intact device lies inside the hot casing. Take damage to retrieve it, or sell the scrap outside.':'В раскалённом корпусе уцелел прибор. Можно обжечься и достать его или продать обломки снаружи.',safe:en?'Collect 12 coins':'Забрать 12 монет',risk:en?`Lose 20 HP: ${artifact?RELICS[artifact].en[0]:'no artifacts left'}`:`Потерять 20 ОЗ: ${artifact?RELICS[artifact].ru[0]:'нет доступных артефактов'}`,canRisk:s.player.hp>20&&!!artifact&&s.expedition.relics.length<5,unavailable:!artifact?(en?'No new artifact here.':'Здесь нет нового артефакта.'):s.expedition.relics.length>=5?(en?'You already carry five artifacts.':'У тебя уже пять артефактов.'):(en?'Requires more than 20 HP.':'Нужно больше 20 ОЗ.')};
 if(id==='infirmary')return {name:en?'Abandoned infirmary':'Заброшенный лазарет',description:en?'Both treatments heal the whole crew and revive downed companions.':'Оба варианта лечат весь отряд и поднимают союзников без сознания.',safe:en?'Restore 30% health to everyone':'Восстановить каждому 30% здоровья',risk:en?'35 coins: restore 70% health to everyone':'35 монет: восстановить каждому 70% здоровья',canRisk:s.expedition.coins>=35&&canHeal,unavailable:!canHeal?(en?'Everyone is at full health.':'У всего отряда полное здоровье.'):(en?'Requires 35 coins.':'Нужно 35 монет.')};
 return {name:en?'Abandoned workshop':'Заброшенная мастерская',description:en?'Useful blueprints lie behind a damaged pressure valve. Risk your health for two upgrades, or take the scrap.':'За повреждённым клапаном лежат чертежи. Рискни здоровьем ради двух улучшений или забери металлолом.',safe:en?'Collect 12 coins':'Забрать 12 монет',risk:en?'Lose 25 HP: choose two upgrades':'Потерять 25 ОЗ: выбрать два улучшения',canRisk:s.player.hp>25&&upgradeSlots(s)>=2,unavailable:upgradeSlots(s)<2?(en?'Fewer than two upgrade ranks remain for this build.':'Для этой сборки осталось меньше двух уровней усилений.'):(en?'Requires more than 25 HP.':'Нужно больше 25 ОЗ.')};
}
export function chooseExpedition(s,id){
 const c=s.choice,e=s.expedition;if(!e||!c)return false;
 if(c.type==='route'){if(id==='extract')return endExpedition(s,true);if(id==='stay'){s.choice=null;return true;}const node=routeOptions(s).find(n=>n.id===id);if(!node||!floorCanLeave(s))return false;enterFloor(s,node);return true;}
 if(c.type==='shop'){if(id==='leave'){s.choice=null;return true;}return buyAtShop(s,id);}
 if(c.type==='artifact'){if(!c.options.includes(id)||!addRelic(s,id))return false;const o=s.objects.find(o=>o.id===c.objectId);if(o)o.done=true;s.choice=null;return true;}
 if(c.type==='camp'){if(!['heal','train'].includes(id))return false;if(id==='heal')for(const a of [s.player,...s.allies]){a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.5);a.down=0;}else gainXP(s,18);s.objects.find(o=>o.kind==='camp').done=true;s.choice=null;offerUpgrade(s);return true;}
 if(c.type==='event'){
  if(e.contentVersion>=4)return applyRaidEvent(s,id,{addRelic,gainXP,offerUpgrade});
  if(!['salvage','risk','leave'].includes(id))return false;const variant=e.floorState.eventVariant||'workshop';if(id==='risk'&&!eventDetails(s).canRisk)return false;
  if(id==='salvage'){
   if(variant==='infirmary')for(const a of [s.player,...s.allies]){a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.3);if(a.hp>0)a.down=0;}
   else e.coins+=12;
  }
  if(id==='risk'){
   if(variant==='reactor'){s.player.hp-=20;addRelic(s,e.floorState.artifactOptions.find(id=>!hasRelic(s,id)));}
   else if(variant==='infirmary'){e.coins-=35;for(const a of [s.player,...s.allies]){a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.7);a.down=0;}}
   else{s.player.hp-=25;s.progress.picks+=2;}
  }
  s.objects.find(o=>o.kind==='event').done=true;s.choice=null;offerUpgrade(s);return true;
 }
 return false;
}
export function recordExpedition(p,s,result){if(!s.expedition)return;recordCampaign(p,s);const e=s.expedition;p.expeditionRecords.bestFloor=Math.max(p.expeditionRecords.bestFloor,e.floor+1);p.expeditionRecords.completions+=(e.completed?1:0);p.expeditionRecords.bosses=(p.expeditionRecords.bosses||0)+e.bosses;Object.assign(result,{floors:e.floor+1,cleared:e.history.length-(e.floorState.cleared?0:1),completed:e.completed,retreated:!result.escaped&&s.player.hp>0,relics:[...e.relics]});}
export function validExpedition(s){
 const e=s.expedition;if(!e)return true;
 const n=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max,i=(x,min,max)=>Number.isInteger(x)&&n(x,min,max),point=p=>p&&n(p.x,-65,65)&&n(p.z,-65,65),unique=(a,max,check)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(check),relic=id=>Object.hasOwn(RELICS,id),role=id=>['anchor','blast','guard','medic'].includes(id);
 if((e.contentVersion!==undefined&&e.contentVersion!==4)||e.version!==1||!i(e.floor,0,17)||!i(e.routeSeed,0,0xffffffff)||!i(e.coins,0,1e7)||!unique(e.relics,5,relic)||!unique(e.recruited,4,role)||!i(e.bosses,0,3)||typeof e.completed!=='boolean'||typeof e.extracted!=='boolean')return false;
 if(!Array.isArray(e.history)||e.history.length!==e.floor+1||!e.history.every((v,index)=>v.floor===index&&Object.hasOwn(FLOOR_COPY,v.type)&&i(v.seed,0,0xffffffff)))return false;
 const f=e.floorState,l=s.layout,w=s.loadout;
 if(!f||f.type!==e.history.at(-1).type||!i(f.wave,0,3)||!i(f.waves,0,3)||f.wave>f.waves||typeof f.cleared!=='boolean'||typeof f.rewarded!=='boolean'||!n(f.nextWaveAt,0,1e7)||!n(f.enteredAt,0,s.time)||!unique(f.shopBought,3,id=>['heal','upgrade','artifact'].includes(id))||!unique(f.artifactOptions,3,relic)||f.shopArtifact!=null&&!relic(f.shopArtifact))return false;
 if(e.completed&&(e.floor!==17||!f.cleared||!e.extracted||s.status!=='escaped')||e.extracted&&s.status!=='escaped')return false;
 if(!w||w.workshopVersion!==2||!Object.hasOwn(WEAPONS,w.weapon)||!unique(w.weapons,Object.keys(WEAPONS).length,id=>Object.hasOwn(WEAPONS,id))||!w.weapons.includes(w.weapon)||!w.upgrades||!Object.keys(WORKSHOP).every(id=>id==='optics'&&w.upgrades[id]===undefined||i(w.upgrades[id],0,WORKSHOP[id].costs.length)))return false;
 if(!l||typeof l.key!=='string'||l.key.length>100||l.type!==f.type||!i(l.act,0,2)||!point(l.spawn)||!point(l.exit)||!Array.isArray(l.spots)||l.spots.length<1||l.spots.length>32||!l.spots.every(point)||!Array.isArray(l.decks)||l.decks.length<1||l.decks.length>8||!l.decks.every(d=>point(d)&&n(d.r,3,12))||!Array.isArray(l.links)||l.links.length>16||!l.links.every(a=>Array.isArray(a)&&a.length===2&&a.every(v=>i(v,0,l.decks.length-1)))||!Array.isArray(l.scenery)||l.scenery.length>=100||!l.scenery.every(o=>i(o.deck,0,l.decks.length-1)&&n(o.x,-15,15)&&n(o.z,-15,15)))return false;
 if(!validEventState(s))return false;
 if(!validRooms(s))return false;
 if(s.spawnQueue!==undefined&&(!Array.isArray(s.spawnQueue)||s.spawnQueue.length>100||!s.spawnQueue.every(q=>q&&Object.hasOwn(ENEMIES,q.kind)&&i(q.id,1,1e9)&&point(q)&&n(q.delay,0,15)&&n(q.total,.1,15)&&(q.at===undefined||n(q.at,0,1e7))&&typeof q.elite==='boolean'&&(q.roomDeck===undefined||i(q.roomDeck,0,l.decks.length-1)))))return false;
 const c=s.choice;if(c){
  if(c.type==='route'&&(!floorCanLeave(s)||!Array.isArray(c.options)||JSON.stringify(c.options)!==JSON.stringify(routeOptions(s))))return false;
  if(c.type==='artifact'&&(!unique(c.options,3,relic)||!c.options.length||!c.options.every(id=>f.artifactOptions.includes(id)&&!e.relics.includes(id))||!s.objects?.some(o=>o.id===c.objectId&&o.kind==='relic'&&!o.done)))return false;
  if(['shop','camp','event'].includes(c.type)){const type={shop:'shop',camp:'rest',event:'event'}[c.type],kind={shop:'merchant',camp:'camp',event:'event'}[c.type];if(f.type!==type||!s.objects?.some(o=>o.kind===kind&&!o.done))return false;}
 }
 return true;
}

// One-time repair of the overlapping crescent shortcut in early 2.0 saves.
export function repairExpeditionLayout(s){
 if(!s?.expedition||!repairLayoutBridges(s.layout))return false;
 const ctx=collisionContext(s);
 for(const actor of [s.player,...s.allies,...s.enemies]){
  resolveProps(actor,ctx);
  if(!freeAt(actor.x,actor.z,ctx,actorRadius(actor))){
   const safe=[...s.layout.spots,s.layout.spawn].filter(p=>freeAt(p.x,p.z,ctx,actorRadius(actor))).sort((a,b)=>dist(a,actor)-dist(b,actor))[0];
   if(safe){actor.x=safe.x;actor.z=safe.z;}
  }
 }
 return true;
}
