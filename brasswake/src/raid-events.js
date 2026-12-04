import {upgradeSlots} from './progression.js';

// Choice IDs intentionally match the existing event panel. Every offer is
// committed once, on the event object; no new account currency is introduced.
export const RAID_EVENTS = Object.freeze({
 workshop:{minFloor:0}, reactor:{minFloor:0}, infirmary:{minFloor:0},
 quartermaster:{minFloor:0}, navigator:{minFloor:0}, triage:{minFloor:0},
 exchange:{minFloor:6}, collector:{minFloor:6}, wager:{minFloor:6}, recovery:{minFloor:6},
 vault:{minFloor:12}, armory:{minFloor:12}
});
const protectedRelics=new Set(['heart','secondwind']);
const relicIds=new Set(['secondwind','compass','shrapnel','ember','echo','medkit','ward','precision','overdrive','capacitor','ice','thorns','scope','catalyst','salvage','spring','siphon','battery','plating','powder','signal','magnet','fuse','heart']);
const text=(lang,ru,en)=>lang==='en'?en:ru;
const members=s=>[s.player,...s.allies];
const heal=(actors,fraction)=>{for(const a of actors){a.hp=Math.min(a.maxHp,Math.max(0,a.hp)+a.maxHp*fraction);if(a.hp>0)a.down=0;}};
const offered=s=>(s.expedition.floorState.artifactOptions||[]).find(id=>relicIds.has(id)&&!s.expedition.relics.includes(id));
const tradable=s=>s.expedition.relics.find(id=>!protectedRelics.has(id));
const eventId=s=>s.expedition?.floorState?.eventVariant||'workshop';

export function selectRaidEvent(s,nodeSeed){
 const pool=Object.keys(RAID_EVENTS).filter(id=>RAID_EVENTS[id].minFloor<=s.expedition.floor);
 // Hash locally: opening an event must not advance combat's random stream.
 let hash=(nodeSeed>>>0)^Math.imul(s.expedition.floor+1,0x9e3779b1);
 hash=Math.imul(hash^(hash>>>16),0x45d9f3b);hash=Math.imul(hash^(hash>>>16),0x45d9f3b);hash=(hash^(hash>>>16))>>>0;
 return pool[hash%pool.length];
}

