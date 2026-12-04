import {PROTOCOLS,protocolAvailable} from './protocols.js';
import {portrait,seal} from './ui-art.js';
import {WEAPONS} from './workshop.js';
import {difficultyChoices} from './codex.js';
import {DIFFICULTIES} from './campaign.js';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,cls='',disabled=false)=>`<button data-action="${action}" class="${cls}"${disabled?' disabled':''}>${label}</button>`;
export function languageControl(lang){return `<div class="language-setting"><span>Язык / Language</span><div id="language" aria-label="Язык / Language" role="group" class="filter-segments">${[['ru','Русский'],['en','English']].map(([id,label])=>`<button data-action="language:${id}" aria-pressed="${lang===id}">${label}</button>`).join('')}</div></div>`;}

export function homeView({meta,run,lang,t}){
 const ru=lang==='ru';
 const saved=run?(run.expedition?(ru?`Этап ${run.expedition.floor+1} из 18`:`Stage ${run.expedition.floor+1} of 18`):(ru?'Сохранённый рейд':'Saved raid')):'';
 return `<div class="home-scene" aria-hidden="true"><img src="assets/voyage-v31.png" alt=""></div><div class="home-content"><span class="home-kicker">BRASSWAKE</span><h1>${t('title')}</h1><nav class="home-nav" aria-label="${ru?'Главное меню':'Main menu'}">${button(run?'resume':'prepare',run?t('resume'):(ru?'В рейд':'Set sail'),'primary home-primary')}${saved?`<p class="saved-voyage">${saved} · ${escape(WEAPONS[run.loadout?.weapon||meta.weapon]?.name[lang]||t(run.kit))}</p>`:''}<div class="home-utilities">${button('codex',ru?'Энциклопедия':'Encyclopedia')}${button('settings',`${t('settings')}${ru?' <span class="language-hint">/ Settings</span>':''}`)}${button('help',t('help'))}</div></nav></div><span class="home-edition" aria-hidden="true">3.5 · BRASSWAKE</span>`;
}

export function prepareView({meta,starter,lang,t,header,captainOpen}){
 const ru=lang==='ru',difficulty=DIFFICULTIES[meta.difficulty];
 const captains=['rally','breaker','veil'].map(id=>{
  const unlocked=captainOpen(id),selected=meta.captain===id;
  return `<article class="captain-card ${selected?'selected':''}">${portrait(id)}<div class="captain-card-copy"><h3>${t(id)}</h3><p>${t(id+'Summary')}</p><details class="catalogue-details" id="captain-detail-${id}"><summary>${ru?'Приказ и параметры':'Order details'}</summary><p>${t(id+'Desc')}</p></details></div><div class="captain-card-action">${unlocked?`<button data-action="captain:${id}" aria-pressed="${selected}" class="${selected?'equipped':''}">${selected?(ru?'Выбран':'Selected'):t('choose')}</button>`:`<span class="locked-condition">${t(id==='breaker'?'firstRun':'twoWins')}</span>`}</div></article>`;
 }).join('');
 return header(ru?'Подготовка к рейду':'Prepare for a raid')+`<div class="prepare-toolbar"><span class="currency-readout">${seal('intel')}<b>${meta.intel}</b><small>${t('bank')}</small></span>${button('settings',ru?'Настройки':'Settings','quiet-button')}</div><section class="prep-section"><h3 class="section-label">${t('captain')}</h3><div class="captain-grid">${captains}</div></section><section class="loadout-grid"><article class="loadout-card"><span class="section-label">${ru?'Оружие и улучшения':'Weapon & upgrades'}</span><strong>${WEAPONS[meta.weapon].name[lang]}</strong>${button('equipment',ru?'Открыть мастерскую':'Open workshop')}</article><article class="loadout-card"><span class="section-label">${t('starter')}</span><strong>${t(starter)}</strong>${button('roster',ru?'Выбрать союзника':'Choose companion')}</article></section>${protocolView(meta,starter,lang)}<details class="difficulty-section" id="difficulty-details"><summary><span>${ru?'Сложность':'Difficulty'}</span><strong>${difficulty.name[lang]}</strong></summary>${difficultyChoices(meta,lang)}</details><div class="screen-actions launch-bar"><span>${t(meta.captain)} · ${WEAPONS[meta.weapon].name[lang]}</span>${button('start',t('board'),'primary')}</div>`;
}

