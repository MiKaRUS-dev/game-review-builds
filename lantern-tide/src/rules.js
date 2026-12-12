export const SIZE = 6;
export const special = t => t === 'h' || t === 'v' || t === 's';
export const clone = value => JSON.parse(JSON.stringify(value));
const layer = (s,key,i) => s[key]?.[i] || 0;
const blocked = (s,i) => s.ice[i] || layer(s,'crates',i) || layer(s,'vines',i);
const boosters = ['hammer','beam','sun','shuffle'];
export function neighbors(i) {
  const x=i%6,y=Math.floor(i/6), a=[];
  if(x>0)a.push(i-1); if(x<5)a.push(i+1); if(y>0)a.push(i-6); if(y<5)a.push(i+6);
  return a;
}
function random(s) { let n=s.seed>>>0; n^=n<<13;n^=n>>>17;n^=n<<5; s.seed=n>>>0||1; return s.seed/4294967296; }
function newTile(s) { return Math.floor(random(s)*s.colors); }
export function group(board,index,test=t=>t===board[index]) {
  if(!test(board[index],index))return [];
  const seen=new Set([index]), stack=[index];
  while(stack.length) for(const j of neighbors(stack.pop())) if(!seen.has(j)&&test(board[j],j)) {seen.add(j);stack.push(j);}
  return [...seen].sort((a,b)=>a-b);
}
export function createState(level) {
  const s={level:level.id,board:[],ice:Array(36).fill(0),buds:Array(36).fill(0),crates:Array(36).fill(0),vines:Array(36).fill(0),bells:(level.bells||[]).slice(),seed:level.seed,colors:level.colors||4,moves:level.moves,turn:0,collected:[0,0,0,0],direction:level.gravity||'down',wind:!!level.wind,usedReward:false,score:0,combo:0,history:[]};
  for(let i=0;i<36;i++)s.board.push(newTile(s));
  if(level.board)s.board=level.board.slice();
  for(const key of ['ice','buds','crates','vines'])for(const [i,n] of level[key]||[])s[key][i]=n;
  ensureMove(s);
  return s;
}
export function won(s,level) {return s.buds.every(n=>n===0)&&(s.crates||[]).every(n=>n===0)&&(level.targets||[0,0,0,0]).every((n,c)=>s.collected[c]>=n);}
export function footprint(type,i) {
  const x=i%6,y=Math.floor(i/6), cells=[];
  for(let j=0;j<36;j++){const a=j%6,b=Math.floor(j/6);if(type==='h'?b===y:type==='v'?a===x:Math.abs(a-x)<=1&&Math.abs(b-y)<=1)cells.push(j);}
  return cells;
}
function emptyPreview() {
  return {valid:false,cells:[],group:[],kind:'invalid',create:null,chains:0,bells:[],bloom:0,thaw:0,crates:0,vines:0,crateCells:[],vineCells:[],collect:[0,0,0,0],points:0,multiplier:1};
}
function validInput(s,index,orientation) {
  return Number.isInteger(index)&&index>=0&&index<36&&s.moves>0&&['h','v'].includes(orientation);
}
function finishPreview(s,effects,activated,g,kind,created,booster=null) {
  const bells=new Set(),add=arr=>arr.forEach(i=>effects.add(i));
  let changed=true;
  while(changed){
    changed=false;
    for(const i of [...effects]){
      if(blocked(s,i))continue;
      if(special(s.board[i])&&!activated.has(i)){activated.add(i);add(footprint(s.board[i],i));changed=true;}
      if(s.bells.includes(i)&&!bells.has(i)){bells.add(i);add(footprint('h',i));changed=true;}
    }
  }
  const cells=[...effects].sort((a,b)=>a-b),collect=[0,0,0,0],crateCells=[],vineCells=[];
  let bloom=0,thaw=0;
  for(const i of cells){
    if(layer(s,'crates',i)){crateCells.push(i);continue;}
    if(s.ice[i]){thaw++;continue;}
    if(layer(s,'vines',i)){vineCells.push(i);continue;}
    if(s.buds[i])bloom++;
    if(!special(s.board[i]))collect[s.board[i]]++;
  }
  const powerful=activated.size>0||!!created||cells.length>=8;
  const combo=booster?(s.combo||0):powerful?Math.min(5,(s.combo||0)+1):0;
  const multiplier=booster?1:1+combo*.25;
  const base=collect.reduce((a,b)=>a+b,0)*60+thaw*30+crateCells.length*60+vineCells.length*40+bloom*120+activated.size*100;
  const p={valid:true,cells,group:g,kind,create:created,chains:activated.size,bells:[...bells],bloom,thaw,crates:crateCells.length,vines:vineCells.length,crateCells,vineCells,collect,points:Math.min(100000000-(s.score||0),Math.round(base*multiplier)),multiplier};
  if(booster)p.booster=booster;
  if(created){const copy=clone(s);resolve(copy,p);p.create.landing=copy.createdAt;}
  return p;
}
export function preview(s,index,orientation='h') {
  const empty=emptyPreview();
  if(!validInput(s,index,orientation))return empty;
  if(layer(s,'crates',index))return {...empty,kind:'crate'};
  const t=s.board[index],g=special(t)?group(s.board,index,(t,i)=>special(t)&&!blocked(s,i)):group(s.board,index,(t,i)=>t===s.board[index]&&!layer(s,'crates',i));
  if(!special(t)&&g.length<2)return empty;
  if(special(t)&&blocked(s,index))return {...empty,kind:'frozen'};
  const effects=new Set(),activated=new Set(),add=arr=>arr.forEach(i=>effects.add(i));
  let kind='group',created=null;
  if(special(t)){
    const suns=g.filter(i=>s.board[i]==='s').length;
    if(g.length>=2){
      if(suns>=2){kind='doubleSun';add(Array.from({length:36},(_,i)=>i));}
      else if(suns){kind='sunBeam';const origin=g.find(i=>s.board[i]==='s'),x=origin%6,y=Math.floor(origin/6);add(Array.from({length:36},(_,i)=>i).filter(i=>Math.abs(i%6-x)<=1||Math.abs(Math.floor(i/6)-y)<=1));}
      else{kind='doubleBeam';for(const i of g)add([...footprint('h',i),...footprint('v',i)]);}
      add(g);g.forEach(i=>activated.add(i));
    }else{kind=t==='s'?'sun':'beam';add(footprint(t,index));activated.add(index);}
  }else{
    add(g);
    for(const i of g)for(const j of neighbors(i))if(layer(s,'crates',j))effects.add(j);
    const count=g.filter(i=>!blocked(s,i)).length;
    if(count>=5&&!blocked(s,index))created={type:count>=8?'s':orientation,index,landing:index};
  }
  return finishPreview(s,effects,activated,g,kind,created);
}
export function previewBooster(s,type,index,orientation='h') {
  if(!boosters.includes(type)||!validInput(s,index,orientation))return emptyPreview();
  if(type==='shuffle') {
    const cells=s.board.map((_,i)=>i).filter(i=>!blocked(s,i));
    if(cells.length<2||cells.every(i=>s.board[i]===s.board[cells[0]]))return emptyPreview();
    return {...emptyPreview(),valid:true,kind:'shuffle',booster:type,cells};
  }
  return finishPreview(s,new Set(type==='hammer'?[index]:footprint(type==='sun'?'s':orientation,index)),new Set(),[],type,null,type);
}
function resolve(s,p){
  s.crates ||= Array(36).fill(0);s.vines ||= Array(36).fill(0);
  const marked=p.create?{...p.create}:null,frozen=s.board.map((_,i)=>!!blocked(s,i));
  for(const i of p.cells){
    if(s.crates[i]){s.crates[i]--;continue;}
    if(s.ice[i]){s.ice[i]--;continue;}
    if(s.vines[i]){s.vines[i]--;continue;}
    if(s.buds[i])s.buds[i]--;
    if(!special(s.board[i]))s.collected[s.board[i]]=Math.min(100000000,s.collected[s.board[i]]+1);
    s.board[i]=null;
  }
  if(marked)s.board[marked.index]=marked.type;
  s.createdAt=-1;
  const motion=[];
  // Barriers present before impact hold through this fall, even on their final hit.
  for(let x=0;x<6;x++){
    let segment=[];
    const settle=()=>{
      if(!segment.length)return;
      const items=segment.filter(i=>s.board[i]!==null).map(i=>({t:s.board[i],from:i,spawn:false,created:marked&&i===marked.index}));
      const missing=segment.length-items.length;
      const fills=Array.from({length:missing},(_,k)=>({t:newTile(s),spawn:true,created:false,from:s.direction==='down'?segment[0]-6*(missing-k):segment.at(-1)+6*(k+1)}));
      const all=s.direction==='down'?[...fills,...items]:[...items,...fills];
      segment.forEach((i,k)=>{const tile=all[k];s.board[i]=tile.t;if(tile.created)s.createdAt=i;motion.push({from:tile.from,to:i,type:tile.t,spawn:tile.spawn});});
      segment=[];
    };
    for(let y=0;y<6;y++){
      const i=y*6+x;
      if(frozen[i]){settle();motion.push({from:i,to:i,type:s.board[i],spawn:false});}else segment.push(i);
    }
    settle();
  }
  return motion.sort((a,b)=>a.to-b.to);
}
function historical(s,booster=null) {
  const old=clone(s);delete old.history;delete old.createdAt;delete old.refundedBooster;delete old.refundBooster;
  if(booster)old.refundBooster=booster;
  return old;
}
function prepare(s,booster=null) {
  const next=clone(s);delete next.refundedBooster;delete next.refundBooster;
  next.crates ||= Array(36).fill(0);next.vines ||= Array(36).fill(0);
  next.score ||= 0;next.combo ||= 0;
  next.history=[...(s.history||[]),historical(s,booster)].slice(-40);
  return next;
}
function growVine(s,p) {
  if(s.turn%2||p.vines||!s.vines?.some(Boolean))return;
  const candidates=new Set();
  for(let i=0;i<36;i++)if(s.vines[i])for(const j of neighbors(i))
    if(!blocked(s,j)&&!s.buds[j]&&!s.bells.includes(j))candidates.add(j);
  const cells=[...candidates].sort((a,b)=>a-b);
  if(cells.length){const i=cells[(s.turn/2-1)%cells.length];s.vines[i]=1;p.vineGrowth=[i];}
}
export function apply(s,index,orientation='h') {
  const p=preview(s,index,orientation);if(!p.valid)return null;
  const next=prepare(s),motion=resolve(next,p);next.moves--;next.turn++;
  next.score=Math.min(100000000,(s.score||0)+p.points);
  next.combo=p.chains||p.create||p.cells.length>=8?Math.min(5,(s.combo||0)+1):0;
  if(next.wind)next.direction=next.direction==='down'?'up':'down';
  growVine(next,p);ensureMove(next);
  for(const tile of motion)tile.type=next.board[tile.to];
  return {state:next,preview:p,motion};
}
export function applyBooster(s,type,index,orientation='h') {
  const p=previewBooster(s,type,index,orientation);if(!p.valid)return null;
  const next=prepare(s,type);let motion;
  if(type==='shuffle') {
    const items=p.cells.map(i=>({from:i,type:next.board[i]}));
    for(let k=items.length-1;k>0;k--){const j=Math.floor(random(next)*(k+1));[items[k],items[j]]=[items[j],items[k]];}
    if(items.every((item,k)=>item.type===s.board[p.cells[k]]))items.push(items.shift());
    motion=next.board.map((type,i)=>({from:i,to:i,type,spawn:false}));
    p.cells.forEach((to,k)=>{next.board[to]=items[k].type;motion[to]={from:items[k].from,to,type:items[k].type,spawn:false};});
    next.createdAt=-1;
  }else motion=resolve(next,p);
  next.score=Math.min(100000000,(s.score||0)+p.points);next.combo=s.combo||0;
  // Shuffle preserves its multiset; do not recolor a tile for the free rescue.
  if(type!=='shuffle')ensureMove(next);
  for(const tile of motion)tile.type=next.board[tile.to];
  return {state:next,preview:p,motion};
}
export function undo(s) {
  if(!s.history?.length)return null;
  const before=clone(s.history[s.history.length-1]),refund=before.refundBooster;
  delete before.refundBooster;delete before.refundedBooster;
  if(s.usedReward&&!before.usedReward)before.moves+=3;
  before.usedReward=s.usedReward;
  before.history=clone(s.history.slice(0,-1));
  if(boosters.includes(refund))before.refundedBooster=refund;
  return before;
}
export function legalActions(s) {
  if(s.moves<=0)return [];
  const out=[];
  for(let i=0;i<36;i++){const p=preview(s,i);if(p.valid){out.push({index:i,orientation:'h',preview:p});if(p.create?.type==='h')out.push({index:i,orientation:'v',preview:preview(s,i,'v')});}}
  return out;
}
export function suggest(s,level){
  let best=null,score=-Infinity;
  for(const a of legalActions(s)){
    const p=a.preview;
    const useful=p.collect.reduce((n,k,c)=>n+Math.min(k,Math.max(0,(level.targets?.[c]||0)-s.collected[c])),0);
    let v=useful+p.bloom*6+p.thaw*2+p.crates*5+p.vines*2+(p.create?5:0)+p.chains;
    if(p.create){const f=footprint(p.create.type,p.create.landing);v+=f.reduce((n,i)=>n+s.buds[i]*1.5+s.ice[i]+layer(s,'crates',i)*2+layer(s,'vines',i),0);}
    if(v>score){best=a;score=v;}
  }
  return best;
}
function ensureMove(s){
  const valid=s.board.some((t,i)=>!layer(s,'crates',i)&&(special(t)?!blocked(s,i):neighbors(i).some(j=>!layer(s,'crates',j)&&s.board[j]===t)));
  if(valid){s.rescued=false;return;}
  // Free rescue keeps every special, obstacle and earned goal intact.
  for(let i=0;i<36;i++)for(const j of neighbors(i))if(!layer(s,'crates',i)&&!layer(s,'crates',j)&&!special(s.board[i])&&!special(s.board[j])){s.board[j]=s.board[i];s.rescued=true;return;}
}
