import {roomPlanFor} from './room-plans.js';
import {ROOM_COPY} from './rooms.js';

// Presentation derives from saved simulation state. No rewards, timers or room
// transitions are owned by the UI, so reloads cannot award anything twice.
export function roomIdentity(s,deck,lang='ru'){
 const plan=roomPlanFor(s,deck),room=s.expedition?.rooms?.list.find(r=>r.deck===deck);
 if(!plan)return null;
 const live=(s.props||[]).filter(p=>p.room===deck&&!p.broken);
 if(s.expedition?.contentVersion>=4&&plan.props.every(p=>live.some(v=>v.kind===p.kind)))return {name:plan.name[lang],hint:plan.hint[lang]};
 if(!s.layout.key.includes(':plans32'))return {name:(room?.safe?(lang==='ru'?'Посадочная палуба':'Arrival deck'):ROOM_COPY[room?.variant]?.[lang])||(lang==='ru'?'Палуба':'Deck'),hint:''};
 const props=(s.props||[]).filter(p=>p.room===deck&&!p.broken),wall=props.some(p=>p.kind==='wall'),powder=props.some(p=>p.kind==='explosive'),crate=props.some(p=>p.kind==='crate'),ru=lang==='ru';
 const hint=room?.safe?plan.hint[lang]:powder?(ru?'Пороховая бочка задевает всех рядом. Стреляй с безопасного расстояния.':'Powder barrels hurt everyone nearby. Shoot from a safe distance.'):wall?(ru?'Стальные укрытия не разрушаются и задерживают пули. Обходи их сбоку.':'Steel cover is indestructible and stops bullets. Move around its edges.'):crate?(ru?'Ящики можно разбить. Внутри иногда бывают припасы.':'Crates can be broken. Some contain supplies.'):(ru?'Свободная палуба: двигайся между атаками противников.':'Open deck: keep moving between enemy attacks.');
 return {name:plan.name[lang],hint};
}
export function roomNotice(s,e,lang='ru'){
 const ru=lang==='ru',identity=Number.isInteger(e.deck)?roomIdentity(s,e.deck,lang):null;
 if(e.type==='roomClear')return {priority:3,tone:'clear',title:ru?(e.flawless?'Чистая победа':'Палуба зачищена'):(e.flawless?'Flawless victory':'Deck secured'),detail:ru?`Монеты +${e.coins} · Опыт собран · Проход открыт`:`Coins +${e.coins} · XP collected · Passage open`};
 if(e.type==='roomEnter')return {priority:2,tone:'combat',title:identity?.name||(ru?'Абордаж':'Boarding action'),detail:ru?'Проходы закроются до конца боя.':'Passages stay sealed until the fight is over.'};
 if(e.type==='wave'&&e.wave>1)return {priority:1,tone:'combat',title:ru?`Подкрепление · Волна ${e.wave} / ${e.total}`:`Reinforcements · Wave ${e.wave} / ${e.total}`,detail:ru?'Следи за отметками высадки.':'Watch the arrival markers.'};
 return null;
}
export function roomReadout(s,lang='ru'){
 const rooms=s.expedition?.rooms;if(!rooms?.list)return null;
 const ru=lang==='ru',active=rooms.list.find(r=>r.deck===rooms.active),nearest=rooms.list.reduce((a,b)=>{
  const d=s.layout.decks[a.deck],e=s.layout.decks[b.deck],p=s.player;return Math.hypot(d.x-p.x,d.z-p.z)<Math.hypot(e.x-p.x,e.z-p.z)?a:b;
 }),room=active||nearest,identity=roomIdentity(s,room.deck,lang);
 const alive=s.enemies.filter(e=>e.hp>0&&(e.roomDeck===undefined||e.roomDeck===room.deck)).length,pending=(s.spawnQueue||[]).filter(q=>q.roomDeck===room.deck).length;
 const phase=active?'combat':room.state==='cleared'?'clear':'ahead';
 const status=active?(pending?(ru?`Высадка · ${pending}`:`Incoming · ${pending}`):alive?(ru?`Врагов: ${alive}`:`Enemies: ${alive}`):(ru?'Следующая волна':'Next wave')):room.safe?(ru?'Безопасная палуба':'Safe arrival'):room.state==='cleared'?(ru?'Проход открыт':'Passage open'):(ru?'Впереди бой':'Fight ahead');
 return {name:identity?.name||'',hint:identity?.hint||'',phase,status,wave:active?`${active.wave} / ${active.waves}`:''};
}
