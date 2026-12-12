export const initial=l=>l.cats.map(c=>c.start);
export const occupied=(l,p,id)=>Array.from({length:l.cats[id].len},(_,k)=>l.cats[id].axis==='h'?[p[id]+k,l.cats[id].lane]:[l.cats[id].lane,p[id]+k]);
export function validWalk(l,p){
 if(!Array.isArray(p)||p.length!==l.cats.length)return false;const seen=new Set();
 for(let i=0;i<p.length;i++){if(!Number.isInteger(p[i])||p[i]<0||p[i]+l.cats[i].len>l.size)return false;for(const c of occupied(l,p,i)){const k=c.join(',');if(seen.has(k))return false;seen.add(k);}}return true;
}
export function slide(l,p,id,to){
 if(!Number.isInteger(id)||id<0||id>=p.length||!Number.isInteger(to)||to===p[id])return null;
 const c=l.cats[id];if(to<0||to+c.len>l.size)return null;
 const lo=Math.min(p[id],to),hi=Math.max(p[id],to)+c.len-1;
 const x1=c.axis==='h'?lo:c.lane,x2=c.axis==='h'?hi:c.lane,y1=c.axis==='v'?lo:c.lane,y2=c.axis==='v'?hi:c.lane;
 for(let j=0;j<p.length;j++){if(j===id)continue;const b=l.cats[j],bx=b.axis==='h'?p[j]:b.lane,by=b.axis==='v'?p[j]:b.lane;
  if(bx<=x2&&bx+(b.axis==='h'?b.len-1:0)>=x1&&by<=y2&&by+(b.axis==='v'?b.len-1:0)>=y1)return null;
 }const next=[...p];next[id]=to;return next;
}
export const escaped=(l,p)=>p[0]===l.size-l.cats[0].len;
// One move is a continuous slide, regardless of distance. BFS gives a free shortest-path hint.
export function solveWalk(l,start=initial(l),budget=100000){
 if(!validWalk(l,start))return null;const queue=[start],seen=new Map([[start.join(''),null]]),via=new Map();let end=null;
 for(let q=0;q<queue.length&&q<budget;q++){const p=queue[q],key=p.join('');if(escaped(l,p)){end=key;break;}
  for(let id=0;id<p.length;id++)for(const dir of [-1,1])for(let to=p[id]+dir;to>=0&&to<=l.size-l.cats[id].len;to+=dir){const next=slide(l,p,id,to);if(!next)break;const k=next.join('');if(seen.has(k))continue;seen.set(k,key);via.set(k,{id,to});queue.push(next);}
 }
 if(end===null)return null;const path=[];while(seen.get(end)!==null){path.push(via.get(end));end=seen.get(end);}return path.reverse();
}
