import * as T from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {LEGACY_LAYOUT} from './navigation.js';

// A small, fixed set of authored textures and instanced meshes. All atmosphere
// lives outside the playable surface; the painted deck marks add no collision.
const TAU=Math.PI*2;
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function canvasTexture(width,height,paint){const c=document.createElement('canvas');c.width=width;c.height=height;paint(c.getContext('2d'),width,height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function polygon(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function octagon(c,r){polygon(c,[[-r*.42,-r],[r*.42,-r],[r,-r*.42],[r,r*.42],[r*.42,r],[-r*.42,r],[-r,r*.42],[-r,-r*.42]]);}
function line(c,points,width,color){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='miter';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function emblem(c,index){
 c.strokeStyle='#e8d49c';c.fillStyle='#e8d49c';c.lineWidth=6;
 if(index===0){
  // The captain's winged compass, laid into the boarding deck.
  for(const side of [-1,1])for(let j=0;j<4;j++)line(c,[[side*15,15-j*12],[side*(75-j*11),-15-j*7],[side*(82-j*11),-34-j*7]],5,'#e8d49c');
  polygon(c,[[0,-66],[15,-4],[0,42],[-15,-4]]);c.stroke();line(c,[[0,-66],[0,42]],3,'#e8d49c');
 }else if(index===1){
  // Split mechanical compass: the rendezvous deck, with clear negative space.
  for(let j=0;j<8;j++){c.save();c.rotate(j*TAU/8);polygon(c,[[-8,-64],[8,-64],[11,-44],[-11,-44]]);c.fill();c.restore();}
  c.beginPath();c.arc(0,0,39,0,TAU);c.stroke();polygon(c,[[0,-25],[18,0],[0,25],[-18,0]]);c.stroke();
 }else if(index===2){
  // Workshop maker's mark: crossed spanners, not another universal circle.
  for(const a of [-.65,.65]){c.save();c.rotate(a);line(c,[[0,49],[0,-30]],9,'#e8d49c');line(c,[[-17,-49],[-17,-30],[0,-20],[17,-30],[17,-49]],8,'#e8d49c');c.beginPath();c.arc(0,47,10,0,TAU);c.stroke();c.restore();}
 }else if(index===3){
  polygon(c,[[-41,-50],[41,-50],[35,14],[0,49],[-35,14]]);c.stroke();line(c,[[0,-35],[0,25]],8,'#e8d49c');line(c,[[-24,-8],[24,-8]],8,'#e8d49c');
 }else{
  // Flagship's aggressive heraldic crest beneath the warden arena.
  polygon(c,[[-52,-39],[-25,-13],[0,-57],[25,-13],[52,-39],[39,28],[0,56],[-39,28]]);c.stroke();
  line(c,[[-25,24],[0,-13],[25,24]],7,'#e8d49c');line(c,[[-30,36],[30,36]],5,'#e8d49c');
 }
}
function deckAtlas(){return canvasTexture(2560,512,(ctx)=>{
 for(let i=0;i<5;i++){
  const rng=random(530+i*923),offset=i*512;ctx.save();ctx.translate(offset+256,256);octagon(ctx,238);ctx.clip();
  // Sparse inlaid perimeter with paired fasteners. Keep bridges and actors clear.
  ctx.strokeStyle='rgba(42,39,34,.44)';ctx.lineWidth=9;octagon(ctx,231);ctx.stroke();
  ctx.strokeStyle='rgba(228,191,121,.7)';ctx.lineWidth=1.6;octagon(ctx,231);ctx.stroke();
  const verts=[[-97,-231],[97,-231],[231,-97],[231,97],[97,231],[-97,231],[-231,97],[-231,-97]];
  for(let k=0;k<8;k++)for(let j=1;j<5;j++){
   const a=verts[k],b=verts[(k+1)%8],x=a[0]+(b[0]-a[0])*j/5,y=a[1]+(b[1]-a[1])*j/5;
   ctx.fillStyle='rgba(35,30,25,.65)';ctx.beginPath();ctx.arc(x,y,2.8,0,TAU);ctx.fill();ctx.fillStyle='rgba(240,212,148,.8)';ctx.beginPath();ctx.arc(x-.6,y-.6,1.25,0,TAU);ctx.fill();
  }
  // Blue/oxide painted lane brackets give each ship its own identity.
  ctx.strokeStyle=['#c8b27a','#477c83','#598180','#9b5341','#9d6941'][i];ctx.globalAlpha=.52;ctx.lineWidth=10;
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*98,-147);ctx.lineTo(side*130,-120);ctx.lineTo(side*130,114);ctx.lineTo(side*98,143);ctx.stroke();}
  ctx.globalAlpha=i===4?.25:.28;emblem(ctx,i);ctx.globalAlpha=1;
  // Side-mounted service plates: small seams, corner rivets, warning hatching.
  for(const side of [-1,1]){ctx.save();ctx.translate(side*197,0);ctx.fillStyle='rgba(35,43,43,.32)';ctx.fillRect(-12,-53,24,106);ctx.strokeStyle='rgba(236,204,137,.4)';ctx.lineWidth=1;ctx.strokeRect(-12,-53,24,106);for(let y=-42;y<48;y+=10)line(ctx,[[-7,y],[7,y-5]],2,'rgba(204,162,92,.45)');ctx.restore();}
  // Scorching and traffic wear, concentrated at service edges rather than dirt
  // sprayed over the whole playing field. Texture alpha keeps wood visible.
  for(let j=0;j<8;j++){
   const x=(j%2?1:-1)*(160+rng()*25),y=-120+rng()*240,r=13+rng()*17;
   const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba(35,24,20,.22)');g.addColorStop(1,'rgba(35,24,20,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  // Worn stencil edges use seeded cutouts, so restarting never changes the art.
  ctx.globalCompositeOperation='destination-out';for(let j=0;j<380;j++){ctx.globalAlpha=.2+rng()*.6;ctx.fillRect(-238+rng()*476,-238+rng()*476,1+rng()*7,.5+rng()*1.5);}ctx.restore();
 }
});}
function cloudTexture(){return canvasTexture(512,256,(c)=>{
 const rng=random(717);for(let layer=0;layer<3;layer++)for(let j=0;j<12;j++){
  const x=75+j*32+(rng()-.5)*15,y=140-layer*18+(rng()-.5)*35,r=42+rng()*25;
  const g=c.createRadialGradient(x,y,r*.1,x,y,r);g.addColorStop(0,layer===2?'rgba(255,233,206,.36)':'rgba(185,189,196,.22)');g.addColorStop(.5,layer===2?'rgba(255,232,207,.24)':'rgba(185,189,196,.12)');g.addColorStop(1,'rgba(255,234,212,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
});}
function glowTexture(){return canvasTexture(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,'rgba(255,241,196,.92)');g.addColorStop(.07,'rgba(255,219,146,.68)');g.addColorStop(.22,'rgba(255,182,89,.2)');g.addColorStop(1,'rgba(255,153,65,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});}
function wakeTexture(){return canvasTexture(128,256,(c)=>{for(let j=0;j<7;j++){const y=40+j*25,r=19+j*4,g=c.createRadialGradient(64,y,0,64,y,r);g.addColorStop(0,`rgba(221,233,225,${.22-j*.025})`);g.addColorStop(1,'rgba(221,233,225,0)');c.fillStyle=g;c.fillRect(64-r,y-r,r*2,r*2);}});}

export class Atmosphere{
 constructor(scene,layout=LEGACY_LAYOUT){
  const DECKS=layout.decks,act=Math.max(0,Math.min(2,layout.act||0)),bounds={minX:Math.min(...DECKS.map(d=>d.x-d.r)),maxX:Math.max(...DECKS.map(d=>d.x+d.r)),minZ:Math.min(...DECKS.map(d=>d.z-d.r)),maxZ:Math.max(...DECKS.map(d=>d.z+d.r))};
  this.scene=scene;this.root=new T.Group();this.root.name='airship-atmosphere';scene.add(this.root);this.textures=[];this.materials=[];this.geometries=[];this.dummy=new T.Object3D();
  const texture=(t)=>{this.textures.push(t);return t;},geometry=(g)=>{this.geometries.push(g);return g;},material=(m)=>{this.materials.push(m);return m;};
  const atlas=texture(deckAtlas()),gs=[];
  for(let i=0;i<DECKS.length;i++){const d=DECKS[i],emblem=layout.type==='boss'?4:layout.type==='shop'?2:layout.type==='rest'?3:i%5,g=new T.PlaneGeometry(d.r*2,d.r*2),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,(emblem+uv.getX(j))/5);g.rotateX(-Math.PI/2);g.translate(d.x,.251,d.z);gs.push(g);}
  const decals=new T.Mesh(geometry(mergeGeometries(gs)),material(new T.MeshStandardMaterial({map:atlas,transparent:true,depthWrite:false,roughness:.92,metalness:.12,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})));gs.forEach(g=>g.dispose());decals.receiveShadow=true;decals.renderOrder=1;this.root.add(decals);

  this.plane=geometry(new T.PlaneGeometry(1,1));
  const glow=texture(glowTexture());
  this.halos=new T.InstancedMesh(this.plane,material(new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),DECKS.length*2);
  this.pools=new T.InstancedMesh(this.plane,material(new T.MeshBasicMaterial({map:glow,color:0xffb96c,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),DECKS.length*2);
  this.halos.instanceMatrix.setUsage(T.DynamicDrawUsage);this.root.add(this.halos,this.pools);this.lanterns=[];
  for(const d of DECKS)for(const side of [-1,1])this.lanterns.push({x:d.x+side*(d.r-.6),z:d.z-1});
  this.lanterns.forEach((p,i)=>{this.dummy.position.set(p.x,.26,p.z);this.dummy.rotation.set(-Math.PI/2,0,0);this.dummy.scale.set(2.2,2.2,1);this.dummy.updateMatrix();this.pools.setMatrixAt(i,this.dummy.matrix);});

  this.wakes=new T.InstancedMesh(this.plane,material(new T.MeshBasicMaterial({map:texture(wakeTexture()),transparent:true,opacity:.42,depthWrite:false,color:[0xa9c9cb,0xddbac4,0xb1c7ef][act]})),DECKS.length*8);this.wakes.instanceMatrix.setUsage(T.DynamicDrawUsage);this.root.add(this.wakes);this.vents=[];
  for(const d of DECKS)for(const side of [-1,1])for(const z of [-2,2])for(let phase=0;phase<2;phase++)this.vents.push({x:d.x+side*(d.r+.3),z:d.z+z,phase:phase*.5,side});

  const rng=random(991+act*73);this.clouds=new T.InstancedMesh(this.plane,material(new T.MeshBasicMaterial({map:texture(cloudTexture()),transparent:true,opacity:.63,color:[0xffffff,0xf4d8e3,0xdce8ff][act],depthWrite:false,fog:true})),18);this.clouds.instanceMatrix.setUsage(T.DynamicDrawUsage);this.root.add(this.clouds);this.cloudPositions=[];
  for(let i=0;i<18;i++)this.cloudPositions.push({x:i%2?bounds.maxX+5+rng()*27:bounds.minX-5-rng()*27,y:-10-rng()*13,z:bounds.minZ-14+rng()*(bounds.maxZ-bounds.minZ+28),width:18+rng()*18,height:8+rng()*8,phase:rng()*TAU});

  // Two distant freighters provide a readable sense of scale, well below the
  // raiding ships. A single merged silhouette draw call, no new shadow casters.
  const silhouettes=[];for(const ship of [{x:-32,y:-16,z:-30,r:3.7,a:.35},{x:34,y:-22,z:-3,r:3,a:-.5}]){
   const transform=new T.Matrix4().compose(new T.Vector3(ship.x,ship.y,ship.z),new T.Quaternion().setFromEuler(new T.Euler(0,ship.a,0)),new T.Vector3(1,1,1));
   const part=(g,x,y,z,sx,sy,sz)=>{g.scale(sx,sy,sz);g.translate(x,y,z);g.applyMatrix4(transform);silhouettes.push(g);};
   part(new T.SphereGeometry(1,12,6),0,1,0,ship.r,ship.r*.52,ship.r*2.1);part(new T.BoxGeometry(1,1,1),0,-2,0,ship.r*.9,.5,ship.r*1.4);
   for(const side of [-1,1])for(const z of [-1,1])part(new T.CylinderGeometry(.035,.035,3,4),side*ship.r*.35,-.7,z*ship.r*.5,1,1,1);
   for(const z of [-1,1])part(new T.TorusGeometry(ship.r*.53,.045,4,12),0,1,z*ship.r*.6,1,1,1);
  }
  const distant=new T.Mesh(geometry(mergeGeometries(silhouettes)),material(new T.MeshBasicMaterial({color:0x6f7e8c,transparent:true,opacity:.29,depthWrite:false,fog:true})));silhouettes.forEach(g=>g.dispose());this.root.add(distant);
  // Instanced batches move over time; disable their one-time bounding sphere.
  for(const mesh of [this.halos,this.wakes,this.clouds])mesh.frustumCulled=false;
  this.update({time:0},0,false);
 }
 update(s,dt,reduced=false){
  const t=reduced?0:(Number.isFinite(s?.time)?s.time:0),d=this.dummy;
  this.lanterns.forEach((p,i)=>{const pulse=1+Math.sin(t*1.7+i*1.9)*.035;d.position.set(p.x,2.02,p.z);d.rotation.set(-.86,0,0);d.scale.set(1.15*pulse,1.15*pulse,1);d.updateMatrix();this.halos.setMatrixAt(i,d.matrix);});this.halos.instanceMatrix.needsUpdate=true;
  this.vents.forEach((p,i)=>{const age=(t*.23+p.phase)%1;d.position.set(p.x+p.side*age*.32,-.75-age*1.8,p.z+age*.3);d.rotation.set(-.72,0,0);const swell=Math.sin(age*Math.PI);d.scale.set((.55+age*.8)*swell,(1.4+age)*swell,1);d.updateMatrix();this.wakes.setMatrixAt(i,d.matrix);});this.wakes.instanceMatrix.needsUpdate=true;
  this.cloudPositions.forEach((p,i)=>{d.position.set(p.x+Math.sin(t*.018+p.phase)*2.2,p.y,p.z+Math.cos(t*.012+p.phase)*1.5);d.rotation.set(-Math.PI/2,0,0);d.scale.set(p.width,p.height,1);d.updateMatrix();this.clouds.setMatrixAt(i,d.matrix);});this.clouds.instanceMatrix.needsUpdate=true;
 }
 dispose(){this.scene.remove(this.root);this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const g of this.geometries)g.dispose();for(const m of this.materials)m.dispose();for(const t of this.textures)t.dispose();this.root.clear();}
}
