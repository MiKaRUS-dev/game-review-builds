import { tools } from './levels.js';
export const WIDTH=600, HEIGHT=720, STEP=1000/120;
export const radians=a=>a*Math.PI/180;
export function createWorld(M,level,config={}) {
  const {Engine,Bodies,Body,Composite,Constraint,Events}=M;
  const engine=Engine.create({gravity:{x:0,y:1,scale:.001},positionIterations:8,velocityIterations:8,constraintIterations:4,enableSleeping:true});
  const bodies=[],contacts=[],gates=[],effects=[];
  const add=(body,kind)=>{body.plugin={kind};bodies.push(body);Composite.add(engine.world,body);return body;};
  const rect=(x,y,w,h,opts,kind)=>add(Bodies.rectangle(x,y,w,h,opts),kind);
  rect(300,707,620,26,{isStatic:true,friction:.5},'floor');
  rect(-16,360,32,740,{isStatic:true,restitution:.5},'wall');
  rect(616,360,32,740,{isStatic:true,restitution:.5},'wall');
  rect(300,-30,620,30,{isStatic:true},'wall');
  for(const p of level.parts){
    const b=rect(p.x,p.y,p.w,p.h,{isStatic:!p.dynamic,angle:radians(p.a||0),density:p.density||.0015,friction:.35,frictionStatic:.6,restitution:p.kind==='spring'?.95:.12},p.kind);
    if(p.kind==='lever') Composite.add(engine.world,Constraint.create({pointA:{x:p.x,y:p.y},bodyB:b,pointB:{x:0,y:0},length:0,stiffness:1}));
    if(p.pivot) {b.plugin.anchor={x:p.x+p.w/2,y:p.y+p.h/2};Composite.add(engine.world,Constraint.create({pointA:b.plugin.anchor,bodyB:b,pointB:{x:p.w/2,y:p.h/2},length:0,stiffness:1}));}
  }
  if(level.reflector){const r=config.reflector||level.reflector;rect(r.x,r.y,125,18,{isStatic:true,angle:radians(r.a),restitution:.9},'reflector');}
  level.contacts.forEach(([x,y],i)=>{const b=add(Bodies.circle(x,y,level.contactRadius||28,{isStatic:true,isSensor:true}),'contact');b.plugin.index=i;contacts.push({body:b,on:false});});
  const [cx,cy]=level.cup;
  rect(cx,cy+28,136,16,{isStatic:true},'cup');
  rect(cx-68,cy,12,70,{isStatic:true},'cup');rect(cx+68,cy,12,70,{isStatic:true},'cup');
  gates.push(rect(cx,cy-38,124,12,{isStatic:true},'gate'));
  const material=tools[config.material||'standard'];
  const ball=add(Bodies.circle(...level.launch,16,{density:material.density,restitution:material.restitution,friction:.018,frictionAir:.0005}),'ball');
  const cargo=level.cargo?add(Bodies.circle(...level.cargo,16,{density:.002,restitution:.25,friction:.015,frictionAir:.0005}),'cargo'):null;
  const goalBall=cargo||ball;
  if(cargo)for(const b of bodies.filter(b=>b.plugin.kind==='counterweight'))Body.setMass(b,cargo.mass);
  let running=false,elapsed=0,won=false,finished=false,hit=false,gateOpened=false,settled=0,inside=0;
  let abilityUsed=false,attachment=null,releaseAt=0,abilityEvent=null;
  const movable=b=>['wood','lever','counterweight','cargo'].includes(b.plugin.kind)&&!b.isStatic;
  function ability(target){
    if(abilityUsed||!movable(target)||!material.ability)return;
    abilityUsed=true;
    if(material.ability==='pulse'){
      const origin={...ball.position},radius=115;
      for(const b of bodies.filter(movable)){
        const dx=b.position.x-origin.x,dy=b.position.y-origin.y,distance=Math.hypot(dx,dy);
        if(distance>=radius)continue;
        const kick=5*(1-distance/radius);
        M.Sleeping.set(b,false);Body.setVelocity(b,{x:b.velocity.x+dx/Math.max(distance,1)*kick,y:b.velocity.y+dy/Math.max(distance,1)*kick});
      }
      abilityEvent={type:'pulse',...origin,radius,at:elapsed};effects.push(abilityEvent);
    }else{
      // Matter stores the current rotated offset and rotates it by subsequent angle deltas.
      const dx=ball.position.x-target.position.x,dy=ball.position.y-target.position.y;
      attachment=Constraint.create({bodyA:ball,pointA:{x:0,y:0},bodyB:target,pointB:{x:dx,y:dy},length:0,stiffness:.9,damping:.1});
      Composite.add(engine.world,attachment);releaseAt=elapsed+1000;
      effects.push({type:'stick',x:ball.position.x,y:ball.position.y});
    }
  }
  function activate(pairs,started=false){
    if(!running)return;
    for(const {bodyA:a,bodyB:b} of pairs){
      const contact=a.plugin.kind==='contact'?a:b.plugin.kind==='contact'?b:null;
      const other=contact===a?b:a;
      if(contact && !other.isStatic && other.speed>.3){
        const c=contacts[contact.plugin.index];
        if(!c.on){c.on=true;effects.push({type:'contact',x:contact.position.x,y:contact.position.y,index:contact.plugin.index,via:other.plugin.kind});}
      }
      if(started&&(a===ball||b===ball)&&!a.isSensor&&!b.isSensor){hit=true;const target=a===ball?b:a;if(ball.speed>1.5)effects.push({type:'hit',x:ball.position.x,y:ball.position.y,speed:ball.speed,via:target.plugin.kind});ability(target);}
    }
  }
  Events.on(engine,'collisionStart',e=>activate(e.pairs,true));
  Events.on(engine,'collisionActive',e=>activate(e.pairs));
  function launch(angle,power){if(running||finished)return false;Body.setVelocity(ball,{x:Math.cos(radians(angle))*power,y:-Math.sin(radians(angle))*power});running=true;return true;}
  function tick(){
    if(!running||finished)return;
    Engine.update(engine,STEP);elapsed+=STEP;
    if(attachment&&elapsed>=releaseAt){Composite.remove(engine.world,attachment);attachment=null;effects.push({type:'release',x:ball.position.x,y:ball.position.y});}
    if(!gateOpened&&contacts.every(c=>c.on)){gateOpened=true;gates.forEach(b=>Composite.remove(engine.world,b));effects.push({type:'gate',x:cx,y:cy-38});}
    if(gateOpened&&Math.abs(goalBall.position.x-cx)<54&&goalBall.position.y>cy-30&&goalBall.position.y<cy+24){inside+=STEP;}else inside=0;
    if(inside>250){won=true;finished=true;running=false;effects.push({type:'win',x:cx,y:cy});}
    const dynamic=bodies.filter(b=>!b.isStatic&&!b.isSensor);
    if(elapsed>1500&&dynamic.every(b=>b.speed<.12&&Math.abs(b.angularSpeed)<.01))settled+=STEP;else settled=0;
    if(!won&&(elapsed>18000||settled>1800||goalBall.position.y>780)){finished=true;running=false;}
  }
  return {engine,bodies,contacts,gates,ball,cargo,goalBall,effects,level,config,launch,tick,get abilityUsed(){return abilityUsed},get attached(){return !!attachment},get abilityEvent(){return abilityEvent},get elapsed(){return elapsed},get running(){return running},get finished(){return finished},get won(){return won},get hit(){return hit},get gateOpened(){return gateOpened},dispose(){Events.off(engine);Composite.clear(engine.world,false);Engine.clear(engine);}};
}
export function preview(M,level,config,angle,power,long=false){
  const w=createWorld(M,level,config),points=[];w.launch(angle,power);
  for(let i=0;i<(long?200:90);i++){w.tick();if(w.hit)break;if(i%6===0)points.push({...w.ball.position});}
  w.dispose();return points;
}
