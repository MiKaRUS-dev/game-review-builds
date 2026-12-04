import {heroSkill} from './heroes.js';
import {skillPortraits,HERO_ROWS} from './hero-art.js';

export function skillMarkup(heroId,details){
 const skill=details||heroSkill(heroId),image=skillPortraits[HERO_ROWS[heroId]??0];
 return `<span class="hero-skill">${image?`<img src="${image}" alt="">`:''}<span><span class="skill-caption">Навык · E</span><b>${skill.name}</b><span class="skill-description">${skill.description}</span><span class="skill-cooldown">${details?'Перезарядка':'Базовая перезарядка'} ${Number(skill.cooldown.toFixed(1)).toLocaleString('ru-RU')} с.</span></span></span>`;
}
export function syncSkillArt(button,skill){
 const source=skillPortraits[skill.icon];
 if(!source||button.dataset.skillArt===String(skill.icon))return;
 button.querySelector('.ability-medallion')?.remove();
 const image=document.createElement('img');image.className='ability-medallion';image.alt='';image.src=source;
 button.prepend(image);button.dataset.skillArt=String(skill.icon);
}
