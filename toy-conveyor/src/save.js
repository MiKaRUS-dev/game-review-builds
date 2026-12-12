import {contracts,upgrades} from './contracts.js';import {validRun,newRun} from './core.js';
export const KEY='toy-conveyor-v1';
export function fresh(){return {version:2,coins:0,completed:[],medals:[],upgrades:[],bonus:[],settings:{sound:true,music:true,reduced:false,volume:.55},run:null};}
function validProfile(d){if(!d||![1,2].includes(d.version)||!Number.isInteger(d.coins)||d.coins<0||d.coins>100000)return false;
 for(const k of ['completed','medals','bonus'])if(!Array.isArray(d[k])||new Set(d[k]).size!==d[k].length||!d[k].every(i=>Number.isInteger(i)&&i>=0&&i<contracts.length))return false;
 if(!d.completed.every((n,i)=>n===i)||!d.medals.every(i=>d.completed.includes(i))||!d.bonus.every(i=>d.completed.includes(i)))return false;
 if(!Array.isArray(d.upgrades)||new Set(d.upgrades).size!==d.upgrades.length||!d.upgrades.every(id=>upgrades.some(u=>u.id===id)))return false;
 return !!d.settings&&['sound','music','reduced'].every(k=>typeof d.settings[k]==='boolean')&&Number.isFinite(d.settings.volume)&&d.settings.volume>=0&&d.settings.volume<=1;
}
export function validate(d){return validProfile(d)&&d.version===2&&(!d.run||(validRun(d.run)&&d.run.index<=d.completed.length));}
export function migrate(d){if(!validProfile(d))return null;if(d.version===2)return validate(d)?d:null;
 const index=Number.isInteger(d.run?.index)&&d.run.index>=0&&d.run.index<=Math.min(d.completed.length,11)?d.run.index:Math.min(d.completed.length,11);
 return {...d,version:2,run:newRun(index)};
}
export function load(storage){try{const raw=storage.getItem(KEY);for(const [text,backup] of [[raw,false],[storage.getItem(KEY+'-backup'),true]])if(text){try{const old=JSON.parse(text),data=migrate(old);if(data)return {data,message:old.version===1?'Цеха обновлены. Монеты и покупки сохранены; текущий заказ начат заново.':backup?'Восстановлена резервная копия.':''};}catch{}}
 return {data:fresh(),message:raw?'Сохранение повреждено. Начата новая мастерская.':''};}catch{return {data:fresh(),message:'Хранилище недоступно: прогресс сохранится только до закрытия игры.'};}}
export function save(storage,data){try{const text=JSON.stringify(data);storage.setItem(KEY,text);storage.setItem(KEY+'-backup',text);return true;}catch{return false;}}
export function award(data,run){if(!run.done)return 0;let reward=0;if(!data.completed.includes(run.index)){data.completed.push(run.index);data.completed.sort((a,b)=>a-b);data.coins+=30;reward=30;}if(!run.returns&&!data.medals.includes(run.index))data.medals.push(run.index);return reward;}
export function buy(data,id){const item=upgrades.find(x=>x.id===id);if(!item||data.upgrades.includes(id)||data.coins<item.cost)return false;data.coins-=item.cost;data.upgrades.push(id);return true;}
