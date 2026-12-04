// Authored deck encounters. Coordinates are fractions of the deck radius; every
// sequence changes pressure, priority or direction rather than just adding HP.
// This catalogue is pure data so terrain can select it before initRooms runs.
const unit=(kind,x,z,delay=0)=>({kind,x,z,delay});
const R=(x,z,d=0)=>unit('runner',x,z,d), G=(x,z,d=0)=>unit('gunner',x,z,d), S=(x,z,d=0)=>unit('sentry',x,z,d), C=(x,z,d=0)=>unit('charger',x,z,d), N=(x,z,d=0)=>unit('sharpshooter',x,z,d), B=(x,z,d=0)=>unit('bomber',x,z,d), P=(x,z,d=0)=>unit('splitter',x,z,d), H=(x,z,d=0)=>unit('healer',x,z,d), W=(x,z,d=0)=>unit('bulwark',x,z,d), A=(x,z,d=0)=>unit('assassin',x,z,d), T=(x,z,d=0)=>unit('stormcaller',x,z,d);
const encounter=(id,chapter,minFloor,variant,rounds,ru,en,hintRu,hintEn,waves)=>({id,chapter,minFloor,variant,rounds,name:{ru,en},hint:{ru:hintRu,en:hintEn},waves});
export const ENCOUNTERS=[
 encounter('boarding-drill',0,0,'ambush',1,'Первый абордаж','Boarding drill','Абордажники сближаются, а стрелок остаётся за ними. Используй ящики как укрытие.','Boarders close in while a gunner stays behind. Use the crates for cover.',[
  [R(-.4,-.38),R(.4,-.38,.35),G(0,-.68,.7)],
  [G(-.5,-.34),R(.5,-.34,.6),R(.3,.5,1.2)],
  [G(.44,-.48),G(-.44,-.48,.3),R(0,.6,.9)]]),
 encounter('powder-lesson',0,0,'firing',1,'Пороховой запас','Powder lesson','Взорви бочку возле стрелков или обойди их укрытие. Не стой рядом со взрывом.','Detonate the barrel beside the gunners or flank their cover. Keep clear of the blast.',[
  [G(-.43,-.48),G(.43,-.48,.3),R(0,.6,.8)],
  [R(-.58,0),R(.58,0,.4),G(0,-.64,.8)],
  [G(0,.65),R(-.4,-.4,.5),G(.5,-.2,1)]]),
 encounter('crosswind-flank',0,1,'ambush',2,'Встречный абордаж','Crosswind flank','Бойцы приходят с разных бортов. Не задерживайся у первого сигнала высадки.','Boarders arrive from opposite sides. Move away from the first boarding signal.',[
  [R(-.6,-.2),G(-.42,-.51),R(.6,.2,1.4)],
  [G(.48,.44),R(-.4,.5,.6),R(.35,-.54,1.3)],
  [R(0,-.65),G(-.54,.3,.5),G(.54,.3,1.2)]]),
 encounter('armour-and-rifles',0,2,'fortified',2,'Броня и стрелки','Armour and rifles','Панцирник отвлекает от стрелков. Разбей боковые ящики, чтобы открыть обход.','The sentry draws attention away from the gunners. Break the side crates to open a flank.',[
  [S(0,-.4),G(-.48,-.48),G(.48,-.48,.4)],
  [S(.45,.3),R(-.52,.25,.4),G(0,-.66,.8)],
  [G(-.55,0),S(0,.56,.5),G(.55,0,1)]]),
 encounter('charge-alley',0,3,'ambush',2,'Разбег','Charge alley','Таранщик разгоняется по проходу. Уйди за боковое укрытие, когда он выберет направление.','The charger rushes down the lane. Step behind side cover after it commits.',[
  [C(0,-.67),G(-.52,-.3,.4),R(.52,.3,1)],
  [C(0,.67),R(-.5,-.35,.6),G(.5,-.35,1.1)],
  [S(-.46,0),C(.46,-.4,.6),G(0,.62,1.2)]]),
 encounter('sightline-switch',0,4,'firing',2,'Смена позиции','Sightline switch','Снайпер держит дальний край. Укрывайся от прицельного выстрела и следи за боковым подкреплением.','A sharpshooter holds the far edge. Block its aimed shot and watch for flank reinforcements.',[
  [N(0,-.67),S(-.48,-.2),R(.55,.15,1.3)],
  [N(.54,.34),G(-.54,.34,.5),C(0,-.62,1.2)],
  [N(-.58,-.1),R(.44,-.48,.6),R(.44,.48,1.1)]]),
 encounter('grenade-shelters',1,6,'firing',2,'Ненадёжное укрытие','Unsafe shelter','Укрытия остановят пули, но не гранаты. Меняй сторону после броска.','Cover stops bullets, not grenades. Change sides after a throw.',[
  [B(-.5,-.44),G(.5,-.44),S(0,-.32,.7)],
  [B(.52,.32),C(-.52,-.2,.5),G(-.44,.44,1)],
  [B(0,-.65),G(-.58,.2,.5),G(.58,.2,1.1)]]),
 encounter('powder-pincer',1,6,'ambush',2,'Пороховые клещи','Powder pincer','Таранщики заходят с двух сторон. Пороховые бочки помогают остановить один фланг.','Chargers approach from two sides. Powder barrels can break one flank.',[
  [C(-.62,0),C(.62,0,.7),B(0,-.64,1.3)],
  [S(0,.58),B(-.48,-.42),G(.48,-.42,.8)],
  [C(0,-.64),B(.5,.38,.5),R(-.5,.38,1.1)]]),
 encounter('splinter-yard',1,7,'ambush',2,'Разбитый груз','Splinter yard','Ройники выпускают мелких бойцов после гибели. Оставь себе путь отхода между штабелями.','Splitters release small fighters on death. Keep an escape path between the stacks.',[
  [P(-.5,-.25),G(.5,-.4),R(.4,.48,.9)],
  [P(.5,.2),B(-.48,.38,.6),G(0,-.65,1.2)],
  [P(0,-.56),R(-.55,.2,.5),R(.55,.2,1)]]),
 encounter('field-workshop',1,8,'fortified',2,'Полевая мастерская','Field workshop','Механик лечит охрану за укрытием. Обойди стенку и доберись до него первым.','A mechanic heals the guards behind cover. Flank the wall and reach it first.',[
  [H(-.45,-.53),S(-.4,-.22),S(.4,-.32),G(.56,.18,.8)],
  [H(.52,.36),C(-.5,.3,.5),B(0,-.63,1)],
  [H(-.52,-.38),P(.45,-.35,.5),G(0,.63,1)]]),
 encounter('counter-battery',1,9,'firing',2,'Перекрёстный обстрел','Counter-battery','Снайпер и подрывник закрывают разные углы. Сначала освободи одну сторону палубы.','A sharpshooter and bomber cover different angles. Clear one side of the deck first.',[
  [N(-.54,-.38),B(.54,-.38),S(0,.55,.8)],
  [H(.54,.3),N(-.54,.3),C(0,-.64,1.1)],
  [B(-.48,.43),N(.48,.43,.5),P(0,-.6,1)]]),
 encounter('bastion-repair',1,10,'fortified',2,'Ремонт под огнём','Repairs under fire','Бастион прикрывает механика. Обойди броню, пока стрелки меняют позицию.','A bulwark shields its mechanic. Flank the armour while the gunners reposition.',[
  [W(0,-.35),H(0,-.68),G(-.57,-.15),G(.57,-.15,.7)],
  [W(-.5,.25),B(.5,.25,.4),C(0,-.64,1.2)],
  [H(-.5,-.4),W(.4,-.36),P(0,.6,.9)]]),
 encounter('lightning-docks',2,12,'firing',3,'Грозовой причал','Lightning docks','Молния вынуждает двигаться, а снайпер наказывает за открытый проход. Перемещайся от укрытия к укрытию.','Lightning forces movement while a sharpshooter covers the open lane. Move between shelters.',[
  [T(0,-.65),N(-.54,-.32),S(.5,.28),R(-.5,.3,1)],
  [T(.52,.3),B(-.52,.3),C(0,-.64,.8)],
  [N(.5,-.4),H(-.5,-.4),A(0,.6,1.3)]]),
 encounter('corsair-hunt',2,12,'ambush',3,'Охота корсаров','Corsair hunt','Корсары заходят следом за стрелками. Не отдавай весь путь отхода первой группе.','Corsairs arrive behind the gunners. Keep an escape route past the first group.',[
  [G(-.5,-.4),G(.5,-.4),A(-.5,.36,1.4),A(.5,.36,2)],
  [N(0,.66),A(-.56,-.1,.6),P(.5,-.35,1.3)],
  [H(.5,-.4),W(-.45,-.35),A(0,.6,1.5)]]),
 encounter('siege-triangle',2,12,'fortified',3,'Осадный треугольник','Siege triangle','Бастион, механик и подрывник поддерживают друг друга. Выбери цель и разомкни треугольник.','A bulwark, mechanic and bomber support one another. Pick a target and break the triangle.',[
  [W(0,-.3),H(-.48,-.45),B(.48,-.45),A(0,.61,1.5)],
  [B(-.55,.28),N(.55,.28),C(0,-.65,.7),R(-.4,-.44,1.4)],
  [W(.48,-.3),T(-.48,-.4),H(0,.62,1.2)]]),
 encounter('chain-reaction',2,12,'ambush',2,'Цепная реакция','Chain reaction','Взрыв расчистит рой, но оставит тебя без укрытия. Не стой между пороховыми бочками.','An explosion clears the swarm but removes cover. Avoid standing between powder barrels.',[
  [P(-.5,-.3),P(.5,-.3),B(0,-.65,.6),A(0,.6,1.5)],
  [T(0,.64),P(-.52,0,.5),W(.52,0,1),G(0,-.62,1.5)],
  [B(-.5,-.4),H(.5,-.4),P(0,.56,.8)]]),
 encounter('storm-infirmary',2,12,'fortified',3,'Лазарет под грозой','Storm infirmary','Механики поддерживают разные фланги. Сблизься с одним из них, не попав под молнию.','Mechanics support opposite flanks. Reach one without getting caught by lightning.',[
  [H(-.56,-.18),S(-.4,-.5),H(.56,-.18),W(.4,-.5),T(0,.6,1)],
  [A(-.54,.28),A(.54,.28,.7),N(0,-.65),B(0,.6,1.5)],
  [W(0,-.35),H(0,-.68),T(-.53,.3,.7),C(.53,.3,1.4)]]),
 encounter('admiralty-gauntlet',2,12,'firing',3,'Капитанский заслон','Admiralty gauntlet','Сначала огневая линия, затем фланговый натиск и тяжёлая охрана. Сохрани приказ для смены волны.','A firing line gives way to flank attacks, then heavy guards. Save your command for the wave change.',[
  [N(-.5,-.4),G(.5,-.4),B(0,.62),S(0,-.3,.7)],
  [A(-.6,0),C(.6,0,.6),P(0,-.6,1.1),G(0,.64,1.6)],
  [W(0,-.35),H(-.5,-.4),T(.5,-.4),A(0,.6,1.5)]])
];
export const encounterById=id=>ENCOUNTERS.find(e=>e.id===id)||null;
export const authoredEncounters=s=>(s.expedition?.contentVersion??0)>=4;
export function availableEncounters(s){
 const floor=s.expedition?.floor??0,chapter=Math.min(2,Math.floor(floor/6));
 return ENCOUNTERS.filter(e=>e.chapter===chapter&&e.minFloor<=floor);
}
export function encounterFor(s,deckIndex){
 if(!authoredEncounters(s)||!s.layout?.decks[deckIndex]||!['combat','rescue','elite','survival'].includes(s.layout.type))return null;
 const pool=availableEncounters(s),seed=s.expedition.history?.at(-1)?.seed??s.seed??0;
 // Consecutive decks traverse the unlocked catalogue before repeating. Mutable
 // combat RNG and room initialization do not participate in this choice.
 return pool[((seed>>>8)+deckIndex)%pool.length]||null;
}
export function encounterMirror(s,deckIndex){const seed=s.expedition.history?.at(-1)?.seed??s.seed??0;return ((seed>>>5)+deckIndex)%2?-1:1;}
export function encounterRounds(s,encounter){return s.layout.type==='survival'?3:s.layout.type==='elite'?Math.max(2,encounter.rounds):encounter.rounds;}
export function encounterFormation(s,deckIndex,waveIndex,plan){
 const encounter=encounterFor(s,deckIndex),d=s.layout.decks[deckIndex];if(!encounter||!d)return [];
 // Battlefield placement may rotate terrain to preserve bridges. Read that
 // deterministic selected orientation instead of rotating enemies independently.
 let turn=0;
 const anchor=(s.props||[]).find(p=>p.room===deckIndex&&p.id.startsWith(`prop-${deckIndex}-`));
 if(anchor&&plan){const index=Number(anchor.id.split('-').at(-1)),p=plan.props[index];if(p){let best=Infinity,x=p.x,z=p.z;for(let i=0;i<4;i++){const error=Math.hypot(anchor.x-d.x-x,anchor.z-d.z-z);if(error<best){best=error;turn=i;}[x,z]=[-z,x];}}}
 const mirror=encounterMirror(s,deckIndex);
 return encounter.waves[Math.min(2,waveIndex)].map((u,index)=>{
  let x=u.x*d.r*mirror,z=u.z*d.r;for(let i=0;i<turn;i++)[x,z]=[-z,x];
  let point={x:d.x+x,z:d.z+z};
  // Never warn directly under a captain who entered from an unexpected bridge.
  // The authored flank stays intact except for the individual unsafe arrival.
  if(Math.hypot(point.x-s.player.x,point.z-s.player.z)<2.5){const angle=Math.atan2(d.x-s.player.x,d.z-s.player.z)+(index%2?.3:-.3);point={x:d.x+Math.sin(angle)*d.r*.68,z:d.z+Math.cos(angle)*d.r*.68};}
  return {kind:u.kind,point,delay:(deckIndex===0?3:1.5)+u.delay};
 });
}
