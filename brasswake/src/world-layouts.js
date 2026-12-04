// A floor is physical geography, not a cosmetic remix of the original raid.
// Keep the returned data JSON-safe: a suspended expedition restores this exact
// deck plan, including fittings and spawn points, without rerolling anything.
const TYPES=new Set(['combat','rescue','elite','survival','boss','shop','event','rest','treasure']);
function seedNumber(value){let n=2166136261;for(const c of String(value)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const point=(x,z,r)=>({x,z,r});
const segmentDistance=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);};

// Repair the one published topology with an unsafe shortcut without rerolling a
// suspended floor. Call before validating restored actor positions: an actor on
// the removed span may need projecting onto the remaining nearby decks/bridges.
export function repairLayoutBridges(layout){
 if(layout?.family!=='crescent'||layout.decks?.length!==5||!Array.isArray(layout.links))return false;
 const links=layout.links.filter(([a,b])=>!((a===1&&b===3)||(a===3&&b===1)));
 if(links.length===layout.links.length)return false;
 layout.links=links;layout.key=`${layout.key}:bridge-fix1`;return true;
}

export function makeLayout(seed,type='combat',act=0){
 if(!TYPES.has(type))throw new TypeError(`Unknown floor type: ${type}`);
 const rng=random(seedNumber(`${seed}:${type}:${act}`)),pick=a=>a[Math.floor(rng()*a.length)],jitter=()=>Math.round((rng()-.5)*4),r=()=>pick([5,5.5,6,6.5]);
 let family,decks,links;
 if(type==='boss'||type==='survival'){
  family='arena';decks=[point(0,0,pick(type==='boss'?[8.5,9,9.5]:[8,8.5,9]))];links=[];
 }else if(['shop','rest','event','treasure'].includes(type)){
  family='anchorage';decks=[point(0,8,4.5),point(jitter(),-5,6)];links=[[0,1]];
 }else{
  family=pick(type==='rescue'?['fork','chain','crescent']:['chain','fork','crescent','fleet']);
  if(family==='chain'){
   decks=[point(0,15,r()),point(jitter(),0,r()),point(jitter(),-16,r())];links=[[0,1],[1,2]];
  }else if(family==='fork'){
   decks=[point(0,13,5),point(-11+jitter(),-1,r()),point(11+jitter(),-1,r()),point(jitter(),-17,6.5)];links=[[0,1],[0,2],[1,3],[2,3]];
  }else if(family==='crescent'){
   // The former 1→3 chord ran through deck 2 and doubled its approach bridges.
   const side=pick([-1,1]);decks=[point(0,20,5),point(side*11,8,r()),point(side*15,-7,r()),point(side*8,-22,r()),point(jitter(),-35,6)];links=[[0,1],[1,2],[2,3],[3,4]];
  }else{
   decks=[point(0,23,5),point(-11,10,r()),point(11,10,r()),point(-13,-6,r()),point(13,-6,r()),point(0,-20,6.5)];links=[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[1,2]];
   if(rng()>.5){decks.push(point(0,-37,6));links.push([5,6]);}
  }
 }
 // A mirrored fleet changes flanking and approach directions while the compass
 // convention remains constant: embark to the south, continue to the north.
 if(rng()>.5)for(const d of decks)d.x=-d.x;
 for(const d of decks)if(d.x===0)d.x=0;
 const south=decks.reduce((a,b)=>a.z>b.z?a:b),north=decks.reduce((a,b)=>a.z<b.z?a:b);
 const spawn={x:south.x,z:south.z+south.r*.47},exit={x:north.x,z:north.z-north.r*.5};
 const scenery=[];
 for(const [i,d]of decks.entries()){
  const fittings=[[-1,.7],[1,.7],[-1,-1.9],[1,-1.9]];
  for(const [j,[side,z]]of fittings.entries()){
   const x=side*(d.r-1.05),p={x:d.x+x,z:d.z+z};
   // Every bridge keeps a wide, uninterrupted entrance. Edge dressing never
   // steals a route or masks a narrow sliver of navigable surface.
   if(links.some(([a,b])=>(a===i||b===i)&&segmentDistance(p,decks[a],decks[b])<2.5))continue;
   const kind=pick(['crate','barrel','mast']);
   if(kind==='crate')scenery.push({id:`fitting-${i}-${j}`,kind,deck:i,x,z,width:.8,depth:.8,size:.8,stacked:rng()>.5});
   if(kind==='barrel')scenery.push({id:`fitting-${i}-${j}`,kind,deck:i,x,z,radius:.4,height:.8});
   if(kind==='mast'&&j<2)scenery.push({id:`fitting-${i}-${j}`,kind,deck:i,x,z,radius:.2,sail:true});
  }
  if(type==='boss')for(const side of [-1,1])scenery.push({id:`arena-cannon-${side}`,kind:'cannon',deck:i,x:side*(d.r-1.5),z:2.8,width:1.4,depth:2});
 }
 const spots=decks.flatMap(d=>[{x:d.x,z:d.z},{x:d.x-2,z:d.z},{x:d.x+2,z:d.z},{x:d.x,z:d.z-2}]);
 return {key:`floor-v2:${seed}:${type}:${act}`,type,act,family,decks,links,scenery,spawn,exit,spots};
}
