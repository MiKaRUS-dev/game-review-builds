import * as T from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../vendor/RoundedBoxGeometry.js';
import {dist,layoutFor,LEGACY_LAYOUT} from './navigation.js';
import {CombatArt} from './combat-art.js';
import {bossDefinition} from './bosses.js';
import {Atmosphere} from './atmosphere.js';
import {BattlefieldArt} from './battlefield-art.js';
const C={ink:0x253e48,wood:0x926342,brass:0xe9b763,dark:0x483c38,ivory:0xffe4af,blue:0x3a8198,red:0xc95350,mint:0x8addb1};
const mats=new Map(),geos=new Map(),HIT_COLOR=new T.Color(0xff372d),ELITE_COLOR=new T.Color(C.brass);
let woodTexture,worldGeometryCache=null;
function timberTexture(){if(woodTexture)return woodTexture;woodTexture=new T.TextureLoader().load(new URL('../assets/deck-timber-v31.png',import.meta.url).href);woodTexture.colorSpace=T.SRGBColorSpace;woodTexture.anisotropy=4;return woodTexture;}
function mat(c,metal=.05){const key=c+':'+metal;if(!mats.has(key)){const m=new T.MeshStandardMaterial({color:c,roughness:metal>.2?.4:.82,metalness:metal,flatShading:true});if([0x9c754f,0xa98058,0xb49163,C.wood].includes(c)){m.map=timberTexture();m.color.set(c===C.wood?0xb2bfcd:c===0xb49163?0xd4dce5:0xc3ccd8);}mats.set(key,m);}return mats.get(key);}
function geo(type,...args){const cache=worldGeometryCache||geos,key=type+args.join(',');if(!cache.has(key))cache.set(key,type==='BoxGeometry'?new RoundedBoxGeometry(...args,1,Math.min(.07,...args.map(n=>n/5))):new T[type](...args));return cache.get(key);}
function mesh(parent,g,c,x=0,y=0,z=0,metal=.05){const m=new T.Mesh(g,mat(c,metal));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,geo('BoxGeometry',w,h,d),c,x,y,z);
const ball=(p,c,x,y,z,r,sx=1,sy=1,sz=1)=>{const m=mesh(p,geo('SphereGeometry',r,12,8),c,x,y,z);m.scale.set(sx,sy,sz);return m;};
const cyl=(p,c,x,y,z,r1,r2,h,n=10)=>mesh(p,geo('CylinderGeometry',r1,r2,h,n),c,x,y,z,.3);
function rod(p,c,a,b,r=.05){const v1=new T.Vector3(...a),v2=new T.Vector3(...b),delta=v2.clone().sub(v1),m=cyl(p,c,0,0,0,r,r,1,6);m.scale.y=delta.length();m.position.copy(v1.add(v2).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;}
function ring(p,c,x,y,z,r,t=.05){const m=mesh(p,geo('TorusGeometry',r,t,5,32),c,x,y,z,.3);m.rotation.x=-Math.PI/2;return m;}
function octagon(r){const s=new T.Shape();const k=.42*r;const pts=[[-k,-r],[k,-r],[r,-k],[r,k],[k,r],[-k,r],[-r,k],[-r,-k]];pts.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath();return s;}
function deckMesh(p,r,depth,c,y){const m=mesh(p,new T.ExtrudeGeometry(octagon(r),{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.13,bevelThickness:.025}),c);m.rotation.x=Math.PI/2;m.position.y=y;return m;}
function bake(group){
 group.updateMatrixWorld(true);const batches=new Map(),sourceGeometry=new Set(),cached=new Set(geos.values());
 group.traverse(o=>{if(!o.isMesh)return;sourceGeometry.add(o.geometry);const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);});
 const result=new T.Group();for(const [m,gs]of batches){const merged=mergeGeometries(gs,false),o=new T.Mesh(merged,m);o.receiveShadow=true;o.castShadow=true;if(m.userData.sailCloth)o.name='sail-cloth';result.add(o);gs.forEach(g=>g.dispose());}
 for(const geometry of sourceGeometry)if(!cached.has(geometry))geometry.dispose();return result;
}
function sail(p,x,z,sign=1){const mast=rod(p,C.dark,[x,0,z],[x,6.2,z],.13);rod(p,C.brass,[x,5.6,z],[x+sign*3.2,5.6,z],.07);const points=[];for(let row=0;row<5;row++)for(let col=0;col<5;col++)points.push(x+sign*col*.72,5.5-row*.76,z+Math.sin(col/4*Math.PI)*.8*Math.sin(row/4*Math.PI));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));const ix=[];for(let row=0;row<4;row++)for(let col=0;col<4;col++){const a=row*5+col;ix.push(a,a+5,a+1,a+1,a+5,a+6);}g.setIndex(ix);g.computeVertexNormals();const m=new T.MeshStandardMaterial({color:C.ivory,side:T.DoubleSide,roughness:1,transparent:true});m.userData.sailCloth=true;const cloth=new T.Mesh(g,m);cloth.castShadow=true;p.add(cloth);rod(p,C.brass,[x,5.6,z],[x+sign*2.9,2.5,z],.025);rod(p,C.dark,[x,5.7,z],[x+sign*3,0,z],.025);return mast;}
// Cloth remains decorative: only its visibility changes, never navigation.
// Cached bounds conservatively include the captain's shoulders near a sail edge.
export class SailOcclusion{
 constructor(world){this.entries=[];this.ray=new T.Ray();this.target=new T.Vector3();this.hit=new T.Vector3();world.updateMatrixWorld(true);world.traverse(mesh=>{if(mesh.name==='sail-cloth')this.entries.push({mesh,bounds:new T.Box3().setFromObject(mesh).expandByScalar(.45)});});}
 update(camera,player,dt=0,reduced=false){this.target.set(player.x,1.2,player.z);this.ray.origin.copy(camera.position);this.ray.direction.subVectors(this.target,camera.position);const distanceSquared=this.ray.direction.lengthSq();this.ray.direction.normalize();const blend=reduced||dt<=0?1:1-Math.exp(-Math.min(dt,.1)*18);for(const {mesh,bounds}of this.entries){const intersection=this.ray.intersectBox(bounds,this.hit),occluded=!!intersection&&this.hit.distanceToSquared(camera.position)<distanceSquared,target=occluded?.16:1;mesh.material.opacity+=(target-mesh.material.opacity)*blend;if(Math.abs(mesh.material.opacity-target)<.001)mesh.material.opacity=target;mesh.material.depthWrite=mesh.material.opacity>.99;mesh.castShadow=mesh.material.opacity>.5;}}
 clear(){this.entries.length=0;}
}
function propeller(p,x,y,z,size=1){const g=new T.Group();g.position.set(x,y,z);p.add(g);cyl(g,C.brass,0,0,0,.25,.3,.35);box(g,C.dark,0,.1,0,size*2,.08,.2);box(g,C.dark,0,.1,0,.2,.08,size*2);return g;}
function crate(p,x,z,size=1){box(p,0x9c754f,x,.45*size,z,size,.8*size,size);for(const a of [-.34,.34]){box(p,C.dark,x+a*size,.46*size,z,.065*size,.86*size,1.03*size);box(p,C.brass,x+a*size,.91*size,z,.08*size,.03,.95*size);}rod(p,C.brass,[x-size*.4,.1,z+size*.51],[x+size*.4,.8*size,z+size*.51],.035);}
function lantern(p,x,z){rod(p,C.dark,[x,.2,z],[x,1.7,z],.045);cyl(p,C.brass,x,1.8,z,.16,.2,.1);ball(p,0xffd99c,x,2,z,.2,.65,1,.65);cyl(p,C.dark,x,2.2,z,.04,.22,.16);}
function sceneryModel(parent,o){
 const p=new T.Group();p.position.set(o.x,0,o.z);parent.add(p);
 if(o.kind==='crate'){crate(p,0,0,o.size);if(o.stacked){const top=new T.Group();top.position.y=o.size*.9;p.add(top);crate(top,0,0,o.size*.8);}}
 if(o.kind==='barrel'){const h=o.height,r=o.radius;cyl(p,C.brass,0,.2+h/2,0,r*.9,r,h);for(const y of [.2+h*.18,.2+h*.82])ring(p,C.dark,0,y,0,r,.045);cyl(p,C.dark,0,.21+h,0,r*.8,r*.8,.05);}
 if(o.kind==='helm'){box(p,C.ink,0,.3,0,o.width,.6,o.depth);ball(p,C.brass,0,1,0,.32);const wheel=ring(p,C.brass,0,1.35,0,.42,.05);wheel.rotation.x=Math.PI/4;}
 if(o.kind==='mast')sail(p,0,0,o.x<0?-1:1);
 if(o.kind==='pole')rod(p,C.dark,[0,0,0],[0,o.height,0],o.radius);
 if(o.kind==='workbench'){box(p,C.dark,0,.9,0,o.width,.18,o.depth);for(const x of [-1,1])box(p,C.wood,x,.5,0,.14,.8,.55);for(let j=0;j<5;j++){cyl(p,C.brass,-.9+j*.42,1.08,0,.09,.12,.2);rod(p,C.dark,[-.9+j*.42,1.1,.1],[-.9+j*.42,1.55,.1],.025);}}
 if(o.kind==='cannon'){box(p,C.dark,0,.3,0,1.2,.45,1.6);const cannon=cyl(p,C.brass,0,1,0,.2,.3,1.8);cannon.rotation.x=Math.PI*.42;for(const side of [-1,1])cyl(p,C.dark,side*.6,.4,0,.3,.3,.1).rotation.z=Math.PI/2;}
 if(o.kind==='pillar'){cyl(p,C.dark,0,1,0,.3,.4,2);ball(p,C.brass,0,2.2,0,.5);rod(p,C.brass,[0,2.3,0],[0,4.8,0],.08);box(p,C.red,0,4,0,1,1.3,.05);}
}
function privateCharacterMaterials(m){
 const clones=new Map();m.root.traverse(o=>{if(!o.isMesh)return;const shared=o.material;if(!clones.has(shared)){const own=shared.clone();clones.set(shared,own);own.userData.baseColor=shared.color.clone();}o.material=clones.get(shared);});m.materials=[...clones.values()];
}
function disposeCharacter(m){for(const material of m.materials||[])material.dispose();}
export function character(role,enemy=false,kit='standard',bossId=null,captain='rally'){const root=new T.Group(),body=new T.Group();root.add(body);root.userData.character={role,enemy,kit,bossId,captain:role==='hero'?captain:null};let legs=[],arms=[],rotors=[];const red=enemy?C.red:C.blue;
 if(role==='splitter'){ball(body,0x584369,0,.72,0,.65,1.1,.85,1.2);for(const side of [-1,1]){ball(body,C.brass,side*.42,.91,-.1,.29,.8,1.1,1);for(let j=0;j<3;j++){const leg=new T.Group();leg.position.set(side*.35,.55,(j-1)*.38);body.add(leg);rod(leg,C.dark,[0,0,0],[side*.6,-.35,.12],.075);ball(leg,C.brass,side*.6,-.35,.12,.08);legs.push(leg);}ball(body,0xefb4ff,side*.19,.8,.56,.12);}for(let j=0;j<3;j++){ball(body,0xb579ae,0,1+j*.12,-.35+j*.25,.18);ring(body,C.brass,0,1+j*.12,-.35+j*.25,.19,.025);}return {root,body,legs,arms,rotors};}
 if(role==='runner'){ball(body,C.dark,0,.55,0,.54,1.2,.65,1);ball(body,C.red,0,.67,0,.4,1.2,.5,1);cyl(body,C.brass,0,.78,0,.18,.22,.16);for(let side of [-1,1])for(let j=0;j<3;j++){const leg=new T.Group();leg.position.set(side*.32,.45,(j-1)*.33);body.add(leg);rod(leg,C.brass,[0,0,0],[side*.4,.05,.12],.055);rod(leg,C.dark,[side*.4,.05,.12],[side*.55,-.4,.15],.05);legs.push(leg);}ball(body,C.ivory,-.17,.6,.45,.09);ball(body,C.ivory,.17,.6,.45,.09);return {root,body,legs,arms,rotors};}
 if(role==='gunner'){ball(body,C.red,0,1,0,.5,1,.65,1);ring(body,C.brass,0,1,0,.52,.07);cyl(body,C.dark,0,1.6,0,.12,.12,.75);rotors.push(propeller(body,0,2,0,.8));box(body,C.dark,0,.7,.45,.23,.2,.7);ball(body,C.ivory,0,1,.49,.15);return {root,body,legs,arms,rotors};}
 const boss=role==='warden',sc=boss?1.75:role==='charger'||role==='bulwark'?1.22:role==='assassin'?.9:1;root.scale.setScalar(sc);
 for(let side of [-1,1]){const leg=new T.Group();leg.position.set(side*.23,.72,0);body.add(leg);cyl(leg,C.dark,0,-.2,0,.12,.14,.5);ball(leg,C.brass,0,-.4,0,.13);box(leg,C.dark,0,-.58,.1,.28,.23,.42);box(leg,C.brass,0,-.62,.28,.26,.07,.1);box(leg,enemy?C.brass:C.ink,0,-.26,.12,.21,.18,.08);legs.push(leg);}
 cyl(body,enemy?C.red:role==='medic'?C.ivory:role==='blast'?0xbf7840:role==='anchor'?C.blue:role==='guard'?0x708b75:C.ink,0,1.02,0,.34,.43,.65);
 ring(body,C.brass,0,.85,0,.38,.045);box(body,C.brass,0,.88,.36,.2,.14,.08);
 // Layered hems, straps, buckles and rivets establish cloth/leather/metal at gameplay scale.
 cyl(body,enemy?C.dark:C.ink,0,.79,0,.41,.46,.13);rod(body,C.dark,[-.26,1.32,.25],[.25,.91,.36],.065);box(body,C.brass,.04,1.09,.36,.16,.13,.05);
 for(const side of [-1,1]){ball(body,enemy?C.brass:C.dark,side*.39,1.3,0,.2,1.2,.55,1.3);for(let j=0;j<3;j++)ball(body,C.brass,side*.4,1.36,(j-1)*.11,.035);box(body,0x80553b,side*.31,.91,.18,.16,.21,.18);}
 ball(body,enemy?C.dark:0xe3b38b,0,1.64,0,.29,1,1.15,1);cyl(body,enemy?C.red:C.dark,0,1.84,0,.28,.33,.17);if(!enemy){box(body,C.ink,0,1.62,.26,.52,.13,.12);for(const x of [-.13,.13]){ball(body,C.brass,x,1.65,.33,.115,1,.85,.4);ball(body,0xb5ecdf,x,1.65,.37,.08,1,.8,.25);}box(body,C.ivory,0,1.37,.15,.4,.14,.4);const scarf=box(body,role==='hero'?C.red:C.ivory,-.24,1.17,-.25,.2,.55,.08);scarf.rotation.x=.25;}
 else{box(body,C.dark,0,1.61,.24,.42,.14,.13);box(body,0xffcd87,0,1.63,.32,.3,.045,.04);if(boss){cyl(body,C.brass,0,2,0,.08,.2,.4);for(const side of [-1,1])ball(body,C.brass,side*.47,1.3,0,.3,1,.8,1);}}
 if(!enemy){
  if(role==='hero'){
   if(captain==='veil'){
    const hood=ball(body,0x49666b,0,1.82,-.13,.36,1.12,1.25,.92);hood.name='captain-veil-hood';
    for(const side of [-1,1]){const cape=box(body,0x49666b,side*.24,1.02,-.43,.48,1.12,.11);cape.rotation.z=-side*.13;rod(body,C.ivory,[side*.32,1.5,-.28],[side*.48,.49,-.43],.035);}
    ring(body,C.mint,0,1.96,-.1,.34,.035);ball(body,C.mint,0,1.39,.37,.1,1,1,.4);
   }else{
    const hat=cyl(body,captain==='breaker'?0x6a5447:C.ink,0,1.95,0,.28,.36,.14,8);hat.rotation.y=.5;hat.name=`captain-${captain==='breaker'?'breaker':'rally'}-hat`;
    if(captain==='breaker'){ball(body,0x6a5447,0,1.96,0,.31,1,.65,1);box(body,C.brass,0,2.1,0,.09,.12,.52);for(const side of [-1,1]){box(body,0x6a5447,side*.43,1.35,0,.42,.22,.57);for(const z of [-.2,.2])ball(body,C.brass,side*.48,1.49,z,.065);}box(body,0x865044,0,1.13,.31,.47,.42,.12);ring(body,C.brass,0,1.15,.4,.14,.04).rotation.x=0;}
    else{box(body,C.ink,0,1.91,.28,.5,.07,.28);ball(body,C.brass,0,1.99,.3,.065,1,1,.4);box(body,C.ink,0,1.1,-.4,.55,.6,.25);rod(body,C.brass,[-.2,1.3,-.4],[-.2,2.3,-.4],.03);for(const y of [.95,1.08,1.21])box(body,C.brass,0,y,-.54,.35,.035,.025);}
   }
  }
  if(role==='anchor'){cyl(body,C.brass,0,1.87,0,.39,.4,.055);ball(body,C.blue,0,1.94,0,.27,1,.6,1);}
  if(role==='blast'){ball(body,0xcc6b32,0,1.91,0,.33,1,.7,1);rod(body,C.brass,[-.2,1.98,.14],[.2,1.98,.14],.04);}
  if(role==='guard'){ball(body,C.ivory,0,1.9,0,.32,1,.7,1);box(body,C.blue,0,2.05,0,.12,.23,.48);}
  if(role==='medic'){ball(body,C.ivory,0,1.8,-.12,.34,1,1.05,.8);box(body,C.red,0,2.12,-.05,.25,.03,.08);box(body,C.red,0,2.12,-.05,.08,.03,.25);}
  for(const side of [-1,1]){box(body,C.brass,side*.2,1.08,.33,.09,.3,.04);ball(body,C.brass,side*.2,1.25,.34,.05);}
 }
 for(let side of [-1,1]){const arm=new T.Group();arm.position.set(side*.43,1.27,0);body.add(arm);cyl(arm,enemy?C.red:role==='medic'?C.ivory:C.blue,0,-.2,0,.13,.11,.4);cyl(arm,C.brass,0,-.32,0,.14,.14,.08);ball(arm,C.dark,0,-.42,0,.12);arms.push(arm);}
 const hand=arms[1];
 if(role==='hero'&&kit==='sabre'){rod(hand,C.dark,[0,-.4,0],[0,-.34,.35],.075);const guard=ring(hand,C.brass,0,-.34,.31,.19,.035);guard.rotation.x=0;const blade=box(hand,0xd1e9dc,0,-.31,.94,.075,.22,1.15);blade.rotation.x=-.08;const tip=mesh(hand,geo('ConeGeometry',.16,.42,3),C.ivory,0,-.25,1.67);tip.rotation.x=Math.PI/2;}
 else if(role==='hero'&&kit==='pike'){rod(hand,C.dark,[0,-.35,-.6],[0,-.24,1.85],.055);for(const z of [-.4,.2,1.5])cyl(hand,C.brass,0,-.3,z,.085,.085,.1).rotation.x=Math.PI/2;const head=mesh(hand,geo('ConeGeometry',.18,.65,4),0xc3e6df,0,-.23,2.05);head.rotation.x=Math.PI/2;box(hand,C.brass,0,-.23,1.74,.5,.07,.08);}
 else if(role==='hero'&&kit==='tesla'){box(hand,C.ink,0,-.25,.3,.3,.3,.7);for(let j=0;j<4;j++){const coil=ring(hand,C.brass,0,-.25,.5+j*.14,.19-j*.02,.035);coil.rotation.x=0;}ball(hand,0x9ee9f2,0,-.25,1.02,.18);for(const side of [-1,1])cyl(body,C.brass,side*.18,1,-.43,.12,.12,.65);rod(body,0x78c9dc,[.2,1.25,-.43],[.43,1.24,.1],.03);}
 else if(role==='hero'&&kit==='mortar'){const barrel=cyl(hand,C.dark,0,-.2,.45,.27,.34,1);barrel.rotation.x=Math.PI/2;const rim=ring(hand,C.brass,0,-.2,.97,.28,.045);rim.rotation.x=0;box(hand,C.brass,0,-.04,.3,.5,.12,.6);box(body,C.wood,0,1,-.43,.65,.65,.3);for(const side of [-1,1])ball(body,C.dark,side*.2,1.4,-.43,.18);}
 else if(role==='hero'&&kit==='frost'){box(hand,0xa4d2d2,0,-.25,.4,.28,.3,.85);for(const side of [-1,1])rod(hand,C.brass,[side*.13,-.25,.5],[side*.22,-.25,1.02],.04);ball(hand,0xb6faff,0,-.25,1.04,.16);cyl(body,C.blue,0,1.08,-.45,.26,.26,.8);for(const y of [.73,1.43])ring(body,C.ivory,0,y,-.45,.27,.04);box(body,C.ivory,0,1.08,-.72,.08,.45,.025);}
 else if(role==='guard'){const shield=box(arms[0],C.blue,-.1,-.25,.28,.65,.95,.15);box(arms[0],C.brass,-.1,-.25,.37,.09,.8,.06);box(arms[0],C.brass,-.1,-.25,.37,.52,.09,.06);ball(arms[0],C.ivory,-.1,-.25,.42,.14,1,1,.3);rod(hand,C.brass,[0,-.4,0],[0,-.1,.8],.08);}
 else if(role==='anchor'){cyl(body,C.brass,0,1,-.4,.27,.27,.55);ring(body,C.blue,0,1.25,-.4,.27);rod(hand,C.dark,[0,-.4,0],[0,-.1,.8],.08);for(const side of [-1,1])rod(hand,C.brass,[0,-.1,.8],[side*.25,0,1.1],.05);}
 else if(role==='blast'){for(const x of [-.24,.24])cyl(body,C.brass,x,1,-.4,.16,.16,.8);cyl(hand,C.dark,0,-.35,.35,.22,.27,.7).rotation.x=Math.PI/2;ring(hand,C.brass,0,-.35,.7,.21).rotation.x=0;}
 else if(role==='medic'){box(body,C.ivory,0,1,-.4,.6,.6,.25);box(body,C.red,0,1,-.55,.35,.1,.02);box(body,C.red,0,1,-.55,.1,.35,.02);rod(hand,C.brass,[0,-.45,0],[0,.3,.1],.055);ball(hand,C.mint,0,.4,.1,.2);}
 else if(role==='bomber'){box(hand,C.brass,0,-.32,.2,.15,.1,.3);}
 else if(role==='charger'){for(const side of [-1,1]){const ram=box(arms[side===-1?0:1],C.dark,0,-.25,.45,.43,.48,.75);box(ram,C.brass,0,0,.43,.48,.53,.13);}box(body,C.brass,0,1.95,.1,.18,.32,.55);}
 else if(role==='bulwark'){box(arms[0],C.ink,-.1,-.2,.43,.9,1.45,.2);box(arms[0],C.brass,-.1,-.2,.55,.13,1.3,.07);for(const y of [-.72,.32])box(arms[0],C.brass,-.1,y,.55,.83,.09,.08);ball(arms[0],C.red,-.1,-.2,.6,.2,1,1,.3);rod(hand,C.brass,[0,-.4,0],[0,-.1,.85],.12);box(body,C.dark,0,1.97,0,.7,.17,.6);}
 else if(role==='healer'){rod(hand,C.brass,[0,-.4,0],[0,.6,.15],.06);ball(hand,0xbafa91,0,.65,.15,.22);box(body,0x637845,0,1.18,-.43,.6,.75,.3);for(const side of [-1,1])cyl(body,0xbafa91,side*.23,1.17,-.65,.09,.09,.57);box(body,C.ivory,0,1.94,.23,.4,.17,.12);box(body,0x667c44,0,1.95,.3,.07,.16,.03);}
 else if(role==='stormcaller'){rod(hand,C.dark,[0,-.4,0],[0,.8,.1],.07);for(let j=0;j<4;j++)ring(hand,C.brass,0,.32+j*.15,.1,.24-j*.025,.035);ball(hand,0xb9a0ed,0,.92,.1,.18);for(const side of [-1,1]){cyl(body,C.dark,side*.3,1.4,-.35,.11,.11,1.1);for(let j=0;j<4;j++)ring(body,C.brass,side*.3,1.25+j*.2,-.35,.17,.03);ball(body,0xc9b6ff,side*.3,2,-.35,.13);}box(body,0x66547f,0,1.93,0,.54,.15,.48);}
 else if(role==='assassin'){for(const arm of arms){rod(arm,C.brass,[0,-.4,.05],[0,-.3,.35],.045);const blade=box(arm,0xc4eff0,0,-.3,.8,.07,.16,1);blade.rotation.x=-.1;}box(body,0x343d58,0,1.7,-.15,.6,.65,.45);box(body,0xf69b76,0,1.63,.32,.4,.035,.025);for(const side of [-1,1]){const tail=box(body,0x795065,side*.22,.76,-.35,.24,.85,.07);tail.rotation.x=-.35;}}
 else{box(hand,C.dark,0,-.25,.3,.16,.18,.8);box(hand,C.brass,0,-.25,.7,.09,.1,.25);cyl(hand,C.brass,0,-.17,.15,.09,.09,.22).rotation.z=Math.PI/2;if(boss){box(arms[0],C.brass,0,-.25,.28,.6,.9,.25);box(arms[0],C.dark,0,-.25,.43,.38,.65,.05);for(let j=0;j<3;j++)box(arms[0],C.red,0,-.4+j*.16,.47,.3,.045,.04);box(hand,C.red,0,-.1,.4,.4,.4,1);for(const side of [-1,1])cyl(body,C.dark,side*.23,1.25,-.38,.1,.1,.8);ring(body,C.brass,0,1.14,.4,.2,.035).rotation.x=0;ball(body,0xffbb66,0,1.14,.44,.13,1,1,.4);}}
 if(role==='sharpshooter'){
  box(body,C.ink,0,1.16,-.38,.58,.7,.16);box(body,C.dark,0,1.91,0,.6,.12,.48);ball(body,0xff9876,.16,1.65,.35,.09,1,.65,.3);
  rod(hand,C.dark,[0,-.25,.2],[0,-.25,1.58],.065);cyl(hand,C.brass,0,-.25,1.53,.085,.085,.2).rotation.x=Math.PI/2;rod(hand,C.brass,[0,-.08,.35],[0,-.08,.7],.06);for(const side of [-1,1])rod(hand,C.dark,[0,-.25,1.12],[side*.16,-.55,1.28],.025);
 }
 if(role==='bomber'){
  box(body,0xbf6634,0,1.08,-.42,.72,.81,.35);for(const side of [-1,1]){cyl(body,C.dark,side*.23,1.1,-.63,.16,.16,.65);ring(body,C.brass,side*.23,1.3,-.63,.16,.035);}ball(body,0xe88b3c,0,1.94,0,.34,1,.65,1);box(body,C.ink,0,1.99,.2,.38,.12,.2);ball(hand,C.dark,0,-.28,.72,.23);rod(hand,C.brass,[0,-.1,.72],[.07,.03,.72],.035);ball(hand,0xffbe6b,.07,.04,.72,.055);
 }
 // Keep the articulated Commodore body; equipment changes its silhouette at play scale.
 const identity=boss&&bossDefinition(bossId);
 if(identity){
  body.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===C.red)o.material=mat(identity.color);});
  const color=identity.color,accent=identity.accent;
  if(identity.rig==='ram'){for(const side of [-1,1]){box(arms[side<0?0:1],color,0,-.2,.65,.7,.65,.55);rod(body,C.brass,[side*.18,1.95,.1],[side*.57,2.26,.4],.09);}box(body,C.brass,0,1.2,.45,.5,.45,.12);}
  if(identity.rig==='guns'){for(const side of [-1,1]){const barrel=cyl(body,C.dark,side*.65,1.48,.25,.14,.19,1.2);barrel.rotation.x=Math.PI/2;ring(body,accent,side*.65,1.48,.85,.15,.04).rotation.x=0;}box(body,color,0,2.08,0,.85,.18,.5);}
  if(identity.rig==='coils'){for(const side of [-1,1]){rod(body,C.dark,[side*.48,1,-.25],[side*.48,2.55,-.25],.1);for(let j=0;j<5;j++)ring(body,C.brass,side*.48,1.6+j*.17,-.25,.2,.035);ball(body,accent,side*.48,2.55,-.25,.2);}ring(body,accent,0,2.03,0,.42,.04);}
  if(identity.rig==='mortars'){for(const side of [-1,1]){const barrel=cyl(body,C.dark,side*.6,1.6,-.3,.3,.35,1.2);barrel.rotation.x=-.6;ring(body,C.brass,side*.6,2.12,-.65,.3,.05);}box(body,color,0,1.08,-.5,1.1,.9,.4);}
  if(identity.rig==='banner'){rod(body,C.brass,[-.42,.9,-.4],[-.42,2.9,-.4],.055);const banner=box(body,color,.01,2.55,-.4,.8,.8,.06);box(body,accent,.01,2.55,-.445,.09,.65,.02);box(body,accent,.01,2.55,-.445,.65,.09,.02);ball(body,accent,-.42,2.95,-.4,.12);for(const side of [-1,1])box(body,C.brass,side*.57,1.4,0,.45,.17,.55);}
  if(identity.rig==='crown'){for(let j=0;j<5;j++){const a=j*Math.PI/4-Math.PI/2;rod(body,C.brass,[Math.sin(a)*.3,1.95,Math.cos(a)*.3],[Math.sin(a)*.52,2.55,Math.cos(a)*.52],.065);ball(body,accent,Math.sin(a)*.52,2.55,Math.cos(a)*.52,.085);}for(const side of [-1,1]){const mantle=box(body,color,side*.35,1.05,-.5,.7,1.4,.12);mantle.rotation.z=-side*.2;}}
 }
 return {root,body,legs,arms,rotors};
}
function objectModel(o){const g=new T.Group();g.position.set(o.x,0,o.z);if(o.kind==='cage'){cyl(g,C.dark,0,.13,0,1,1,.25);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;rod(g,C.brass,[Math.sin(a)*.9,.1,Math.cos(a)*.9],[Math.sin(a)*.9,2.4,Math.cos(a)*.9],.055);}ring(g,C.brass,0,2.4,0,.9,.09);const roof=cyl(g,C.blue,0,2.55,0,0,1.05,.4);box(g,C.brass,0,1,.94,.2,.3,.12);const c=character(o.role);c.root.scale.setScalar(.75);g.add(c.root);}
 if(o.kind==='vault'||o.kind==='supply'){box(g,o.kind==='vault'?C.dark:C.blue,0,.45,0,1.35,.75,1);const lid=cyl(g,o.kind==='vault'?C.brass:C.ivory,0,.85,0,.51,.51,1.35,12);lid.rotation.z=Math.PI/2;for(const x of [-.45,.45])box(g,C.brass,x,.5,.53,.1,.8,.08);box(g,C.brass,0,.55,.6,.3,.3,.1);}
 if(o.kind==='escape'){ring(g,C.mint,0,.04,0,1.8,.06);rod(g,C.brass,[1.6,0,0],[1.6,3.5,0],.06);const flag=box(g,C.mint,1.95,3.1,0,.7,.45,.04);flag.rotation.z=-.08;flag.name='pennant';}
 if(o.kind==='engine'){cyl(g,C.dark,0,.3,0,1.1,1.3,.6);cyl(g,C.brass,0,1.2,0,.55,.7,1.3);ball(g,C.mint,0,2,0,.5);ring(g,C.brass,0,2,0,.8,.08).rotation.z=.6;}
 if(o.kind==='gate'||o.kind==='exit'){
  // A boarding gantry leaves its entire centre open. Its compass points north;
  // the paired signal lamps are recognizable from the other end of a deck.
  for(const side of [-1,1]){cyl(g,C.dark,side*1.65,.35,0,.24,.32,.7);rod(g,C.brass,[side*1.65,.4,0],[side*1.65,3.9,0],.09);box(g,C.blue,side*1.65,2.9,0,.38,1.1,.1);ball(g,C.mint,side*1.65,4,0,.24);}
  rod(g,C.brass,[-1.65,3.8,0],[1.65,3.8,0],.07);const banner=box(g,C.ink,0,3.6,0,2.2,.48,.09);box(g,C.brass,0,3.6,.06,.08,.38,.03);for(const side of [-1,1])rod(g,C.brass,[0,3.76,.08],[side*.3,3.48,.08],.04);
  for(const z of [-.5,0,.5])for(const side of [-1,1])rod(g,C.mint,[0,.26,z-.22],[side*.35,.26,z+.1],.035);
 }
 if(o.kind==='merchant'){
  box(g,C.dark,0,.42,0,1.35,.8,1.1);box(g,C.brass,0,.86,0,1.65,.1,1.22);box(g,C.blue,0,.45,.57,1.25,.57,.04);
  for(const side of [-1,1]){rod(g,C.brass,[side*.72,.1,-.42],[side*.72,2.8,-.42],.045);box(g,side<0?C.ivory:C.red,side*.41,2.65,0,.82,.08,1.55).rotation.x=.12;box(g,side<0?C.ivory:C.red,side*.41,2.48,.74,.82,.35,.04);}
  for(let j=0;j<3;j++)cyl(g,C.brass,-.43+j*.43,1,.15,.11,.13,.2);box(g,C.ivory,0,1,-.28,.6,.16,.24);ball(g,C.mint,.47,1.18,-.25,.16);ring(g,C.brass,-.45,1.25,-.25,.21,.035).rotation.x=0;
 }
 if(o.kind==='camp'){
  cyl(g,C.dark,0,.3,0,.62,.7,.5);ring(g,C.brass,0,.55,0,.63,.07);ball(g,C.mint,0,.68,0,.38,1,.35,1);
  for(const side of [-1,1]){box(g,C.dark,side*.5,.9,-.25,.13,1.2,.2);rod(g,C.brass,[side*.5,1.5,-.25],[side*.5,2,-.25],.045);}box(g,C.ivory,0,1.72,-.28,1.1,.48,.08);box(g,C.red,0,1.72,-.22,.08,.35,.03);box(g,C.red,0,1.72,-.22,.35,.08,.03);cyl(g,C.brass,0,1.1,.24,.17,.17,.3);
 }
 if(o.kind==='event'){
  cyl(g,C.dark,0,.2,0,.64,.7,.35);cyl(g,C.brass,0,.7,0,.32,.46,.7);const chart=box(g,C.ivory,0,1.14,0,.94,.08,.7);chart.rotation.x=.25;for(let j=0;j<3;j++)box(g,C.blue,-.25+j*.25,1.2,.04,.05,.02,.42);
  rod(g,C.brass,[.48,.3,-.25],[.48,2.3,-.25],.05);for(const r of [.22,.42,.62]){const dish=ring(g,C.brass,.48,2.3,-.25,r,.025);dish.rotation.x=.55;}ball(g,C.mint,.48,2.3,-.25,.13);
 }
 if(o.kind==='relic'){
  cyl(g,C.dark,0,.22,0,.6,.7,.4,6);cyl(g,C.brass,0,.57,0,.37,.5,.32,6);const crystal=mesh(g,geo('OctahedronGeometry',.4),C.mint,0,1.25,0,.5);crystal.rotation.z=.25;
  for(const side of [-1,1]){const hoop=ring(g,C.brass,0,1.2,0,.63,.045);hoop.rotation.x=.8;hoop.rotation.z=side*.55;}for(const side of [-1,1])rod(g,C.brass,[side*.4,.5,0],[side*.58,1.25,0],.05);
 }
 return g;}
