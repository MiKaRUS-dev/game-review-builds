export const RELICS={
 prism:{id:'prism',name:'Сумеречная призма',role:'owl',icon:0,desc:'Сумерница выпускает два расходящихся луча. Каждый наносит 65% обычного урона.'},
 ember:{id:'ember',name:'Неугасимый уголь',role:'salamander',icon:1,desc:'Взрыв Уголька оставляет пламя на 3 с: 12 урона в секунду. Перезарядка атаки на 25% дольше.'},
 thornseed:{id:'thornseed',name:'Терновое семя',role:'guard',icon:2,desc:'Радиус удара Корневика +40%. Урон удара −20%.'},
 fang:{id:'fang',name:'Лунный клык',role:'fox',icon:3,desc:'Урон Белолиса по отмеченным врагам +40%. По врагам без метки −25%.'},
 stormcoil:{id:'stormcoil',name:'Грозовая спираль',role:'hare',icon:4,desc:'Молния Грозового зайца поражает ещё 2 цели. Урон каждого удара −20%.'},
 stone:{id:'stone',name:'Сердце горы',role:'boar',icon:5,desc:'Ширина тарана Камнеклыка +50%. Перезарядка атаки на 30% дольше.'},
 lunarheart:{id:'lunarheart',name:'Лунный янтарь',role:'moth',icon:6,desc:'Лечение обычного импульса Лунной моли +75%. Урон импульса −25%.'},
 venomvial:{id:'venomvial',name:'Сосуд нектара',role:'serpent',icon:7,desc:'Отравление Малахита действует вдвое дольше. Прямой урон атаки −40%.'}
};
export const EVOLUTIONS={
 owl:{id:'owl',name:'Полночное созвездие',relic:'prism',desc:'Атака дополнительно выпускает поперечную волну через главную цель: 45% урона и метки.'},
 salamander:{id:'salamander',name:'Фениксово пламя',relic:'ember',desc:'Каждый взрыв создаёт огненный круг на 4 с: 18 урона в секунду и замедление.'},
 guard:{id:'guard',name:'Сердце древолеса',relic:'thornseed',desc:'После удара щитом корни расходятся от призывателя, обездвиживая и помечая врагов на 3 с.'},
 fox:{id:'fox',name:'Призрачная охота',relic:'fang',desc:'После укуса тень прыгает к ещё двум врагам в радиусе 230 и помечает их перед атакой.'},
 hare:{id:'hare',name:'Грозовой венец',relic:'stormcoil',desc:'Цепь молний завершается разрядом вокруг призывателя: урон и оглушение на 0,8 с.'},
 boar:{id:'boar',name:'Обвал',relic:'stone',desc:'Таран оставляет каменную волну на 3 с: 14 урона в секунду и замедление.'},
 moth:{id:'moth',name:'Лунное возрождение',relic:'lunarheart',desc:'Каждый третий импульс дополнительно восстанавливает 8 ОЗ и отбрасывает ближайших врагов.'},
 serpent:{id:'serpent',name:'Изумрудная чума',relic:'venomvial',desc:'Погибший отравленный враг заражает соседей в радиусе 130 на 6 с.'}
};
export const hasRelic=(s,id)=>Object.hasOwn(RELICS,id)&&(s.relics||[]).includes(id);
export const evolved=(s,role)=>Object.hasOwn(EVOLUTIONS,role)&&(s.evolutions||[]).includes(role);
export function evolutionStatus(s,role){const e=Object.hasOwn(EVOLUTIONS,role)?EVOLUTIONS[role]:null,a=s.allies.find(a=>a.role===role);return {role,relic:e?.relic,level:a?.level||0,hasRelic:!!e&&hasRelic(s,e.relic),evolved:evolved(s,role),ready:!!e&&a?.level===5&&hasRelic(s,e.relic)&&!evolved(s,role)};}
export function eligibleEvolutions(s){return Object.keys(EVOLUTIONS).filter(role=>evolutionStatus(s,role).ready);}
export function milestoneStatus(s,allyOrRole){const a=typeof allyOrRole==='string'?s.allies.find(a=>a.role===allyOrRole):allyOrRole;if(!a)return null;const next=a.level+1,joined=a.joinedAt??s.recruitments?.find(r=>r.role===a.role)?.time??0,gate=next===3?[75,30]:next===4?[150,45]:next===5?[240,75]:[0,0],availableAt=Math.max(gate[0],joined+gate[1]);return {level:a.level,next,availableAt,remaining:Math.max(0,availableAt-s.t),ready:next<=5&&s.t>=availableAt,maxed:a.level>=5};}
