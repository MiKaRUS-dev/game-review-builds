export const EQUIPMENT={
 thorn_wand:{id:'thorn_wand',name:'Терновый жезл',kind:'weapon',icon:0,description:'Пробивает врагов перед героем и ненадолго обездвиживает их. Помогает огненным атакам.',levels:['16 урона, дальность луча 340, обездвиживание на 0,5 с. Перезарядка 1,6 с.','22 урона, дальность луча 380, обездвиживание на 0,7 с. Перезарядка 1,4 с.','28 урона, дальность луча 420, обездвиживание на 0,9 с. Перезарядка 1,2 с.'],unlock:{kind:'journeys',value:1}},
 ember_censer:{id:'ember_censer',name:'Кадило углей',kind:'weapon',icon:1,description:'Поджигает область вокруг ближайшего врага. По замедленным и обездвиженным целям наносит на 40% больше урона.',levels:['20 урона в радиусе 70. Перезарядка 2,6 с.','28 урона в радиусе 90. Перезарядка 2,3 с.','36 урона в радиусе 110. Перезарядка 2 с.'],unlock:{kind:'kills',value:300}},
 moon_blade:{id:'moon_blade',name:'Лунный клинок',kind:'weapon',icon:2,description:'Поражает ближайших врагов и оставляет метки для Белолиса. По уже отмеченным целям урон +40%.',levels:['18 урона одной цели, метка на 3 с. Перезарядка 2 с.','25 урона двум целям, метка на 3 с. Перезарядка 1,8 с.','32 урона трём целям, метка на 3 с. Перезарядка 1,6 с.'],unlock:{kind:'survival',value:180}},
 storm_bell:{id:'storm_bell',name:'Грозовой колокол',kind:'weapon',icon:3,description:'Цепной разряд перескакивает между соседними врагами и замедляет их, усиливая огненные атаки.',levels:['10 урона по 3 целям, замедление на 0,7 с. Перезарядка 2,5 с.','14 урона по 4 целям, замедление на 0,9 с. Перезарядка 2,2 с.','18 урона по 5 целям, замедление на 1,1 с. Перезарядка 1,9 с.'],unlock:{kind:'journeys',value:2}},
 moss_cloak:{id:'moss_cloak',name:'Моховой плащ',kind:'item',icon:4,description:'Снижает урон от всех вражеских атак.',levels:['Получаемый урон −10%.','Получаемый урон −17%.','Получаемый урон −24%.'],unlock:{kind:'journeys',value:1}},
 amber_lens:{id:'amber_lens',name:'Янтарная линза',kind:'item',icon:5,description:'Увеличивает опыт от искр и радиус их сбора.',levels:['Опыт от искр +10%. Радиус сбора +20.','Опыт от искр +18%. Радиус сбора +35.','Опыт от искр +26%. Радиус сбора +50.'],unlock:{kind:'kills',value:150}},
 wind_boots:{id:'wind_boots',name:'Сапоги ветра',kind:'item',icon:6,description:'Повышают скорость передвижения героя.',levels:['Скорость передвижения +8%.','Скорость передвижения +14%.','Скорость передвижения +20%.'],unlock:{kind:'survival',value:60}},
 moon_dew:{id:'moon_dew',name:'Лунная роса',kind:'item',icon:7,description:'Постепенно восстанавливает ОЗ и усиливает лечение от духов и оружия.',levels:['Восстановление 0,2 ОЗ/с. Лечение от духов и оружия +10%.','Восстановление 0,35 ОЗ/с. Лечение от духов и оружия +20%.','Восстановление 0,5 ОЗ/с. Лечение от духов и оружия +30%.'],unlock:{kind:'journeys',value:3}},
 root_charm:{id:'root_charm',name:'Корневой талисман',kind:'item',icon:8,description:'Усиливает весь урон по замедленным и обездвиженным врагам.',levels:['Урон по замедленным и обездвиженным врагам +15%.','Урон по замедленным и обездвиженным врагам +25%.','Урон по замедленным и обездвиженным врагам +35%.'],unlock:{kind:'kills',value:750}},
 echo_charm:{id:'echo_charm',name:'Амулет эха',kind:'item',icon:9,description:'Уменьшает перезарядку атак духов, оружия, рывка и навыка героя.',levels:['Перезарядка −6%.','Перезарядка −10%.','Перезарядка −14%.'],unlock:{kind:'wins',value:1}}
};