export function raidEventDetails(s,lang='ru'){
 const e=s.expedition,id=eventId(s),t=(ru,en)=>text(lang,ru,en),artifact=offered(s),sale=tradable(s);
 const canHeal=members(s).some(a=>a.hp<a.maxHp),room=e.relics.length<5;
 const coin=n=>t(`Нужно ${n} монет.`,`Requires ${n} coins.`);
 const noArtifact=t('Здесь нет нового артефакта.','No new artifact here.');
 const noRoom=t('У тебя уже пять артефактов.','You already carry five artifacts.');
 const noRanks=t('Для этой сборки не осталось нужного числа усилений.','Not enough upgrade ranks remain for this build.');
 const noPact=t('Сначала выполни действующий договор.','Complete the active contract first.');
 const result=(name,description,safe,risk,reason=null)=>({id,name,description,safe,risk,canRisk:reason===null,unavailable:reason||'',artifact:artifact||null,tradeRelic:sale||null});
 switch(id){
 case 'workshop':return result(t('Заброшенная мастерская','Abandoned workshop'),t('Чертежи лежат за повреждённым клапаном. Можно забрать металлолом снаружи или рискнуть здоровьем ради двух усилений.','Blueprints lie behind a damaged pressure valve. Take the scrap outside, or risk health for two upgrades.'),t('Забрать 12 монет','Collect 12 coins'),t('Потерять 25 ОЗ: выбрать два усиления','Lose 25 HP: choose two upgrades'),upgradeSlots(s)<2?noRanks:s.player.hp<=25?t('Нужно больше 25 ОЗ.','Requires more than 25 HP.'):null);
 case 'reactor':return result(t('Повреждённый реактор','Unstable reactor'),t('В горячем корпусе уцелел прибор. Снаружи остались обломки, которые можно продать.','An intact device lies inside the hot casing. The scrap outside can be sold.'),t('Забрать 12 монет','Collect 12 coins'),t('Потерять 20 ОЗ: забрать артефакт','Lose 20 HP: take an artifact'),!artifact?noArtifact:!room?noRoom:s.player.hp<=20?t('Нужно больше 20 ОЗ.','Requires more than 20 HP.'):null);
 case 'infirmary':return result(t('Заброшенный лазарет','Abandoned infirmary'),t('Бесплатных перевязочных материалов хватит на первую помощь. За монеты можно запустить лечебное оборудование. Оба варианта поднимают союзников без сознания.','Free supplies provide first aid. Coins can power the treatment equipment. Both options revive downed companions.'),t('Восстановить каждому 30% здоровья','Restore 30% health to everyone'),t('35 монет: восстановить каждому 70% здоровья','35 coins: restore 70% health to everyone'),!canHeal?t('У всего отряда полное здоровье.','Everyone is at full health.'):e.coins<35?coin(35):null);
 case 'quartermaster':return result(t('Запас снабженца','Quartermaster’s cache'),t('В запечатанном ящике лежит рабочий комплект для оружия. Сам ящик тоже чего-то стоит.','A sealed crate contains a working weapon kit. The crate itself is worth something too.'),t('Продать ящик за 10 монет','Sell the crate for 10 coins'),t('Заплатить 30 монет: выбрать усиление','Pay 30 coins: choose an upgrade'),upgradeSlots(s)<1?noRanks:e.coins<30?coin(30):null);
 case 'navigator':return result(t('Бортовой журнал','Navigator’s log'),t('Записи помогут отряду подготовиться к бою. На изучение всей схемы нужен запас провизии, который можно купить за монеты.','The notes can prepare the crew for combat. Studying the full chart requires supplies bought with coins.'),t('Изучить заметки: 12 опыта','Read the notes: 12 experience'),t('Заплатить 20 монет: получить 40 опыта','Pay 20 coins: gain 40 experience'),e.coins<20?coin(20):null);
 case 'triage':return result(t('Полевой хирург','Field surgeon'),t('Хирург предлагает помощь капитану или восстановление всего сопровождающего отряда. Полное лечение также поднимет упавших союзников.','The surgeon offers captain first aid or full treatment for the companions. Full treatment also revives downed companions.'),t('Восстановить капитану 20 ОЗ','Restore 20 captain HP'),t('40 монет: полностью вылечить союзников','40 coins: fully heal companions'),!s.allies.some(a=>a.hp<a.maxHp)?t('Нет раненых союзников.','No wounded companions.'):e.coins<40?coin(40):null);
 case 'exchange':return result(t('Меновая лавка','Barter stall'),t('Мастер заменит первый подходящий артефакт в твоём списке на свою находку. Запасной сердечник и Неприкосновенный запас обменять нельзя. Даже с пятью артефактами обмен возможен.','The artisan will swap the first eligible artifact in your list for a discovery. Spare heart and Emergency reserve cannot be traded. A full inventory can still swap.'),t('Отказаться от обмена: взять 8 монет','Decline the trade: take 8 coins'),t('Обменять один артефакт на новый','Exchange one artifact for a new one'),!sale?t('Нет артефакта для обмена.','No eligible artifact to trade.'):!artifact?noArtifact:null);
 case 'collector':return result(t('Скупщик редкостей','Curiosity collector'),t('Скупщик предлагает 45 монет за первый подходящий артефакт в списке. Запасной сердечник и Неприкосновенный запас останутся у тебя.','The collector offers 45 coins for the first eligible artifact in your list. Spare heart and Emergency reserve remain yours.'),t('Оставить артефакты: получить 12 опыта','Keep artifacts: gain 12 experience'),t('Продать один артефакт за 45 монет','Sell one artifact for 45 coins'),!sale?t('Нет артефакта для продажи.','No eligible artifact to sell.'):null);
 case 'wager':return result(t('Пари на чистый бой','Flawless wager'),t('Ставка — 25 монет. После следующей боевой комнаты получишь 60 монет, если капитан не получил урона. Иначе ставка сгорает. Безопасные палубы не считаются.','Stake 25 coins. After the next combat room, receive 60 coins if the captain took no damage. Otherwise the stake is lost. Safe decks do not count.'),t('Не рисковать: забрать 8 монет','Play safe: take 8 coins'),t('Поставить 25 монет на чистый бой','Stake 25 coins on a flawless room'),e.eventPact?noPact:e.coins<25?coin(25):null);
 case 'recovery':return result(t('Лекарство долгого действия','Slow-release medicine'),t('Лекарство полностью вылечит и поднимет всех союзников после следующей боевой комнаты. До её зачистки придётся обойтись без этой помощи.','The medicine fully heals and revives every companion after the next combat room. Until that room is clear, you must manage without its help.'),t('Перевязать отряд: восстановить каждому 15% здоровья','Apply bandages: restore 15% health to everyone'),t('30 монет: вылечить союзников после следующего боя','30 coins: heal companions after the next room'),e.eventPact?noPact:!s.allies.length?t('В отряде пока нет союзников.','You have no companions yet.'):e.coins<30?coin(30):null);
 case 'vault':return result(t('Закрытый сейф','Sealed vault'),t('Замок можно вскрыть за плату. Внутри лежит артефакт. Или забери монеты из открытого ящика рядом.','The lock can be opened for a fee. An artifact is inside. Alternatively, take coins from the open drawer nearby.'),t('Забрать 18 монет','Collect 18 coins'),t('Заплатить 65 монет: забрать артефакт','Pay 65 coins: take an artifact'),!artifact?noArtifact:!room?noRoom:e.coins<65?coin(65):null);
 case 'armory':return result(t('Арсенал ветерана','Veteran’s arsenal'),t('Ветеран предлагает обучение или обмен артефакта на два усиления. Запасной сердечник и Неприкосновенный запас не подходят для обмена.','The veteran offers training or two upgrades in exchange for an artifact. Spare heart and Emergency reserve are not eligible.'),t('Пройти обучение: получить 20 опыта','Take training: gain 20 experience'),t('Отдать один артефакт: выбрать два усиления','Trade one artifact: choose two upgrades'),!sale?t('Нет артефакта для обмена.','No eligible artifact to trade.'):upgradeSlots(s)<2?noRanks:null);
 default:return null;
 }
}

