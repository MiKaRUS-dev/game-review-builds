export const L=(ru,en)=>({ru,en});
export const ELEMENTS={fire:L('Огонь','Fire'),frost:L('Мороз','Frost'),stone:L('Камень','Stone'),storm:L('Гроза','Storm'),moon:L('Луна','Moon'),void:L('Пустота','Void'),water:L('Вода','Water')};
export const COLORS={fire:'#ff9868',frost:'#9ee9ef',stone:'#d9ba76',storm:'#b8adff',moon:'#e9e8b5',void:'#d5a9e7',water:'#6de2d3',hurt:'#ef6c72'};
export const HEROES=[
 {id:'cinder',name:L('Искра','Cinder'),title:L('Хранительница углей','Keeper of embers'),desc:L('Поджог длится на 2 с дольше. Зов поджигает врагов рядом с героем.','Burn lasts 2 seconds longer. Rally ignites enemies near the hero.'),start:'fox',row:0,hp:110,speed:178,unlock:0},
 {id:'glass',name:L('Иней','Glass'),title:L('Ткач кристаллов','Crystal weaver'),desc:L('Мороз замедляет врагов на 55% вместо 35%. Зов замораживает врагов рядом на 2 с.','Frost slows enemies by 55% instead of 35%. Rally freezes nearby enemies for 2 seconds.'),start:'owl',row:1,hp:100,speed:186,unlock:0},
 {id:'tempest',name:L('Лира','Lyra'),title:L('Певица грозы','Storm singer'),desc:L('Молния Грозового ската перескакивает ещё к одной цели. Зов сильнее ускоряет отряд.','The Storm ray’s lightning jumps to one more enemy. Rally grants a stronger attack-speed bonus.'),start:'ray',row:2,hp:95,speed:196,unlock:24},
 {id:'aegis',name:L('Орион','Orion'),title:L('Страж свода','Keeper of the vault'),desc:L('Получает на 20% меньше урона. Зов даёт герою до 30 единиц щита.','Takes 20% less damage. Rally grants the hero up to 30 shield.'),start:'tortoise',row:3,hp:140,speed:163,unlock:24}
];
const f=(id,ru,en,element,role,sheet,row,damage,interval,range,speed,descRu,descEn,evo)=>({id,name:L(ru,en),element,role,sheet,row,damage,interval,range,speed,desc:L(descRu,descEn),evo});
export const FAMILIARS=[
 f('fox','Уголёк','Emberfox','fire','melee','familiars-a',0,17,.8,46,255,'Преследует врага, бьёт его и поджигает.','Chases an enemy, strikes it and sets it on fire.',[L('Пожар: при гибели горящие враги взрываются и поджигают соседних.','Wildfire: burning kills explode.'),L('Охотник: вслед за каждым ударом наносит второй — с 60% урона.','Hunter: each attack adds a second strike for 60% damage.')]),
 f('owl','Снежная сова','Snow owl','frost','bolt','familiars-a',1,13,1.05,270,210,'Выпускает ледяные перья, которые ранят и замедляют врагов.','Fires icy feathers that damage and slow enemies.',[L('Метель: выпускает перья в три разные цели, если они рядом. Два дополнительных пера наносят 75% урона.','Blizzard: fires at up to three nearby targets. The two extra feathers deal 75% damage.'),L('Стужа: перо каждой третьей атаки замораживает цель на 1,1 с.','Deep frost: the feather from every third attack freezes its target for 1.1 seconds.')]),
 f('tortoise','Астрочерепаха','Astrotortoise','stone','guard','familiars-a',2,21,1.5,75,165,'Держится рядом, отталкивает врагов и даёт щит.','Stays close, knocks enemies back and grants shields.',[L('Бастион: каждая атака даёт вдвое больше щита. Общий запас щита ограничен 35% здоровья героя.','Bastion: each attack grants twice as much shield. Total shield is capped at 35% of the hero’s maximum health.'),L('Таран: удар также ранит врагов рядом с целью на 70% своего урона.','Ram: each strike also hits enemies near the target for 70% damage.')]),
 f('ray','Грозовой скат','Storm ray','storm','chain','familiars-a',3,12,1.25,250,230,'Выпускает молнию, которая поражает врага и перескакивает к ещё одному.','Fires lightning that hits an enemy, then jumps to one more.',[L('Разряд: молния перескакивает ещё к двум врагам.','Discharge: two extra chain targets.'),L('Гром: молния оглушает последнюю цель в цепи на 0,6 с.','Thunder: lightning stuns the final target in its chain for 0.6 seconds.')]),
 f('stag','Лунный олень','Moon stag','moon','heal','familiars-b',0,10,1.7,210,215,'Лечит героя и помечает цель лунным светом.','Heals the hero and marks targets with moonlight.',[L('Источник: после лечения создаёт круг, снижающий входящий урон на 30%.','Wellspring: healing creates a circle that reduces incoming damage by 30%.'),L('Охота: урон по целям с лунной меткой ещё +15%. Метка от оленя длится 5 с.','Hunt: moon-marked enemies take an additional +15% damage. The stag’s mark lasts 5 seconds.')]),
 f('salamander','Саламандра','Salamander','fire','cone','familiars-b',1,20,1.7,145,195,'Выдыхает огонь веером.','Breathes a fan of fire.',[L('Печь: после выдоха оставляет под целью огонь на 3 с. Он ранит врагов каждые 0,5 с.','Furnace: each breath leaves fire beneath the target for 3 seconds, damaging enemies every 0.5 seconds.'),L('Вулкан: огненный веер становится шире и наносит на 30% больше урона.','Volcano: the fan of fire becomes wider and deals 30% more damage.')]),
 f('beetle','Звездочёт','Star beetle','stone','charge','familiars-b',2,32,2,150,260,'Разгоняется и пронзает строй врагов.','Charges through an enemy line.',[L('Комета: в конце рывка оставляет каменную волну на 2 с. Она ранит врагов рядом.','Comet: leaves a stone wave at the end of each charge, damaging nearby enemies for 2 seconds.'),L('Панцирь: каждый рывок даёт герою 10 единиц щита.','Carapace: each charge grants the hero 10 shield.')]),
 f('serpent','Стеклянный змей','Glass serpent','frost','pierce','familiars-b',3,19,1.5,310,230,'Выпускает ледяную стрелу, которая пронзает до пяти врагов.','Fires an ice lance that pierces up to five enemies.',[L('Осколки: каждое попадание стрелы ранит соседних врагов ещё на 35% урона стрелы.','Splinters: each lance hit also damages nearby enemies for 35% of the lance’s damage.'),L('Кольцо: при атаке создаёт вокруг героя морозный круг на 2 с. Он ранит и замедляет врагов.','Coil: each attack creates a frost circle around the hero for 2 seconds, damaging and slowing enemies.')]),
 f('raven','Сумрачный ворон','Dusk raven','void','execute','familiars-c',0,27,1.5,200,285,'Охотится за ранеными врагами, накладывает проклятие.','Hunts wounded enemies and curses them.',[L('Жатва: добивает врагов с менее чем 20% здоровья. Не действует на боссов.','Harvest: executes enemies below 20% health. Does not execute bosses.'),L('Стая: если удар убивает врага, ворон сразу бьёт ещё одного врага рядом.','Flock: if a strike kills its target, the raven immediately strikes another nearby enemy.')]),
 f('jelly','Медуза прилива','Tide jelly','water','pool','familiars-c',1,10,1.9,240,180,'Создаёт водовороты под врагами. Молния по мокрому врагу вызывает цепной разряд.','Creates pools beneath enemies. Lightning hitting a wet enemy triggers a chain discharge.',[L('Прилив: радиус водоворотов увеличивается примерно на 85%.','High tide: pool radius increases by about 85%.'),L('Водоворот: вода стягивает врагов.','Whirlpool: water pulls enemies inward.')]),
 f('crab','Краб-зеркало','Mirror crab','stone','reflect','familiars-c',2,26,1.6,75,180,'Разбивает вражеские снаряды и бьёт клешнёй.','Breaks enemy projectiles and strikes with its claw.',[L('Зеркало: отражает снаряды обратно.','Mirror: reflects projectiles back.'),L('Кузнец: каждый уничтоженный снаряд даёт герою 4 единицы щита.','Smith: each destroyed projectile grants the hero 4 shield.')]),
 f('moth','Лунная моль','Moon moth','moon','aura','familiars-c',3,8,1.1,120,235,'Окружает себя лунной пылью. Задетые враги получают больше урона.','Surrounds itself with moon dust. Enemies hit by it take more damage.',[L('Затмение: лунная пыль также проклинает врагов. Следующая лунная атака может вызвать Затмение и вылечить героя.','Eclipse: moon dust also curses enemies. A following moon attack can trigger Eclipse and heal the hero.'),L('Крылья: скорость движения героя +12%, пока моль в отряде.','Wings: the hero moves 12% faster while the moth is in the squad.')])
];
export const BY_FAMILIAR=Object.fromEntries(FAMILIARS.map(x=>[x.id,x]));
export const DOCTRINES=[
 {id:'hunt',name:L('Охота','Hunt'),desc:L('Отряд преследует врагов. +15% урона.','Your squad pursues enemies. +15% damage.')},
 {id:'guard',name:L('Охрана','Guard'),desc:L('Отряд держится рядом. Герой получает на 20% меньше урона.','Your squad stays close. Hero takes 20% less damage.')},
 {id:'focus',name:L('Натиск','Focus'),desc:L('Отряд атакует сильнейшую цель. +25% урона боссам.','Your squad attacks the strongest target. +25% boss damage.')},
 {id:'spread',name:L('Круг','Circle'),desc:L('Отряд рассредоточен. +25% дальности атак и радиуса эффектов.','Your squad spreads out. +25% attack range and effect radius.')}
];
const u=(id,ru,en,dr,de,stat,value,max=4)=>({id,name:L(ru,en),desc:L(dr,de),stat,value,max});
export const UPGRADES=[
 u('power','Общий пульс','Shared pulse','Урон отряда +15%.','Squad damage +15%.','power',.15),
 u('haste','Быстрый ритм','Quick rhythm','Скорость атак +12%.','Attack speed +12%.','haste',.12),
 u('reach','Дальний зов','Far call','Дальность атак +15%.','Attack range +15%.','reach',.15),
 u('vigor','Крепкая связь','Strong bond','Максимум здоровья +20, лечение 20.','Maximum health +20; heal 20.','maxHp',20),
 u('stride','Лёгкий шаг','Light step','Скорость движения +8%.','Movement speed +8%.','stride',.08),
 u('magnet','Созвездие','Constellation','Подбирай осколки опыта с большего расстояния.','Collect experience shards from farther away.','magnet',35),
 u('burn','Вечный уголёк','Lasting ember','Горение наносит на 30% больше урона.','Burn deals 30% more damage.','burn',.3),
 u('chill','Тихая зима','Quiet winter','Замедление длится на 1 с дольше.','Slow lasts 1 second longer.','chill',1),
 u('chain','Проводник','Conductor','Молния перескакивает ещё на одну цель.','Lightning jumps to one extra target.','chain',1,3),
 u('ward','Тёплый щит','Warm ward','Получаемые щиты на 30% крепче.','Shields granted are 30% stronger.','ward',.3),
 u('mend','Живой свет','Living light','Лечение +25%.','Healing +25%.','mend',.25),
 u('area','Широкий круг','Wide circle','Площадь атак: радиус +15%.','Area attacks: radius +15%.','area',.15),
 u('echo','Второй голос','Second voice','Каждый пятый удар фамильяра повторяется.','Every fifth familiar attack repeats.','echo',1,1),
 u('thorns','Обратный удар','Reprisal','Получив урон, ранишь ближайших врагов на 16.','Taking damage hits nearby enemies for 16.','thorns',16,3),
 u('dash','След кометы','Comet trail','Рывок оставляет огненный след.','Dash leaves a fire trail.','dashFire',1,1),
 u('blink','Лишний вдох','Second breath','Перезарядка рывка −15%.','Dash cooldown −15%.','dashCd',.15,3),
 u('rally','Ясный голос','Clear voice','Перезарядка Зова −15%.','Rally cooldown −15%.','rallyCd',.15,3),
 u('crit','Верная звезда','Lucky star','Шанс двойного урона +8%.','Double damage chance +8%.','crit',.08,4),
 u('study','Память звёзд','Star memory','Получаемый опыт +15%.','Experience gained +15%.','xp',.15),
 u('siphon','Тихая жатва','Quiet harvest','Каждое десятое убийство лечит на 3.','Every tenth kill heals 3.','siphon',3,3),
 u('stagger','Тяжёлый шаг','Heavy step','Каменные атаки сильнее отталкивают.','Stone attacks knock enemies further back.','stagger',.5,3),
 u('alchemy','Согласие стихий','Elemental accord','Урон сочетаний стихий +25%.','Elemental reaction damage +25%.','reaction',.25),
 u('reserve','Запас света','Reserve of light','В начале боя получаешь щит 20.','Gain a 20 shield at battle start.','reserve',20,3),
 u('resolve','Последний свет','Last light','При здоровье ниже 35% урон отряда +30%.','Below 35% health, squad damage +30%.','resolve',.3,1)
];
export const RELICS=[
 u('bell','Колокол рассвета','Dawn bell','Зов лечит на 12.','Rally heals 12.','bell',12,1),
 u('lens','Янтарная линза','Amber lens','Боссы получают на 25% больше урона.','Bosses take 25% more damage.','boss',.25,1),
 u('hourglass','Песочные часы','Hourglass','Время перезарядки рывка −30%.','Dash cooldown reduced by 30%.','dashCd',.3,1),
 u('crown','Венец углей','Ember crown','Горящие враги взрываются при гибели.','Burning enemies explode on death.','detonate',1,1),
 u('prism','Холодная призма','Cold prism','Сочетание камня и мороза наносит вдвое больше урона осколками.','Stone + frost reactions deal double shard damage.','shatter',1,1),
 u('coil','Медная спираль','Copper coil','Молния Грозового ската перескакивает ещё к двум врагам.','The Storm ray’s lightning jumps to two additional enemies.','chain',2,1),
 u('shell','Раковина прилива','Tide shell','Рывок оставляет воду на 4 с. Вода ранит врагов и усиливает молнию, но в ней герой получает на 30% больше урона от снарядов.','Dash leaves water for 4 seconds. It damages enemies and enables lightning reactions, but enemy projectiles deal 30% more damage while you stand in it.','dashWater',1,1),
 u('mirror','Осколок зеркала','Mirror shard','Блокирует одно попадание. После срабатывания восстанавливается за 15 с.','Blocks one hit every 15 seconds.','mirror',1,1),
 u('seed','Серебряное семя','Silver seed','Каждые 12 убийств лечат на 6.','Every 12 kills heal 6.','seed',1,1),
 u('compass','Живой компас','Living compass','Значительно увеличивает расстояние подбора осколков опыта.','Greatly increases experience pickup distance.','magnet',100,1),
 u('mask','Маска полнолуния','Full moon mask','Враги, задетые лунной атакой, получают ещё на 20% больше урона.','Moon marks increase damage by a further 20%.','mark',.2,1),
 u('book','Атлас пустоты','Void atlas','При гибели проклятого врага проклятие переходит на врагов рядом.','Curses spread on death.','curseSpread',1,1),
 u('heart','Каменное сердце','Stone heart','Максимум здоровья +45, лечение 45.','Maximum health +45; heal 45.','maxHp',45,1),
 u('feather','Перо метеора','Meteor feather','Скорость движения +18%.','Movement speed +18%.','stride',.18,1),
 u('twin','Двойная звезда','Twin star','Каждый пятый удар фамильяра повторяется.','Every fifth familiar attack repeats.','echo',1,1),
 u('chalice','Чаша согласия','Chalice of accord','Урон всех сочетаний стихий +50%.','All elemental reactions deal +50% damage.','reaction',.5,1)
];
export const REACTIONS=[
 {id:'steam',a:'fire',b:'frost',name:L('Пар','Steam'),desc:L('Огонь + мороз: взрыв пара и ослабление врагов.','Fire + frost: a steam burst weakens enemies.')},
 {id:'conduct',a:'storm',b:'water',name:L('Проводимость','Conduct'),desc:L('Гроза + вода: разряд поражает ещё три цели.','Storm + water: lightning strikes three extra targets.')},
 {id:'shatter',a:'stone',b:'frost',name:L('Раскол','Shatter'),desc:L('Камень + мороз: осколки ранят соседних врагов.','Stone + frost: shards wound nearby enemies.')},
 {id:'nova',a:'fire',b:'void',name:L('Вспышка','Nova'),desc:L('Огонь + пустота: проклятие взрывается.','Fire + void: the curse detonates.')},
 {id:'eclipse',a:'moon',b:'void',name:L('Затмение','Eclipse'),desc:L('Луна + пустота: цель ослабевает, герой лечится.','Moon + void: the target weakens and the hero heals.')},
 {id:'resonance',a:'stone',b:'storm',name:L('Резонанс','Resonance'),desc:L('Камень + гроза: удар оглушает и отталкивает.','Stone + storm: a shock stuns and knocks back.')}
];
export const ENEMIES=[
 {id:'jackal',name:L('Осколочный шакал','Shard jackal'),sheet:'enemies-a',row:0,hp:30,speed:68,r:15,damage:10,ai:'chase'},
 {id:'sentinel',name:L('Медный страж','Copper sentinel'),sheet:'enemies-a',row:1,hp:95,speed:38,r:23,damage:18,ai:'tank'},
 {id:'wisp',name:L('Гаситель','Light snuffer'),sheet:'enemies-a',row:2,hp:37,speed:52,r:16,damage:12,ai:'shoot'},
 {id:'scorpion',name:L('Рубиновый скорпион','Ruby scorpion'),sheet:'enemies-a',row:3,hp:48,speed:82,r:18,damage:14,ai:'charge'},
 {id:'mason',name:L('Пустотный каменщик','Void mason'),sheet:'enemies-b',row:0,hp:72,speed:32,r:20,damage:16,ai:'mortar'},
 {id:'manta',name:L('Пожиратель света','Light eater'),sheet:'enemies-b',row:1,hp:35,speed:115,r:15,damage:11,ai:'flank'},
 {id:'priest',name:L('Хорист тишины','Silent chorister'),sheet:'enemies-b',row:2,hp:70,speed:42,r:19,damage:8,ai:'heal'},
 {id:'nest',name:L('Матка осколков','Shard mother'),sheet:'enemies-b',row:3,hp:110,speed:24,r:24,damage:14,ai:'spawn'},
 {id:'lancer',name:L('Иглоносец','Needlebearer'),sheet:'enemies-c',row:0,hp:60,speed:57,r:18,damage:17,ai:'sniper'},
 {id:'bomb',name:L('Угольный клещ','Cinder tick'),sheet:'enemies-c',row:1,hp:32,speed:73,r:15,damage:23,ai:'bomb'},
 {id:'binder',name:L('Ткач оков','Chain weaver'),sheet:'enemies-c',row:2,hp:80,speed:38,r:19,damage:10,ai:'slow'},
 {id:'knight',name:L('Рыцарь затмения','Eclipse knight'),sheet:'enemies-c',row:3,hp:145,speed:50,r:25,damage:22,ai:'shield'}
];
export const BOSSES=[
 {id:'orrery',name:L('Сломанное светило','Broken orrery'),sheet:'bosses',row:0,hp:2400,damage:23,r:45,speed:30,ai:'boss-ring'},
 {id:'leviathan',name:L('Страж прилива','Tide guardian'),sheet:'bosses',row:1,hp:5000,damage:26,r:48,speed:44,ai:'boss-tide'},
 {id:'phoenix',name:L('Пепельный феникс','Ash phoenix'),sheet:'bosses',row:2,hp:8500,damage:28,r:42,speed:60,ai:'boss-flame'},
 {id:'eclipse',name:L('Беззвёздный король','Starless king'),sheet:'bosses',row:3,hp:14000,damage:30,r:47,speed:46,ai:'boss-eclipse'}
];
export const CHAPTERS=[
 {id:'court',name:L('Двор светил','Court of stars'),world:'world-court',enemies:['jackal','sentinel','wisp','scorpion'],boss:0},
 {id:'tide',name:L('Затопленный архив','Drowned archive'),world:'world-tide',enemies:['jackal','mason','manta','priest','wisp'],boss:1},
 {id:'forge',name:L('Кузня комет','Comet forge'),world:'world-forge',enemies:['scorpion','nest','bomb','lancer','sentinel'],boss:2},
 {id:'vault',name:L('Беззвёздный свод','Starless vault'),world:'world-vault',enemies:['binder','knight','priest','manta','lancer'],boss:3}
];
export const ENCOUNTERS=[
 {id:'first-light',chapter:0,name:L('Первый свет','First light'),mode:'survive',duration:65,desc:L('Подбирай золотые осколки: они дают опыт для новых улучшений.','Collect golden shards to earn experience for upgrades.')},
 {id:'bells',chapter:0,name:L('Три колокола','Three bells'),mode:'beacons',duration:75,desc:L('Стой внутри каждой печати 5 с, чтобы зарядить её. Прогресс не теряется, когда отходишь.','Stand inside each seal for 5 seconds to charge it. Progress is kept when you step away.')},
 {id:'hunt',chapter:0,name:L('След хищника','Predator trail'),mode:'elite',duration:65,desc:L('У отмеченных стражей вдвое больше здоровья, чем у обычных.','Marked guardians have twice the health of ordinary enemies.')},
 {id:'flood',chapter:1,name:L('Прилив','Rising tide'),mode:'tide',duration:80,desc:L('Водовороты делают врагов уязвимыми к цепному разряду. Пока герой стоит в воде, любые вражеские снаряды наносят ему на 30% больше урона.','Pools enable chain reactions on wet enemies. While the hero stands in water, all enemy projectiles deal 30% more damage.')},
 {id:'archive',chapter:1,name:L('Хрупкое наследие','Fragile legacy'),mode:'escort',duration:85,desc:L('Светляк движется, пока герой находится в светлом круге вокруг него.','The guiding light moves while the hero stays inside its pale circle.')},
 {id:'silence',chapter:1,name:L('Тишина в глубине','Deep silence'),mode:'elite',duration:80,desc:L('Хористы восстанавливают здоровье врагам рядом с собой.','Choristers restore the health of nearby enemies.')},
 {id:'kiln',chapter:2,name:L('Дыхание горна','Breath of the kiln'),mode:'vents',duration:80,desc:L('Выходи из красных кругов: после предупреждения там вспыхивает огонь.','Leave red circles before the warning ends: fire erupts inside them.')},
 {id:'foundry',chapter:2,name:L('Разбитые якоря','Broken anchors'),mode:'beacons',duration:85,desc:L('Печать заряжается за 5 с, пока герой внутри. Дальнобойные враги мешают стоять на месте.','Each seal needs 5 seconds of standing inside it. Ranged enemies force you to keep moving.')},
 {id:'brood',chapter:2,name:L('Гнездо в пепле','Nest in the ashes'),mode:'nests',duration:80,desc:L('Гнёзда выпускают новых врагов. Чем раньше их уничтожишь, тем меньше подкреплений.','Nests spawn more enemies. Destroy them early to limit reinforcements.')},
 {id:'darkness',chapter:3,name:L('Слепые звёзды','Blind stars'),mode:'dark',duration:85,desc:L('Рыцари блокируют часть урона. Атаки пустоты и заморозка позволяют пробить защиту.','Knights block part of incoming damage. Void attacks and freezing bypass their defence.')},
 {id:'pilgrim',chapter:3,name:L('Последний путник','Last pilgrim'),mode:'escort',duration:85,desc:L('Светляк движется, пока ты в круге рядом с ним. Ткачи оков замедляют героя.','Stay in the guiding light’s circle to move it. Chain weavers slow the hero.')},
 {id:'convergence',chapter:3,name:L('Схождение','Convergence'),mode:'elite',duration:90,desc:L('Отмеченные рыцари особенно прочны. Заморозь их или используй атаки пустоты.','Marked knights are especially tough. Freeze them or use void attacks.')}
];
export const EVENTS=[
 {id:'well',name:L('Колодец звёзд','Star well'),text:L('В воде отражаются ещё не родившиеся созвездия.','Unborn constellations shimmer in the water.'),choices:[{name:L('Выпить: восстановить 40 здоровья','Drink: restore 40 health'),kind:'heal',value:40},{name:L('Выбрать одно улучшение отряда','Choose one squad upgrade'),kind:'upgrade'}]},
 {id:'merchant',name:L('Слепой собиратель','Blind collector'),text:L('Он предлагает находку в обмен на часть твоего света.','He offers a treasure for some of your light.'),choices:[{name:L('Отдать 20 здоровья: получить реликвию','Trade 20 health: gain a relic'),kind:'blood',value:20},{name:L('Отказаться: получить щит 25','Decline: gain a 25 shield'),kind:'shield',value:25}]},
 {id:'egg',name:L('Забытое гнездо','Forgotten nest'),text:L('Под куполом осталось одно тёплое яйцо.','One warm egg remains beneath the dome.'),choices:[{name:L('Выбрать нового фамильяра или повысить уровень имеющегося','Recruit a familiar or level up one you own'),kind:'recruit'},{name:L('Урон всего отряда +12% до конца забега','Squad damage +12% for this run'),kind:'power',value:.12}]},
 {id:'mirror',name:L('Озеро отражений','Mirror pool'),text:L('Отражение отряда движется на миг раньше вас.','Your squad’s reflection moves a heartbeat ahead.'),choices:[{name:L('Следовать отражению: ускорить атаки на 15%','Follow it: +15% attack speed'),kind:'haste',value:.15},{name:L('Радиус атак по области +20% до конца забега','Break the surface: +20% effect radius'),kind:'area',value:.2}]},
 {id:'forge',name:L('Спящий горн','Sleeping forge'),text:L('Последний уголь ещё может закалить вашу связь.','One last ember can temper your bond.'),choices:[{name:L('Повысить уровень фамильяра','Level up a familiar'),kind:'rank'},{name:L('Согреться: восстановить 35 здоровья','Rest: restore 35 health'),kind:'heal',value:35}]},
 {id:'oath',name:L('Старая клятва','An old oath'),text:L('На камне вырезаны слова: никто не идёт один.','The stone reads: no one walks alone.'),choices:[{name:L('Принять: усилить щиты на 50%','Accept: +50% shields'),kind:'ward',value:.5},{name:L('Переписать: усилить сочетания стихий на 30%','Rewrite: +30% elemental reactions'),kind:'reaction',value:.3}]},
 {id:'map',name:L('Неполный атлас','Unfinished atlas'),text:L('На полях отмечен безопасный путь к своду.','A safer route to the vault is marked in the margin.'),choices:[{name:L('Выбрать одно улучшение отряда','Choose one squad upgrade'),kind:'upgrade'},{name:L('Запомнить: получить 10 знаний','Remember: gain 10 knowledge'),kind:'knowledge',value:10}]},
 {id:'cocoon',name:L('Хрустальный кокон','Crystal cocoon'),text:L('Внутри бьётся сердце звезды.','A star’s heart beats inside.'),choices:[{name:L('Раскрыть: выбрать реликвию','Open: choose a relic'),kind:'relic'},{name:L('Максимум здоровья +25; восстановить 25 здоровья','Maximum health +25; restore 25 health'),kind:'maxHp',value:25}]}
];
export const GOALS=[
 ['first',L('Первый след','First trail'),L('Победи 30 врагов за всё время.','Defeat 30 enemies in total.'),'kills',30,'beetle'],
 ['court',L('Возвращённый свет','Light restored'),L('Победи Сломанное светило.','Defeat the Broken orrery.'),'boss0',1,'serpent'],
 ['water',L('Голос воды','Voice of water'),L('Победи в трёх боях.','Win three battles.'),'rooms',3,'jelly'],
 ['dusk',L('Тёмное крыло','Dark wing'),L('Вызови 15 сочетаний стихий.','Trigger 15 elemental reactions.'),'reactions',15,'raven'],
 ['mirror',L('Осколок прилива','Tide shard'),L('Победи Стража прилива.','Defeat the Tide guardian.'),'boss1',1,'crab'],
 ['moth',L('Лунный шёлк','Moon silk'),L('Получи три реликвии.','Collect three relics.'),'relics',3,'moth'],
 ['forge',L('Сердце кометы','Comet heart'),L('Победи Пепельного феникса.','Defeat the Ash phoenix.'),'boss2',1,'challenge'],
 ['king',L('Новое созвездие','New constellation'),L('Победи Беззвёздного короля.','Defeat the Starless king.'),'wins',1,'challenge'],
 ['scholar',L('Звёздный архив','Star archive'),L('Победи 500 врагов.','Defeat 500 enemies.'),'kills',500,'knowledge'],
 ['accord',L('Полное согласие','Perfect accord'),L('Вызови 100 сочетаний стихий.','Trigger 100 elemental reactions.'),'reactions',100,'knowledge'],
 ['company',L('Верная свита','Faithful retinue'),L('Победи в 12 боях.','Win 12 battles.'),'rooms',12,'knowledge'],
 ['veteran',L('За краем неба','Beyond the sky'),L('Выиграй три забега.','Win three runs.'),'wins',3,'knowledge']
].map(([id,name,desc,stat,target,reward])=>({id,name,desc,stat,target,reward}));
export const CHALLENGES=[{id:'none',name:L('Обычный забег','Standard run'),desc:L('Без дополнительных условий.','No extra conditions.')},{id:'swift',name:L('Быстрая ночь','Swift night'),desc:L('Враги на 25% быстрее. Знания +25%.','Enemies move 25% faster. Knowledge +25%.')},{id:'fragile',name:L('Хрупкий свет','Fragile light'),desc:L('Здоровье героя −25%. Знания +25%.','Hero health −25%. Knowledge +25%.')},{id:'swarm',name:L('Звёздный рой','Star swarm'),desc:L('На 35% больше врагов. Знания +25%.','35% more enemies. Knowledge +25%.')}];
const boon=(id,ru,en,dr,de,cost,max=4)=>({id,name:L(ru,en),desc:L(dr,de),cost,max});
export const BOONS=[
 boon('health','Здоровье','Health','+10 к максимальному здоровью.','+10 maximum health.',6),
 boon('power','Урон отряда','Squad damage','Фамильяры наносят на 5% больше урона.','Familiars deal 5% more damage.',12),
 boon('choice','Обновление выбора','Rerolls','+1 обновление карточек за забег.','+1 draft reroll per run.',16,2),
 boon('haste','Скорость атак','Attack speed','Фамильяры атакуют на 4% быстрее.','Familiars attack 4% faster.',10),
 boon('stride','Скорость героя','Movement speed','Герой движется на 4% быстрее.','The hero moves 4% faster.',8),
 boon('magnet','Сбор опыта','Pickup range','Увеличивает радиус подбора примерно на 22,2% от начального.','Increases pickup radius by about 22.2% of its base value.',6),
 boon('study','Опыт','Experience','Осколки дают на 5% больше опыта.','Shards grant 5% more experience.',10),
 boon('ward','Прочность щита','Shield strength','Получаемые щиты на 10% прочнее.','Shields granted are 10% stronger.',8),
 boon('reach','Дальность атак','Attack range','Дальность атак фамильяров +5%.','Familiar attack range +5%.',8),
 boon('area','Радиус атак','Area radius','Радиус атак по области +5%.','Area attack radius +5%.',8),
 boon('dash','Перезарядка рывка','Dash cooldown','Время перезарядки рывка −5%.','Dash cooldown reduced by 5%.',10,3),
 boon('rally','Перезарядка Зова','Rally cooldown','Время перезарядки Зова −5%.','Rally cooldown reduced by 5%.',10,3),
 boon('reaction','Сочетания стихий','Elemental reactions','Сочетания стихий наносят на 10% больше урона.','Elemental reactions deal 10% more damage.',12)
];

export const HERO_ABILITIES={
 cinder:L('Зов без улучшений: 10 урона огнём врагам рядом; скорость атак отряда +30% на 3,5 с.','Rally, base effect: 10 fire damage to nearby enemies; squad attack speed +30% for 3.5 seconds.'),
 glass:L('Зов без улучшений: заморозка врагов рядом на 2 с; скорость атак отряда +30% на 3,5 с.','Rally, base effect: freezes nearby enemies for 2 seconds; squad attack speed +30% for 3.5 seconds.'),
 tempest:L('Зов без улучшений: скорость атак всего отряда +65% на 3,5 с.','Rally, base effect: the whole squad gains +65% attack speed for 3.5 seconds.'),
 aegis:L('Зов без улучшений: щит +30, но не выше 35% максимального здоровья; скорость атак отряда +30% на 3,5 с.','Rally, base effect: +30 shield, capped at 35% of maximum health; squad attack speed +30% for 3.5 seconds.')
};