const additions=[
 ['dawn_lantern','Фонарь рассвета','weapon','Вспышка вокруг героя наносит урон и отмечает врагов на 3 с. Восстанавливает ОЗ только при попадании.', ['12 урона, радиус 150, лечение 1,5 ОЗ. Перезарядка 3 с.','17 урона, радиус 175, лечение 2 ОЗ. Перезарядка 2,7 с.','22 урона, радиус 200, лечение 2,5 ОЗ. Перезарядка 2,4 с.']],
 ['frost_bow','Лук инея','weapon','Длинная ледяная стрела пробивает всех врагов на линии и замедляет обычных врагов. Боссы невосприимчивы к замедлению.', ['24 урона, дальность 500, замедление на 1,2 с. Перезарядка 2,4 с.','34 урона, дальность 550, замедление на 1,6 с. Перезарядка 2,1 с.','44 урона, дальность 600, замедление на 2 с. Перезарядка 1,8 с.']],
 ['venom_sickle','Серп гадюки','weapon','Широкий взмах перед героем ранит и отравляет врагов. Яд обновляется, но не складывается сам с собой.', ['10 урона, яд 8 урона/с на 4 с, дальность 135. Перезарядка 2,2 с.','15 урона, яд 12 урона/с на 4 с, дальность 155. Перезарядка 2 с.','20 урона, яд 16 урона/с на 4 с, дальность 175. Перезарядка 1,8 с.']],
 ['sunseed_staff','Посох солнцецвета','weapon','Создаёт три вспышки с интервалом 0,35 с в месте, где стоял ближайший враг. Каждая следующая вспышка шире предыдущей.', ['3 × 12 урона, радиус 55–85. Перезарядка 3,6 с.','3 × 17 урона, радиус 70–100. Перезарядка 3,3 с.','3 × 22 урона, радиус 85–115. Перезарядка 3 с.']],
 ['heartwood_talisman','Сердце древня','item','Увеличивает максимальное ОЗ и сразу восстанавливает столько же ОЗ, сколько добавил новый уровень.', ['Максимальное ОЗ +12.','Максимальное ОЗ +22.','Максимальное ОЗ +34.']],
 ['sunstone','Солнечный камень','item','Усиливает урон духов, оружия и навыка героя.', ['Весь урон +8%.','Весь урон +14%.','Весь урон +20%.']],
 ['hourglass','Песочные часы росы','item','Уменьшают перезарядку активного навыка героя. Сочетаются с общим сокращением перезарядки.', ['Перезарядка навыка −12%.','Перезарядка навыка −20%.','Перезарядка навыка −28%.']],
 ['hunters_clasp','Застёжка охотника','item','Усиливает весь урон по элитным врагам и боссу.', ['Урон по элитным врагам и боссу +16%.','Урон по элитным врагам и боссу +28%.','Урон по элитным врагам и боссу +40%.']],
 ['thorn_mirror','Терновое зеркало','item','При потере ОЗ выпускает кольцо терний в радиусе 135. Не срабатывает от удара, полностью поглощённого щитом.', ['Ответный удар: 14 урона.','Ответный удар: 22 урона.','Ответный удар: 30 урона.']],
 ['spring_seed','Семя весны','item','Восстанавливает ОЗ, пока здоровье ниже половины максимума. Дополняет обычную регенерацию.', ['Восстановление 0,6 ОЗ/с при ОЗ ниже 50%.','Восстановление 1 ОЗ/с при ОЗ ниже 50%.','Восстановление 1,4 ОЗ/с при ОЗ ниже 50%.']]
];
for(const [index,[id,name,kind,description,levels]] of additions.entries())EQUIPMENT[id]={id,name,kind,description,levels,icon:10+index};

