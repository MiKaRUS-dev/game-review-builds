import {encounterFor,encounterMirror,authoredEncounters} from './encounters.js';
// Authoring data uses deck-relative coordinates: x/z are fractions of its radius.
// Footprints stay in world metres so cover remains readable on small decks.
// No random calls or runtime objects: a plan can be edited, previewed and JSON-exported.
export const ROOM_PLANS={
 ambush:[
  {id:'cargo-crossing',name:{ru:'Грузовой проход',en:'Cargo crossing'},hint:{ru:'Разбей ящики, чтобы открыть дополнительный проход.',en:'Break crates to open another way through.'},props:[
   {kind:'crate',x:-.5,z:.32},{kind:'crate',x:-.5,z:-.18},{kind:'barrel',x:.54,z:.34},{kind:'explosive',x:.48,z:-.36}]},
  {id:'boarding-stores',name:{ru:'Абордажные припасы',en:'Boarding stores'},hint:{ru:'Держи дистанцию от пороховых бочек: взрыв задевает весь отряд.',en:'Keep clear of powder barrels: blasts can hurt your crew.'},props:[
   {kind:'wall',x:-.5,z:-.32,width:.65,depth:1.8},{kind:'crate',x:.5,z:.3},{kind:'barrel',x:-.48,z:.34},{kind:'explosive',x:.54,z:-.32}]}
 ],
 firing:[
  {id:'powder-broadside',name:{ru:'Пороховой борт',en:'Powder broadside'},hint:{ru:'Укрытия задерживают пули. Обойди сбоку или взорви бочку рядом с врагами.',en:'Cover stops bullets. Flank it or detonate a barrel beside enemies.'},props:[
   {kind:'wall',x:-.5,z:.3,width:1.9,depth:.65},{kind:'wall',x:.5,z:-.3,width:1.9,depth:.65},{kind:'explosive',x:-.52,z:-.36},{kind:'crate',x:.54,z:.36}]},
  {id:'split-battery',name:{ru:'Раздельная батарея',en:'Split battery'},hint:{ru:'Стреляй из-за края укрытия и меняй позицию между очередями.',en:'Fire around the edge of cover and move between bursts.'},props:[
   {kind:'wall',x:-.53,z:-.26,width:.65,depth:1.9},{kind:'wall',x:.53,z:.26,width:.65,depth:1.9},{kind:'explosive',x:.5,z:-.4},{kind:'barrel',x:-.5,z:.4}]}
 ],
 fortified:[
  {id:'armoured-stores',name:{ru:'Бронированный склад',en:'Armoured stores'},hint:{ru:'Стальные укрытия не разрушаются. Ищи свободный угол для выстрела.',en:'Steel cover cannot be destroyed. Find an open firing angle.'},props:[
   {kind:'wall',x:-.5,z:.34,width:1.8,depth:.7},{kind:'wall',x:.5,z:.34,width:1.8,depth:.7},{kind:'crate',x:-.52,z:-.34},{kind:'explosive',x:.52,z:-.34}]},
  {id:'staggered-bulwarks',name:{ru:'Смещённые укрытия',en:'Staggered bulwarks'},hint:{ru:'Обходи укрытия по очереди: они защищают и тебя, и противников.',en:'Advance around cover in stages: it protects enemies as well as you.'},props:[
   {kind:'wall',x:-.53,z:.22,width:.7,depth:2},{kind:'wall',x:.5,z:-.34,width:1.9,depth:.7},{kind:'crate',x:.5,z:.34},{kind:'barrel',x:-.5,z:-.4}]}
 ]
};
// Eighteen independent combat footprints; these are authored arrangements,
// not mirrored copies counted as new content. Legacy ROOM_PLANS stays intact.
const wall=(x,z,width=1.8,depth=.65)=>({kind:'wall',x,z,width,depth});
const crate=(x,z)=>({kind:'crate',x,z}),barrel=(x,z)=>({kind:'barrel',x,z}),powder=(x,z)=>({kind:'explosive',x,z});
export const ENCOUNTER_PLANS={
 'boarding-drill':[wall(-.48,.22,1.5,.65),crate(.47,.26),crate(.47,-.26),barrel(-.47,-.35)],
 'powder-lesson':[wall(-.43,-.18),wall(.43,-.18),powder(-.43,-.46),crate(.44,.36)],
 'crosswind-flank':[wall(-.42,-.3,.65,1.7),wall(.42,.3,.65,1.7),crate(-.5,.35),powder(.5,-.35)],
 'armour-and-rifles':[wall(-.45,-.26),wall(.45,-.26),crate(-.5,.24),crate(.5,.24),powder(.43,-.5)],
 'charge-alley':[wall(-.36,-.28,.65,2.1),wall(.36,.28,.65,2.1),powder(-.52,.35),barrel(.52,-.35)],
 'sightline-switch':[wall(-.4,.22,1.65,.65),wall(.4,-.28,.65,1.65),crate(-.5,-.4),powder(.5,.4),crate(.25,.5)],
 'grenade-shelters':[wall(-.4,-.24,1.5,.7),wall(.44,.3,1.5,.7),crate(-.5,.36),powder(.48,-.44),barrel(-.25,-.52)],
 'powder-pincer':[powder(-.53,.25),powder(.53,-.25),wall(-.32,-.44,.65,1.7),wall(.32,.44,.65,1.7),crate(-.52,-.2),crate(.52,.2)],
 'splinter-yard':[crate(-.48,-.2),crate(-.48,.2),crate(.48,-.2),crate(.48,.2),wall(-.32,-.5,1.4,.65),powder(.32,.5)],
 'field-workshop':[wall(-.38,-.26,1.9,.7),wall(.38,-.26,1.9,.7),wall(-.51,.22,.65,1.5),crate(.51,.22),powder(.46,.46)],
 'counter-battery':[wall(-.3,-.48,.65,1.6),wall(.3,-.48,.65,1.6),wall(-.44,.34,1.6,.65),powder(.5,.34),crate(.46,-.18)],
 'bastion-repair':[wall(-.35,-.38,.65,2.2),wall(.35,-.38,.65,2.2),powder(-.52,.35),crate(.52,.35),barrel(.26,.52)],
 'lightning-docks':[wall(-.42,-.3,1.5,.65),wall(.42,.3,1.5,.65),wall(-.42,.3,.65,1.5),crate(.42,-.3),powder(.28,-.53)],
 'corsair-hunt':[wall(-.5,-.2,.65,1.8),wall(.5,-.2,.65,1.8),crate(-.35,.46),crate(.35,.46),powder(-.35,-.46)],
 'siege-triangle':[wall(-.5,-.3,1.4,.7),wall(.5,-.3,1.4,.7),wall(-.3,.46,.65,1.3),powder(.47,.35),crate(.25,-.52),barrel(-.52,.3)],
 'chain-reaction':[powder(-.42,-.3),powder(.42,-.3),powder(-.42,.3),wall(.42,.3,1.4,.65),crate(-.24,-.52),crate(.24,.52)],
 'storm-infirmary':[wall(-.42,-.32,.65,1.8),wall(.42,-.32,.65,1.8),wall(-.42,.32,1.5,.65),wall(.42,.32,1.5,.65),powder(.24,-.54)],
 'admiralty-gauntlet':[wall(-.48,-.2,1.7,.65),wall(.48,.2,1.7,.65),wall(-.28,.5,.65,1.4),powder(.28,-.5),crate(-.5,.32),crate(.5,-.32)]
};
const arrival={id:'arrival-stores',name:{ru:'Посадочная палуба',en:'Arrival deck'},hint:{ru:'Осмотрись и выбери следующую палубу.',en:'Look around and choose the next deck.'},props:[{kind:'crate',x:-.54,z:.32},{kind:'barrel',x:.54,z:-.32}]};
const anchorage={...arrival,id:'anchorage-stores',name:{ru:'Запасы на причале',en:'Dockside stores'},hint:{ru:'Припасы можно разбить и забрать находки.',en:'Break supply containers to collect their contents.'}};
const variants=Object.keys(ROOM_PLANS),peaceful=new Set(['shop','rest','event','treasure']);
const hash=value=>{let n=2166136261;for(const c of String(value)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;};

export function roomPlanFor(s,deckIndex){
 const deck=s.layout?.decks[deckIndex];if(!deck)return null;
 const expedition=s.expedition,seed=expedition?.history?.at(-1)?.seed??s.seed??0,type=s.layout.type;
 const room=expedition?.rooms?.list.find(r=>r.deck===deckIndex),entryAmbush=(expedition?.floor??0)>0&&type!=='survival'&&((seed>>>4)%13===0);
 const safe=room?.safe??(deckIndex===0&&!entryAmbush&&['combat','rescue','elite'].includes(type));
 const encounter=encounterFor(s,deckIndex);
 if(authoredEncounters(s)&&encounter&&!safe&&!peaceful.has(type)){
  const mirror=encounterMirror(s,deckIndex);
  return {id:encounter.id,authored:!!s.layout.key?.includes(':plans32'),variant:encounter.variant,name:{...encounter.name},hint:{...encounter.hint},props:ENCOUNTER_PLANS[encounter.id].map(p=>({...p,x:p.x*deck.r*mirror,z:p.z*deck.r,width:p.width??.85,depth:p.depth??.85}))};
 }
 const variant=(authoredEncounters(s)&&encounter?encounter.variant:room?.variant)??(deckIndex===0&&expedition?.floor===0?'ambush':variants[((seed>>>8)+deckIndex)%variants.length]);
 const choice=hash(`${seed}:${deckIndex}:${variant}`),source=safe?arrival:peaceful.has(type)?anchorage:ROOM_PLANS[variant][choice%ROOM_PLANS[variant].length],mirror=(choice>>>8)%2?-1:1;
 return {id:source.id,authored:!!s.layout.key?.includes(':plans32'),variant:safe?'safe':peaceful.has(type)?'peaceful':variant,name:{...source.name},hint:{...source.hint},props:source.props.map(p=>({...p,x:p.x*deck.r*mirror,z:p.z*deck.r,width:p.width??.85,depth:p.depth??.85}))};
}
