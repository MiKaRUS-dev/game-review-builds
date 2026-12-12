// Discrete packing rules: cells[0] is always the cat's head. No reflection.
export function shape(cells, rotation=0) {
  let out=cells.map(([x,y])=>[x,y]);
  for(let i=0;i<rotation%4;i++)out=out.map(([x,y])=>[-y,x]);
  const mx=Math.min(...out.map(c=>c[0])),my=Math.min(...out.map(c=>c[1]));
  return out.map(([x,y])=>[x-mx,y-my]);
}
export function cellsAt(piece,p) {return shape(piece.cells,p.r).map(([x,y])=>[x+p.x,y+p.y]);}
export function fromHead(piece,rotation,cursor){const head=shape(piece.cells,rotation)[0];return {x:cursor[0]-head[0],y:cursor[1]-head[1],r:rotation};}
export function touching(a,b){return a.some(([x,y])=>b.some(([u,v])=>Math.abs(x-u)+Math.abs(y-v)===1));}
export function legal(level,placed,id,p) {
  if(!Number.isInteger(id)||!level.pieces[id]||!p||![p.x,p.y,p.r].every(Number.isInteger)||p.r<0||p.r>3)return false;
  const cells=cellsAt(level.pieces[id],p),blocked=new Set(level.blocked.map(c=>c.join(',')));
  for(const [key,pos] of Object.entries(placed))if(+key!==id)for(const c of cellsAt(level.pieces[key],pos))blocked.add(c.join(','));
  if(cells.some(([x,y])=>x<0||y<0||x>=level.w||y>=level.h||blocked.has([x,y].join(','))))return false;
  const pillow=level.pillows[id];
  if(pillow&&cells[0].join(',')!==pillow.join(','))return false;
  for(const pair of level.friends||[])if(pair.includes(id)){const other=pair.find(i=>i!==id);if(placed[other]&&!touching(cells,cellsAt(level.pieces[other],placed[other])))return false;}
  return true;
}
export function validPlacement(level,placed) {
  if(!placed||typeof placed!=='object'||Array.isArray(placed)||Object.keys(placed).length>level.pieces.length)return false;
  if(!Object.entries(placed).every(([i,p])=>String(+i)===i&&Number.isInteger(+i)&&+i>=0&&+i<level.pieces.length&&p&&[p.x,p.y,p.r].every(Number.isInteger)&&p.r>=0&&p.r<=3))return false;
  return Object.entries(placed).every(([i,p])=>legal(level,placed,+i,p));
}
export function won(level,placed) {return validPlacement(level,placed)&&Object.keys(placed).length===level.pieces.length;}
export function options(level,id) {
  const out=[]; const seen=new Set();
  for(let r=0;r<4;r++)for(let y=0;y<level.h;y++)for(let x=0;x<level.w;x++) {
    const p={x,y,r};if(!legal(level,{},id,p))continue;
    const cells=cellsAt(level.pieces[id],p),key=(level.pillows[id]?cells[0].join(',')+':':'')+cells.map(c=>c.join(',')).sort().join(';');
    if(!seen.has(key)){seen.add(key);out.push(p);}
  }return out;
}
export function solve(level,placed={},limit=1,budget=250000) {
  if(!validPlacement(level,placed))return {solutions:[],nodes:0,exhausted:false};
  const mask=(id,p)=>cellsAt(level.pieces[id],p).reduce((m,[x,y])=>m|(1n<<BigInt(y*level.w+x)),0n);
  const opts=level.pieces.map((_,i)=>options(level,i).map(p=>({p,m:mask(i,p)}))),solutions=[];let nodes=0,exhausted=false;
  let initialMask=0n;for(const [i,p]of Object.entries(placed))initialMask|=mask(+i,p);
  function visit(state,occupied){if(++nodes>budget){exhausted=true;return;}if(Object.keys(state).length===level.pieces.length){solutions.push({...state});return;}
    let chosen=-1,candidates=null;
    for(let i=0;i<level.pieces.length;i++)if(!state[i]){const a=opts[i].filter(o=>!(o.m&occupied)&&(!(level.friends?.length)||legal(level,state,i,o.p)));if(!a.length)return;if(!candidates||a.length<candidates.length){chosen=i;candidates=a;}}
    for(const {p,m} of candidates){state[chosen]=p;visit(state,occupied|m);delete state[chosen];if(solutions.length>=limit||exhausted)return;}
  }visit({...placed},initialMask);return {solutions,nodes,exhausted};
}
