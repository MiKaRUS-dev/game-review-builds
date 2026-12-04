import * as T from '../vendor/three.module.js';
import {bossDefinition,bossAttackGeometry} from './bosses.js';

const TAU=Math.PI*2, clamp=x=>Math.max(0,Math.min(1,x));
const GOLD=0xffc66b, WHITE=0xfff1c8, RED=0xff6839, BLUE=0x8de9f1, GREEN=0x9be8ba;
// Authored, reusable ink masks. Colour and timing belong to each action, not the texture.
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);
 const radial=(r,stops)=>{const g=x.createRadialGradient(0,0,0,0,0,r);for(const [p,a]of stops)g.addColorStop(p,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(-128,-128,256,256);};
 if(kind==='glow')radial(126,[[0,.8],[.12,.55],[.4,.15],[1,0]]);
 if(kind==='smoke'){for(let i=0;i<14;i++){x.save();const a=i*2.399,r=18+Math.sin(i*7)*25;x.translate(Math.sin(a)*r,Math.cos(a)*r);radial(65+i%4*8,[[0,.24],[.45,.18],[1,0]]);x.restore();}}
 if(kind==='burst'){radial(110,[[0,.85],[.14,.55],[.3,.08],[1,0]]);x.fillStyle='#fff';x.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,r=i%2?7:40+(Math.sin(i*17)+1)*35;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.fill();}
 if(kind==='flame'){
  const flame=(scale,color)=>{x.save();x.scale(scale,scale);x.fillStyle=color;x.beginPath();x.moveTo(-64,62);x.bezierCurveTo(-110,20,-83,-22,-45,-50);x.bezierCurveTo(-59,-10,-12,-4,-27,-107);x.bezierCurveTo(28,-74,4,-38,44,-17);x.bezierCurveTo(61,-44,66,-57,62,-70);x.bezierCurveTo(111,-15,99,28,65,64);x.bezierCurveTo(35,92,-40,95,-64,62);x.fill();x.restore();};
  flame(1,'#ad3b20');flame(.84,'#f87828');flame(.62,'#ffd16b');flame(.35,'#fff4ce');
 }
 if(kind==='wake'){x.strokeStyle='#fff';for(let j=0;j<3;j++){x.lineWidth=5-j;x.globalAlpha=.8-j*.2;x.beginPath();x.ellipse(0,0,108-j*12,108-j*12,0,.15+j*.3,2.1+j*.3);x.stroke();}}
 if(kind==='target'){
  x.save();x.beginPath();x.arc(0,0,118,0,TAU);x.clip();radial(118,[[0,.035],[.65,.08],[.91,.22],[1,.45]]);x.strokeStyle='#fff';x.globalAlpha=.12;x.lineWidth=2;
  for(let j=-256;j<256;j+=16){x.beginPath();x.moveTo(j,-128);x.lineTo(j+256,128);x.stroke();}x.restore();
  x.strokeStyle='#fff';x.lineWidth=3;for(let i=0;i<12;i++){x.beginPath();x.arc(0,0,119,i*TAU/12+.035,(i+1)*TAU/12-.035);x.stroke();}
  for(let j=0;j<24;j++){x.save();x.rotate(j*TAU/24);x.fillStyle='#fff';x.globalAlpha=j%3===0?1:.5;x.fillRect(109,-(j%3===0?3:1),10,j%3===0?6:2);x.restore();}
  for(let j=0;j<4;j++){x.save();x.rotate(j*Math.PI/2);x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(85,-9);x.lineTo(76,0);x.lineTo(85,9);x.stroke();x.restore();}
  x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(-13,0);x.lineTo(13,0);x.moveTo(0,-13);x.lineTo(0,13);x.stroke();
 }
 if(kind==='seal'){
  x.strokeStyle='#fff';x.lineWidth=3;for(const r of [80,103]){x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();}
  for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4);x.fillStyle='#fff';x.beginPath();x.moveTo(0,-120);x.lineTo(8,-99);x.lineTo(0,-88);x.lineTo(-8,-99);x.closePath();x.fill();x.restore();}
  x.lineWidth=8;x.beginPath();x.moveTo(0,-55);x.lineTo(0,45);x.moveTo(-35,12);x.quadraticCurveTo(0,70,35,12);x.moveTo(-20,-28);x.lineTo(20,-28);x.stroke();
 }
 if(kind==='resolve'){x.fillStyle='#22313a';x.strokeStyle='#fff';x.lineWidth=14;x.lineJoin='round';x.beginPath();x.moveTo(-62,-65);x.lineTo(62,-65);x.lineTo(53,10);x.quadraticCurveTo(42,55,0,88);x.quadraticCurveTo(-42,55,-53,10);x.closePath();x.fill();x.stroke();x.lineWidth=10;x.beginPath();x.moveTo(-25,5);x.lineTo(-4,28);x.lineTo(30,-22);x.stroke();}
 if(kind==='cross'){x.fillStyle='#fff';x.fillRect(-9,-33,18,66);x.fillRect(-33,-9,66,18);}
 if(kind==='star'){
  x.lineJoin='round';x.lineWidth=12;x.strokeStyle='#493427';x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?43:104;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.stroke();x.fill();
 }
 if(kind==='orb'){radial(115,[[0,1],[.35,.95],[.61,.75],[.7,.22],[1,0]]);x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(0,0,76,0,TAU);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(-25,-26,17,0,TAU);x.fill();}
 if(kind==='digits'){x.setTransform(1,0,0,1,0,0);x.font='bold 52px Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';for(let i=0;i<11;i++){const px=(i%4)*64+32,py=Math.floor(i/4)*64+33;x.strokeStyle='#17252f';x.lineWidth=8;x.strokeText(i===10?'!':String(i),px,py);x.fillStyle='#fff';x.fillText(i===10?'!':String(i),px,py);}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

export class CombatArt{
 constructor(scene){this.group=new T.Group();scene.add(this.group);this.pool=[];this.cursor=0;this.textures=Object.fromEntries(['glow','smoke','burst','flame','wake','target','seal','cross','star','orb','digits','resolve'].map(k=>[k,texture(k)]));this.geometries={plane:new T.PlaneGeometry(1,1),line:new T.CylinderGeometry(1,1,1,5),chip:new T.OctahedronGeometry(1),splinter:new T.BoxGeometry(1,1,1),ring:new T.RingGeometry(.97,1,64),arc:new T.RingGeometry(.82,1,32,1,0,Math.PI*.9)};for(let i=0;i<11;i++){const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,(i%4+uv.getX(j))/4,1-(Math.floor(i/4)+1-uv.getY(j))/4);this.geometries['digit'+i]=g;}this.roomState=null;this.roomFlash=null;}
 mesh(shape,color,alpha=1,add=false,map=null){
  let m=this.pool[this.cursor++];if(!m){m=new T.Mesh(this.geometries[shape],new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.frustumCulled=false;this.pool.push(m);this.group.add(m);}
  m.geometry=this.geometries[shape];const mat=m.material,next=map?this.textures[map]:null;if(!!mat.map!==!!next)mat.needsUpdate=true;mat.map=next;mat.color.setHex(color);mat.opacity=clamp(alpha);mat.depthTest=map!=='digits';m.renderOrder=map==='digits'?30:0;mat.blending=add?T.AdditiveBlending:T.NormalBlending;m.visible=alpha>.001;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);return m;
 }
 floor(map,x,z,size,color,alpha=1,angle=0,y=.27){const m=this.mesh('plane',color,alpha,false,map);m.position.set(x,y,z);m.rotation.set(-Math.PI/2,0,angle);m.scale.set(size,size,1);return m;}
 sprite(map,x,y,z,size,color,alpha=1,angle=0,add=true){const m=this.mesh('plane',color,alpha,add,map);m.position.set(x,y,z);m.quaternion.copy(this.camera.quaternion);m.rotateZ(angle);m.scale.set(size,size,1);return m;}
 line(a,b,width,color,alpha=1,add=true){const m=this.mesh('line',color,alpha,add),d=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z);m.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);m.scale.set(width,d.length(),width);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
 ring(x,z,r,color,alpha=1,y=.28){const m=this.mesh('ring',color,alpha,true);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.setScalar(r);return m;}
 chip(x,y,z,size,color,alpha,angle){const m=this.mesh('chip',color,alpha);m.position.set(x,y,z);m.scale.set(size,size*.5,size*.65);m.rotation.set(angle,angle*2,angle);return m;}
 bar(e,color,y){const ratio=clamp(e.hp/e.maxHp),width=e.kind==='runner'?.85:1.1;for(const [w,h,c,offset]of [[width+.1,.16,0x151c21,0],[width*ratio,.07,color,(ratio-1)*width/2]]){const m=this.mesh('plane',c);m.position.set(e.x,y,e.z);m.position.add(new T.Vector3(offset,0,.02).applyQuaternion(this.camera.quaternion));m.quaternion.copy(this.camera.quaternion);m.scale.set(w,h,1);}}
 bossWarning(e,reduced){
  const def=bossDefinition(e.bossId),{angle,zones,rays}=bossAttackGeometry(e),p=clamp(1-e.wind/(e.bossWindTotal||1.5)),color=def.accent;
  this.floor('seal',e.x,e.z,2.2,def.color,.45);this.sprite('glow',e.x,2.5,e.z,.8+p*.5,color,.6);
  for(const zone of zones){this.floor('target',zone.x,zone.z,zone.radius*256/119,color,.55+p*.3);this.ring(zone.x,zone.z,zone.radius*(1-p),WHITE,.65);for(let j=0;j<4;j++){const a=j*TAU/4,x=zone.x+Math.sin(a)*zone.radius,z=zone.z+Math.cos(a)*zone.radius;this.line({x,y:.29,z},{x,y:.4+p*.8,z},.02,color,.7);}}
  for(const ray of rays){const dx=Math.sin(ray.angle),dz=Math.cos(ray.angle);this.line({x:e.x,y:.3,z:e.z},{x:e.x+dx*16,y:.3,z:e.z+dz*16},.016+p*.008,color,.4+p*.4);for(let j=1;j<5;j++){const d=j*2.5;for(const side of [-1,1])this.line({x:e.x+dx*(d-.3)+dz*side*.18,y:.31,z:e.z+dz*(d-.3)-dx*side*.18},{x:e.x+dx*d,y:.31,z:e.z+dz*d},.025,GOLD,.8);}}
  if(e.attackType==='charge'){const len=Math.min(8,Math.hypot(e.aim.x-e.x,e.aim.z-e.z)),dx=Math.sin(angle),dz=Math.cos(angle);for(const side of [-1,1])this.line({x:e.x+dz*side*1.15,y:.3,z:e.z-dx*side*1.15},{x:e.x+dx*len+dz*side*1.15,y:.3,z:e.z+dz*len-dx*side*1.15},.035,color,.85);for(let j=1;j<6;j++){const d=len*j/6;for(const side of [-1,1])this.line({x:e.x+dx*(d-.4)+dz*side*.3,y:.31,z:e.z+dz*(d-.4)-dx*side*.3},{x:e.x+dx*d,y:.31,z:e.z+dz*d},.028,GOLD,.8);}this.floor('target',e.x+dx*len,e.z+dz*len,1.15*256/119,color,.5+p*.3);}
  if(e.attackType==='summon'){this.floor('seal',e.x,e.z,5,color,.6,reduced?0:p*.2);for(const side of [-1,1])this.sprite('seal',e.x+side*1.2,3+p*.4,e.z,.65,color,.85,0,false);}
 }
 warning(e,reduced){
  if(e.kind==='warden'&&bossDefinition(e.bossId)){this.bossWarning(e,reduced);return;}
  const boss=e.kind==='warden',pos=boss&&e.aim?e.aim:e,progress=clamp(1-e.wind/(boss?1.1:e.kind==='gunner'?.8:.45));
  if(e.attackType==='heal'&&e.aim){this.line({x:e.x,y:1.6,z:e.z},{x:e.aim.x,y:1.4,z:e.aim.z},.025,GREEN,.6);this.sprite('cross',e.aim.x,2.7,e.aim.z,.65,GREEN,.9);this.floor('seal',e.aim.x,e.aim.z,1.5,GREEN,.4);return;}
  if((e.attackType==='charge'||e.kind==='charger'||e.kind==='assassin')&&e.aim){const dx=e.aim.x-e.x,dz=e.aim.z-e.z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len,width=e.kind==='charger'?.65:.35;for(const side of [-1,1])this.line({x:e.x+uz*width*side,y:.29,z:e.z-ux*width*side},{x:e.aim.x+uz*width*side,y:.29,z:e.aim.z-ux*width*side},.025,RED,.75);for(let i=1;i<=5;i++){const d=len*i/5;for(const side of [-1,1])this.line({x:e.x+ux*(d-.3)+uz*side*.22,y:.3,z:e.z+uz*(d-.3)-ux*side*.22},{x:e.x+ux*d,y:.3,z:e.z+uz*d},.025,GOLD,.8);}return;}
  if(e.attackType==='storm'||e.kind==='stormcaller'){if(e.aim)this.floor('target',e.aim.x,e.aim.z,(boss?2.4:e.elite?2.8:2.2)*256/119,0xc39bff,.7);this.sprite('glow',e.x,2.4,e.z,1.1,BLUE,.6);return;}
  if(boss&&['ring','summon','barrage'].includes(e.attackType)){this.floor('seal',e.x,e.z,4,RED,.65);for(let i=0;i<12;i++){const a=i*TAU/12,r=2+progress;this.line({x:e.x+Math.sin(a)*r,y:.3,z:e.z+Math.cos(a)*r},{x:e.x+Math.sin(a)*(r+.65),y:.3,z:e.z+Math.cos(a)*(r+.65)},.035,GOLD,.8);}this.sprite('burst',e.x,3.8,e.z,.7,GOLD,.8);return;}
  if(e.kind==='sharpshooter'&&e.aim){const dx=e.aim.x-e.x,dz=e.aim.z-e.z,len=Math.hypot(dx,dz)||1,p=clamp(1-e.wind/1.1),tx=e.x+dx/len*22,tz=e.z+dz/len*22;
   this.line({x:e.x,y:.31,z:e.z},{x:tx,y:.31,z:tz},.012+p*.008,RED,.35+p*.5);for(const side of [-1,1])this.line({x:e.aim.x+dz/len*side*.21,y:.32,z:e.aim.z-dx/len*side*.21},{x:e.aim.x+dx/len*.3,y:.32,z:e.aim.z+dz/len*.3},.022,GOLD,.7);this.sprite('glow',e.x,1.7,e.z,.45+p*.45,RED,.3+p*.6);return;
  }
  if(e.kind==='bomber'&&e.aim){this.floor('target',e.aim.x,e.aim.z,(e.elite?2.9:2.3)*256/119,RED,.4+progress*.3);this.sprite('burst',e.x,2.1,e.z,.4,GOLD,.7);return;}
  if(boss&&!e.volley){
   // The mask's 119 px boundary is exactly the 3.2 m damage footprint.
   const r=e.slamRadius||3.2;this.floor('target',pos.x,pos.z,r*256/119,progress>.8?0xffa054:RED,.62+progress*.3);
   this.ring(pos.x,pos.z,r*(1-progress),WHITE,.2+progress*.55,.29);
   this.floor('glow',pos.x,pos.z,r*2,0x74251e,.16,0,.26);
   const h=.35+progress*1.9;for(let j=0;j<4;j++){const a=j*Math.PI/2;const x=pos.x+Math.sin(a)*r,z=pos.z+Math.cos(a)*r;this.line({x,y:.27,z},{x,y:h,z},.018,GOLD,.2+progress*.5);}
   this.sprite('glow',e.x,1.3,e.z,2,GOLD,progress*.5);return;
  }
  if(e.kind==='gunner'||boss&&e.volley){
   for(const offset of boss?(e.bossAct===2?[-.65,-.32,0,.32,.65]:[-.38,0,.38]):[0]){const a=Math.atan2(e.aim.x-e.x,e.aim.z-e.z)+offset,len=boss?10:10,dx=Math.sin(a),dz=Math.cos(a);
    const m=this.mesh('plane',RED,.09+progress*.12);m.rotation.set(-Math.PI/2,0,a);m.scale.set(.55,len,1);m.position.set(e.x+dx*len/2,.28,e.z+dz*len/2);
    for(const side of [-1,1])this.line({x:e.x+Math.cos(a)*side*.28,y:.29,z:e.z-Math.sin(a)*side*.28},{x:e.x+dx*len+Math.cos(a)*side*.28,y:.29,z:e.z+dz*len-Math.sin(a)*side*.28},.015,RED,.5+progress*.4);
    for(let j=1;j<5;j++){const d=j*2+(reduced?0:progress*.7),x=e.x+dx*d,z=e.z+dz*d;for(const side of [-1,1])this.line({x:x-dx*.2+Math.cos(a)*side*.17,y:.3,z:z-dz*.2-Math.sin(a)*side*.17},{x,y:.3,z},.018,GOLD,.6);}
   }return;
  }
  const m=this.mesh('arc',RED,.35+progress*.55);m.rotation.set(-Math.PI/2,0,(e.face||0)-Math.PI*.95);m.position.set(e.x,.27,e.z);m.scale.setScalar(1.7);
  this.sprite('burst',e.x,1.9,e.z,.4,GOLD,progress);
 }
 draw(s,camera,reduced=false){
  this.camera=camera;this.cursor=0;for(const m of this.pool)m.visible=false;
  for(const q of s.spawnQueue||[]){const p=clamp(1-q.delay/(q.total||1.3)),r=q.kind==='warden'?1.7:.85;this.floor('seal',q.x,q.z,r*2.6,RED,.55+p*.3,reduced?0:p*.35);for(let j=0;j<8;j++){const a=j*TAU/8,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r;this.line({x,y:.3,z},{x,y:.35+(j/8<=p?.45:.08),z},.04,j/8<=p?GOLD:RED,.85);}this.ring(q.x,q.z,r*(1-p*.8),GOLD,.7);this.sprite('glow',q.x,.45+p*.8,q.z,r*2,RED,.15+p*.3);}
  for(const h of s.hazards||[]){const p=clamp(1-h.delay/(h.total||1)),r=h.radius||2.2;this.floor('target',h.x,h.z,r*256/119,h.bossZone&&h.bossAttack!=='storm'?GOLD:0xbb8bef,h.delay>0?.5+p*.3:.8);if(h.delay>0)this.ring(h.x,h.z,r*(1-p),BLUE,.65);else{for(let j=0;j<5;j++){const a=j*TAU/5+(reduced?0:s.time*2),x=h.x+Math.sin(a)*r*.65,z=h.z+Math.cos(a)*r*.65;this.line({x,y:.3,z},{x:x+.12,y:1.4,z:z-.12},.04,BLUE,.7);}this.sprite('glow',h.x,.7,h.z,r*2,BLUE,.45);}}
  if(s.reviveAction){const a=s.allies.find(a=>a.id===s.reviveAction.id);if(a){const p=clamp(s.reviveAction.elapsed/s.reviveAction.total);this.floor('seal',a.x,a.z,1.5,GREEN,.7);for(let j=0;j<20;j++){const angle=j*TAU/20,x=a.x+Math.sin(angle)*.8,z=a.z+Math.cos(angle)*.8;this.chip(x,.32,z,.075,j/20<=p?GREEN:0x435753,1,angle);}this.sprite('cross',a.x,1.7,a.z,.65,GREEN,.85);}}
  const entities=[{...s.player,role:'hero'},...s.allies,...s.enemies];
  for(const e of entities){
   if(e.hp<=0){if(e.role&&e.role!=='hero')this.floor('cross',e.x,e.z,.65,WHITE,.9);continue;}
   this.floor('glow',e.x,e.z,e.kind==='warden'?2:1.05,0x121b20,.5,0,.245);
   if(e.wind>0)this.warning(e,reduced);
   if((e.markUntil||0)>s.time)this.sprite('target',e.x,e.kind==='warden'?4.5:3,e.z,.55,GOLD,.95,0,false);
   if(e.burn>0)for(let j=0;j<2;j++)this.sprite('flame',e.x+(j?-.25:.25),.8+j*.5,e.z,.55,0xffffff,.7,reduced?0:Math.sin(s.time*5+j)*.12,false);
   if(e.slow>0){this.floor('wake',e.x,e.z,1.3,BLUE,.55,reduced?0:-s.time*.5);for(const side of [-1,1])this.chip(e.x+side*.34,.45,e.z,.11,BLUE,.8,side*.5);}
   if(!(e.pin>0)&&(e.stunImmuneUntil||0)>s.time){const h=e.kind==='runner'?1.2:e.kind==='warden'?4:2.55;this.sprite('resolve',e.x,h,e.z,.5,0xb8cad2,.85,0,false);}
   if(e.pin>0){const h=e.kind==='runner'?1.2:e.kind==='warden'?4:2.55;this.floor('seal',e.x,e.z,1.35,BLUE,.35);for(let j=0;j<3;j++){const a=j*TAU/3+(reduced?0:s.time*3.8),x=e.x+Math.sin(a)*.55,z=e.z+Math.cos(a)*.35;this.sprite('star',x,h+(reduced?0:Math.sin(a*2)*.1),z,.36,GOLD,1,reduced?0:Math.sin(a)*.25,false);}this.floor('wake',e.x,e.z,1.1,GOLD,.45,reduced?0:-s.time*3.8,h-.04);}
   if(e.role){this.ring(e.x,e.z,e.role==='hero'?.5:.34,e.role==='hero'?WHITE:GREEN,.5);if(e.hp<e.maxHp)this.bar(e,GREEN,2.7);if(e.boost>0)this.floor('seal',e.x,e.z,1.2,GOLD,.25);}
   else if(e.kind!=='warden'&&e.hp<e.maxHp&&((s.time-(e.hitAt??-100))<3||Math.hypot(e.x-s.player.x,e.z-s.player.z)<9))this.bar(e,RED,e.kind==='runner'?1.3:2.65);
  }
  for(const b of s.shots){const len=Math.hypot(b.vx,b.vz)||1,dx=b.vx/len,dz=b.vz/len,color=b.enemy?RED:b.arc||b.type==='frost'||b.type==='arc'?BLUE:b.type==='spark'?GREEN:GOLD,tip={x:b.x,y:1,z:b.z},heavy=b.type==='heavy',trail=heavy?1.7:.9;
   this.line({x:b.x-dx*trail,y:1,z:b.z-dz*trail},tip,b.enemy?.055:heavy?.065:.035,color,.8);this.line({x:b.x-dx*.28,y:1,z:b.z-dz*.28},tip,heavy?.035:.022,WHITE,1);this.sprite('glow',b.x,1,b.z,b.enemy||heavy?.7:.42,color,.65);if(b.type==='frost')this.chip(b.x,1,b.z,.18,BLUE,1,s.time*3);if(b.enemy)this.sprite('burst',b.x,1,b.z,.23,WHITE,.85,reduced?0:s.time*6);
  }
  for(const b of s.bombs||[]){const t=clamp(b.age/(b.duration||.45)),x=b.x+(b.tx-b.x)*t,z=b.z+(b.tz-b.z)*t,y=1+Math.sin(t*Math.PI)*2;this.chip(x,y,z,.2,b.enemy?0xb7512d:0x6b4a30,1,t*9);this.sprite('burst',x,y+.15,z,.32,GOLD,1,t*8);if(b.enemy){this.floor('target',b.tx,b.tz,(b.radius||2.3)*256/119,RED,.45+t*.35);this.ring(b.tx,b.tz,(b.radius||2.3)*(1-t),GOLD,.7);}for(let j=1;j<5;j++){const p=Math.max(0,t-j*.045);this.sprite('smoke',b.x+(b.tx-b.x)*p,1+Math.sin(p*Math.PI)*2,b.z+(b.tz-b.z)*p,.25+j*.12,0xb2a68d,.35-j*.045,j);}}
  for(const p of s.props||[])if(!p.broken&&p.kind!=='wall'&&p.hp<p.maxHp)this.bar(p,p.kind==='explosive'?RED:GOLD,1.65);
  for(const p of s.loot||[])this.floor('glow',p.x,p.z,.85,p.kind==='heal'?GREEN:GOLD,.35);
  const roomState=s.id+':'+s.layout?.key+':'+s.expedition?.rooms?.active;
  if(this.roomState!==roomState){if(this.roomRun!==s.id||this.roomLayout!==s.layout?.key)this.roomFlash=null;if(this.roomState&&this.roomDeck!==null&&s.expedition?.rooms?.active==null&&this.roomRun===s.id&&this.roomLayout===s.layout?.key){const d=s.layout.decks[this.roomDeck];if(d)this.roomFlash={x:d.x,z:d.z,time:s.time};}this.roomState=roomState;this.roomDeck=s.expedition?.rooms?.active??null;this.roomRun=s.id;this.roomLayout=s.layout?.key;}
  if(this.roomFlash){const f=this.roomFlash,p=s.time-f.time;if(p>=0&&p<1){for(let j=0;j<8;j++){const a=j*TAU/8,r=1.4+p*2;this.sprite('star',f.x+Math.sin(a)*r,.35+p*.6,f.z+Math.cos(a)*r,.2,GOLD,1-p,a,false);}this.floor('wake',f.x,f.z,3+p*2,GREEN,(1-p)*.45,p);}else this.roomFlash=null;}
  for(const p of s.pickups||[]){const y=.62+(reduced?0:Math.sin(s.time*3+p.id)*.06),size=.52+Math.min(.2,(p.value||1)*.025);this.floor('glow',p.x,p.z,1.1,BLUE,.45);this.sprite('orb',p.x,y,p.z,size,0x62eaff,1,0,false);this.sprite('glow',p.x,y,p.z,size*1.6,BLUE,.25);}
  const rank=s.progress?.upgrades?.orbit||0;for(let i=0;i<rank;i++){const a=s.time*2.8+i*TAU/rank,x=s.player.x+Math.sin(a)*1.5,z=s.player.z+Math.cos(a)*1.5;this.chip(x,1,z,.28,GOLD,1,a);const m=this.floor('wake',s.player.x,s.player.z,3.4,BLUE,.65,-a,1);m.material.blending=T.AdditiveBlending;}
  for(const f of s.effects)this.effect(f,s,reduced);
 }
 effect(f,s,reduced){
  if(f.type==='damageNumber'){const p=clamp(1-f.life/.8),label=String(Math.min(9999,Math.max(1,Math.round(f.amount||0))))+(f.critical?'!':''),size=f.critical?.62:.48,alpha=clamp((1-p)*3),side=((Number(f.id)||0)%3-1)*.24;for(let j=0;j<label.length;j++){const glyph=label[j]==='!'?10:Number(label[j]),m=this.mesh('digit'+glyph,f.enemy?0xff8771:f.critical?GOLD:WHITE,alpha,false,'digits');m.position.set(f.x,2.1+(reduced?0:p*.95),f.z);m.quaternion.copy(this.camera.quaternion);m.position.add(new T.Vector3((j-(label.length-1)/2)*size*.58+side,0,0).applyQuaternion(this.camera.quaternion));m.scale.setScalar(size);}return;}
  if(f.type==='slash'||f.type==='thrust'){const p=clamp(1-f.life/.28),r=f.radius||2.6,a=f.face||0,fade=1-p;if(f.type==='slash'){for(let j=0;j<3;j++){const m=this.mesh('arc',j?GOLD:WHITE,fade*(1-j*.2),true);m.position.set(f.x,.75+j*.035,f.z);m.rotation.set(-Math.PI/2,0,a-Math.PI*.95+(reduced?0:p*.6));m.scale.setScalar(r*(.7+j*.1));}}else{const dx=Math.sin(a),dz=Math.cos(a),d=r*(.65+p*.35);this.line({x:f.x,y:1,z:f.z},{x:f.x+dx*d,y:1,z:f.z+dz*d},.055,WHITE,fade);this.sprite('burst',f.x+dx*d,1,f.z+dz*d,.55,GOLD,fade);}return;}
  const lifetime={muzzle:.09,hit:.22,coverHit:.22,break:.65,tether:f.combo?.18:.55,blast:f.enemy?.5:.65,heal:.8,rescue:.5,shock:f.radius===5?.65:.5,rally:.7,smoke:2.5,dash:.5,defeat:f.radius>2?1.2:.6}[f.type]||.5,p=clamp(1-f.life/lifetime),fade=1-p,color=f.enemy?RED:f.type==='heal'?GREEN:f.type==='tether'?BLUE:f.combo?WHITE:GOLD;
  if(f.type==='break'){for(let j=0;j<9;j++){const a=j*2.399+(Number(f.id)||0),r=.15+p*(.8+j%3*.3),x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r,y=.25+Math.sin(p*Math.PI)*(j%2?.9:1.5),m=this.mesh('splinter',j%3?0x98704c:GOLD,fade);m.position.set(x,y,z);m.scale.set(j%3?.12:.055,.08,.35);m.rotation.set(a+p*5,a,a+p*3);}this.sprite('smoke',f.x,.45+p*.5,f.z,.9+p*1.4,0xb8a284,fade*.4);this.sprite('burst',f.x,.7,f.z,.6,WHITE,clamp(1-p*4));return;}
  if(f.type==='coverHit'){this.sprite('burst',f.x,.9,f.z,.32+p*.3,GOLD,fade);for(let j=0;j<4;j++){const a=j*2.4+(Number(f.id)||0),r=.1+p*.4;this.chip(f.x+Math.sin(a)*r,.8+p*(j%2?.4:-.25),f.z+Math.cos(a)*r,.035,GOLD,fade,a+p*6);}return;}
  if(f.type==='muzzle'){this.sprite('burst',f.x,1,f.z,.6*fade+.15,color,fade,(f.face||0)+p);this.sprite('glow',f.x,1,f.z,.8,color,fade*.5);return;}
  if(f.type==='hit'){
   this.sprite('burst',f.x,1,f.z,.35+p*.75,WHITE,fade,Number(f.id)%9);this.sprite('glow',f.x,1,f.z,.9,color,fade*.5);
   for(let j=0;j<6;j++){const a=j*TAU/6+f.id,r=.1+p*.65;this.line({x:f.x+Math.sin(a)*r,y:1+p*(j%2?.4:-.3),z:f.z+Math.cos(a)*r},{x:f.x+Math.sin(a)*(r+.12),y:1+p*(j%2?.4:-.3),z:f.z+Math.cos(a)*(r+.12)},.018,GOLD,fade);}return;
  }
  if(f.type==='tether'){
   const dx=f.tx-f.x,dz=f.tz-f.z,len=Math.hypot(dx,dz)||1,segments=f.combo?7:12;let previous={x:f.x,y:1,z:f.z};
   for(let j=1;j<=segments;j++){const t=j/segments,wave=j===segments?0:(f.combo?(j%2?1:-1)*.18:Math.sin(t*TAU*3-p*10)*.07),next={x:f.x+dx*t+dz/len*wave,y:1+(f.combo?0:-Math.sin(t*Math.PI)*.2),z:f.z+dz*t-dx/len*wave};this.line(previous,next,f.combo?.025:.035,f.combo?BLUE:0x739794,fade*.8);if(!f.combo&&j%2===0)this.chip(next.x,next.y,next.z,.07,GOLD,fade,t*9);previous=next;}
   this.sprite('burst',f.tx,1,f.tz,.6,BLUE,fade);this.floor('seal',f.tx,f.tz,1.8,BLUE,fade*.6);return;
  }
  if(f.type==='blast'||f.type==='defeat'){
   const r=f.radius||2,burst=clamp(1-p*3),hot=f.combo?WHITE:color;
   this.floor('glow',f.x,f.z,r*2.2,hot,fade*.5);this.ring(f.x,f.z,r*Math.min(1,p*2.8),GOLD,clamp(1-p*1.5));
   this.sprite('burst',f.x,.7,f.z,r*(.5+p),WHITE,burst,.3);this.sprite('glow',f.x,.9,f.z,r*1.8,hot,burst*.6);
   for(let j=0;j<8;j++){const a=j*TAU/8+f.id*.7,d=r*(.12+p*.7),x=f.x+Math.sin(a)*d,z=f.z+Math.cos(a)*d;this.sprite('smoke',x,.4+p*.8,z,r*(.35+p*.3),p<.2?hot:0x514b49,fade*.65,a+p);if(f.type==='blast')this.sprite('flame',x,.55+p*.65,z,r*(.3+p*.18),0xffffff,clamp(1-p*1.8),Math.sin(a)*.35,false);this.chip(x,.3+Math.sin(p*Math.PI)*(j%2?1.5:.8),z,.08+fade*.08,j%2?0x4b3330:GOLD,fade,a+p*5);}
   return;
  }
  if(f.type==='heal'||f.type==='rescue'){
   const c=f.type==='heal'?GREEN:GOLD;this.floor('seal',f.x,f.z,1.8+p,c,fade*.55);this.sprite('glow',f.x,1,f.z,2,c,fade*.4);
   for(let j=0;j<3;j++){const a=j*TAU/3;this.sprite(f.type==='heal'?'cross':'burst',f.x+Math.sin(a)*.45,1.7+p*1.5+j*.2,f.z+Math.cos(a)*.45,f.type==='heal'?.95:.5,c,fade,j*.2);}
   if(Number.isFinite(f.fromX))this.line({x:f.fromX,y:1.5,z:f.fromZ},{x:f.x,y:1,z:f.z},.018,GREEN,fade*.6);return;
  }
  if(f.type==='shock'){
   const r=f.radius||1.4;if(f.role==='guard'){const m=this.mesh('arc',BLUE,fade,true);m.position.set(f.x,.7,f.z);m.rotation.set(-Math.PI/2,0,(f.face||0)-Math.PI*.95);m.scale.setScalar(r*(.4+p*.6));this.sprite('burst',f.x,.8,f.z,1.2,WHITE,fade);}
   else{this.floor('seal',f.x,f.z,r*2,GOLD,fade*.4);for(let j=0;j<8;j++){const a=j*TAU/8,r1=r*p;this.line({x:f.x+Math.sin(a)*r1*.65,y:.3,z:f.z+Math.cos(a)*r1*.65},{x:f.x+Math.sin(a)*r1,y:.3,z:f.z+Math.cos(a)*r1},.04,BLUE,fade);}}return;
  }
  if(f.type==='rally'){this.floor('seal',f.x,f.z,2+(f.radius||4)*p,GOLD,fade*.65,p*.15);for(const a of s.allies)if(a.hp>0)this.sprite('wake',a.x,1.3+p,a.z,1.2,GOLD,fade,p*2);return;}
  if(f.type==='smoke'){for(let j=0;j<8;j++){const a=j*TAU/8;this.sprite('smoke',f.x+Math.sin(a)*(f.radius||3)*.7,.35+j%2*.2,f.z+Math.cos(a)*(f.radius||3)*.7,2.1,0x9ab6bc,Math.sin(p*Math.PI)*.3,reduced?a:a+p); }return;}
  if(f.type==='dash'){for(let j=0;j<3;j++)this.floor('wake',f.x,f.z,1+p*2+j*.2,WHITE,fade*.3,(f.face||0)+j*.25);}
 }
 dispose(){this.group.removeFromParent();for(const m of this.pool)m.material.dispose();for(const g of Object.values(this.geometries))g.dispose();for(const t of Object.values(this.textures))t.dispose();}
}