export function applyRaidEvent(s,choice,hooks={}){
 const e=s.expedition,o=s.objects?.find(o=>o.kind==='event');
 if(!e||s.status!=='playing'||s.choice?.type!=='event'||!o||o.done||!['salvage','risk','leave'].includes(choice))return false;
 const id=eventId(s),details=raidEventDetails(s);
 if(!details||choice==='risk'&&!details.canRisk)return false;
 const risk=choice==='risk',safe=choice==='salvage';
 const xp=choice==='leave'?0:id==='navigator'?(risk?40:12):id==='collector'&&safe?12:id==='armory'&&safe?20:0;
 const picks=risk?(id==='workshop'||id==='armory'?2:id==='quartermaster'?1:0):0;
 if(xp&&typeof hooks.gainXP!=='function'||picks&&typeof hooks.offerUpgrade!=='function')return false;
 if(risk&&['reactor','exchange','vault'].includes(id)){
  if(typeof hooks.addRelic!=='function')return false;
  const before=[...e.relics];
  if(id==='exchange')e.relics.splice(e.relics.indexOf(details.tradeRelic),1);
  if(!hooks.addRelic(s,details.artifact)){e.relics=before;return false;}
 }
 if(safe){
  const coins={workshop:12,reactor:12,quartermaster:10,exchange:8,wager:8,vault:18}[id]||0;e.coins+=coins;
  if(id==='infirmary')heal(members(s),.3);
  if(id==='recovery')heal(members(s),.15);
  if(id==='triage')s.player.hp=Math.min(s.player.maxHp,s.player.hp+20);
 }
 if(risk){
  if(id==='workshop')s.player.hp-=25;
  if(id==='reactor')s.player.hp-=20;
  const price={infirmary:35,quartermaster:30,navigator:20,triage:40,wager:25,recovery:30,vault:65}[id]||0;e.coins-=price;
  if(id==='infirmary')heal(members(s),.7);
  if(id==='triage')heal(s.allies,1);
  if(['collector','armory'].includes(id))e.relics.splice(e.relics.indexOf(details.tradeRelic),1);
  if(id==='collector')e.coins+=45;
  if(['wager','recovery'].includes(id))e.eventPact={version:1,kind:id,originFloor:e.floor};
  if(picks){s.progress.picks+=picks;}
 }
 o.done=true;s.choice=null;
 if(xp)hooks.gainXP(s,xp);
 if(typeof hooks.offerUpgrade==='function')hooks.offerUpgrade(s);
 return true;
}

export function resolveEventPact(s,room){
 const e=s.expedition,p=e?.eventPact;
 if(!p||!validEventState(s)||!room||room.state!=='cleared'||room.safe||!(room.waves>0)||e.floor<=p.originFloor)return false;
 if(p.kind==='wager'&&typeof room.flawless!=='boolean')return false;
 // Consume before applying the reward. A saved post-clear room cannot pay twice.
 delete e.eventPact;
 const success=p.kind==='recovery'||room.flawless;
 if(p.kind==='wager'&&success)e.coins+=60;
 if(p.kind==='recovery')heal(s.allies,1);
 s.events ||= [];s.events.push({type:'eventPact',kind:p.kind,success});if(s.events.length>80)s.events.shift();
 return true;
}

export function validEventState(s){
 const e=s.expedition;if(!e)return true;
 const id=e.floorState?.eventVariant;
 if(id!==undefined&&!Object.hasOwn(RAID_EVENTS,id))return false;
 if(e.eventPact===undefined)return true;
 const p=e.eventPact;
 return !!p&&typeof p==='object'&&!Array.isArray(p)&&p.version===1&&['wager','recovery'].includes(p.kind)&&Number.isInteger(p.originFloor)&&p.originFloor>=0&&p.originFloor<=e.floor&&p.originFloor<18&&Object.keys(p).every(k=>['version','kind','originFloor'].includes(k));
}
