export const HEROES={
 warden:{id:'warden',name:'Хранитель сада',role:'guard',description:'Стойкий друид, который начинает ночь с Корневиком.',advantages:'+20 к максимальному ОЗ.',drawbacks:'Скорость передвижения −5%.',icon:0,stats:{health:20,speed:-.05}},
 ranger:{id:'ranger',name:'Лунная охотница',role:'fox',description:'Подвижная охотница. Белолис помогает выбирать опасные цели.',advantages:'Скорость передвижения +12%. Урон по отмеченным врагам +15%.',drawbacks:'−15 к максимальному ОЗ.',icon:1,stats:{health:-15,speed:.12,markedDamage:.15}},
 ember:{id:'ember',name:'Алхимик огня',role:'salamander',description:'Дворф-алхимик, который приручил огонь. Его первый спутник — Уголёк.',advantages:'Весь наносимый урон +15%.',drawbacks:'−10 к максимальному ОЗ.',icon:2,stats:{health:-10,damage:.15}},
 seer:{id:'seer',name:'Сумеречная провидица',role:'owl',description:'Ищет знания вместе с Сумерницей и быстрее собирает опыт.',advantages:'Опыт от искр +20%. Радиус сбора искр +30.',drawbacks:'Весь наносимый урон −12%.',icon:3,stats:{xp:.2,magnet:30,damage:-.12}},
 storm:{id:'storm',name:'Странник грозы',role:'hare',description:'Грозовой заяц сопровождает мастера быстрых заклинаний.',advantages:'Перезарядка атак, рывка и навыка −12%.',drawbacks:'−20 к максимальному ОЗ.',icon:4,stats:{health:-20,cooldown:.12}},
 thorn:{id:'thorn',name:'Терновый страж',role:'boar',description:'Тяжёлый защитник с Камнеклыком. Выдерживает натиск, но медленнее отступает.',advantages:'+35 к максимальному ОЗ. Получаемый урон −8%.',drawbacks:'Скорость передвижения −12%.',icon:5,stats:{health:35,speed:-.12,armor:.08}}
};
export const heroForRole=role=>Object.values(HEROES).find(h=>h.role===role)?.id||'warden';
export function heroStats(s){return s.heroBonusesApplied&&Object.hasOwn(HEROES,s.heroId)?HEROES[s.heroId].stats:{};}
export const HERO_SKILLS={
 warden:{id:'warden',name:'Живая изгородь',description:'Обездвиживает обычных врагов в радиусе 220 на 3 с. Щит поглощает 30 урона в течение 5 с.',cooldown:12,icon:0},
 ranger:{id:'ranger',name:'Лунная охота',description:'Пробивающий выстрел в ближайшего врага: 75 урона, дальность 520. Все поражённые цели получают метку на 6 с.',cooldown:10,icon:1},
 ember:{id:'ember',name:'Огненный круг',description:'Взрыв вокруг героя: 55 урона в радиусе 190. Пламя остаётся на 4 с и наносит 18 урона в секунду.',cooldown:12,icon:2},
 seer:{id:'seer',name:'Час сумерек',description:'Поле радиусом 250 на 5 с замедляет обычных врагов на 62% и помечает их. Притягивает все искры на арене.',cooldown:13,icon:3},
 storm:{id:'storm',name:'Грозовой разряд',description:'Молния поражает до 7 врагов по 40 урона. Обычные враги оглушены на 0,8 с. Рывок сразу готов снова.',cooldown:11,icon:4},
 thorn:{id:'thorn',name:'Клятва терний',description:'На 5 с получаемый урон снижен на 55%. Каждый полученный удар вызывает ответный всплеск: 45 урона в радиусе 150.',cooldown:13,icon:5},
 legacy:{id:'legacy',name:'Зов духов',description:'Духи возвращаются к герою и атакуют на 65% быстрее в течение 3,5 с.',cooldown:9,icon:0}
};
export function heroSkill(heroOrState){const id=typeof heroOrState==='string'?heroOrState:heroOrState?.heroBonusesApplied?heroOrState.heroId:'legacy';return HERO_SKILLS[id]||HERO_SKILLS.legacy;}
for(const hero of Object.values(HEROES))hero.skill=HERO_SKILLS[hero.id];
