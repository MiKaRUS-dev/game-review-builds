// Authored openings; seeded refills are identical on retry and undo.
const board = rows => rows.join('').split('').map(c=>/[0-3]/.test(c)?Number(c):c);
export const chapters=[
 {name:['Ивовая пристань','Willow Harbor'],desc:['Верните свет бумажным фонарям.','Bring light back to the paper lanterns.']},
 {name:['Стеклянный сад','Glass Garden'],desc:['Подо льдом ждут ночные цветы.','Night flowers are waiting beneath the ice.']},
 {name:['Ветряные террасы','Wind Terraces'],desc:['Поймайте течение и приготовьте встречу.','Read the current. Arrange a meeting.']},
 {name:['Лунный маяк','Moon Lighthouse'],desc:['Пусть один огонёк разбудит весь берег.','Let one small light wake the whole shore.']},
 {name:['Бамбуковая мастерская','Bamboo Workshop'],desc:['Откройте проходы и найдите свет за деревянными стенками.','Open passages and find the light behind wooden barriers.']},
 {name:['Сад на арках','The Arch Garden'],desc:['Удержите растущую лозу и соедините огни нового сада.','Tame the growing vines and join the lights of a new garden.']}
];
export const levels=[
 {id:0,name:['Первый огонёк','First light'],seed:50,moves:10,star:7,colors:3,targets:[8,0,0,0],board:board(['001122','001122','212012','120120','201201','012012']),intro:'groups'},
 {id:1,name:['Место для луча','A place for a beam'],seed:331,moves:12,star:5,colors:3,targets:[0,14,10,0],board:board(['000112','001122','201220','112200','221100','002211']),intro:'beam'},
 {id:2,name:['Карманное солнце','Pocket sun'],seed:789,moves:12,star:5,colors:3,targets:[14,14,0,0],board:board(['111002','111220','111002','200112','022110','200221']),intro:'sun'},
 {id:3,name:['Перекрёсток','Crossroads'],seed:2801,moves:11,star:4,colors:3,targets:[16,0,16,0],board:board(['001122','112200','20hv01','001122','112200','220011']),intro:'combine'},
 {id:4,name:['Тихая заводь','Quiet inlet'],seed:301,moves:13,star:6,colors:3,targets:[18,18,0,0],board:board(['001122','001122','220011','220011','112200','112200'])},
 {id:5,name:['Праздник у воды','Waterside festival'],seed:649,moves:14,star:5,colors:4,targets:[12,12,12,12],board:board(['001122','003322','11sh00','113300','223311','220011']),intro:'sunBeam'},
 {id:6,name:['Спящие бутоны','Sleeping buds'],seed:971,moves:12,star:5,colors:3,targets:[0,0,0,0],buds:[[25,1],[27,1],[29,1]],board:board(['001122','112200','220011','001122','110022','220011']),intro:'buds'},
 {id:7,name:['Два прикосновения','Two touches'],seed:448,moves:15,star:5,colors:3,buds:[[0,2],[5,2],[24,2],[29,2]],board:board(['001122','112200','22h011','001122','110022','220011'])},
 {id:8,name:['Хрустальный лёд','Crystal ice'],seed:905,moves:16,star:5,colors:3,buds:[[24,1],[26,1],[28,1]],ice:[[24,1],[26,1],[28,1]],board:board(['001122','112200','220011','001122','110022','220011']),intro:'ice'},
 {id:9,name:['Окно в сад','Garden window'],seed:1003,moves:17,star:5,colors:3,buds:[[13,2],[16,2],[25,1],[28,1]],ice:[[13,1],[16,1],[25,1],[28,1]],board:board(['001122','001122','110022','112200','220011','220011'])},
 {id:10,name:['Тёплый круг','Warm circle'],seed:499,moves:14,star:4,colors:3,buds:[[14,1],[15,1],[20,1],[21,1]],ice:[[14,1],[15,1],[20,1],[21,1]],board:board(['001122','112200','22s011','00h122','112200','220011'])},
 {id:11,name:['Цветение под луной','Moonlit bloom'],seed:7841,moves:19,star:4,colors:4,targets:[0,0,0,12],buds:[[12,2],[17,2],[25,1],[28,1]],ice:[[12,1],[17,1]],board:board(['001133','221133','00h122','331122','002211','330011'])},
 {id:12,name:['Обратное течение','Upstream'],seed:802,moves:15,star:4,colors:3,wind:true,gravity:'up',targets:[0,10,8,0],buds:[[1,1],[34,1]],board:board(['001122','001122','220011','220011','112200','112200']),intro:'wind'},
 {id:13,name:['Встречный свет','Meeting lights'],seed:9001,moves:15,star:4,colors:3,wind:true,buds:[[7,1],[10,1],[25,1],[28,1]],board:board(['001122','11h200','220011','001122','112v00','220011'])},
 {id:14,name:['По обе стороны','Both banks'],seed:4171,moves:18,star:5,colors:3,wind:true,buds:[[1,2],[4,2],[31,2],[34,2]],ice:[[1,1],[34,1]],board:board(['001122','112200','22s011','00h122','112200','220011'])},
 {id:15,name:['Долгий вдох','A quiet breath'],seed:1811,moves:15,star:5,colors:3,wind:true,gravity:'up',targets:[18,18,18,0],board:board(['000111','000111','222000','222000','111222','111222'])},
 {id:16,name:['Качели','The swing'],seed:7121,moves:20,star:4,colors:4,wind:true,buds:[[8,2],[9,2],[26,2],[27,2]],ice:[[8,1],[9,1],[26,1],[27,1]],board:board(['003311','003311','22v022','11h033','220011','220011'])},
 {id:17,name:['Созвездие','Constellation'],seed:2219,moves:18,star:4,colors:4,wind:true,targets:[10,10,10,10],buds:[[0,1],[5,1],[30,1],[35,1]],board:board(['001122','003322','11ss00','113300','223311','220011']),intro:'doubleSun'},
 {id:18,name:['Первый звон','The first bell'],seed:5551,moves:13,star:5,colors:3,bells:[14],buds:[[12,1],[17,1]],board:board(['001122','112200','220011','001122','112200','220011']),intro:'bells'},
 {id:19,name:['Эхо на воде','Echo on water'],seed:1921,moves:16,star:5,colors:3,bells:[8,26],buds:[[6,2],[11,2],[24,2],[29,2],[2,1],[33,1]],board:board(['001122','110022','22v011','001122','110022','220011'])},
 {id:20,name:['Под стеклом','Under glass'],seed:8801,moves:18,star:5,colors:3,bells:[14,20],buds:[[12,2],[17,2],[18,2],[23,2]],ice:[[14,1],[20,1],[12,1],[23,1]],board:board(['001122','112200','220011','220011','112200','001122'])},
 {id:21,name:['Попутный звон','Bells on the breeze'],seed:14191,moves:19,star:4,colors:4,wind:true,bells:[7,28],buds:[[6,2],[11,2],[24,2],[29,2]],ice:[[7,1],[28,1]],board:board(['003311','11h022','223300','00v122','110033','220011'])},
 {id:22,name:['Сердце маяка','The lighthouse heart'],seed:6241,moves:21,star:4,colors:4,wind:true,bells:[14,21],buds:[[0,2],[5,2],[12,2],[17,2],[30,2],[35,2]],ice:[[0,1],[5,1],[30,1],[35,1]],board:board(['001122','003322','11sh00','113300','223311','220011'])},
 {id:23,name:['Берег проснулся','The shore awakens'],seed:10001,moves:18,star:6,colors:4,bells:[8,26],targets:[15,15,15,15],buds:[[0,1],[5,1],[30,1],[35,1]],board:board(['000111','00ss11','222333','222333','111000','111000']),intro:'final'},
 // Wooden barriers first: neighboring small groups versus preparing a direct beam.
 {id:24,name:['Посылка из бамбука','A bamboo parcel'],seed:12071,moves:14,star:6,colors:3,crates:[[14,1],[15,1],[26,1]],targets:[8,0,0,0],board:board(['001122','001122','110022','112200','220011','220011']),intro:'crates'},
 {id:25,name:['Двойная стенка','A double wall'],seed:12083,moves:17,star:6,colors:3,crates:[[14,2],[15,2],[20,2],[21,2]],board:board(['000112','000122','112200','112200','220011','220011'])},
 {id:26,name:['Окна мастерской','Workshop windows'],seed:12109,moves:20,star:6,colors:3,crates:[[8,1],[9,1],[26,2],[27,2]],buds:[[14,2],[15,2],[32,1],[33,1]],ice:[[14,1],[15,1]],board:board(['001122','112200','22h011','001122','110022','220011'])},
 {id:27,name:['Звон за перегородкой','A bell behind the wall'],seed:12143,moves:19,star:6,colors:3,crates:[[6,2],[11,2],[24,1],[29,1]],bells:[8,26],buds:[[18,1],[23,1]],board:board(['001122','110022','22v011','001122','110022','220011'])},
 {id:28,name:['Две стороны двери','Both sides of the door'],seed:12163,moves:21,star:5,colors:4,wind:true,gravity:'up',crates:[[13,2],[16,2],[19,1],[22,1]],buds:[[1,1],[4,1],[31,1],[34,1]],board:board(['003311','003311','22h022','11v033','220011','220011'])},
 {id:29,name:['Открытые ставни','Open shutters'],seed:12197,moves:18,star:6,colors:4,crates:[[0,1],[5,1],[12,2],[17,2],[30,1],[35,1]],bells:[14],buds:[[24,1],[29,1]],board:board(['001122','003322','11sh00','113300','223311','220011'])},
 // Vines introduce timing: spending a quiet preparation turn permits growth.
 {id:30,name:['Первая веточка','The first tendril'],seed:13001,moves:16,star:6,colors:3,vines:[[14,1],[15,1]],buds:[[25,1],[28,1]],targets:[10,0,0,0],board:board(['001122','001122','110022','112200','220011','220011']),intro:'vines'},
 {id:31,name:['Развяжите узел','Untie the knot'],seed:13033,moves:20,star:6,colors:3,vines:[[8,1],[9,1],[20,1],[21,1]],crates:[[14,2],[15,2]],buds:[[26,2],[27,2]],board:board(['000112','001122','112200','22h011','110022','220011'])},
 {id:32,name:['Колокольная арка','The bell arch'],seed:13063,moves:19,star:6,colors:3,vines:[[7,1],[9,1],[25,1],[27,1]],bells:[8,26],buds:[[6,2],[11,2],[24,2],[29,2]],board:board(['001122','110022','22v011','001122','110022','220011'])},
 {id:33,name:['Зелёные качели','Green swings'],seed:13093,moves:22,star:6,colors:4,wind:true,vines:[[12,1],[17,1],[24,1],[29,1]],crates:[[20,1],[21,1]],buds:[[1,2],[4,2],[31,2],[34,2]],ice:[[1,1],[34,1]],board:board(['003311','003311','22s022','11h033','220011','220011'])},
 {id:34,name:['Секрет под листьями','A secret beneath the leaves'],seed:13127,moves:23,star:6,colors:4,vines:[[7,1],[10,1],[25,1],[28,1]],crates:[[13,2],[16,2]],bells:[14,21],buds:[[0,2],[5,2],[30,2],[35,2]],ice:[[0,1],[5,1],[30,1],[35,1]],board:board(['001122','003322','11sh00','113300','223311','220011'])},
 {id:35,name:['Сад встречает рассвет','The garden greets the dawn'],seed:13159,moves:24,star:7,colors:4,wind:true,vines:[[7,1],[10,1],[25,1],[28,1]],crates:[[12,2],[17,2],[18,1],[23,1]],bells:[8,26],targets:[12,12,12,12],buds:[[0,2],[5,2],[30,2],[35,2]],board:board(['000111','00ss11','222333','222333','111000','111000'])}
];
