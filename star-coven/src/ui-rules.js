import {BY_FAMILIAR} from './data.js';
// Presentation facts are derived from the actual squad, never a random icon index.
export const UPGRADE_GLYPHS={power:'⚔',haste:'»',reach:'↗',vigor:'♥',stride:'➤',magnet:'✧',burn:'♨',chill:'❄',chain:'ϟ',ward:'⬡',mend:'✚',area:'◎',echo:'↻',thorns:'✹',dash:'☄',blink:'↝',rally:'♬',crit:'✦',study:'✎',siphon:'♥',stagger:'◆',alchemy:'✺',reserve:'⬡',resolve:'✦'};
export function synergy(s,id,lang='ru') {
 const ru=lang==='ru',elements=new Set(s.squad.map(f=>BY_FAMILIAR[f.kind].element)),has=id=>s.squad.some(f=>f.kind===id);
 let active=true,condition='';
 if(id==='coil'||id==='chain'){active=has('ray');condition=ru?'Нужен Грозовой скат.':'Requires the Storm ray.';}
 if(id==='crown'||id==='burn'){active=elements.has('fire')||s.hero==='cinder'||s.bonuses.dashFire;condition=ru?'Нужны огненные атаки.':'Requires fire attacks.';}
 if(id==='prism'){active=elements.has('frost')&&elements.has('stone');condition=ru?'Нужны морозные и каменные атаки.':'Requires frost and stone attacks.';}
 if(id==='chill'){active=elements.has('frost');condition=ru?'Нужны морозные атаки.':'Requires frost attacks.';}
 if(id==='mask'){active=elements.has('moon');condition=ru?'Нужны лунные атаки.':'Requires moon attacks.';}
 if(id==='book'){active=elements.has('void')||s.squad.some(f=>f.kind==='moth'&&f.evolution===0);condition=ru?'Нужны атаки пустоты или эволюция «Затмение».':'Requires void attacks or the Eclipse evolution.';}
 if(id==='ward'){active=has('tortoise')||s.hero==='aegis'||s.bonuses.reserve;condition=ru?'Нужен источник щита.':'Requires a source of shields.';}
 if(id==='stagger'){active=elements.has('stone');condition=ru?'Нужны каменные атаки.':'Requires stone attacks.';}
 if(!condition)return null;
 return {active:!!active,text:active?(ru?'Работает с текущим отрядом.':'Works with your current squad.'):(ru?'Пока не действует. ':'Not active yet. ')+condition+(ru?' Можно взять на будущее.':' You can take it for a future build.')};
}
export function encounterGoal(e,lang='ru'){
 const ru=lang==='ru',duration=e.duration;
 const extra={beacons:ru?'заряди все 3 печати':'charge all 3 seals',escort:ru?'доведи светляка до выхода':'escort the guiding light to the exit',elite:ru?'победи всех 3 отмеченных врагов':'defeat all 3 marked enemies',nests:ru?'уничтожь все 3 отмеченных гнезда':'destroy all 3 marked nests'}[e.mode];
 return extra?(ru?`Продержись не менее ${duration} с и ${extra}.`:`Survive at least ${duration} seconds and ${extra}.`):(ru?`Выживи ${duration} с.`:`Survive ${duration} seconds.`);
}
export function boonTotal(id,rank,lang='ru'){
 if(id==='magnet')return rank?`+${formatNumber(rank*20/90*100,lang,1)}%`:'0%';
 const values={health:[10,''],power:[5,'%'],choice:[1,''],haste:[4,'%'],stride:[4,'%'],magnet:[20,'%'],study:[5,'%'],ward:[10,'%'],reach:[5,'%'],area:[5,'%'],dash:[5,'%'],rally:[5,'%'],reaction:[10,'%']};
 const [n,unit]=values[id];return `${rank===0?'':['dash','rally'].includes(id)?'−':'+'}${formatNumber(n*rank,lang)}${unit}`;
}

// Display rounding never changes combat values or save data.
export function formatNumber(value,lang='ru',digits=2){return new Intl.NumberFormat(lang==='ru'?'ru-RU':'en-US',{maximumFractionDigits:digits}).format(value);}
