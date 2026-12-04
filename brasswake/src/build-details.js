import {PROTOCOLS} from './protocols.js';
import {itemArt} from './item-art.js';
import {pickupRadius} from './progression.js';
import {heroStats,companionStats} from './core.js';
import {WEAPONS,WORKSHOP,workshopCopy} from './workshop.js';
import {RELICS,hasRelic} from './expedition.js';
import {rank,PROGRESSION_COPY} from './progression.js';
import {text} from './i18n.js';
import {portrait,seal} from './ui-art.js';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=value=>Number((Number(value)||0).toFixed(2));
const names={ru:{anchor:'Тесс',blast:'Бруно',guard:'Руна',medic:'Иво'},en:{anchor:'Tess',blast:'Bruno',guard:'Runa',medic:'Ivo'}};
const rows=items=>`<dl class="build-stats">${items.filter(item=>item&&item[1]!==undefined).map(([key,value])=>`<div><dt>${escape(key)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
const section=(title,content)=>`<section class="build-section"><h3>${escape(title)}</h3>${content}</section>`;

// Read the frozen departure loadout and live combat state, never the menu profile.
export function buildDetails(s,language='ru') {
 const lang=language==='en'?'en':'ru',ru=lang==='ru',t=text[lang],v=heroStats(s),sec=ru?'с':'s',metres=ru?'м':'m',hp=ru?'ОЗ':'HP';
 const shotDamage=v.damage,weapon=WEAPONS[v.weapon||s.kit],weaponName=weapon?.name[lang]||t.standard;
 const cooldown=(full,left)=>`${number(full)} ${sec}${left>0?` · ${ru?'осталось':'remaining'} ${number(left)} ${sec}`:` · ${ru?'готово':'ready'}`}`;
 const captain=section(ru?'Капитан':'Captain',`<div class="build-person">${portrait(s.captain)}<div><strong>${escape(t[s.captain])}</strong><p>${escape(t[s.captain+'Summary']||t[s.captain+'Desc'])}</p></div></div>`+rows([[t.health,`${Math.ceil(s.player.hp)} / ${s.player.maxHp} ${hp}`],[ru?'Оружие':'Weapon',weaponName]])+`<details class="catalogue-details build-stat-details" id="build-captain-stats"><summary>${ru?'Все характеристики капитана':'All captain stats'}</summary><p class="build-note">${escape(t[s.captain+'Desc'])}</p>`+rows([
  [ru?'Урон за выстрел':'Damage per shot',`${v.pellets>1?`${v.pellets} × `:''}${number(shotDamage)}`],
  [ru?'Базовый урон/с оружия':'Base weapon DPS',weapon?number(weapon.damage*weapon.pellets/weapon.interval):undefined],
  [ru?'Урон в секунду по одной цели':'Single-target damage per second',number(shotDamage*v.pellets/v.interval)],
  [ru?'Между атаками':'Attack interval',`${number(v.interval)} ${sec}`],
  [ru?'Дальность выстрела':'Shot range',`${number(v.range)} ${metres}`],
  v.pierce?[ru?'Пробивание дополнительных целей':'Additional pierced targets',v.pierce>=99?(ru?'Все на линии':'All in the line'):v.pierce]:null,
  v.chain?[ru?'Переходов разряда':'Chain jumps',v.chain]:null,
  v.radius?[ru?'Радиус атаки':'Attack radius',`${number(v.radius)} ${metres}`]:null,
  v.slow?[ru?'Замедление врагов':'Enemy slow',`${number(v.slow*100)}%`]:null,
  v.mastery?[ru?'Мастерство оружия':'Weapon mastery',`${v.mastery} / 3`]:null,
  [ru?'Рывок':'Dash',cooldown(v.dash,s.player.dash)],
  [ru?'Приказ':'Command',s.captain==='rally'&&!s.allies.some(a=>a.hp>0)&&!hasRelic(s,'capacitor')?(ru?'Нужен живой союзник':'Needs a living companion'):cooldown(v.command,s.player.command)],
  [ru?'Снижение входящего урона':'Damage reduction',`${number((v.reduction||0)*100)}%`],
  [ru?'Восстановление здоровья':'Health regeneration',`${number(v.regen||0)} ${hp}/${sec}`],
  [ru?'Здоровье поднятого союзника':'Revived ally health',`${Math.round(v.revive*100)}%`],
  [ru?'Радиус сбора':'Pickup radius',`${number(pickupRadius(s))} ${metres}`],
  [ru?'Поднять союзника':'Revive companion',ru?'Удерживать E 5 с рядом с союзником без сознания':'Hold E for 5 s beside a downed ally'],
  s.player.inv>0?[ru?'Неуязвимость':'Invulnerability',`${number(s.player.inv)} ${sec}`]:null
 ])+`<p class="build-note">${ru?'Урон/с указан для непрерывного попадания по одной цели, без брони и дополнительных целей. Движение, стрельба и полученный урон прерывают поднятие союзника.':'DPS assumes continuous hits on one target, excluding armor and secondary targets. Moving, shooting or taking damage interrupts revival.'}</p></details>`);
 const crew=section(ru?'Состав отряда':'Crew',s.allies.length?`<div class="build-crew">${s.allies.map(a=>{
  const c=companionStats(s,a),ability=[],shielded=s.allies.some(guard=>guard.role==='guard'&&guard.hp>0&&Math.hypot(guard.x-a.x,guard.z-a.z)<3.8);
  const reduction=1-(hasRelic(s,'plating')?.85:1)*(shielded?.65:1);
  ability.push([ru?'Снижение входящего урона сейчас':'Current damage reduction',`${number(reduction*100)}%`]);
  if(c.damage!==undefined)ability.push([ru?'Урон':'Damage',number(c.damage)]);
  if(c.range!==undefined)ability.push([a.role==='medic'?(ru?'Дальность атаки':'Attack range'):(ru?'Дальность атаки':'Attack range'),`${number(c.range)} ${metres}`]);
  if(c.radius!==undefined)ability.push([a.role==='blast'?(ru?'Радиус взрыва':'Blast radius'):a.role==='medic'?(ru?'Радиус лечения':'Healing radius'):(ru?'Радиус защиты':'Protection radius'),`${number(c.radius)} ${metres}`]);
  if(c.stun!==undefined)ability.push([ru?'Оглушение':'Stun',`${number(c.stun)} ${sec}`]);
  if(c.bossStun!==undefined)ability.push([ru?'Оглушение босса':'Boss stun',`${number(c.bossStun)} ${sec}`]);
  if(c.heal!==undefined)ability.push([ru?'Лечение за применение':'Healing per use',`${number(c.heal)} ${hp}`]);
  if(c.shield!==undefined)ability.push([ru?'Снижение урона союзникам':'Ally damage reduction',`${number(c.shield*100)}%`]);
  if(c.shieldRadius!==undefined)ability.push([ru?'Радиус защиты':'Protection radius',`${number(c.shieldRadius)} ${metres}`]);
  if(c.stunnedMultiplier!==undefined)ability.push([ru?'Урон по оглушённому врагу':'Damage against stunned enemies',number(c.damage*c.stunnedMultiplier)]);
  ability.push([ru?'Интервал между действиями':'Action interval',cooldown(c.interval,c.remaining??a.cd)]);
  const status=a.hp<=0?(ru?'Без сознания — нужна помощь':'Downed — needs revival'):c.boosted?(ru?'В строю · ускорение от приказа':'Active · command boost'):(ru?'В строю':'Active');
  return `<article class="build-companion role-${a.role}"><div class="build-person">${portrait(a.role)}<div><strong>${escape(names[lang][a.role])}</strong><span>${escape(t[a.role])}</span><small>${escape(status)}</small></div></div><p class="build-note">${escape(t[a.role+'Summary']||'')}</p>${rows([[t.health,`${Math.ceil(a.hp)} / ${a.maxHp} ${hp}`]])}<details class="catalogue-details build-stat-details" id="build-companion-${a.role}-stats"><summary>${ru?'Умения и характеристики':'Abilities and stats'}</summary>${rows(ability)}<p class="build-note">${escape(a.role==='guard'?(ru?'Выдвигается к врагу и бьёт щитом. Аура защищает капитана и живых союзников рядом с Руной; за пределами радиуса защита не действует.':'Advances and bashes enemies with her shield. The aura protects the captain and living allies near Runa; stepping out of range removes protection.'):a.role==='medic'?(ru?'Лечит живого раненого бойца с наименьшей долей здоровья в указанном радиусе. Не поднимает союзников без сознания. Если лечение не нужно, стреляет по врагу.':'Heals a living wounded fighter with the lowest health fraction within range. Cannot revive downed allies. Attacks when nobody needs healing.'):a.role==='anchor'?(ru?'Оглушение не продлевается повторными попаданиями. После окончания оглушения цель защищена от повторного на 1,5 с (босс — на 2 с). Босс завершает уже начатую атаку и не может быть оглушён дольше 1,35 с за раз.':'Repeated hits do not extend a stun. After a stun ends, the target resists further stuns for 1.5 s (bosses: 2 s). Bosses finish committed attacks and cannot be stunned for more than 1.35 s at a time.'):(ru?'Бросает гранату во врага. Взрыв задевает всех в указанном радиусе.':'Throws a grenade. The blast hits every enemy within its radius.'))}</p></details></article>`;
 }).join('')}</div>`:`<p class="build-note">${ru?'Пока ты один. Спасай специалистов на тюремных транспортах.':'You are alone for now. Rescue specialists from prison transports.'}</p>`);
 const relics=section(ru?'Артефакты':'Artifacts',s.expedition?.relics.length?`<ul class="build-items">${s.expedition.relics.map(id=>`<li>${itemArt(id)}<div><strong>${escape(RELICS[id][lang][0])}</strong><p>${escape(RELICS[id][lang][1])}</p></div></li>`).join('')}</ul>`:`<p class="build-note">${ru?'Артефактов пока нет. Их можно найти в пути или купить у торговца.':'No artifacts yet. Find them along the route or buy them from merchants.'}</p>`);
 const permanent=Object.entries(s.loadout?.upgrades||{}).filter(([id,n])=>WORKSHOP[id]&&n>0);
 const temporary=Object.entries(s.progress?.upgrades||{}).filter(([id,n])=>PROGRESSION_COPY[lang][id]&&n>0);
 const starting=s.expedition?.protocol&&PROTOCOLS[s.expedition.protocol];
 const upgrades=section(ru?'Улучшения':'Upgrades',` ${starting?`<p class="build-note">${ru?'Стартовый комплект':'Starting kit'}: ${starting.name[lang]}</p>`:''}<h4>${ru?'Постоянные улучшения':'Permanent upgrades'}</h4>${permanent.length?`<ul class="build-items compact">${permanent.map(([id,n])=>{const c=workshopCopy(lang,id,n);return `<li><div><strong>${escape(c.name)} · ${n} / ${c.maxRank}</strong><p>${escape(c.current)} · ${escape(c.description)}</p></div></li>`;}).join('')}</ul>`:`<p class="build-note">${ru?'Постоянных улучшений при выходе в рейд не было.':'No permanent upgrades were equipped at departure.'}</p>`}<h4>${ru?'Боевые усиления':'Combat upgrades'}</h4>${temporary.length?`<ul class="build-items compact">${temporary.map(([id,n])=>`<li><div><strong>${escape(PROGRESSION_COPY[lang][id][0])} · ${n}</strong><p>${escape(PROGRESSION_COPY[lang][id][1])}</p></div></li>`).join('')}</ul>`:`<p class="build-note">${ru?'Собирай опыт, чтобы выбирать боевые усиления.':'Collect experience to choose combat upgrades.'}</p>`}<p class="build-note">${ru?'Характеристики выше уже учитывают постоянную прокачку, артефакты и действующие усиления.':'The stats above include permanent upgrades, artifacts and active bonuses.'}</p>`);
 return `<div class="build-details">${captain}${crew}${relics}${upgrades}</div>`;
}
