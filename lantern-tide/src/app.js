import {levels,chapters} from './levels.js';
import {createState,preview,apply,won,special,clone,previewBooster,applyBooster} from './rules.js';
import {createStorage,recordClear,purchase,SHOP,canUndo,consumeUndo,canWorkshopReward,grantWorkshopReward,quoteHint,consumeHint} from './save.js';
import {tileArt,islandArt,obstacleArt,boosterArt} from './art.js';
import {createAudio} from './audio.js';
import {createPlatform} from './platform.js';
import {createAdPolicy} from './ad-policy.js';
import {playTurn,pauseEffects} from './effects.js';

const app=document.querySelector('#app'),modalRoot=document.querySelector('#modal-root');
let storage;try{storage=createStorage(localStorage);}catch{storage=createStorage({getItem(){throw Error('denied');}});}
let save=storage.load(),lang=save.prefs.lang||(navigator.language.startsWith('ru')?'ru':'en');
let state=save.active||createState(levels[Math.min(save.best.filter(n=>n!==null).length,levels.length-1)]);
let screen=save.best.every(n=>n!==null)?'map':'game',selection=-1,orientation='h',modal=null,focusBefore=null,message='',mapChapter=Math.floor(state.level/6),rewardPending=false,attempt=0,busy=false,booster=null,selectionArmed=false;
const pauseReasons=new Set(),audio=createAudio(),adPolicy=createAdPolicy();
let transitionPending=false;
const words={
 title:['Сад огней','Lantern Tide'],menu:['Меню','Menu'],map:['Острова','Islands'],moves:['Ходы','Moves'],light:['Зажечь','Light'],pick:["Нажмите группу одинаковых фонарей. Ещё раз — зажечь.", "Tap a group of matching lanterns. Tap again to light it."],undo:["Отмена · 1 заряд", "Undo · 1 charge"],hint:['Совет','Suggest'],rotate:['Направление луча','Beam direction'],resume:['Продолжить','Resume'],help:['Как играть','How to play'],restart:['Начать заново','Restart stage'],sound:['Звуки','Sound'],music:['Музыка','Music'],motion:['Меньше движения','Less motion'],on:['Вкл.','On'],off:['Выкл.','Off'],language:['Язык','Language'],close:['Закрыть','Close'],back:['Назад','Back'],next:['Дальше','Next'],start:['Начать','Begin'],cancel:['Отмена','Cancel'],restartTitle:['Начать этот уровень заново?','Restart this stage?'],restartBody:["Поле и ходы вернутся к началу. Потраченные бустеры и монеты не возвращаются. Бесплатный запас советов не обновляется. Открытые уровни и рекорды сохранятся.", "The board and moves return to the start. Spent boosters and coins are not refunded. Free hints are not replenished. Unlocked stages and records stay."],invalid:['Нужны хотя бы два соседних фонаря одного цвета.','You need at least two neighboring lanterns of one color.'],frozen:['Сначала растопите лёд другим эффектом.','Thaw this lantern with another effect first.'],beam:['Луч','Beam'],sun:['Солнце','Sun'],doubleBeam:['Перекрёстный свет','Crossing beams'],sunBeam:['Солнце + луч','Sun + beam'],doubleSun:['Два солнца','Two suns'],group:['Группа','Group'],bloom:['Бутоны','Buds'],collect:['Соберите','Collect'],ice:['Лёд','Ice'],bell:['Колокол','Bell'],up:['Течение ↑','Current ↑'],down:['Течение ↓','Current ↓'],won:['Остров стал светлее','A little more light'],stageDone:['Уровень пройден','Stage complete'],firstReward:['На острове появился новый свет.','A new light has appeared on your island.'],againReward:['Остров помнит ваш свет.','Your light is already part of this island.'],best:['Лучший запас ходов','Best moves left'],star:['Звезда мастерства','Mastery star'],noStar:['Можно вернуться за звездой.','You can come back for the star.'],left:['Осталось ходов','Moves left'],lost:['Огонькам нужен другой путь','Try a different path'],lostBody:["Ходы закончились. Попробуйте другой путь с начала или используйте заряд отмены.", "No moves left. Try another path from the start, or use a rewind charge."],video:['Видео: +3 хода','Video: +3 moves'],videoTerms:['Один раз за попытку. Награда — после полного просмотра. Отмена хода сохраняет бонус.','Once per attempt, after a completed video. Undo keeps the bonus.'],noVideo:["Видео здесь недоступно. Начать заново можно бесплатно.", "Video is unavailable here. Restarting is free."],waiting:['Ожидаем видео…','Waiting for video…'],videoFail:['Видео не завершено. Ходы не изменились.','Video was not completed. Your moves are unchanged.'],videoOk:['Добавлено 3 хода.','3 moves added.'],saveWarning:['Не удалось надёжно прочитать или сохранить прогресс. Держите эту вкладку открытой.','Progress could not be read or saved reliably. Keep this tab open.'],localSave:['Прогресс хранится в этом браузере. Очистка данных сайта удалит его.','Progress is stored in this browser. Clearing site data removes it.'],locked:['Сначала завершите предыдущий уровень.','Complete the previous stage first.'],restored:['Зажжено','Lights restored'],complete:['Весь берег светится','The whole shore is alight'],ending:['Четыре острова снова вместе. Можно вернуться к любому уровню, найти новую комбинацию и собрать звёзды мастерства.','Four islands are together again. Revisit any stage, find a new combination and earn its mastery star.'],allStars:['Звёзды','Stars'],choose:['Выбрать уровень','Choose a stage'],suggestion:['Совет выделил полезный ход. Можно выбрать другой.','A useful move is highlighted. You can choose another.'],rescued:['Течение собрало пару: доступен новый ход.','The current made a pair: a move is available.'],blocked:['Пауза','Paused'],blockedBody:['Вернитесь в игру, чтобы продолжить.','Return to the game to continue.'],details:['Правила этого острова','Island rules'],ready:['Понятно','Got it'],resultNext:['Следующий огонёк','Next light'],finish:['К светящимся островам','Visit the glowing islands'],starGoal:['Запас ходов для звезды:','Moves left for a star:'],hit:['Клеток','Cells'],newSpecial:['Новый','New'],helpControls:["Мышь / касание: нажмите группу для предпросмотра, затем ещё раз любую её клетку — без спешки. Луч и солнце запускаются повторным нажатием на выбранный усилитель. Можно использовать кнопку «Зажечь». Стрелки: выбор клетки; Enter: выбрать / зажечь; Space: зажечь; Q: повернуть луч; U: бустер отмены; H: совет; Esc: меню.", "Mouse / touch: tap a group to preview, then any cell in that group again — no hurry. Tap the selected special again to fire a beam or sun. The Light button also works. Arrows: choose a cell; Enter: select / light; Space: light; Q: turn beam; U: rewind booster; H: suggest; Esc: menu."],helpBasic:['Соединяются только соседи по стороне. Группа из 5–7 открытых фонарей оставляет луч, из 8 — солнце. Место выбирается нажатием; значок + показывает, куда упадёт усилитель. Лёд не входит в размер нового усилителя.','Only edge neighbors connect. A group of 5–7 unfrozen lanterns leaves a beam; 8 leaves a sun. Tap to choose its origin; the + marker shows where it will fall. Ice does not count toward a new special.'],helpEffects:['Луч зажигает линию, солнце — квадрат 3×3. Два соседних луча дают кресты; солнце с лучом — три ряда и три столбца; два солнца — всё поле. Попавшие в область усилители продолжают цепь.','A beam lights a line; a sun lights a 3×3 square. Two adjacent beams cross; sun + beam lights three rows and columns; two suns light the whole field. Specials in the effect continue the chain.'],helpLayers:['Лёд принимает один удар и удерживает фонарь на этот ход. Бутонам нужны прямые удары без льда. Число на бутоне — оставшиеся удары. Колокол посылает волну вдоль ряда. Каждая клетка получает один удар за ход.','Ice absorbs one hit and holds its lantern for that move. Buds need direct hits without ice. The number on a bud shows hits left. A bell sends a ripple along its row. Each cell is hit once per move.'],helpWind:['На ветряных уровнях направление падения меняется после хода. Стрелка показывает ближайшее падение. Предпросмотр учитывает лёд и все цепи, но новые фонари появляются только после хода.','On windy stages, falling direction changes after each move. The arrow shows the next fall. Preview includes ice and all chains; new lanterns appear only after you act.'],helpGoals:["Раскройте все бутоны, разбейте ящики и соберите указанные цвета. Числа у целей показывают, сколько ещё нужно собрать. Контур — весь эффект, а + — место нового усилителя после падения. Совет предлагает один возможный ход, а не готовое решение. Первые три совета на каждом уровне бесплатны, следующие стоят по 5 монет. Повтор уровня бесплатный; отмена требует один заряд. Звезда — дополнительная цель, для следующего уровня она не нужна.", "Open every bud, break all crates and collect the listed colors. Goal numbers show how many are left. The outline is the whole effect; + marks the new special after falling. A suggestion is one possible move, not a complete solution. The first three hints per stage are free; further hints cost 5 coins. Retries are free; undo costs one charge. A star is optional and never blocks the next stage."]
};
Object.assign(words,{
 blockedCrate:['Ящик: зажгите группу рядом или попадите лучом.','Crate: light an adjacent group or hit it with a beam.'],blockedVine:['Сначала срежьте лозу другим эффектом.','Cut the vine with another effect first.'],score:['Очки','Score'],coins:['Монеты','Coins'],shop:['Мастерская','Workshop'],boosters:['Бустеры','Boosters'],hammer:['Молоток','Hammer'],shuffle:['Вихрь','Shuffle'],buy:['Купить','Buy'],use:['Выбрать','Select'],stock:['В запасе','Owned'],crate:['Ящики','Crates'],vine:['Лоза','Vines'],applyBooster:['Применить','Use'],noFunds:['Не хватает монет. Их дают за прохождение, звёзды и улучшение рекорда.','Not enough coins. Earn them by clearing stages, stars and improving scores.'],fullStock:['Запас полон. Сначала используйте бустер.','Stock is full. Use a booster first.'],bought:['Бустер добавлен в запас.','Booster added to your stock.'],emptyStock:['Сначала купите этот бустер.','Buy this booster first.'],cancelBooster:['Отменить выбор','Cancel selection'],newBest:['Рекорд','Best score'],combo:['Комбо','Combo'],boosterAim:["Выберите клетку, затем нажмите её ещё раз или «Применить». Ход не тратится.", "Choose a cell, then tap it again or Use. No move is spent."],shuffleAim:["Перемешайте свободные фонари кнопкой «Применить». Ход не тратится.", "Shuffle free lanterns with Use. No move is spent."],shopTerms:["Монеты зарабатываются только в игре.", "Coins are earned only in the game."],hammerDesc:["Нанесите один удар по выбранной клетке: повредите ящик, расколите лёд или раскройте бутон.", "Hit one chosen cell: damage a crate, crack ice or open a bud."],beamDesc:['Осветите выбранный ряд или столбец. Усилители на пути продолжат цепь.','Light a chosen row or column. Specials along it continue the chain.'],shuffleDesc:['Перемешайте свободные фонари. Препятствия остаются на местах.','Shuffle free lanterns. Obstacles stay in place.'],helpEconomy:["Сильные ходы подряд наращивают комбо до ×2,25. Маленькая группа сбрасывает множитель; таймера нет. За очки, прохождение и звёзды дают монеты. В мастерской есть молоток, луч, солнце, вихрь и отмена. Отмена тратит один заряд и возвращает использованный бустер. Повтор уровня не возвращает предметы.", "Consecutive powerful moves build a combo up to ×2.25. A small group resets it; there is no timer. Scores, clears and stars earn coins. The workshop has hammers, beams, suns, shuffles and rewinds. Undo costs one rewind charge and refunds the previous booster. Restarting does not refund items."],helpObstacles:['Ящики перекрывают падение. Зажгите соседнюю группу или попадите эффектом: каждый удар снимает одну доску. Разбейте все ящики для победы. Лоза удерживает фонарь и принимает удар. Если не срезать лозу, каждый второй ход она займёт соседнюю свободную клетку.','Crates block falling. Light an adjacent group or hit directly with an effect: each hit removes one plank. Clear every crate to win. Vines hold a lantern and absorb a hit. If no vine is cut, every second move it spreads to an eligible neighboring cell.']
});
words.ending=['Шесть островов снова вместе. Возвращайтесь за звёздами, улучшайте рекорды и пробуйте новые комбинации.','Six islands are together again. Return for stars, improve your scores and try new combinations.'];
Object.assign(words,{"rewind": ["Отмена", "Rewind"], "sunDesc": ["Осветите квадрат 3×3 вокруг выбранной клетки. Усилители продолжат цепь.", "Light a 3×3 square around a chosen cell. Specials continue the chain."], "rewindDesc": ["Верните последний ход или бустер. Один заряд за отмену; использованный предмет возвращается.", "Take back the last move or booster. Costs one charge; the previous item is refunded."], "rewindTitle": ["Вернуть последнее действие?", "Take back the last action?"], "rewindBody": ["Будет потрачен 1 заряд отмены. Поле, очки и ходы вернутся к прежнему состоянию; использованный бустер вернётся в запас.", "Costs 1 rewind charge. Restores the previous board, score and moves; a used booster returns to your stock."], "noRewind": ["Заряды отмены закончились. Их можно купить за 15 монет; повтор уровня бесплатный.", "No rewind charges left. Buy one for 15 coins; restarting is free."], "resumeGame": ["Вернуться к уровню", "Return to stage"], "selectGroup": ["Ещё раз по группе — зажечь", "Tap the group again to light"], "selectSpecial": ["Ещё раз по выбранному усилителю — зажечь", "Tap the selected special again to light"], "shopVideo": ["Видео: +20 монет", "Video: +20 coins"], "shopVideoTerms": ["Добровольно, после полного просмотра. Один бонус сейчас; следующий — после прохождения нового уровня.", "Optional, after a completed video. One bonus now; the next unlocks after clearing a new stage."], "shopVideoUnavailable": ["Видео доступно в Яндекс Играх при наличии рекламы. Здесь монеты можно заработать прохождением.", "Video is available on Yandex Games when an ad is offered. Here, earn coins by playing."], "shopVideoClaimed": ["Бонус уже получен. Следующий откроется после прохождения нового уровня.", "Bonus already claimed. The next unlocks after clearing a new stage."], "shopVideoFailed": ["Просмотр не завершён. Монеты не изменились; можно попробовать позже.", "Video was not completed. Coins are unchanged; you can try later."], "shopVideoOk": ["Получено монет: 20. Выберите бустер в мастерской.", "Coins received: 20. Choose a booster in the workshop."], "stockTerms": ["Выбор можно отменить бесплатно. Применение расходует предмет. Для возврата нужен заряд отмены.", "Canceling a selection is free. Applying it spends the item. A rewind charge is needed to take it back."]});
Object.assign(words,{"restartShort": ["Заново", "Restart"], "hintFree": ["Бесплатно:", "Free left:"], "hintCached": ["Повтор бесплатно", "Repeat for free"], "hintPaid": ["5 монет", "5 coins"], "hintTitle": ["Получить совет за 5 монет?", "Get a hint for 5 coins?"], "hintBody": ["Бесплатные советы на этом уровне закончились. Совет выделит один возможный ход. Ход не тратится.", "The free hints for this stage have been used. A hint highlights one possible move and costs no move."], "hintBuy": ["Получить · 5 монет", "Get hint · 5 coins"], "hintUnavailable": ["Сейчас нет доступного совета.", "No hint is available right now."], "hintTerms": ["На каждом уровне доступны 3 бесплатных совета. Следующие стоят по 5 монет. Повтор совета на том же поле бесплатный. Перезапуск и отмена хода не восстанавливают бесплатный запас и не возвращают потраченные монеты.", "Each stage includes 3 free hints. Further hints cost 5 coins each. Repeating a hint on the same board is free. Restarting and undo do not restore the free allowance or refund coins."], "coinSources": ["Как заработать монеты", "How to earn coins"], "coinsClear": ["Первое прохождение уровня — 30 монет.", "First stage clear: 30 coins."], "coinsStar": ["Первая звезда на уровне — ещё 15 монет.", "First star on that stage: 15 more coins."], "coinsScore": ["Улучшение рекорда — 1 монета за каждый новый рубеж в 500 очков.", "Improve your best score: 1 coin for each new 500-point milestone."], "coinsCap": ["За рекорд на одном уровне можно получить максимум 20 монет за всё время. Повтор прежнего результата не приносит монет.", "Score records award at most 20 coins per stage in total. Repeating an old result earns no coins."]});
const intros={
 crates:[['Дорога через мастерскую','Through the workshop'],['Ящики перекрывают падение. Зажигайте соседние группы или попадайте лучом: каждая доска требует удара. Для победы разбейте все ящики.','Crates block falling. Light adjacent groups or hit with a beam: each plank takes a hit. Break every crate to win.']],
 vines:[['Не дайте саду зарасти','Keep the garden clear'],['Лоза удерживает фонарь и принимает первый удар. Если за ход не срезать ни одной лозы, каждый второй ход она разрастается. Удар по лозе останавливает рост.','Vines hold a lantern and absorb its first hit. If you cut none, they spread every second move. Cutting a vine stops that growth.']],
 groups:[['Первый огонёк','First light'],['Выберите группу одинаковых фонарей по соседству. Контур покажет весь эффект. Нажмите эту группу ещё раз или «Зажечь» и соберите 8 янтарных фонарей.','Choose a group of matching neighbors. The outline shows the whole effect. Tap that group again or press Light and collect 8 amber lanterns.']],
 beam:[['Приготовьте луч','Prepare a beam'],['Зажгите 5–7 открытых фонарей вместе: останется луч. Нажатая клетка выбирает его начало, кнопка ↔/↕ — направление. Знак + покажет, куда он упадёт.','Light 5–7 unfrozen lanterns together to leave a beam. The tapped cell chooses its origin; ↔/↕ chooses direction. The + shows where it will fall.']],
 sun:[['Солнце в ладонях','A sun in your hands'],['Группа из 8 открытых фонарей оставляет солнце. Оно освещает квадрат 3×3. Сохраните его до встречи с другим усилителем.','A group of 8 unfrozen lanterns leaves a sun. It lights a 3×3 square. Save it to meet another special.']],
 combine:[['Два луча встречаются','Two beams meet'],['Соседние усилители включаются вместе. Два луча освещают их ряды и столбцы. Можно зажечь их сейчас или сначала изменить поле.','Adjacent specials fire together. Two beams light their rows and columns. Fire now, or change the field first.']],
 sunBeam:[['Большая волна','A bigger wave'],['Солнце рядом с лучом освещает три ряда и три столбца вокруг солнца. Все усилители на пути тоже сработают.','A sun next to a beam lights three rows and three columns around the sun. Every special caught in the wave also fires.']],
 buds:[['Разбудите сад','Wake the garden'],['Зажгите фонарь прямо над бутоном. Число на зелёном листке показывает, сколько ударов осталось. Бутоны остаются на месте, а фонари падают.','Light a lantern directly over a bud. Its green leaf shows how many hits remain. Buds stay in place while lanterns fall.']],
 ice:[['Сначала — тепло','Warmth first'],['Лёд принимает первый удар: фонарь остаётся, бутон ждёт. Следующий ход сможет добраться до бутона. Замёрзший усилитель сам не включается.','Ice absorbs the first hit: the lantern stays and its bud waits. A later move can reach the bud. A frozen special cannot fire.']],
 wind:[['Следите за течением','Read the current'],['Здесь фонари падают то вверх, то вниз. Стрелка показывает ближайшее падение. Подготовьте луч так, чтобы после падения он оказался рядом с солнцем.','Here lanterns fall up, then down. The arrow shows the next fall. Prepare a beam to land beside a sun.']],
 doubleSun:[['Два маленьких солнца','Two little suns'],['Два соседних солнца освещают всё поле. Лёд по-прежнему принимает только один удар: сильный эффект не отменяет правила.','Two adjacent suns light the whole field. Ice still absorbs only one hit: a big effect follows the same rules.']],
 bells:[['Разбудите колокол','Ring the bell'],['Круглый знак колокола привязан к клетке. Зажгите её без льда — волна пройдёт по всему ряду и заденет другие усилители.','The round bell marker stays on its cell. Light that cell without ice and a ripple crosses the whole row, catching other specials.']],
 final:[['Последний вечер','One last evening'],['Маяк уже близко. Соедините знакомые приёмы и зажгите весь берег. Здесь можно устроить настоящий праздник света.','The lighthouse is close. Bring your discoveries together and light the whole shore. Let the lights celebrate.']]
};
const names=[['Янтарный лист','Amber leaf'],['Коралловый огонь','Coral flame'],['Мятная капля','Mint drop'],['Лиловая звезда','Violet star']];
Object.assign(words,{
 itemVideo:['Или реклама: +1','Or watch ad: +1'],
 video:['Реклама: +3 хода','Watch ad: +3 moves'],
 shopVideo:['Реклама: +20 монет','Watch ad: +20 coins'],
 noVideo:['Реклама здесь недоступна. Начать заново можно бесплатно.','Ads are unavailable here. Restarting is free.'],
 shopVideoUnavailable:['Реклама здесь недоступна. Монеты можно заработать прохождением.','Ads are unavailable here. Earn coins by playing.'],
 videoTerms:['Один раз за попытку, после полного просмотра рекламы. Отмена хода сохраняет бонус.','Once per attempt, after a completed ad. Undo keeps the bonus.'],
 itemVideoOk:['Предмет добавлен в запас:','Added to stock:'],
 shopVideoTerms:['После полного просмотра рекламы: +20 монет ИЛИ один выбранный предмет. Один общий бонус; следующий — после прохождения нового уровня.','After a completed ad: +20 coins OR one selected item. One shared bonus; the next unlocks after clearing a new stage.'],
 shopVideoFailed:['Просмотр не завершён. Награда не добавлена.','Video was not completed. No reward was added.'],
});
const tr=k=>words[k]?.[lang==='ru'?0:1]??k;
const stat=n=>n>=100000?new Intl.NumberFormat(lang,{notation:'compact',maximumFractionDigits:1}).format(n):n.toLocaleString(lang);
const localized=a=>a[lang==='ru'?0:1];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const navIcon=type=>`<svg class="nav-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${({home:'<path d="m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9"/>',resume:'<path d="m8.5 5.5 10 6.5-10 6.5Z" fill="currentColor" stroke-width="1.3"/>',menu:'<path d="M5 6h14M5 12h14M5 18h14"/>',restart:'<path d="M4 10a8 8 0 1 1 1.8 7M4 4v6h6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'})[type]}</svg>`;
const budIcon='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 24V12M14 19C3 20 3 10 5 8c8 0 10 6 9 11Zm0-4C25 16 25 6 23 4c-8 0-10 6-9 11Z" fill="#a5d9a1" stroke="#264e4b" stroke-width="2"/></svg>';
const bellIcon='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 20h16l-3-5V10a5 5 0 0 0-10 0v5ZM12 24h4M14 3v2" fill="#ffd580" stroke="#785c36" stroke-width="2" stroke-linejoin="round"/></svg>';
const platform=createPlatform({onPause:setPause,onLanguage(l){if(!save.prefs.lang){lang=l;render();if(modal)drawModal();}}});
function persist(){save.active=screen==='game'&&!won(state,levels[state.level])?clone(state):save.active;return storage.save(save);}
function sync(){const paused=pauseReasons.size>0;const active=screen==='game'&&!modal&&!paused&&!document.hidden&&document.hasFocus()&&!won(state,levels[state.level])&&state.moves>0;audio.sync(paused,save.prefs);adPolicy.activity(active);platform.gameplay(active);document.body.classList.toggle('paused',paused);}
function setPause(reason,active){if(reason==='ad'&&!active)adPolicy.interaction();active?pauseReasons.add(reason):pauseReasons.delete(reason);pauseEffects(pauseReasons.size>0);sync();renderBlocker();}
function renderBlocker(){document.querySelector('#focus-shield')?.remove();if([...pauseReasons].some(r=>r!=='menu')&&!modal){const el=document.createElement('div');el.id='focus-shield';el.innerHTML=`<div><b>${tr('blocked')}</b><p>${tr('blockedBody')}</p></div>`;app.append(el);}}
function chapterCount(c){return save.best.slice(c*6,c*6+6).filter(n=>n!==null).length;}
function tileName(t){return special(t)?tr(t==='s'?'sun':'beam')+(t==='h'?' ↔':t==='v'?' ↕':''):localized(names[t]);}
function header(){return `<header class="topbar">${screen==='game'?button('map',navIcon('home'),'icon-button nav-icon',`aria-label="${tr('map')}" title="${tr('map')}"`):save.active?button('resume-game',navIcon('resume'),'icon-button nav-icon',`aria-label="${tr('resumeGame')}" title="${tr('resumeGame')}"`):''}<div class="brand"><b>${tr('title')}</b><span>${storage.warning?(lang==='ru'?'⚠ Прогресс: откройте меню':'⚠ Progress: check Menu'):screen==='game'?`${state.level+1}. ${esc(localized(levels[state.level].name))}`:tr('map')}</span></div>${button('menu',navIcon('menu'),'icon-button nav-icon',`aria-label="${tr('menu')}" title="${tr('menu')}"`)}</header>`;}
function goals(){const l=levels[state.level],p=[];for(let c=0;c<4;c++)if(l.targets?.[c])p.push(`<div class="goal ${state.collected[c]>=l.targets[c]?'done':''}" aria-label="${tr('collect')} ${tileName(c)}: ${Math.min(state.collected[c],l.targets[c])}/${l.targets[c]}"><span>${tileArt(c)}</span><b class="goal-wide">${Math.min(state.collected[c],l.targets[c])}/${l.targets[c]}</b><b class="goal-narrow">${Math.max(0,l.targets[c]-state.collected[c])||'✓'}</b></div>`);if(l.buds){const total=l.buds.length,opened=l.buds.filter(([i])=>!state.buds[i]).length;p.push(`<div class="goal ${opened===total?'done':''}" aria-label="${tr('bloom')}: ${opened}/${total}"><span>${budIcon}</span><b class="goal-wide">${opened}/${total}</b><b class="goal-narrow">${total-opened||'✓'}</b></div>`);}if(l.crates){const left=state.crates.filter(n=>n>0).length;p.push(`<div class="goal ${left?'':'done'}" aria-label="${tr('crate')}: ${left}"><span>${obstacleArt('crate',1)}</span><b>${left||'✓'}</b></div>`);}return `<div class="goals">${p.join('')}<div class="moves"><b>${state.moves}</b><span>${tr('moves')}</span></div>${state.wind?`<span class="current" title="${tr('helpWind')}">${state.direction==='up'?'↑':'↓'}</span>`:''}</div>`;}
function selectedPreview(){return booster?previewBooster(state,booster,selection,orientation):preview(state,selection,orientation);}
function feedback(p){
 if(message)return esc(message);
 if(booster&&!p.valid)return tr(booster==='shuffle'?'shuffleAim':'boosterAim');
 if(!p.valid)return tr('pick');
 const extra=booster?tr(booster):p.create?`${tr('newSpecial')}: ${tr(p.create.type==='s'?'sun':'beam')} ${p.create.type==='h'?'↔':p.create.type==='v'?'↕':''} + ${Math.floor(p.create.landing/6)+1}:${p.create.landing%6+1}`:p.kind==='group'?`${tr('group')} ${p.group.length}`:tr(p.kind);
 return `<b>${extra} <em>+${p.points||0}</em></b><span>${tr('hit')}: ${p.cells.length}${p.crates?` · ${tr('crate')}: ${p.crates}`:''}${p.bloom?` · ${tr('bloom')}: ${p.bloom}`:''}${p.thaw?` · ${tr('ice')}: ${p.thaw}`:''}</span><small class="tap-guide">${booster?tr(booster==='shuffle'?'shuffleAim':'boosterAim'):tr(p.kind==='group'?'selectGroup':'selectSpecial')}</small>`;
}
function renderGame(){
 const p=selectedPreview(),hit=new Set(p.cells),c=Math.floor(state.level/6),l=levels[state.level],hq=quoteHint(save,state);
 const hintDetail=hq.cached?tr('hintCached'):hq.freeLeft>0?`${tr('hintFree')} ${hq.freeLeft}`:tr('hintPaid');
 return `${header()}<section class="play-layout"><div class="score-strip"><div><span>${tr('score')}</span> <b id="score-value">${stat(state.score||0)}</b></div><span class="combo-meter ${state.combo?'charged':''}">${tr('combo')} ×${(1+(state.combo||0)*.25).toLocaleString(lang,{maximumFractionDigits:2})}</span><div class="coin-balance"><span aria-hidden="true">◉</span> <b title="${save.coins}">${stat(save.coins)}</b><span class="sr-only"> ${tr('coins')}</span></div><small class="compact-star">☆ ${tr('starGoal')} ${l.star}</small></div>${goals()}<div class="board-wrap"><div class="board" role="group" aria-busy="${busy}" aria-label="${lang==='ru'?'Поле фонарей':'Lantern field'}">${state.board.map((t,i)=>{
 const crate=state.crates?.[i]||0,vine=state.vines?.[i]||0;
 const label=`${Math.floor(i/6)+1}:${i%6+1} ${crate?tr('crate')+' '+crate:tileName(t)}${vine?' '+tr('vine'):''}${state.ice[i]?` ${tr('ice')} ${state.ice[i]}`:''}${state.buds[i]?` ${tr('bloom')} ${state.buds[i]}`:''}${state.bells.includes(i)?` ${tr('bell')}`:''}`;
 return `<button type="button" class="cell ${hit.has(i)?'affected':''} ${selection===i?'selected':''} ${state.ice[i]?'frozen':''} ${crate?'crated':''}" data-cell="${i}" data-type="${t}" aria-label="${label}" aria-pressed="${selection===i}" tabindex="${i===(selection<0?0:selection)?0:-1}"><span class="lantern">${tileArt(t)}</span>${crate?`<span class="obstacle crate-layer" aria-hidden="true">${obstacleArt('crate',crate)}</span>`:''}${vine?`<span class="obstacle vine-layer" aria-hidden="true">${obstacleArt('vine',1)}</span>`:''}${state.ice[i]?`<span class="ice-layer" aria-hidden="true">${state.ice[i]>1?'Ⅱ':''}</span>`:''}${state.buds[i]?`<span class="bud" aria-hidden="true">${budIcon}<b>${state.buds[i]}</b></span>`:''}${state.bells.includes(i)?`<span class="bell" aria-hidden="true">${bellIcon}</span>`:''}${p.create?.landing===i?'<span class="landing" aria-hidden="true">+</span>':''}</button>`;
 }).join('')}</div></div><div class="control-panel"><div class="feedback" role="status" aria-live="polite">${feedback(p)}</div><div class="actions">${button(booster?'cancel-booster':'undo',booster?'×':`↶ <small>${save.inventory.rewind}</small>`,'undo-button',`aria-label="${tr(booster?'cancelBooster':'undo')}" title="${tr(booster?'cancelBooster':'undo')}" ${!booster&&(!state.history.length||won(state,l))?'disabled':''}`)}${button('shop',boosterArt('hammer'),'booster-button',`aria-label="${tr('shop')}" title="${tr('shop')}"`)}${booster==='beam'||p.create&&p.create.type!=='s'?button('rotate',orientation==='h'?'↔':'↕','rotate-button',`aria-label="${tr('rotate')}" title="${tr('rotate')}"`):''}${button('light',booster?tr('applyBooster'):`${tr('light')}${p.valid?` <small>${p.cells.length}</small>`:''}`,'primary light-button',!p.valid?'disabled':'')}</div><div class="assist-actions">${button('hint',`<span>${tr('hint')}</span><small>${hintDetail}</small>`,'hint-button',`title="${tr('hintTerms')}" ${state.moves<=0||booster||(!hq.available&&hq.reason!=='insufficient-funds')?'disabled':''}`)}${button('restart-game',`${navIcon('restart')}<span>${tr('restartShort')}</span>`,'restart-button')}</div><p class="keyboard-guide">${lang==='ru'?'Space — зажечь · Q — луч · U — бустер отмены':'Space to light · Q to turn · U for rewind'}</p></div><aside class="world-mini"><div class="island-mini">${islandArt(c,chapterCount(c))}</div><h2>${esc(localized(chapters[c].name))}</h2><p>${tr('restored')}: ${chapterCount(c)}/6</p><p class="star-target">☆ ${tr('starGoal')} ${l.star}.</p><p>${tr('newBest')}: ${save.highScores[state.level]||0}</p></aside></section>`;
}
function renderMap(){
  const unlocked=Math.min(save.best.filter(n=>n!==null).length,levels.length-1),c=mapChapter;
  return `${header()}<section class="journey"><nav class="chapter-tabs" aria-label="${tr('map')}">${chapters.map((ch,i)=>button(`chapter:${i}`,`${i+1}`,(i===c?'active':'')+' chapter-tab',`aria-label="${esc(localized(ch.name))}" aria-pressed="${i===c}"`)).join('')}</nav><h1>${esc(localized(chapters[c].name))}</h1>${message?`<p class="map-notice" role="status">${esc(message)}</p>`:''}<p class="journey-desc">${esc(localized(chapters[c].desc))}</p><div class="island-map">${islandArt(c,chapterCount(c))}</div><div class="stages">${levels.slice(c*6,c*6+6).map(l=>button(`level:${l.id}`,`<span>${l.id+1}</span><b>${esc(localized(l.name))}</b><small>${l.id>unlocked?'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>':save.best[l.id]!==null?(save.best[l.id]>=l.star?'★':'✓'):'○'}</small>`,`${l.id>unlocked?'locked':save.best[l.id]!==null?'cleared':'available'}`,`aria-label="${l.id+1}. ${esc(localized(l.name))}${l.id>unlocked?' — '+tr('locked'):''}"`)).join('')}</div><div class="journey-foot"><span>${tr('restored')}: ${chapterCount(c)}/6</span><span>★ ${save.best.filter((n,i)=>n!==null&&n>=levels[i].star).length}/${levels.length}</span></div>${save.best.every(n=>n!==null)?button('ending',tr('complete'),'primary'):''}</section>`;
}
function render(){
  document.documentElement.lang=lang;document.title=tr('title');document.body.classList.toggle('reduced',save.prefs.motion);
  app.innerHTML=screen==='game'?renderGame():renderMap();renderBlocker();sync();
}
function openModal(type,data={}){focusBefore=document.activeElement;modal={type,...data};app.inert=true;setPause('menu',type==='menu'||type==='help'||type==='restart'||type==='intro'||type==='shop'||type==='rewind'||type==='paid-hint');drawModal();sync();}
function closeModal(){if(modal?.videoOffered)adPolicy.interaction();modal=null;modalRoot.innerHTML='';app.inert=false;setPause('menu',false);sync();const focus=focusBefore;if(focus?.isConnected)focus.focus({preventScroll:true});else app.querySelector('[data-cell="0"],button')?.focus({preventScroll:true});}
function introBody(key){const a=intros[key]||intros.groups;return `<div class="intro-art">${tileArt(key==='sun'||key==='doubleSun'?'s':key==='beam'||key==='combine'?'h':0)}${key==='combine'?tileArt('v'):key==='doubleSun'?tileArt('s'):key==='sunBeam'?tileArt('s'):''}</div><h2>${esc(localized(a[0]))}</h2><p>${esc(localized(a[1]))}</p>${button('dismiss-intro',tr('ready'),'primary')}`;}
function drawModal(){
  if(!modal)return;
  let html='';const l=levels[state.level],t=modal.type;
  if(t==='lost'&&!state.usedReward&&platform.canReward())modal.videoOffered=true;
  if(t==='intro')html=introBody(modal.key);
  if(t==='menu')html=`<h2>${tr('menu')}</h2>${storage.warning?`<p class="warning">${tr('saveWarning')}</p>`:''}<div class="settings"><label>${tr('sound')}${button('sound',tr(save.prefs.sound?'on':'off'),'toggle',`aria-pressed="${save.prefs.sound}"`)}</label><label>${tr('music')}${button('music',tr(save.prefs.music?'on':'off'),'toggle',`aria-pressed="${save.prefs.music}"`)}</label><label>${tr('motion')}${button('motion',tr(save.prefs.motion?'on':'off'),'toggle',`aria-pressed="${save.prefs.motion}"`)}</label><label>${tr('language')}<select id="language" aria-label="${tr('language')}"><option value="ru" ${lang==='ru'?'selected':''}>Русский</option><option value="en" ${lang==='en'?'selected':''}>English</option></select></label></div>${screen==='game'?`<p class="fine">☆ ${tr('starGoal')} ${l.star}</p>`:''}<div class="menu-actions">${button('close',tr(screen==='game'?'resume':'close'),'primary')}${button('help',tr('help'))}${button('shop',tr('shop'))}${screen==='game'?button('restart',tr('restart'))+button('map',tr('map')):save.active?button('resume-game',tr('resumeGame')):''}</div><p class="fine">${tr('localSave')}</p>`;
  if(t==='help')html=`<h2>${tr('help')}</h2><div class="help-icons">${tileArt(0)}${tileArt('h')}${tileArt('s')}</div>${['helpBasic','helpEffects','helpLayers','helpWind','helpObstacles','helpGoals','helpEconomy','hintTerms','helpControls'].map(k=>`<p>${tr(k)}</p>`).join('')}${button('menu',tr('back'),'primary')}`;
  if(t==='shop'){
    const canVideo=platform.canReward(),earned=canWorkshopReward(save);
    const rewardCopy=!canVideo?'shopVideoUnavailable':earned||SHOP.some(item=>canWorkshopReward(save,item.id))?'shopVideoTerms':save.rewardProgress<save.best.filter(n=>n!==null).length?'fullStock':'shopVideoClaimed';
    if(canVideo&&(earned||SHOP.some(item=>canWorkshopReward(save,item.id))))modal.videoOffered=true;
    html=`<div class="shop-heading"><h2>${tr('shop')}</h2>${button('close-shop',navIcon('close'),'icon-button nav-icon',`aria-label="${tr('close')}" title="${tr('close')}" ${rewardPending?'disabled':''}`)}</div><div class="shop-balance">${tr('coins')}: <b>${save.coins}</b> <span aria-hidden="true">◉</span></div><section class="shop-reward">${canVideo?button('reward-shop',rewardPending?tr('waiting'):tr('shopVideo'),'',rewardPending||!earned?'disabled':''):''}<p class="fine">${tr(rewardCopy)}</p></section><div class="shop-items">${SHOP.map(item=>{
      const usable=screen==='game'&&!won(state,l)&&save.inventory[item.id]>0&&(item.id==='rewind'?canUndo(save,state):state.moves>0);
      return `<article class="shop-item"><div class="shop-icon">${boosterArt(item.id)}</div><div><h3>${tr(item.id)}</h3><p>${tr(item.id+'Desc')}</p><small>${tr('stock')}: ${save.inventory[item.id]}</small></div><div class="shop-actions">${button('buy:'+item.id,`${tr('buy')} · ${item.price} ◉`,'buy-button',rewardPending?'disabled':'')}${canVideo?button('reward-item:'+item.id,`${tr('itemVideo')} ${tr(item.id)}`,'',rewardPending||!canWorkshopReward(save,item.id)?'disabled':''):''}${button('use:'+item.id,tr('use'),'primary',!usable||rewardPending?'disabled':'')}</div></article>`;
    }).join('')}</div>${modal.notice?`<p class="shop-notice" role="status">${esc(modal.notice)}</p>`:''}<section class="shop-terms"><h3>${tr('coinSources')}</h3><ul>${['coinsClear','coinsStar','coinsScore'].map(k=>`<li>${tr(k)}</li>`).join('')}</ul><p>${tr('coinsCap')}</p></section><p class="fine">${tr('stockTerms')}</p>${button('close',tr('back'),'primary',rewardPending?'disabled':'')}`;
  }
  if(t==='rewind')html=`<h2>${tr('rewindTitle')}</h2><p>${tr('rewindBody')}</p><p>${tr('stock')}: ${save.inventory.rewind}</p><div class="menu-actions">${button('confirm-undo',tr('undo'),'primary',canUndo(save,state)?'':'disabled')}${button('cancel-undo',tr('cancel'))}</div>`;
  if(t==='restart')html=`<h2>${tr('restartTitle')}</h2><p>${tr('restartBody')}</p><div class="menu-actions">${button('confirm-restart',tr('restart'),'primary')}${button('cancel-restart',tr('cancel'))}</div>`;
  if(t==='paid-hint'){
    const q=quoteHint(save,state);
    html=`<h2>${tr('hintTitle')}</h2><p>${tr('hintBody')}</p><p class="hint-balance">${tr('coins')}: ${save.coins}</p>${save.coins<q.cost?`<p class="warning">${tr('noFunds')}</p>`:''}<div class="menu-actions">${button('confirm-hint',tr('hintBuy'),'primary',q.available?'':'disabled')}${button('cancel-hint',tr('cancel'))}</div><p class="fine">${tr('hintTerms')}</p>`;
  }
  if(t==='lost')html=`<h2>${tr('lost')}</h2><p>${tr('lostBody')}</p><div class="menu-actions">${button('confirm-restart',tr('restart'),'primary',rewardPending?'disabled':'')}${button('undo',`${tr('rewind')} · ${save.inventory.rewind}`,'',!state.history.length||rewardPending?'disabled':'')}${button('shop',tr('shop'),'',rewardPending?'disabled':'')}${!state.usedReward&&platform.canReward()?button('reward',rewardPending?tr('waiting'):tr('video'),'',rewardPending?'disabled':''):''}${button('map',tr('map'),'',rewardPending?'disabled':'')}</div><p class="fine">${!state.usedReward&&platform.canReward()?tr('videoTerms'):tr('noVideo')}</p>${message?`<p class="warning">${esc(message)}</p>`:''}`;
  if(t==='win'){
    const c=Math.floor(state.level/6),star=state.moves>=l.star;
    html=`<div class="result-art">${islandArt(c,chapterCount(c))}</div><h2>${modal.first?tr('won'):tr('stageDone')}</h2><p>${modal.first?tr('firstReward'):tr('againReward')}</p><div class="result-stats"><b>${tr('score')}: ${state.score||0}</b><b class="earned-coins">+${modal.coinsEarned||0} ◉</b><b>${tr('left')}: ${state.moves}</b><span>${star?'★ '+tr('star'):'☆ '+tr('noStar')}</span><small>${tr('best')}: ${save.best[state.level]} · ☆ ${tr('starGoal')} ${l.star}</small></div><div class="menu-actions">${button('next',state.level===levels.length-1?tr('finish'):tr('resultNext'),'primary')}${button('map',tr('map'))}</div>`;
  }
  if(t==='ending')html=`<div class="result-art">${islandArt(chapters.length-1,6)}</div><h2>${tr('complete')}</h2><p>${tr('ending')}</p><p>★ ${tr('allStars')}: ${save.best.filter((n,i)=>n!==null&&n>=levels[i].star).length}/${levels.length}</p>${button('map',tr('choose'),'primary')}`;
  modalRoot.innerHTML=`<div class="scrim"><section class="dialog ${t==='help'?'help-dialog':''}" role="dialog" aria-modal="true" aria-label="${tr(t==='intro'?'help':t==='lost'?'lost':t==='win'?'won':t==='ending'?'complete':t==='restart'?'restartTitle':t==='rewind'?'rewindTitle':t==='paid-hint'?'hintTitle':t)}">${html}</section></div>`;
  modalRoot.querySelector('button:not([disabled]),select')?.focus({preventScroll:true});
}
function begin(id){
  if(id>Math.min(save.best.filter(n=>n!==null).length,levels.length-1)){message=tr('locked');render();return;}
  attempt++;closeModal();screen='game';state=save.active?.level===id?clone(save.active):createState(levels[id]);selection=-1;selectionArmed=false;booster=null;message='';mapChapter=Math.floor(id/6);persist();render();
  const key=levels[id].intro;if(key&&!save.seen.includes(key))openModal('intro',{key});else if(state.moves<=0&&!won(state,levels[id]))openModal('lost');
}
function selectCell(i){
 if(modal||pauseReasons.size||busy||screen!=='game'||state.moves<=0)return;
 const current=selectedPreview();
 const repeat=selectionArmed&&current.valid&&(booster?booster!=='shuffle'&&i===selection:current.kind==='group'?current.group.includes(i):i===selection);
 if(repeat){void fire();return;}
 selection=i;selectionArmed=true;
 const p=selectedPreview();message=p.valid?'':booster?tr('boosterAim'):tr(p.kind==='frozen'?(state.vines[i]?'blockedVine':'frozen'):p.kind==='crate'?'blockedCrate':'invalid');
 audio.play(p.valid?'select':'invalid');render();app.querySelector(`[data-cell="${i}"]`)?.focus({preventScroll:true});
}
async function fire(){
 if(modal||pauseReasons.size||busy||screen!=='game')return;
 if(booster&&!save.inventory[booster])return;
 const used=booster,result=used?applyBooster(state,used,selection,orientation):apply(state,selection,orientation);if(!result)return;
 const before=clone(state),token=attempt;
 if(used)save.inventory[used]--;
 busy=true;state=result.state;selection=-1;selectionArmed=false;booster=null;
 const opened=before.buds.filter((n,i)=>n>0&&state.buds[i]===0).length;
 const points=result.preview.points||0;
 message=`+${points} ${tr('score').toLowerCase()}${!used&&state.combo?` · ${tr('combo')} ×${(1+state.combo*.25).toLocaleString(lang)}`:''}${opened?` · ${tr('bloom')}: ${opened}`:''}`;
 save.active=state;const complete=won(state,levels[state.level]);let award=null;
 if(complete){award=recordClear(save,state);save=award.save;storage.save(save);adPolicy.complete();}else persist();
 render();audio.play(used?'booster':state.combo?'combo':result.preview.bloom?'bloom':'clear',result.preview.cells.length);
 try{await playTurn({app,before,result,lang,onLand:()=>audio.play('fall'),reduced:save.prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches});}
 finally{busy=false;app.querySelector('.board')?.setAttribute('aria-busy','false');}
 if(token!==attempt)return;
 if(complete){audio.play('win');openModal('win',award);}else if(state.moves<=0)openModal('lost');
}
function takeUndo(){
 if(rewardPending||busy||screen!=='game'||won(state,levels[state.level])||!state.history.length)return;
 if(!save.inventory.rewind){openModal('shop',{notice:tr('noRewind'),returnTo:modal?.type==='lost'?'lost':null});return;}
 if(!canUndo(save,state))return;
 openModal('rewind',{returnTo:modal?.type||null});
}
function confirmUndo(){
 if(modal?.type!=='rewind'||rewardPending||busy)return;
 const result=consumeUndo(save,state);if(!result.ok)return;
 save=result.save;state=result.state;selection=-1;selectionArmed=false;booster=null;message='';
 closeModal();persist();render();if(state.moves<=0)openModal('lost');
}
function returnFromModal(){
 const previous=modal?.returnTo;closeModal();
 if(previous==='lost'&&state.moves<=0)openModal('lost');else if(previous==='shop')openModal('shop',{returnTo:state.moves<=0?'lost':null});else if(previous==='menu')openModal('menu');
}
function takeHint(confirmed=false){
 if(rewardPending||busy||booster||screen!=='game'||(modal&&modal.type!=='paid-hint'))return;
 const q=quoteHint(save,state);
 if(q.cost>0&&!confirmed){openModal('paid-hint');return;}
 const result=consumeHint(save,state);
 if(!result.ok){if(modal?.type==='paid-hint')drawModal();else{message=tr(result.reason==='insufficient-funds'?'noFunds':'hintUnavailable');render();}return;}
 save=result.save;selection=result.action.index;orientation=result.action.orientation;selectionArmed=false;message='';
 if(modal?.type==='paid-hint')closeModal();persist();render();
}
async function workshopReward(item='coins'){
 if(rewardPending||modal?.type!=='shop'||!canWorkshopReward(save,item))return;
 adPolicy.interaction();
 if(!platform.canReward())return;
 if(!storage.commit(save,save)){modal.notice=tr('saveWarning');drawModal();return;}
 rewardPending=true;const token=attempt,milestone=save.best.filter(n=>n!==null).length;let granted=null,saveFailed=false;
 modal.notice='';drawModal();
 await platform.reward(()=>{
   if(token!==attempt||modal?.type!=='shop')return;
   const result=grantWorkshopReward(save,item,milestone);
   if(result.ok){if(storage.commit(result.save,save)){save=result.save;granted=result;}else saveFailed=true;}
 });rewardPending=false;adPolicy.interaction();
 if(token!==attempt||modal?.type!=='shop')return;
 if(granted){modal.notice=item==='coins'?tr('shopVideoOk').replace('20',String(granted.coinsEarned)):`${tr('itemVideoOk')} ${tr(item)} +1`;audio.play('coin');}
 else modal.notice=tr(saveFailed?'saveWarning':'shopVideoFailed');
 render();drawModal();
}
async function reward(){
  if(rewardPending||state.usedReward||state.moves!==0||modal?.type!=='lost')return;
  adPolicy.interaction();
  if(!storage.commit(save,save)){message=tr('saveWarning');drawModal();return;}
  rewardPending=true;message='';const token=attempt;let granted=false,saveFailed=false;drawModal();
  await platform.reward(()=>{
    if(token!==attempt||state.usedReward||state.moves!==0||modal?.type!=='lost')return;
    const next=clone(save);next.active=clone(state);next.active.usedReward=true;next.active.moves+=3;
    if(storage.commit(next,save)){save=next;state=next.active;granted=true;}else saveFailed=true;
  });rewardPending=false;adPolicy.interaction();
  if(token!==attempt)return;
  if(granted){closeModal();message=tr('videoOk');render();}else{message=tr(saveFailed?'saveWarning':'videoFail');drawModal();}
}
async function nextStage(){
  if(transitionPending||modal?.type!=='win'||!won(state,levels[state.level]))return;
  transitionPending=true;
  // The completion save and SDK request happen in this click, before any await.
  const durable=storage.save(save);
  if(durable&&adPolicy.eligible()&&platform.canInterstitial()){
    adPolicy.interaction();await platform.interstitial();adPolicy.interaction();
  }
  if(state.level===levels.length-1){closeModal();screen='map';mapChapter=chapters.length-1;render();openModal('ending');}
  else{save.active=null;begin(state.level+1);}
  transitionPending=false;sync();
}
function action(name){
  if([...pauseReasons].some(r=>r!=='menu')||rewardPending||transitionPending||busy)return;
  if(name.startsWith('reward-item:')){void workshopReward(name.slice(12));return;}
  if(name.startsWith('level:')){begin(Number(name.split(':')[1]));return;}
  if(name.startsWith('chapter:')){mapChapter=Number(name.split(':')[1]);render();return;}
  if(name.startsWith('buy:')){if(modal?.type!=='shop')return;const item=name.slice(4),r=purchase(save,item);if(r.ok){if(storage.commit(r.save,save)){save=r.save;modal.notice=tr('bought');audio.play('coin');}else modal.notice=tr('saveWarning');}else modal.notice=tr(r.reason==='stock-full'?'fullStock':'noFunds');render();drawModal();return;}
  if(name.startsWith('use:')){const item=name.slice(4);if(modal?.type!=='shop'||!SHOP.some(p=>p.id===item)||!save.inventory[item]||screen!=='game'||won(state,levels[state.level]))return;if(item==='rewind'){takeUndo();return;}if(state.moves<=0)return;booster=item;selection=item==='shuffle'?0:-1;selectionArmed=false;message='';closeModal();render();return;}
  switch(name){
    case 'light':void fire();break;
    case 'shop':openModal('shop',{returnTo:modal?.type==='lost'?'lost':null});break;
    case 'resume-game':if(save.active)begin(save.active.level);break;
    case 'confirm-undo':confirmUndo();break;
    case 'cancel-undo':returnFromModal();break;
    case 'reward-shop':void workshopReward();break;
    case 'cancel-booster':booster=null;selection=-1;selectionArmed=false;message='';render();break;
    case 'undo':takeUndo();break;
    case 'hint':if(!modal)takeHint();break;
    case 'confirm-hint':if(modal?.type==='paid-hint')takeHint(true);break;
    case 'cancel-hint':case 'cancel-restart':returnFromModal();break;
    case 'rotate':if(!modal){orientation=orientation==='h'?'v':'h';message='';render();}break;
    case 'menu':openModal('menu');break;
    case 'help':openModal('help');break;
    case 'restart':openModal('restart',{returnTo:'menu'});break;
    case 'restart-game':if(screen==='game'&&!modal)openModal('restart');break;
    case 'close':case 'close-shop':returnFromModal();break;
    case 'dismiss-intro':if(!save.seen.includes(modal.key))save.seen.push(modal.key);persist();closeModal();break;
    case 'confirm-restart':{const id=state.level;save.active=null;begin(id);break;}
    case 'map':booster=null;closeModal();if(screen==='game'&&!won(state,levels[state.level])){save.active=clone(state);storage.save(save);}screen='map';message='';render();break;
    case 'next':void nextStage();break;
    case 'ending':openModal('ending');break;
    case 'sound':case 'music':case 'motion':save.prefs[name]=!save.prefs[name];persist();render();drawModal();break;
    case 'reward':void reward();break;
  }
  sync();
}
document.addEventListener('pointerdown',()=>void audio.unlock(),{passive:true});
document.addEventListener('click',e=>{const cell=e.target.closest('[data-cell]');if(cell){selectCell(Number(cell.dataset.cell));return;}const b=e.target.closest('[data-action]');if(b&&!b.disabled){if(modal&&!modalRoot.contains(b))return;action(b.dataset.action);void audio.unlock();}});
document.addEventListener('change',e=>{if(e.target.id==='language'){if([...pauseReasons].some(r=>r!=='menu')){e.target.value=lang;return;}lang=e.target.value;save.prefs.lang=lang;message='';persist();render();drawModal();}});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if([...pauseReasons].some(r=>r!=='menu')){e.preventDefault();return;}
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(busy){e.preventDefault();return;}
  if(e.key==='Tab'&&modal){const items=[...modalRoot.querySelectorAll('button:not([disabled]),select')];if(items.length){const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}
  if(e.target.matches('input,select,textarea'))return;
  if(e.code==='Escape'){e.preventDefault();if(rewardPending)return;if(modal){if(modal.type==='menu'||modal.type==='help'||modal.type==='restart'||modal.type==='shop'||modal.type==='rewind'||modal.type==='paid-hint')returnFromModal();else if(modal.type==='intro')action('dismiss-intro');}else if(booster)action('cancel-booster');else action('menu');return;}
  if(modal||pauseReasons.size||screen!=='game')return;
  void audio.unlock();
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let i=Number(document.activeElement.dataset.cell??(selection<0?0:selection));if(e.key==='ArrowLeft'&&i%6>0)i--;if(e.key==='ArrowRight'&&i%6<5)i++;if(e.key==='ArrowUp'&&i>=6)i-=6;if(e.key==='ArrowDown'&&i<30)i+=6;app.querySelector(`[data-cell="${i}"]`)?.focus();return;}
  if(e.code==='Space'&&(e.target.closest('.board')||e.target===document.body)){e.preventDefault();fire();}
  else if(e.code==='KeyU'){e.preventDefault();takeUndo();}else if(e.code==='KeyH'){e.preventDefault();action('hint');}else if(e.code==='KeyQ'){e.preventDefault();action('rotate');}
});
document.addEventListener('visibilitychange',()=>setPause('visibility',document.hidden));
window.addEventListener('blur',()=>setPause('blur',true));window.addEventListener('focus',()=>setPause('blur',false));
window.addEventListener('pagehide',()=>{persist();setPause('page',true);});window.addEventListener('pageshow',()=>setPause('page',false));
persist();render();
if(storage.warning)message=tr('saveWarning');
const firstKey=levels[state.level].intro;
if(screen==='game'){if(firstKey&&!save.seen.includes(firstKey))openModal('intro',{key:firstKey});else if(state.moves<=0)openModal('lost');}
await document.fonts.ready;
platform.ready();void platform.init().then(()=>{sync();if(modal?.type==='shop'||modal?.type==='lost')drawModal();});
