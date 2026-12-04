import {roomBounds} from './rooms.js';
// Shared physical layout. The renderer consumes SCENERY: every solid fitting has
// the same position and footprint here as on screen. Coils/flags stay decorative.
export const DECKS=[{x:0,z:12,r:5.2},{x:0,z:0,r:6},{x:-11,z:-10,r:5.5},{x:11,z:-10,r:5.5},{x:0,z:-23,r:7}];
export const LINKS=[[0,1],[1,2],[1,3],[2,4],[3,4]];
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fitting=(id,kind,deck,x,z,footprint,extra={})=>({id,kind,deck,x,z,...footprint,...extra});
export const SCENERY=Object.freeze([
 ...DECKS.flatMap((d,i)=>[-1,1].map(side=>fitting(`edge-crate-${i}-${side}`,'crate',i,side*(d.r-.95),.7,{width:.65,depth:.65},{size:.65}))),
 fitting('skiff-helm','helm',0,3.7,1,{width:1.2,depth:1.5}),
 fitting('skiff-mast','mast',0,-3.9,1,{radius:.2},{sail:true}),
 fitting('hub-crate-a','crate',1,-.65,-5.05,{width:.9,depth:.9},{size:.9}),
 fitting('hub-crate-b','crate',1,.55,-5.05,{width:.7,depth:.7},{size:.7}),
 fitting('hub-barrel','barrel',1,4.7,-.8,{radius:.4},{height:.65}),
 fitting('workbench','workbench',2,0,-4.35,{width:2.5,depth:.8}),
 ...[-1,1].map(side=>fitting(`canopy-pole-${side}`,'pole',2,side*1.8,-4.3,{radius:.09},{height:3.5})),
 fitting('left-mast','mast',2,-4.3,1,{radius:.2},{sail:true}),
 ...[-.9,.1,1.1].map((x,i)=>fitting(`cargo-stack-${i}`,'crate',3,x,-4.3,{width:.8,depth:.8},{size:.8,stacked:i<2})),
 fitting('cargo-barrel','barrel',3,-4.35,-.7,{radius:.55},{height:1.1}),
 fitting('right-mast','mast',3,4.3,1,{radius:.2},{sail:true}),
 ...[-1,1].map(side=>fitting(`command-cannon-${side}`,'cannon',4,side*5.2,.7,{width:1.4,depth:2})),
 ...[-1,1].map(side=>fitting(`command-pillar-${side}`,'pillar',4,side*5.4,-2,{radius:.5},{height:2})),
]);
export const LEGACY_LAYOUT={key:'legacy-v1',decks:DECKS,links:LINKS,scenery:SCENERY};
export const layoutFor=s=>s?.layout||LEGACY_LAYOUT;
export function onDeck(x,z,pad=0,layout=LEGACY_LAYOUT){return layout.decks.some(d=>{const dx=Math.abs(x-d.x),dz=Math.abs(z-d.z),r=d.r-pad;return dx<r&&dz<r&&dx+dz<r*1.42;});}
export function walkable(x,z,pad=.28,layout=LEGACY_LAYOUT){if(onDeck(x,z,pad,layout))return true;return layout.links.some(([a,b])=>{a=layout.decks[a];b=layout.decks[b];const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=((x-a.x)*dx+(z-a.z)*dz)/l;return t>=0&&t<=1&&Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<1.55-pad;});}
export const actorRadius=e=>e.kind==='warden'?.7:.34;
export const STATIC_COLLIDERS=SCENERY.map(o=>({...o,x:o.x+DECKS[o.deck].x,z:o.z+DECKS[o.deck].z}));
const contexts=new WeakMap(),sharedContexts=new Map();
export function collisionContext(s){
 if(!s)return STATIC_CONTEXT;
 const layout=layoutFor(s),solid=(s.objects||[]).filter(o=>!o.done&&!['escape','gate','exit'].includes(o.kind));
 const bounds=roomBounds(s),props=(s.props||[]).filter(p=>!p.broken);
 const key=layout.key+'|room:'+(s.expedition?.rooms?.active??'open')+'|props:'+props.map(p=>p.id).join(',')+'|'+solid.map(o=>`${o.id}:${o.kind}:${o.x}:${o.z}`).join('|');
 let ctx=contexts.get(s);if(ctx?.key===key)return ctx;
 if(sharedContexts.has(key)){ctx=sharedContexts.get(key);contexts.set(s,ctx);sharedContexts.set(key,ctx);if(sharedContexts.size>32)sharedContexts.delete(sharedContexts.keys().next().value);return ctx;}
 const objects=solid.map(o=>o.kind==='cage'?{...o,radius:1}:o.kind==='engine'?{...o,radius:1.3}:o.kind==='camp'||o.kind==='event'||o.kind==='relic'?{...o,radius:.7}:{...o,width:1.35,depth:1.1});
 const fittings=layout===LEGACY_LAYOUT?STATIC_COLLIDERS:layout.scenery.map(o=>({...o,x:o.x+layout.decks[o.deck].x,z:o.z+layout.decks[o.deck].z}));
 ctx={layout:bounds?{...layout,decks:[bounds],links:[]}:layout,colliders:[...fittings,...objects,...props],key,grids:new Map()};contexts.set(s,ctx);sharedContexts.set(key,ctx);if(sharedContexts.size>32)sharedContexts.delete(sharedContexts.keys().next().value);return ctx;
}
export function overlaps(x,z,o,radius=.34){
 if(o.radius!==undefined)return Math.hypot(x-o.x,z-o.z)<o.radius+radius-.0001;
 const dx=Math.max(0,Math.abs(x-o.x)-o.width/2),dz=Math.max(0,Math.abs(z-o.z)-o.depth/2);
 return dx*dx+dz*dz<radius*radius-.00001;
}
export function freeAt(x,z,ctx,radius=.34){return walkable(x,z,radius,ctx.layout||LEGACY_LAYOUT)&&!ctx.colliders.some(o=>overlaps(x,z,o,radius));}
const STATIC_CONTEXT={layout:LEGACY_LAYOUT,colliders:STATIC_COLLIDERS,key:'static',grids:new Map()};
export function move(e,dx,dz,ctx=STATIC_CONTEXT){
 const radius=actorRadius(e),n=Math.ceil(Math.hypot(dx,dz)/.12)||1;
 for(let i=0;i<n;i++){
  if(freeAt(e.x+dx/n,e.z+dz/n,ctx,radius)){e.x+=dx/n;e.z+=dz/n;continue;}
  // Axis sliding makes contact stable without alternating steering side.
  if(freeAt(e.x+dx/n,e.z,ctx,radius))e.x+=dx/n;
  if(freeAt(e.x,e.z+dz/n,ctx,radius))e.z+=dz/n;
 }
}
function crossesCollider(a,b,o,radius){
 const vx=b.x-a.x,vz=b.z-a.z;
 const pointDistance=(x,z)=>{const t=clamp(((x-a.x)*vx+(z-a.z)*vz)/(vx*vx+vz*vz||1),0,1);return (a.x+vx*t-x)**2+(a.z+vz*t-z)**2;};
 if(o.radius!==undefined)return pointDistance(o.x,o.z)<(o.radius+radius-.0001)**2;
 // The expanded AABB is only a broad phase. A circle can legally touch a
 // rounded box corner while still lying inside that box's expanded AABB.
 // Treating the broad phase as solid traps that actor at every path entrance.
 let near=0,far=1;for(const [v,start,centre,half]of [[vx,a.x,o.x,o.width/2+radius],[vz,a.z,o.z,o.depth/2+radius]]){
  if(Math.abs(v)<1e-9){if(Math.abs(start-centre)>=half)return false;continue;}
  const p=(centre-half-start)/v,q=(centre+half-start)/v;near=Math.max(near,Math.min(p,q));far=Math.min(far,Math.max(p,q));if(near>far)return false;
 }
 // Exact segment-to-box distance: either the segment enters the box itself,
 // or its closest pair includes a segment endpoint or one of the box corners.
 let enter=0,leave=1;for(const [v,start,centre,half]of [[vx,a.x,o.x,o.width/2],[vz,a.z,o.z,o.depth/2]]){
  if(Math.abs(v)<1e-9){if(Math.abs(start-centre)>half){enter=1;leave=0;break;}continue;}
  const p=(centre-half-start)/v,q=(centre+half-start)/v;enter=Math.max(enter,Math.min(p,q));leave=Math.min(leave,Math.max(p,q));
 }
 if(enter<=leave)return true;
 const endpointDistance=p=>Math.max(0,Math.abs(p.x-o.x)-o.width/2)**2+Math.max(0,Math.abs(p.z-o.z)-o.depth/2)**2;
 let squared=Math.min(endpointDistance(a),endpointDistance(b));
 for(const x of [-1,1])for(const z of [-1,1])squared=Math.min(squared,pointDistance(o.x+x*o.width/2,o.z+z*o.depth/2));
 return squared<radius*radius-.00001;
}
export function clearPath(a,b,ctx=STATIC_CONTEXT,radius=.34){
 // Match movement at an already legal start; grid nodes have their own larger
 // clearance. Adding another radius here strands actors touching props/edges.
 const n=Math.max(1,Math.ceil(dist(a,b)/.06));for(let i=0;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,radius,ctx.layout||LEGACY_LAYOUT))return false;
 return !ctx.colliders.some(o=>crossesCollider(a,b,o,radius));
}
// A small, cached navigation grid is used only when a straight route is blocked.
// Actors keep the chosen route while moving around an obstacle; no frame-by-frame
// left/right heuristic is allowed to flip its side at a collider's centre line.
const CELL=.5;
function gridFor(ctx,radius){
 if(ctx.grids.has(radius))return ctx.grids.get(radius);
 const decks=(ctx.layout||LEGACY_LAYOUT).decks,minX=Math.floor(Math.min(...decks.map(d=>d.x-d.r))-1),minZ=Math.floor(Math.min(...decks.map(d=>d.z-d.r))-1),width=Math.ceil((Math.max(...decks.map(d=>d.x+d.r))+1-minX)/CELL)+1,height=Math.ceil((Math.max(...decks.map(d=>d.z+d.r))+1-minZ)/CELL)+1;
 const nodes=new Map();nodes.bounds={minX,minZ,width,height};for(let z=0;z<height;z++)for(let x=0;x<width;x++){const p={x:minX+x*CELL,z:minZ+z*CELL};if(freeAt(p.x,p.z,ctx,radius+.055))nodes.set(z*width+x,{...p,id:z*width+x,neighbors:[]});}
 for(const n of nodes.values())for(const [dx,dz]of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){const m=nodes.get(n.id+dz*width+dx);if(m&&Math.abs(m.x-n.x)<.51&&clearPath(n,m,ctx,radius+.025))n.neighbors.push(m.id);}
 ctx.grids.set(radius,nodes);return nodes;
}
function nearestNode(p,nodes,ctx,radius,connected){
 const {minX,minZ,width}=nodes.bounds,x=Math.round((p.x-minX)/CELL),z=Math.round((p.z-minZ)/CELL);
 for(let ring=0;ring<=8;ring++){
  const nearby=[];for(let dz=-ring;dz<=ring;dz++)for(let dx=-ring;dx<=ring;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==ring)continue;
   const n=nodes.get((z+dz)*width+x+dx);if(n&&Math.abs(n.x-p.x)<(ring+1)*CELL)nearby.push(n);
  }
  nearby.sort((a,b)=>dist(p,a)-dist(p,b));for(const n of nearby)if(!connected||clearPath(p,n,ctx,radius))return n;
 }return null;
}
function heapPush(heap,item){heap.push(item);let i=heap.length-1;while(i){const parent=(i-1)>>1;if(heap[parent].f<=item.f)break;heap[i]=heap[parent];i=parent;}heap[i]=item;}
function heapPop(heap){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].f<heap[child].f)child++;if(heap[child].f>=last.f)break;heap[i]=heap[child];i=child;}heap[i]=last;}return first;}
export function route(a,b,ctx=STATIC_CONTEXT,radius=.34){
 if(clearPath(a,b,ctx,radius))return [{x:b.x,z:b.z}];
 const nodes=gridFor(ctx,radius),start=nearestNode(a,nodes,ctx,radius,true),end=nearestNode(b,nodes,ctx,radius,false);
 if(!start||!end)return [];
 const open=[],cost=new Map([[start.id,0]]),came=new Map(),closed=new Set();heapPush(open,{id:start.id,f:dist(start,end)});
 while(open.length){const current=heapPop(open).id;if(closed.has(current))continue;if(current===end.id){const path=[];let id=current;while(id!==undefined){const n=nodes.get(id);path.unshift({x:n.x,z:n.z});id=came.get(id);}if(freeAt(b.x,b.z,ctx,radius)&&clearPath(path.at(-1),b,ctx,radius))path.push({x:b.x,z:b.z});return path;}
  closed.add(current);const n=nodes.get(current);for(const id of n.neighbors){if(closed.has(id))continue;const m=nodes.get(id),g=cost.get(current)+dist(n,m);if(g<(cost.get(id)??Infinity)){cost.set(id,g);came.set(id,current);heapPush(open,{id,f:g+dist(m,end)});}}
 }return [];
}
const waypointPaths=new WeakMap();
export function waypoint(a,b,ctx=STATIC_CONTEXT){
 if(clearPath(a,b,ctx,actorRadius(a)))return b;
 let stored=waypointPaths.get(a);if(!stored||stored.key!==ctx.key||dist(stored.target,b)>.5){stored={key:ctx.key,target:{...b},path:route(a,b,ctx,actorRadius(a))};waypointPaths.set(a,stored);}
 while(stored.path.length>1&&clearPath(a,stored.path[1],ctx,actorRadius(a)))stored.path.shift();
 return stored.path[0]||a;
}
const paths=new WeakMap();
export function faceToward(e,target,dt,rate=9){const dx=target.x-e.x,dz=target.z-e.z;if(Math.hypot(dx,dz)<.12)return;const wanted=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(wanted-e.face),Math.cos(wanted-e.face));e.face+=clamp(delta,-rate*dt,rate*dt);}
export function toward(e,target,speed,dt,ctx,turn=true){
 const radius=actorRadius(e);let path=paths.get(e);
 if(!path||path.key!==ctx.key||dist(path.target,target)>1||path.points.length===0){path={key:ctx.key,target:{...target},points:route(e,target,ctx,radius)};paths.set(e,path);}
 if(clearPath(e,target,ctx,radius))path.points=[{x:target.x,z:target.z}];
 while(path.points.length>1&&clearPath(e,path.points[1],ctx,radius))path.points.shift();
 while(path.points.length>1&&dist(e,path.points[0])<.25)path.points.shift();
 const p=path.points[0];e.moving=false;if(!p)return;
 const dx=p.x-e.x,dz=p.z-e.z,l=Math.hypot(dx,dz);if(l<.1)return;
 const before={x:e.x,z:e.z},amount=Math.min(l,speed*dt);move(e,dx/l*amount,dz/l*amount,ctx);e.moving=dist(e,before)>.001;
 if(e.moving&&turn)faceToward(e,p,dt);
 // One bounded replan after an unexpected obstruction, rather than twitching.
 path.stuck=e.moving?0:(path.stuck||0)+dt;if(path.stuck>.45)paths.delete(e);
}
export function resolveProps(e,ctx){
 const radius=actorRadius(e);if(freeAt(e.x,e.z,ctx,radius))return;
 // Restored saves / newly spawned actors may start inside a newly solid fitting.
 // Project to the closest free sample once; normal walking never penetrates.
 for(let r=.08;r<3;r+=.08)for(let i=0;i<24;i++){const a=i*Math.PI/12,x=e.x+Math.cos(a)*r,z=e.z+Math.sin(a)*r;if(freeAt(x,z,ctx,radius)){e.x=x;e.z=z;paths.delete(e);return;}}
}
export function separateActors(s,ctx){
 const actors=[s.player,...s.allies,...s.enemies].filter(e=>e.hp>0);
 for(let pass=0;pass<3;pass++)for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
  const a=actors[i],b=actors[j],min=actorRadius(a)+actorRadius(b)+.06,d=dist(a,b);if(d>=min)continue;
  const angle=((a.id*37+b.id*17)%360)*Math.PI/180,dx=d>.001?(b.x-a.x)/d:Math.cos(angle),dz=d>.001?(b.z-a.z)/d:Math.sin(angle),amount=min-d;
  // Captain stays under direct control; pinned units cannot be pushed out of pins.
  const wa=a.id===0||a.pin>0?0:1,wb=b.id===0||b.pin>0?0:1,total=wa+wb;if(!total)continue;
  if(wa)move(a,-dx*amount*wa/total,-dz*amount*wa/total,ctx);if(wb)move(b,dx*amount*wb/total,dz*amount*wb/total,ctx);
 }
}
export function selectTarget(actor,candidates,{range=Infinity,preferPinned=false}={}){
 const eligible=candidates.filter(e=>e.hp>0&&dist(e,actor)<range);const score=e=>dist(e,actor)-(preferPinned&&e.pin>0?4:0);
 eligible.sort((a,b)=>score(a)-score(b)||a.id-b.id);const best=eligible[0];
 const held=eligible.find(e=>e.id===actor.targetId);
 const chosen=held&&(!best||score(held)<=score(best)+1.25)?held:best;
 actor.targetId=chosen?.id??null;return chosen;
}
