export const ENEMIES={
 runner:{name:{ru:'Абордажник',en:'Boarder'},hp:32,floor:0},gunner:{name:{ru:'Стрелок',en:'Gunner'},hp:38,floor:0},sentry:{name:{ru:'Панцирник',en:'Sentry'},hp:65,floor:2},charger:{name:{ru:'Таранщик',en:'Charger'},hp:64,floor:3},sharpshooter:{name:{ru:'Снайпер',en:'Sharpshooter'},hp:46,floor:4},bomber:{name:{ru:'Подрывник',en:'Bomber'},hp:64,floor:6},splitter:{name:{ru:'Ройник',en:'Splitter'},hp:80,floor:7},healer:{name:{ru:'Механик',en:'Mechanic'},hp:65,floor:8},bulwark:{name:{ru:'Бастион',en:'Bulwark'},hp:125,floor:10},assassin:{name:{ru:'Корсар',en:'Corsair'},hp:75,floor:11},stormcaller:{name:{ru:'Громовержец',en:'Stormcaller'},hp:98,floor:12},warden:{name:{ru:'Командор',en:'Commodore'},hp:1600,floor:5}
};
export function enemyPool(floor,difficulty={bossPattern:0}){const advance=difficulty.bossPattern>=3?3:difficulty.bossPattern>=2?1:0;return Object.keys(ENEMIES).filter(id=>id!=='warden'&&ENEMIES[id].floor<=floor+advance);}
export function enemyStats(kind,floor,difficulty,elite=false){const def=ENEMIES[kind]||ENEMIES.runner,act=Math.floor(floor/6),scale=(1+act*.18+floor*.018)*difficulty.health;return {hp:(kind==='warden'?[1500,2350,3400][act]:def.hp)*scale*(elite?1.45:1),damageScale:(1+act*.15)*difficulty.damage,speed:difficulty.speed*(elite?1.06:1),attackRate:difficulty.attackRate,bossAct:act,bossPattern:difficulty.bossPattern,slamRadius:kind==='warden'&&act===2?3.8:3.2};}

const DESCRIPTIONS={
 runner:['Сближается и атакует врукопашную. Не подпускай к себе вплотную.','Closes in for a melee attack. Keep your distance.'],
 gunner:['Стреляет одиночными зарядами. Укрытия прерывают линию огня.','Fires single shots. Cover blocks its line of fire.'],
 sentry:['Бронированный боец. Медленнее абордажника, но выдерживает больше попаданий.','An armoured fighter. Slower than a boarder but tougher.'],
 charger:['Перед рывком останавливается и выбирает направление. Уходи в сторону.','Stops to aim before charging. Step aside.'],
 sharpshooter:['Долго целится, затем выпускает быстрый дальний выстрел.','Takes careful aim before firing a fast long-range shot.'],
 bomber:['Забрасывает гранаты за укрытия. Покинь отмеченную область до взрыва.','Lobs grenades over cover. Leave the marked area before detonation.'],
 splitter:['После гибели выпускает двух мелких бойцов. Их появление отмечается заранее.','Releases two smaller fighters on death, with advance spawn warnings.'],
 healer:['Лечит раненых врагов поблизости. Если лечить некого, стреляет.','Heals nearby wounded enemies. Shoots when no one needs healing.'],
 bulwark:['Броня спереди поглощает 60% урона пуль. Обходи с фланга и держись подальше от тяжёлого удара вблизи.','Frontal armor absorbs 60% of bullet damage. Flank it and avoid its heavy close-range strike.'],
 assassin:['Быстро сближается и меняет позицию. Следи за подготовкой атаки.','Closes distance quickly and repositions. Watch its attack wind-up.'],
 stormcaller:['Вызывает удар молнии в отмеченной области. Выйди из неё до удара.','Calls down lightning in the marked area. Move out before it strikes.'],
 warden:['Босс главы. В новых экспедициях в каждой главе встречается один из двух командиров со своими атаками. Ниже половины здоровья меняет тактику.','Chapter boss. New expeditions feature one of two commanders per chapter, each with distinct attacks. Changes tactics below half health.']};
for(const [id,[ru,en]] of Object.entries(DESCRIPTIONS))ENEMIES[id].description={ru,en};
