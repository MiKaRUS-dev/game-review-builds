import {HEROES,FAMILIARS,BOONS,GOALS,CHALLENGES,UPGRADES,RELICS,ENCOUNTERS,EVENTS,ENEMIES,BOSSES,DOCTRINES} from './data.js';
export const SAVE_KEY='star-coven-v1';
export function freshSave(){return {version:1,meta:{knowledge:0,totalKnowledge:0,kills:0,rooms:0,reactions:0,relics:0,wins:0,boss0:0,boss1:0,boss2:0,boss3:0,runs:0,boons:Object.fromEntries(BOONS.map(b=>[b.id,0])),heroes:['cinder','glass'],unlocked:[],goals:[],settlements:{},bonuses:{},history:[]},settings:{lang:'ru',music:.22,sfx:.4,mute:false,reduced:false},run:null};}
const finiteTree=(v,depth=0)=>depth<24&&(v===null||typeof v==='boolean'||typeof v==='string'&&v.length<1000||typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e12||Array.isArray(v)&&v.length<1500&&v.every(x=>finiteTree(x,depth+1))||typeof v==='object'&&Object.keys(v).length<1500&&Object.values(v).every(x=>finiteTree(x,depth+1)));
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const numbers=(v,keys)=>record(v)&&keys.every(k=>typeof v[k]==='number'&&Number.isFinite(v[k]));
const safeId=id=>typeof id==='string'&&id.length>0&&!['__proto__','constructor','prototype'].includes(id);
export function validRun(s){
 if(!s||s.version!==1||!finiteTree(s)||!HEROES.some(x=>x.id===s.hero)||!CHALLENGES.some(x=>x.id===s.challenge)||typeof s.id!=='string')return false;
 if(!safeId(s.id)||!numbers(s,['time','roomTime','rng','nextId','level','xp','xpNeeded','kills','rooms','reactions','knowledge','rerolls','spawnClock','spawnCount'])||!record(s.stats)||!numbers(s.stats,['damage','healed','blocked'])||!record(s.reactionKinds))return false;
 if(!numbers(s.player,['x','y','r','hp','maxHp','shield','inv','dash','dashCd','rallyCd','face','walk','cast','mirrorCd']))return false;
 if(!['fight','draft','route','event','reward','cleared','briefing','aftermath','dying','won','lost'].includes(s.phase)||!Number.isInteger(s.chapter)||s.chapter<0||s.chapter>3||!Number.isInteger(s.room)||s.room<0||s.room>3)return false;
 if(s.phase==='briefing'&&s.pendingEncounter!=='boss'&&!ENCOUNTERS.some(e=>e.id===s.pendingEncounter))return false;
 if(s.phase==='cleared'&&(!numbers(s.battleSummary,['chapter','time','kills','knowledge','heal'])||!Number.isInteger(s.battleSummary.chapter)||s.battleSummary.chapter<0||s.battleSummary.chapter>3||s.battleSummary.encounter!=='boss'&&!ENCOUNTERS.some(e=>e.id===s.battleSummary.encounter)))return false;
 if(s.phase==='dying'&&(!Number.isFinite(s.deathElapsed)||s.deathElapsed<0||s.deathElapsed>1.85||s.player.hp!==0))return false;
 if(s.corpses!==undefined&&(!Array.isArray(s.corpses)||s.corpses.length>60||s.corpses.some(b=>!numbers(b,['x','y','r','face','life','maxLife'])||b.life<=0||b.life>b.maxLife||b.maxLife>1.5||!(b.boss?BOSSES:ENEMIES).some(e=>e.id===b.kind))))return false;
 if(s.startCountdown!==undefined&&(!Number.isFinite(s.startCountdown)||s.startCountdown<0||s.startCountdown>3))return false;
 if(s.encounter!=='boss'&&!ENCOUNTERS.some(x=>x.id===s.encounter))return false;
 if(!s.player||s.player.maxHp<=0||s.player.hp<0||s.player.hp>s.player.maxHp||s.player.shield<0||s.player.x<0||s.player.x>1400||s.player.y<0||s.player.y>960)return false;
 if(!Array.isArray(s.squad)||s.squad.length<1||s.squad.length>6||new Set(s.squad.map(f=>f.kind)).size!==s.squad.length||s.squad.some(f=>!FAMILIARS.some(d=>d.id===f.kind)||![1,2,3].includes(f.rank)||![null,0,1].includes(f.evolution)||f.evolution!==null&&f.rank!==3))return false;
 if(s.squad.some(f=>!numbers(f,['id','x','y','elapsed','attack','hits','face','walk'])||f.pending&&(!numbers(f.pending,['time'])||f.pending.targetId!==null&&!Number.isInteger(f.pending.targetId))))return false;
 const arrays=['enemies','projectiles','zones','fx','gems','obstacles','objectives','telegraphs','offers','relics','unlocked','bosses','routeChoices','rewardQueue'];if(arrays.some(k=>!Array.isArray(s[k])))return false;
 if(s.enemies.length>100||s.projectiles.length>220||s.enemies.some(e=>!(e.boss?BOSSES:ENEMIES).some(x=>x.id===e.kind)||!e.status||e.maxHp<=0))return false;
 if(s.enemies.some(e=>!numbers(e,['id','x','y','hp','maxHp','r','cd','spawn','charge','attack','walk'])||!record(e.status)))return false;
 if(s.projectiles.some(b=>!numbers(b,['id','x','y','vx','vy','r','life','damage','pierce'])||!Array.isArray(b.hits)))return false;
 if(s.routeChoices.some(id=>!ENCOUNTERS.some(e=>e.id===id))||s.rewardQueue.some(k=>!['relic','recruit','upgrade'].includes(k))||s.unlocked.some(id=>!FAMILIARS.some(f=>f.id===id))||s.bosses.some(n=>!Number.isInteger(n)||n<0||n>3))return false;
 if(s.layout!==null&&s.layout!==undefined&&(!record(s.layout)||!Array.isArray(s.layout.obstacles)||s.layout.obstacles.some(o=>!numbers(o,['x','y','r'])||o.r<=0)))return false;
 if(s.relics.some(id=>!RELICS.some(x=>x.id===id))||new Set(s.relics).size!==s.relics.length)return false;
 if(!s.bonuses||!s.upgrades||Object.entries(s.upgrades).some(([id,n])=>!UPGRADES.some(x=>x.id===id&&Number.isInteger(n)&&n>=0&&n<=x.max)))return false;
 if(!DOCTRINES.some(x=>x.id===s.doctrine)||s.xp<0||s.xpNeeded<=0||s.time<0||s.roomTime<0||s.kills<0||s.knowledge<0||!Number.isInteger(s.rng))return false;
 if(s.phase==='event'&&!EVENTS.some(x=>x.id===s.event))return false;
 if(s.phase==='draft'&&(!s.offers.length||s.offers.some(o=>!['upgrade','familiar','evolve','relic','heal'].includes(o.kind)||(o.kind==='upgrade'&&!UPGRADES.some(x=>x.id===o.id))||(['familiar','evolve'].includes(o.kind)&&!FAMILIARS.some(x=>x.id===o.id))||(o.kind==='relic'&&!RELICS.some(x=>x.id===o.id)))))return false;
 if(s.offers.some(o=>o.kind==='evolve'&&(![null,0,1].includes(o.branch)||!s.squad.some(f=>f.kind===o.id&&f.rank===3&&f.evolution===null))))return false;
 return true;
}
export function normalizeSave(raw){
 const base=freshSave();if(!raw||raw.version!==1||!finiteTree(raw))return {save:base,warning:!!raw};
 const m=raw.meta;if(!m||!Number.isInteger(m.knowledge)||m.knowledge<0||!Array.isArray(m.heroes)||!Array.isArray(m.unlocked)||!m.boons||!m.settlements)return {save:base,warning:true};
 if(!record(m.settlements)||!record(m.bonuses)||!Array.isArray(m.goals)||m.goals.some(id=>!GOALS.some(g=>g.id===id))||!Array.isArray(m.history))return {save:base,warning:true};
 if(Object.entries(m.settlements).some(([id,r])=>!safeId(id)||!record(r)||r.id!==id||!numbers(r,['earned','kills','time','rooms','chapter'])||r.earned<0||!Array.isArray(r.party)||r.party.some(id=>!FAMILIARS.some(f=>f.id===id))||!Array.isArray(r.newGoals)||r.newGoals.some(id=>!GOALS.some(g=>g.id===id))))return {save:base,warning:true};
 if(Object.entries(m.bonuses).some(([id,v])=>!safeId(id)||v!==true))return {save:base,warning:true};
 for(const k of ['knowledge','totalKnowledge','kills','rooms','reactions','relics','wins','runs','boss0','boss1','boss2','boss3'])if(!Number.isFinite(m[k])||m[k]<0)return {save:base,warning:true};
 for(const b of BOONS){if(m.boons[b.id]===undefined&&!['health','power','choice'].includes(b.id))m.boons[b.id]=0;if(!Number.isInteger(m.boons[b.id])||m.boons[b.id]<0||m.boons[b.id]>b.max)return {save:base,warning:true};}
 if(m.heroes.some(id=>!HEROES.some(h=>h.id===id))||m.unlocked.some(id=>!FAMILIARS.some(f=>f.id===id)))return {save:base,warning:true};
 base.meta={...base.meta,...m};base.settings={...base.settings,...raw.settings};base.settings.lang=base.settings.lang==='en'?'en':'ru';for(const k of ['music','sfx'])base.settings[k]=Math.max(0,Math.min(1,Number(base.settings[k])||0));base.settings.mute=!!base.settings.mute;base.settings.reduced=!!base.settings.reduced;
 const valid=raw.run===null||validRun(raw.run);base.run=valid?raw.run:null;return {save:base,warning:!valid};
}
export function readSave(storage){try{const raw=storage.getItem(SAVE_KEY);return normalizeSave(raw?JSON.parse(raw):null);}catch{return {save:freshSave(),warning:true};}}
export function writeSave(storage,save){try{storage.setItem(SAVE_KEY,JSON.stringify(save));return true;}catch{return false;}}
export function settle(save,run){
 if(!['lost','won'].includes(run.phase))return null;const m=save.meta;if(m.settlements[run.id])return m.settlements[run.id];
 const earned=Math.floor((6+run.knowledge+Math.floor(run.kills/6)+(run.phase==='won'?30:0))*(run.challenge==='none'?1:1.25));
 const result={id:run.id,hero:run.hero,win:run.phase==='won',kills:run.kills,time:run.time,earned,rooms:run.rooms,chapter:run.chapter,party:run.squad.map(f=>f.kind),reactions:run.reactions,newGoals:[]};
 m.knowledge+=earned;m.totalKnowledge+=earned;m.kills+=run.kills;m.rooms+=run.rooms;m.reactions+=run.reactions;m.relics+=run.relics.length;m.runs++;if(result.win)m.wins++;
 for(const chapter of run.bosses)m['boss'+chapter]++;
 for(const g of GOALS)if(!m.goals.includes(g.id)&&m[g.stat]>=g.target){m.goals.push(g.id);result.newGoals.push(g.id);if(FAMILIARS.some(f=>f.id===g.reward))m.unlocked.push(g.reward);if(g.reward==='knowledge'){m.knowledge+=20;m.totalKnowledge+=20;result.earned+=20;}}
 m.unlocked=[...new Set(m.unlocked)];m.settlements[run.id]=result;m.history=[result,...m.history].slice(0,12);run.settled=true;
 // Keep a bounded ledger; old settled run objects are never retained after a new expedition.
 const keys=Object.keys(m.settlements);for(const key of keys.slice(0,-60)){delete m.settlements[key];delete m.bonuses[key];}return result;
}
export function buyBoon(save,id){const b=BOONS.find(x=>x.id===id),m=save.meta;if(!b||m.boons[id]>=b.max)return false;const cost=b.cost*(m.boons[id]+1);if(m.knowledge<cost)return false;m.knowledge-=cost;m.boons[id]++;return true;}
export function unlockHero(save,id){const h=HEROES.find(x=>x.id===id),m=save.meta;if(!h||m.heroes.includes(id)||m.knowledge<h.unlock)return false;m.knowledge-=h.unlock;m.heroes.push(id);return true;}
export function grantResultBonus(save,id){const m=save.meta,r=m.settlements[id];if(!r||m.bonuses[id])return false;m.bonuses[id]=true;m.knowledge+=r.earned;m.totalKnowledge+=r.earned;return true;}
