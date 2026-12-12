export const SAVE_KEY='spark-workshop-v1';
export const fresh=()=>({version:3,coins:0,cleared:[],mastered:[],owned:[],hints:[],hintGift:true,selectedBall:'standard',settings:{theme:'dark',sound:true,music:true,reduced:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,volume:.45},last:0});
export function validate(raw,count=24){
 if(!raw||![1,2,3].includes(raw.version))throw Error('Unknown save');
 const owned=Array.isArray(raw.owned)?raw.owned:[];
 const refund=raw.version===1?(owned.includes('heavy')?60:0)+(owned.includes('rubber')?80:0):0;
 const ids=arr=>Array.isArray(arr)?[...new Set(arr.filter(n=>Number.isInteger(n)&&n>=0&&n<count))]:[];
 return {version:3,coins:Math.min(999999,Math.max(0,Number.isFinite(raw.coins)?Math.floor(raw.coins):0)+refund),cleared:ids(raw.cleared),mastered:ids(raw.mastered).filter(n=>ids(raw.cleared).includes(n)),owned:owned.includes('lens')?['lens']:[],hints:ids(raw.hints),hintGift:raw.version<3||raw.hintGift!==false,selectedBall:['standard','heavy','rubber','pulse','sticky'].includes(raw.selectedBall)?raw.selectedBall:'standard',settings:{theme:raw.settings?.theme==='light'?'light':'dark',sound:raw.settings?.sound!==false,music:raw.settings?.music!==false,reduced:raw.settings?.reduced===true,volume:Math.min(1,Math.max(0,Number.isFinite(raw.settings?.volume)?raw.settings.volume:.45))},last:Math.max(0,Math.min(count-1,Number.isInteger(raw.last)?raw.last:0))};
}
export function load(storage,count){
 try{const raw=storage.getItem(SAVE_KEY);if(!raw)return {data:fresh(),warning:''};return {data:validate(JSON.parse(raw),count),warning:''};}
 catch{try{const backup=storage.getItem(SAVE_KEY+'-backup');if(backup)return {data:validate(JSON.parse(backup),count),warning:'Восстановлена резервная копия сохранения.'};}catch{}
 return {data:fresh(),warning:'Сохранение недоступно. Можно играть; прогресс может не сохраниться.'};}
}
export function save(storage,data){try{const text=JSON.stringify(data);storage.setItem(SAVE_KEY,text);storage.setItem(SAVE_KEY+'-backup',text);return true;}catch{return false;}}
export function award(data,id,mastery){let n=0;if(!data.cleared.includes(id)){data.cleared.push(id);n+=20;}if(mastery&&!data.mastered.includes(id)){data.mastered.push(id);n+=10;}data.coins+=n;return n;}
export function purchase(data,id,cost){if(id!=='lens'||cost!==100||data.owned.includes(id)||data.coins<cost)return false;data.coins-=cost;data.owned.push(id);return true;}
export function unlockHint(data,index,count=24){
 if(!Number.isInteger(index)||index<0||index>=count||data.hints.includes(index))return false;
 if(data.hintGift)data.hintGift=false;else if(data.coins>=10)data.coins-=10;else return false;
 data.hints.push(index);return true;
}
