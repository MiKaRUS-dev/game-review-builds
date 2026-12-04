import {hasRelic} from './relics.js';
import {heroStats} from './heroes.js';
import {equipmentEffects} from './equipment.js';
// One source for the quantities consumed by attacks and their upgrade previews.
export function spiritStats(s,role,level){
 const l=level,power=1+(l-1)*.36;
 const rows={
  guard:{damage:18*power*(l===5?1.3:1)*(hasRelic(s,'thornseed')?.8:1),cooldown:1.35-l*.04,radius:(102+l*9)*(hasRelic(s,'thornseed')?1.4:1),root:l>=3?2:0},
  salamander:{damage:33*(1+(l-1)*.4),cooldown:(2.15-l*.06)*(hasRelic(s,'ember')?1.25:1),radius:85+l*12,afterfire:l>=3?(l===5?52:29):0},
  fox:{damage:33*power,cooldown:Math.max(.5,1.25-l*.1),targets:l===5?3:l>=3?2:1,secondaryDamage:26*power},
  owl:{damage:30*power*(hasRelic(s,'prism')?.65:1),cooldown:1.5-l*.1,piercing:l>=3,beams:hasRelic(s,'prism')?2:1},
  hare:{damage:22*power*(hasRelic(s,'stormcoil')?.8:1),cooldown:1.7-l*.07,targets:(l===5?6:l>=3?4:2)+(hasRelic(s,'stormcoil')?2:0)},
  boar:{damage:34*power,cooldown:(2.15-l*.09)*(hasRelic(s,'stone')?1.3:1),width:(l===5?190:130)*(hasRelic(s,'stone')?1.5:1),knockback:l===5?95:50,root:l>=3?1.2:0},
  moth:{damage:20*power*(hasRelic(s,'lunarheart')?.75:1),cooldown:2.2-l*.07,radius:155+l*8,healing:(l===5?4:l>=3?2:1)*(hasRelic(s,'lunarheart')?1.75:1)},
  serpent:{damage:11*power*(hasRelic(s,'venomvial')?.6:1),cooldown:1.8-l*.06,radius:l>=3?105:60,poisonDamage:(l===5?13:9)*power,poisonDuration:(l===5?6:4)*(hasRelic(s,'venomvial')?2:1)}
 };
 return rows[role];
}
export function damageMultiplier(s,source,target={}){
 const gear=equipmentEffects(s),hero=heroStats(s);
 let multiplier=(1+s.bonuses.damage)*(1+(hero.damage||0))*(1+(gear.damage||0));
 if(target.elite||target.kind==='boss')multiplier*=1+(gear.eliteDamage||0);
 if(target.mark>0)multiplier*=1+(hero.markedDamage||0)+(gear.markedDamage||0);
 if(target.slow>0||target.root>0)multiplier*=1+gear.rootDamage;
 if(target.kind==='boss'&&['hare','boar','moth','serpent','poison'].includes(source))multiplier*=1.25;
 if(source==='salamander'&&(target.slow>0||target.root>0))multiplier*=1.6;
 if(source==='fox'&&hasRelic(s,'fang'))multiplier*=target.mark>0?1.4:.75;
 if(source==='fox'&&target.mark>0)multiplier*=1.7;
 return multiplier;
}
export const statValue=(value,unit='')=>`${Number(value.toFixed(2)).toLocaleString('ru-RU',{maximumFractionDigits:2})}${unit?' '+unit:''}`;
export function spiritPreview(s,role,beforeLevel,afterLevel,cooldown){
 const before=beforeLevel?spiritStats(s,role,beforeLevel):null,after=spiritStats(s,role,afterLevel),stats=[];
 const add=(label,key,unit='',factor=1)=>stats.push({label,before:before?statValue(before[key]*factor,unit):'—',after:statValue(after[key]*factor,unit)});
 add(role==='owl'?'Урон одного луча':role==='serpent'?'Урон попадания':'Урон удара','damage','',damageMultiplier(s,role,role==='owl'?{mark:1}:role==='guard'?{slow:1}:{}));
 add('Перезарядка','cooldown','с',cooldown);
 if('radius'in after)add('Радиус','radius');
 if('targets'in after)add('Целей','targets');
 if('beams'in after)add('Лучей','beams');
 if(role==='fox'&&afterLevel>=3)stats.push({label:'Дополнительный укус',before:before&&beforeLevel>=3?statValue(before.secondaryDamage*damageMultiplier(s,role)):'—',after:statValue(after.secondaryDamage*damageMultiplier(s,role))});
 if('root'in after)add('Обездвиживание','root','с');
 if('width'in after)add('Ширина тарана','width');
 if('healing'in after)add('Лечение за импульс','healing','ОЗ',1+equipmentEffects(s).healing);
 if('poisonDamage'in after){stats.push({label:'Урон яда в секунду',before:before?statValue(before.poisonDamage*damageMultiplier(s,'poison')):'—',after:statValue(after.poisonDamage*damageMultiplier(s,'poison'))});add('Длительность яда','poisonDuration','с');}
 if('afterfire'in after)add('Повторный взрыв','afterfire','',damageMultiplier(s,'salamander'));
 if(role==='hare')stats.push({label:'Последний удар цепи',before:before?statValue(before.damage*(beforeLevel===5?1.5:1)*damageMultiplier(s,role)):'—',after:statValue(after.damage*(afterLevel===5?1.5:1)*damageMultiplier(s,role))});
 if(role==='owl')stats.push({label:'Пробивание',before:before?(before.piercing?'Все цели':'Первая цель'):'—',after:after.piercing?'Все цели':'Первая цель'});
 if(role==='fox')stats.push({label:'Урон по метке',before:before?statValue(before.damage*damageMultiplier(s,role,{mark:1})):'—',after:statValue(after.damage*damageMultiplier(s,role,{mark:1}))});
 if(role==='salamander')stats.push({label:'По замедленной цели',before:before?statValue(before.damage*damageMultiplier(s,role,{slow:1})):'—',after:statValue(after.damage*damageMultiplier(s,role,{slow:1}))});
 if(role==='owl'&&afterLevel===5)stats.push({label:'По главной цели с меткой',before:before?statValue(before.damage*(beforeLevel===5?1.5:1)*damageMultiplier(s,role,{mark:1})):'—',after:statValue(after.damage*1.5*damageMultiplier(s,role,{mark:1}))});
 return {stats:stats.filter(row=>!(/^0(?: |$)/.test(row.after)&&(row.before==='—'||/^0(?: |$)/.test(row.before)))),statsNote:'Постоянные бонусы учтены. Перезарядка без временного ускорения.'};
}