export class Scene{
 constructor(canvas){this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.05;this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(38,1,.1,180);this.hemisphere=new T.HemisphereLight(0xd6e8f0,0x393a4d,1.65);this.scene.add(this.hemisphere);const sun=new T.DirectionalLight(0xffdb9f,3.5);sun.position.set(-15,28,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:30,bottom:-32,near:1,far:100});sun.shadow.bias=-.001;sun.shadow.normalBias=.06;this.scene.add(sun);this.sun=sun;this.scene.add(sun.target);this.scene.fog=new T.Fog(0xc5b1b2,70,125);this.follow=new T.Vector3(0,0,6);this.models=new Map();this.objects=new Map();this.effects=new T.Group();this.scene.add(this.effects);this.effectPool=[];this.effectCursor=0;this.makeWorld();this.atmosphere=new Atmosphere(this.scene);this.combatArt=new CombatArt(this.scene);this.battlefieldArt=new BattlefieldArt(this.scene);this.ray=new T.Raycaster();this.plane=new T.Plane(new T.Vector3(0,1,0),-1);this.resize();this.lastId=null;}
 makeWorld(layout=LEGACY_LAYOUT){this.layout=layout;const DECKS=layout.decks,LINKS=layout.links,SCENERY=layout.scenery;worldGeometryCache=new Map();const world=new T.Group();for(let i=0;i<DECKS.length;i++){const d=DECKS[i],p=new T.Group();p.position.set(d.x,0,d.z);world.add(p);deckMesh(p,d.r,.65,C.dark,-.08);deckMesh(p,d.r-.18,.12,C.brass,.02);deckMesh(p,d.r-.35,.08,i===4?0x8a6b50:C.wood,.12);
 // Walnut planking fitted to the octagonal playable footprint; deck edges share core vertices.
 for(let z=-d.r+.5;z<d.r-.3;z+=.46){const half=Math.min(d.r-.36,d.r*1.42-Math.abs(z)-.4);if(half<=0)continue;box(p,Math.floor((z+d.r)*10)%3===0?0x9c754f:0xa98058,0,.20,z,half*2,.04,.425);for(let x=-half+.2;x<half;x+=2.1){box(p,0x664b38,x,.23,z,.025,.01,.42);ball(p,C.brass,x,.24,z,.025,1,.3,1);}}
 ring(p,C.brass,0,.19,0,i===4?3.8:2.3,.035);
 // Hanging hull ribs and flotation turbines are scenery below walking level.
 for(const side of [-1,1]){ball(p,C.blue,side*(d.r-.7),-1.05,0,1,1.25,.65,2.2);for(const z of [-1,0,1])ring(p,C.brass,side*(d.r-.7),-1,z,1,.04).rotation.z=Math.PI/2;for(const z of [-2,2]){cyl(p,C.dark,side*(d.r+.3),-.2,z,.65,.5,.5);ring(p,C.brass,side*(d.r+.3),.08,z,.64,.06);propeller(p,side*(d.r+.3),.1,z,.65);}}
 const r=d.r-.2,k=.42*r,pts=[[-k,-r],[k,-r],[r,-k],[r,k],[k,r],[-k,r],[-r,k],[-r,-k]];
 for(let j=0;j<8;j++){const a=pts[j],b=pts[(j+1)%8],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;const pathOpening=LINKS.filter(l=>l.includes(i)).some(l=>{const other=DECKS[l[0]===i?l[1]:l[0]],ang=Math.atan2(other.z-d.z,other.x-d.x),edge=Math.atan2(mz,mx);return Math.abs(Math.atan2(Math.sin(ang-edge),Math.cos(ang-edge)))<.52;});if(pathOpening)continue;rod(p,C.brass,[a[0],.25,a[1]],[a[0],.95,a[1]],.06);rod(p,C.brass,[a[0],.85,a[1]],[b[0],.85,b[1]],.04);rod(p,C.dark,[a[0],.5,a[1]],[b[0],.5,b[1]],.025);}
 // All solid fittings use the same descriptors as navigation/collision.
 for(const o of SCENERY.filter(o=>o.deck===i))sceneryModel(p,o);
 for(const side of [-1,1]){lantern(p,side*(d.r-.6),-1);for(let j=0;j<3;j++)ring(p,0xcbb591,side*(d.r-.9),.24+j*.045,1.7,.38-j*.045,.035);}
 if(layout===LEGACY_LAYOUT&&i===2)box(p,C.blue,0,3.25,-4.3,3.8,.12,1.4).rotation.x=.12;
 if(layout===LEGACY_LAYOUT&&i===3){box(p,C.red,0,2.5,-4.65,2.5,1.3,.06);rod(p,C.brass,[-1.4,0,-4.65],[-1.4,3.3,-4.65],.05);rod(p,C.brass,[1.4,0,-4.65],[1.4,3.3,-4.65],.05);}
 }
 for(const [ia,ib]of LINKS){const a=DECKS[ia],b=DECKS[ib],dx=b.x-a.x,dz=b.z-a.z,fullLen=Math.hypot(dx,dz),ux=dx/fullLen,uz=dz/fullLen,reach=d=>Math.min(d.r/(Math.abs(ux)||1e-8),d.r/(Math.abs(uz)||1e-8),d.r*1.42/(Math.abs(ux)+Math.abs(uz)))*.9,start=reach(a),end=fullLen-reach(b),len=Math.max(.5,end-start),p=new T.Group();p.position.set(a.x+ux*(start+end)/2,0,a.z+uz*(start+end)/2);p.rotation.y=Math.atan2(dx,dz);world.add(p);box(p,C.dark,0,-.2,0,3.1,.3,len);for(let z=-len/2;z<len/2;z+=.5)box(p,0xb49163,0,.04,z,3,.09,.45);for(const side of [-1,1]){rod(p,C.dark,[side*1.5,.5,-len/2],[side*1.5,.5,len/2],.035);for(let z=-len/2;z<len/2;z+=2)rod(p,C.brass,[side*1.5,0,z],[side*1.5,.7,z],.04);}}
 this.world=bake(world);worldGeometryCache=null;this.scene.add(this.world);this.sailOcclusion=new SailOcclusion(this.world);const act=Math.max(0,Math.min(2,layout.act||0));this.sun.color.setHex([0xffdb9f,0xf1c0b2,0xd4dcff][act]);this.hemisphere.color.setHex([0xd6e8f0,0xe9d5dc,0xc7dcf6][act]);this.scene.fog.color.setHex([0xc5b1b2,0xba9baf,0x9aaec5][act]);
 }
 resize(){const c=this.renderer.domElement,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.w=w;this.h=h;}
 reset(s){for(const m of this.models.values()){this.scene.remove(m.root);disposeCharacter(m);}this.models.clear();for(const m of this.objects.values())this.scene.remove(m);this.objects.clear();for(const o of s.objects){const m=objectModel(o);this.objects.set(o.id,m);this.scene.add(m);}this.follow.set(s.player.x,0,s.player.z-1);this.lastId=s.id;}
 render(s,dt=0,reduced=false,pennant=false){const layout=layoutFor(s);if(this.layout.key!==layout.key){this.disposeWorld();this.makeWorld(layout);this.atmosphere=new Atmosphere(this.scene,layout);this.reset(s);}else if(this.lastId!==s.id)this.reset(s);const playing=s.status==='playing';this.follow.lerp(new T.Vector3(s.player.x,0,s.player.z-1.7),reduced?1:Math.min(1,dt*8));const distance=this.camera.aspect<.8?29:this.camera.aspect<1.3?27:26;this.camera.position.set(this.follow.x,this.follow.y+distance*.83,this.follow.z+distance*.72);this.camera.lookAt(this.follow.x,0,this.follow.z);this.sun.position.set(this.follow.x-15,28,this.follow.z+10);this.sun.target.position.copy(this.follow);
 const entities=[{...s.player,role:'hero'},...s.allies,...s.enemies];const alive=new Set(entities.map(e=>e.id));for(const[id,m]of this.models)if(!alive.has(id)){this.scene.remove(m.root);disposeCharacter(m);this.models.delete(id);}
 for(const e of entities){let m=this.models.get(e.id);const kit=e.role==='hero'?s.kit:e.kind==='warden'?e.bossId||null:null;if(m&&(m.kit!==kit||(e.role==='hero'&&m.captain!==s.captain))){this.scene.remove(m.root);disposeCharacter(m);this.models.delete(e.id);m=null;}if(!m){m=character(e.kind||e.role,!!e.kind,kit,e.bossId,s.captain);m.kit=kit;m.captain=s.captain;m.baseScale=m.root.scale.x;privateCharacterMaterials(m);this.models.set(e.id,m);this.scene.add(m.root);}const born=e.kind&&Number.isFinite(e.spawnAt)?Math.max(0,Math.min(1,(s.time-e.spawnAt)/.45)):1;m.root.scale.setScalar(m.baseScale*(e.elite?1.12:1));m.root.scale.y*=reduced?1:.55+born*.45;m.root.position.set(e.x,.18+(reduced?0:Math.sin(born*Math.PI)*.38),e.z);const flash=Math.min(1,(e.flash||0)/.25);for(const material of m.materials){material.color.copy(material.userData.baseColor).lerp(HIT_COLOR,flash*.75);if(e.elite)material.color.lerp(ELITE_COLOR,.13);material.emissive.setHex(born<1?0xffb56f:0xff3828);material.emissiveIntensity=flash*.55+(1-born)*.7;}m.root.rotation.y=e.face||0;const walk=e.moving?Math.sin(s.time*(e.kind==='runner'||e.kind==='splitter'?16:12)+e.id):0;for(let i=0;i<m.legs.length;i++)m.legs[i].rotation.x=walk*.55*(i%2?-1:1);const recoil=Math.max(0,Math.min(1,(e.act||0)/.18));
 for(let i=0;i<m.arms.length;i++){
  const armed=i===1&&['hero','sentry','anchor','blast','sharpshooter','bomber'].includes(e.role||e.kind);
  m.arms[i].rotation.x=e.kind==='warden'?(e.wind>0?-2.1:e.act>0?-.5-e.act*.7:walk*.25):armed?-.25*recoil:walk*.28*(i?-1:1);
  m.arms[i].position.z=armed?-.12*recoil:0;m.arms[i].rotation.z=e.wind>0?-.15:0;
  if(e.role==='guard'&&e.act>0){m.arms[0].rotation.x=-.7*recoil;m.arms[0].position.z=.22*recoil;m.arms[1].rotation.x=-.9*recoil;}
  if(e.role==='medic'&&e.act>0)m.arms[1].rotation.x=-.65*recoil;if(e.role==='hero'&&i===1&&s.kit==='sabre')m.arms[1].rotation.y=-1.1*recoil;if(e.role==='hero'&&i===1&&s.kit==='pike')m.arms[1].position.z=.55*recoil;
 }
 m.body.position.z=e.kind==='warden'?0:-recoil*.065;
 m.body.position.y=e.kind==='warden'&&e.wind>0?-.14:e.role==='hero'&&e.dashLeft>0?.12:Math.abs(walk)*.045;
 m.body.rotation.z=e.hp<=0?(e.death?Math.min(1,1-e.death/(e.kind==='warden'?1.2:.6))*1.55:1.25):walk*.035;
 m.body.rotation.x=e.wind>0?-.28:e.act>0?(e.kind==='warden'?.34:-.05*recoil):0;for(const r of m.rotors)r.rotation.y=s.time*18;m.root.visible=e.hp>0||!!e.role||e.death>0;
 }
 for(const o of s.objects){let m=this.objects.get(o.id);if(!m){m=objectModel(o);this.objects.set(o.id,m);this.scene.add(m);}m.visible=!o.done;const flag=m.getObjectByName('pennant');if(flag)flag.material=mat(pennant?0x54b9e5:C.mint);if(o.kind==='engine')m.scale.setScalar(s.boss?1:1);}
 this.atmosphere.update(s,dt,reduced);this.battlefieldArt.draw(s,layout,reduced);this.combatArt.draw(s,this.camera,reduced);
 this.sailOcclusion.update(this.camera,s.player,dt,reduced);this.renderer.render(this.scene,this.camera);
 }
 project(x,z,y=0){const v=new T.Vector3(x,y,z).project(this.camera);return {x:(v.x*.5+.5)*this.w,y:(-.5*v.y+.5)*this.h,visible:v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1};}
 aim(clientX,clientY){const r=this.renderer.domElement.getBoundingClientRect();this.ray.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,-(clientY-r.top)/r.height*2+1),this.camera);const hit=new T.Vector3();return this.ray.ray.intersectPlane(this.plane,hit)?{x:hit.x,z:hit.z}:null;}
 disposeWorld(){this.atmosphere?.dispose();this.sailOcclusion?.clear();if(!this.world)return;const shared=new Set(mats.values()),disposed=new Set();this.world.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!shared.has(o.material)&&!disposed.has(o.material)){o.material.dispose();disposed.add(o.material);}}});this.scene.remove(this.world);this.world.clear();this.world=null;}
 dispose(){this.disposeWorld();this.combatArt.dispose();this.battlefieldArt.dispose();for(const m of this.models.values())disposeCharacter(m);for(const m of this.effectPool)m.material.dispose();this.renderer.dispose();}
}