export function pauseView({run,lang,t,header,details}){
 const ru=lang==='ru';
 return header(t('pause'))+`<div class="pause-layout"><nav class="pause-nav" aria-label="${ru?'Меню паузы':'Pause menu'}">${button('resume',t('continue'),'primary')}${button('settings',t('settings'))}<div class="pause-reference">${button('help',t('help'))}${button('codex',ru?'Энциклопедия':'Encyclopedia')}</div><div class="pause-exit">${button('home',t('saveExit'))}${button('end-run',ru?'Завершить рейд':'End raid','danger-quiet')}</div></nav><div class="pause-inspect"><div class="section-heading"><h3>${ru?'Сборка отряда':'Crew loadout'}</h3><span>${run.expedition?(ru?`Этап ${run.expedition.floor+1} / 18`:`Stage ${run.expedition.floor+1} / 18`):''}</span></div>${details}</div></div>`;
}

export const normalizeVolume=value=>Math.round(value*100)/100;
export function settingsView({settings,lang,t,header}){
 const ru=lang==='ru',musicVolume=normalizeVolume(settings.musicVolume),sfxVolume=normalizeVolume(settings.sfxVolume);
 return header(t('settings'))+`<div class="settings-stack"><section class="settings-group settings-language"><h3>${seal('compass')}${ru?'Язык интерфейса':'Interface language'}</h3>${languageControl(lang)}</section><section class="settings-group"><h3>${seal('sound')}${ru?'Звук':'Audio'}</h3><label class="settings-row"><span>${t('sound')}</span><input id="mute" type="checkbox"${settings.mute?'':' checked'}></label><label class="volume-row"><span>${ru?'Музыка':'Music'}</span><input id="musicVolume" type="range" min="0" max="1" step="0.01" value="${musicVolume}"><output for="musicVolume">${Math.round(musicVolume*100)}%</output></label><label class="volume-row"><span>${ru?'Звуковые эффекты':'Sound effects'}</span><input id="sfxVolume" type="range" min="0" max="1" step="0.01" value="${sfxVolume}"><output for="sfxVolume">${Math.round(sfxVolume*100)}%</output></label></section><section class="settings-group"><h3>${seal('wing')}${ru?'Изображение':'Display'}</h3><label class="settings-row"><span>${t('reduced')}</span><input id="reduced" type="checkbox"${settings.reduced?' checked':''}></label><p class="setting-note">${ru?'Уменьшает тряску камеры, вспышки и движение моделей в меню.':'Reduces camera shake, flashes and model motion in menus.'}</p></section></div><div class="screen-actions">${button('close-help',t('back'),'primary')}</div>`;
}

function protocolView(meta,starter,lang){const ru=lang==='ru';return `<details class="difficulty-section" id="protocol-details"><summary><span>${ru?'Стартовый комплект':'Starting kit'}</span><strong>${PROTOCOLS[meta.protocol||'none'].name[lang]}</strong></summary><p>${ru?'Один комплект даёт начальное усиление и помогает собрать нужную комбинацию. Все усиления также встречаются в рейде.':'One kit grants an initial upgrade to start a build. All upgrades can also be found during a raid.'}</p><div class="choices">${Object.entries(PROTOCOLS).map(([id,d])=>`<button class="choice" data-action="protocol:${id}" aria-pressed="${meta.protocol===id}"${protocolAvailable(meta,id,starter)?'':' disabled'}><strong>${d.name[lang]}</strong><small>${d.hint[lang]}</small></button>`).join('')}</div></details>`;}
