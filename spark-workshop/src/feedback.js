import {createWorld as physicalWorld} from './physics.js';
export {preview,STEP} from './physics.js';
// Presentation observer: never writes a body, constraint, velocity or engine setting.
export function createWorld(M,level,config={},sound=null){
 const w=physicalWorld(M,level,config);
 const v={clock:0,launchAt:null,winAt:null,contactTimes:[],impacts:[],struck:new Map()};w.presentation=v;
 const launch=w.launch;w.launch=(...args)=>{const ok=launch(...args);if(ok){v.launchAt=v.clock;sound?.launch();}return ok;};
 const pieces=w.bodies.filter(b=>['wood','lever','counterweight'].includes(b.plugin.kind));
 M.Events.on(w.engine,'collisionStart',event=>{if(!w.running)return;for(const pair of event.pairs){
  if(pair.bodyA.isSensor||pair.bodyB.isSensor)continue;
  for(const b of [pair.bodyA,pair.bodyB]){if(!pieces.includes(b)||v.struck.has(b.id)||Math.max(pair.bodyA.speed,pair.bodyB.speed)<.5)continue;
   v.struck.set(b.id,v.clock);const point=pair.collision.supports[0]||b.position;v.impacts.push({x:point.x,y:point.y,at:v.clock});sound?.wood(pieces.indexOf(b)%7);
  }
 }});return w;
}