// Combat, catalogue text and upgrade comparisons read the same rank values.
export const GEAR_STATS=Object.freeze({
 thorn_wand:{damage:[16,22,28],range:[340,380,420],root:[.5,.7,.9],cooldown:[1.6,1.4,1.2]},
 ember_censer:{damage:[20,28,36],radius:[70,90,110],cooldown:[2.6,2.3,2]},
 moon_blade:{damage:[18,25,32],targets:[1,2,3],mark:[3,3,3],cooldown:[2,1.8,1.6]},
 storm_bell:{damage:[10,14,18],targets:[3,4,5],slow:[.7,.9,1.1],cooldown:[2.5,2.2,1.9]},
 dawn_lantern:{damage:[12,17,22],radius:[150,175,200],healing:[1.5,2,2.5],mark:[3,3,3],cooldown:[3,2.7,2.4]},
 frost_bow:{damage:[24,34,44],range:[500,550,600],slow:[1.2,1.6,2],cooldown:[2.4,2.1,1.8]},
 venom_sickle:{damage:[10,15,20],poison:[8,12,16],poisonDuration:[4,4,4],range:[135,155,175],cooldown:[2.2,2,1.8]},
 sunseed_staff:{damage:[12,17,22],pulses:[3,3,3],radius:[55,70,85],cooldown:[3.6,3.3,3]},
 moss_cloak:{armor:[.1,.17,.24]},amber_lens:{xp:[.1,.18,.26],magnet:[20,35,50]},wind_boots:{speed:[.08,.14,.2]},
 moon_dew:{regen:[.2,.35,.5],healingBonus:[.1,.2,.3]},root_charm:{rootDamage:[.15,.25,.35]},echo_charm:{cooldownBonus:[.06,.1,.14]},
 heartwood_talisman:{health:[12,22,34]},sunstone:{damageBonus:[.08,.14,.2]},hourglass:{skillCooldown:[.12,.20,.28]},
 hunters_clasp:{eliteDamage:[.16,.28,.4]},thorn_mirror:{retaliation:[14,22,30]},spring_seed:{lowHealthRegen:[.6,1,1.4]}
});
export const gearLevel=(s,id)=>[...(s.weapons||[]),...(s.items||[])].find(g=>g.id===id)?.level||0;
export function gearStats(id,level){return Object.fromEntries(Object.entries(GEAR_STATS[id]||{}).map(([key,values])=>[key,values[level-1]||0]));}
export function equipmentEffects(s){const out={armor:0,xp:0,magnet:0,speed:0,regen:0,healing:0,rootDamage:0,cooldown:0,health:0,damage:0,skillCooldown:0,eliteDamage:0,retaliation:0,lowHealthRegen:0};for(const g of s.items||[])for(const [key,value] of Object.entries(gearStats(g.id,g.level))){const target={healingBonus:'healing',cooldownBonus:'cooldown',damageBonus:'damage'}[key]||key;if(Object.hasOwn(out,target))out[target]+=value;}return out;}
export function equipmentStatus(s){return {weapons:{used:(s.weapons||[]).length,capacity:2},items:{used:(s.items||[]).length,capacity:3}};}
const statLabels={damage:'Урон',range:'Дальность',radius:'Радиус',root:'Обездвиживание',cooldown:'Перезарядка',targets:'Целей',mark:'Длительность метки',slow:'Замедление',healing:'Лечение при попадании',poison:'Яд в секунду',poisonDuration:'Длительность яда',pulses:'Вспышек',armor:'Получаемый урон',xp:'Опыт от искр',magnet:'Радиус сбора',speed:'Скорость передвижения',regen:'Восстановление ОЗ',healingBonus:'Лечение от духов и оружия',rootDamage:'Урон по замедленным и скованным',cooldownBonus:'Общая перезарядка',health:'Бонус максимального ОЗ',damageBonus:'Весь урон',skillCooldown:'Перезарядка навыка',eliteDamage:'Урон по элите и боссу',retaliation:'Ответный удар',lowHealthRegen:'Регенерация при ОЗ < 50%'};
const percent=new Set(['armor','xp','speed','healingBonus','rootDamage','cooldownBonus','damageBonus','skillCooldown','eliteDamage']);
const seconds=new Set(['root','cooldown','mark','slow','poisonDuration']);
const fmt=value=>String(Number(value.toFixed(2))).replace('.',',');
export function equipmentChoice(s,id,context={}){
 const e=Object.hasOwn(EQUIPMENT,id)?EQUIPMENT[id]:null,level=gearLevel(s,id);if(!e)return null;
 const before=gearStats(id,level),after=gearStats(id,Math.min(3,level+1));
 const format=(key,value)=>{if(percent.has(key))return `${['armor','cooldownBonus','skillCooldown'].includes(key)?'−':'+'}${fmt(value*100)}%`;if(['damage','poison','retaliation'].includes(key))value*=context.damageMultiplier??1;if(key==='cooldown')value*=context.cooldownFactor??1;if(key==='healing')value*=context.healingMultiplier??1;return `${fmt(value)}${seconds.has(key)?' с':['regen','lowHealthRegen'].includes(key)?' ОЗ/с':key==='healing'?' ОЗ':''}`;};
 const stats=Object.entries(after).map(([key,value])=>({label:id==='sunseed_staff'&&key==='damage'?'Урон одной вспышки':id==='sunseed_staff'&&key==='radius'?'Радиус первой вспышки':statLabels[key]||key,before:level?format(key,before[key]):'—',after:format(key,value)}));
 return {id:`gear:${id}`,kind:e.kind,name:e.name,tag:`${e.kind==='weapon'?'Оружие':'Предмет'} · уровень ${Math.min(3,level+1)} / 3`,desc:e.description,icon:e.icon,gearId:id,stats,statsNote:e.kind==='weapon'?'Урон без условных бонусов. Перезарядка с текущими улучшениями.':undefined};
}
export function equipmentChoices(s){return (s.equipmentUnlocked||[]).filter(id=>{const e=Object.hasOwn(EQUIPMENT,id)?EQUIPMENT[id]:null,level=gearLevel(s,id);return e&&level<3&&(level>0||(e.kind==='weapon'?(s.weapons||[]).length<2:(s.items||[]).length<3));}).map(id=>equipmentChoice(s,id));}
export function equip(s,id){
 if(!Object.hasOwn(EQUIPMENT,id)||!(s.equipmentUnlocked||[]).includes(id))return false;
 const e=EQUIPMENT[id],list=e.kind==='weapon'?s.weapons:s.items,own=list.find(g=>g.id===id),before=gearStats(id,own?.level||0);
 if(own){if(own.level>=3)return false;own.level++;}else{if(list.length>=(e.kind==='weapon'?2:3))return false;list.push({id,level:1,...(e.kind==='weapon'?{cd:.2}:{})});}
 if(id==='heartwood_talisman'){const bonus=gearStats(id,gearLevel(s,id)).health-before.health;s.player.maxHp+=bonus;s.player.hp=Math.min(s.player.maxHp,s.player.hp+bonus);}
 return true;
}
function pulseSunseed(s,weapon,api){const b=weapon.burst;if(!b)return;const g=gearStats(weapon.id,weapon.level),r=g.radius+(3-b.left)*15;for(const f of s.enemies)if(f.hp>0&&api.dist(b,f)<r)api.hurt(f,g.damage,`gear:${weapon.id}`);api.emit('fire',b.x,b.y,{r,gear:weapon.id});b.left--;b.cd+=.35;if(!b.left)delete weapon.burst;}
export function stepEquipment(s,dt,api){
 const p=s.player;
 for(const weapon of s.weapons||[]){
  if(s.phase!=='play')break;
  if(weapon.burst){weapon.burst.cd-=dt;if(weapon.burst.cd<=0)pulseSunseed(s,weapon,api);}
  weapon.cd-=dt/api.cooldownFactor;if(weapon.cd>0)continue;
  const g=gearStats(weapon.id,weapon.level),reach=weapon.id==='frost_bow'?g.range:weapon.id==='venom_sickle'?g.range:weapon.id==='dawn_lantern'?g.radius:440;
  const targets=s.enemies.filter(e=>e.hp>0&&api.dist(p,e)<reach).sort((a,b)=>api.dist(p,a)-api.dist(p,b)),e=targets[0];if(!e){weapon.cd=0;continue;}
  const source=`gear:${weapon.id}`;
  if(weapon.id==='thorn_wand'||weapon.id==='frost_bow'){
   const distance=api.dist(e,p),dx=distance>.001?e.x-p.x:(p.face===-1?-1:1),dy=distance>.001?e.y-p.y:0,len=distance>.001?distance:1;
   for(const f of targets){const along=((f.x-p.x)*dx+(f.y-p.y)*dy)/len,across=Math.abs((f.x-p.x)*dy-(f.y-p.y)*dx)/len;if((f.id===e.id&&distance<=.001)||(along>0&&along<g.range+f.r&&across<16+f.r)){if(f.kind!=='boss'){if(g.root)f.root=Math.max(f.root||0,g.root);if(g.slow)f.slow=Math.max(f.slow||0,g.slow);}api.hurt(f,g.damage,source);}}
   api.emit('beam',p.x,p.y,{toX:p.x+dx/len*g.range,toY:p.y+dy/len*g.range,width:weapon.id==='frost_bow'?18:26,piercing:true,gear:weapon.id});
  }else if(weapon.id==='ember_censer'){
   for(const f of s.enemies)if(f.hp>0&&api.dist(e,f)<g.radius)api.hurt(f,g.damage*(f.slow>0||f.root>0?1.4:1),source);api.emit('fire',e.x,e.y,{r:g.radius,gear:weapon.id});
  }else if(weapon.id==='moon_blade'){
   for(const f of targets.slice(0,g.targets)){api.hurt(f,g.damage*(f.mark>0?1.4:1),source);f.mark=Math.max(f.mark||0,g.mark);api.emit('bite',f.x,f.y,{x0:p.x,y0:p.y,gear:weapon.id});}
  }else if(weapon.id==='storm_bell'){
   let from=p,target=e;const seen=new Set();for(let i=0;i<g.targets&&target;i++){seen.add(target.id);target.slow=Math.max(target.slow||0,g.slow);api.hurt(target,g.damage,source);api.emit('lightning',from.x,from.y,{toX:target.x,toY:target.y,gear:weapon.id});from=target;target=s.enemies.filter(f=>f.hp>0&&!seen.has(f.id)&&api.dist(from,f)<170).sort((a,b)=>api.dist(from,a)-api.dist(from,b))[0];}
  }else if(weapon.id==='dawn_lantern'){
   for(const f of targets){api.hurt(f,g.damage,source);f.mark=Math.max(f.mark||0,g.mark);}
   if(api.heal)api.heal(g.healing,source);else if(s.phase==='play'&&p.hp>0)p.hp=Math.min(p.maxHp,p.hp+g.healing*(1+equipmentEffects(s).healing));
   api.emit('moonpulse',p.x,p.y,{r:g.radius,gear:weapon.id});api.emit('mend',p.x,p.y,{gear:weapon.id});
  }else if(weapon.id==='venom_sickle'){
   const dx=e.x-p.x,dy=e.y-p.y,len=Math.hypot(dx,dy)||1;
   for(const f of targets)if(((f.x-p.x)*dx+(f.y-p.y)*dy)/len>=-f.r){api.hurt(f,g.damage,source);if(g.poison>=(f.poisonDmg||0)||!(f.poison>0)){f.poisonDmg=g.poison;f.poisonSource=source;}f.poison=Math.max(f.poison||0,g.poisonDuration);f.poisonTick=Math.min(f.poisonTick||0,.5);}
   api.emit('venom',p.x+dx/len*g.range*.45,p.y+dy/len*g.range*.45,{r:g.range*.7,gear:weapon.id});
  }else if(weapon.id==='sunseed_staff'){
   weapon.burst={x:e.x,y:e.y,left:3,cd:0};pulseSunseed(s,weapon,api);
  }
  weapon.cd=g.cooldown;
 }
}
