// Boss identity is opt-in for new expeditions. Old saves keep the original warden.
export const BOSSES=Object.freeze({
 ironwake:{chapter:0,name:{ru:'Капитан Железный Киль',en:'Captain Ironwake'},color:0xc46943,accent:0xffc56b,rig:'ram',sequences:[['charge','slam','fan'],['charge','crossfire','slam','charge']],description:{ru:'Разгоняется по отмеченной полосе. После рывка открыт для атаки; ниже половины здоровья чаще идёт на таран.',en:'Charges along a marked lane, then leaves an opening. Below half health, charges more often.'}},
 redfin:{chapter:0,name:{ru:'Капитан Алый Плавник',en:'Captain Redfin'},color:0x9c4058,accent:0xffb69b,rig:'guns',sequences:[['fan','crossfire','slam'],['crossfire','fan','crossfire','charge']],description:{ru:'Чередует широкий веер и перекрёстные залпы. Ниже половины здоровья добавляет рывок.',en:'Alternates broad fans with crossing volleys. Adds a charge below half health.'}},
 stormglass:{chapter:1,name:{ru:'Хранитель Грозового Стекла',en:'Stormglass Keeper'},color:0x5668a4,accent:0xa4e9ff,rig:'coils',sequences:[['storm','wheel','fan'],['storm','siege','wheel','storm']],description:{ru:'Отмечает три места для молний и выпускает кольцо зарядов с проходом. Во второй фазе перекрывает часть палубы.',en:'Marks three lightning strikes and fires a ring with a gap. In phase two, seals off part of the deck.'}},
 furnace:{chapter:1,name:{ru:'Осадный мастер Горн',en:'Siege Master Furnace'},color:0x956447,accent:0xffc471,rig:'mortars',sequences:[['siege','fan','slam'],['siege','crossfire','charge','siege']],description:{ru:'Обстреливает линию палубы, оставляя проход. После залпа орудия долго остывают; во второй фазе добавляет таран.',en:'Bombards a deck line, leaving a gap. Guns cool after firing; adds a charge in phase two.'}},
 signal:{chapter:2,name:{ru:'Маршал Последнего Сигнала',en:'Marshal of the Last Signal'},color:0x467d73,accent:0xb9f3c7,rig:'banner',sequences:[['summon','crossfire','wheel'],['summon','siege','crossfire','storm']],description:{ru:'Вызывает подкрепление с предупреждением, затем прикрывает его залпами. Во второй фазе вызывает специалистов.',en:'Calls warned reinforcements and covers them with volleys. Summons specialists in phase two.'}},
 eclipse:{chapter:2,name:{ru:'Адмирал Затмения',en:'Admiral Eclipse'},color:0x64547d,accent:0xe3bdff,rig:'crown',sequences:[['wheel','charge','storm','fan'],['siege','charge','wheel','storm','crossfire']],description:{ru:'Чередует кольца зарядов, таран и молнии. Ниже половины здоровья добавляет осадные залпы, сохраняя паузы между атаками.',en:'Alternates charge rings, rams and lightning. Adds siege volleys below half health, with openings between attacks.'}}
});
export const BOSS_ATTACKS=Object.freeze({
 charge:{wind:1.35,recovery:2.3,reach:8,damage:22},slam:{wind:1.4,recovery:2.5,reach:6,damage:24},
 fan:{wind:1.2,recovery:2,reach:12,damage:13},crossfire:{wind:1.5,recovery:2.3,reach:12,damage:12},
 storm:{wind:1.5,recovery:2.5,reach:12,damage:19},wheel:{wind:1.65,recovery:2.4,reach:11,damage:12},
 siege:{wind:1.8,recovery:2.8,reach:12,damage:21},summon:{wind:1.8,recovery:3,reach:12,damage:0}
});
export function bossDefinition(id){return Object.hasOwn(BOSSES,id)?BOSSES[id]:null;}
export function bossFor(s){
 const ex=s.expedition;if(!(ex?.contentVersion>=4))return null;
 const chapter=Math.max(0,Math.min(2,Math.floor(ex.floor/6))),pool=Object.entries(BOSSES).filter(([,d])=>d.chapter===chapter);
 // Hash the stable route seed, not the mutable combat RNG. Different seeds can reveal either identity.
 let hash=((ex.routeSeed||0)^Math.imul(chapter+1,0x9e3779b1))>>>0;hash=Math.imul(hash^(hash>>>16),0x85ebca6b)>>>0;
 const [id,definition]=pool[(hash^(hash>>>13))&1];return {id,...definition};
}
export function assignBoss(s,e){if(e.kind!=='warden')return e;const selected=bossFor(s);if(selected&&!bossDefinition(e.bossId))e.bossId=selected.id;if(e.bossId){s.runStats||={};s.runStats.seenBosses=[...new Set([...(s.runStats.seenBosses||[]),e.bossId])];}return e;}
export function bossAttackGeometry(e){
 const aim=e.aim||e,angle=Math.atan2(aim.x-e.x,aim.z-e.z),zones=[],rays=[];
 const ray=(a,speed=8)=>rays.push({angle:a,speed});
 if(e.attackType==='fan')for(const o of [-.48,-.24,0,.24,.48])ray(angle+o);
 if(e.attackType==='crossfire')for(const o of [-.72,-.48,-.24,.24,.48,.72])ray(angle+o,10);
 if(e.attackType==='wheel')for(let i=2;i<=10;i++)ray(angle+i*Math.PI/6,7); // 120 degree escape sector towards the marked aim.
 if(e.attackType==='slam')zones.push({x:aim.x,z:aim.z,radius:2.8});
 if(e.attackType==='storm')for(const o of [-3.2,0,3.2])zones.push({x:aim.x+Math.cos(angle)*o,z:aim.z-Math.sin(angle)*o,radius:1.65});
 if(e.attackType==='siege')for(const o of [-3,0,6])zones.push({x:aim.x+Math.cos(angle)*o,z:aim.z-Math.sin(angle)*o,radius:1.4}); // safe lane at +3, wider than captain/crew collision.
 return {angle,zones,rays};
}
