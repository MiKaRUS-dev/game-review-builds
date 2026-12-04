import * as T from '../vendor/three.module.js';

const C={ink:0x243b43,wood:0x98704c,brass:0xd9aa61,ivory:0xffe5ad,red:0xb94c36,mint:0x87d9bc};
// Every object owns only its transform. Geometry and materials are shared for the
// lifetime of the renderer, including across floors and resumed expeditions.
export class BattlefieldArt{
 constructor(scene){this.root=new T.Group();scene.add(this.root);this.models=new Map();this.geometry=new Map();this.materials=new Map();this.floor=null;this.panelTexture=null;}
 panel(g,w,h,z,back=false){
  if(!this.panelTexture){this.panelTexture=new T.TextureLoader().load(new URL('../assets/barricade-enamel-v32.png',import.meta.url).href,undefined,undefined,()=>{
   // A failed decorative download must not leave the solid cover face black.
   this.panelFailed=true;const material=this.materials.get('enamel');if(material){material.map=null;material.color.setHex(0x43606b);material.needsUpdate=true;}
  });this.panelTexture.colorSpace=T.SRGBColorSpace;this.panelTexture.anisotropy=4;}
  if(!this.materials.has('enamel'))this.materials.set('enamel',new T.MeshStandardMaterial({map:this.panelFailed?null:this.panelTexture,color:this.panelFailed?0x43606b:0xffffff,roughness:.76,metalness:.15}));
  const m=new T.Mesh(this.geo('PlaneGeometry',w,h),this.materials.get('enamel'));m.position.set(0,.73,z);if(back)m.rotation.y=Math.PI;m.receiveShadow=true;g.add(m);
 }
 geo(kind,...args){const key=kind+args.join(',');if(!this.geometry.has(key))this.geometry.set(key,new T[kind](...args));return this.geometry.get(key);}
 material(color,glow=false){const key=color+':'+glow;if(!this.materials.has(key))this.materials.set(key,new T.MeshStandardMaterial({color,roughness:.65,metalness:.3,emissive:glow?color:0,emissiveIntensity:glow?.6:0}));return this.materials.get(key);}
 mesh(g,geo,color,x,y,z,glow=false){const m=new T.Mesh(geo,this.material(color,glow));m.position.set(x,y,z);m.castShadow=!glow;m.receiveShadow=true;g.add(m);return m;}
 box(g,c,x,y,z,w,h,d,glow=false){return this.mesh(g,this.geo('BoxGeometry',w,h,d),c,x,y,z,glow);}
 cylinder(g,c,x,y,z,r,h){return this.mesh(g,this.geo('CylinderGeometry',r,r,h,12),c,x,y,z);}
 rod(g,c,a,b,width=.04){const va=new T.Vector3(...a),vb=new T.Vector3(...b),delta=vb.clone().sub(va),m=this.cylinder(g,c,0,0,0,width,1);m.position.copy(va.add(vb).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());m.scale.y=delta.length();return m;}
 prop(p){const g=new T.Group(),w=p.width||1,d=p.depth||w,h=p.kind==='wall'?1.35:p.kind==='crate'?.85:1.12;
  if(p.kind==='wall'){
   this.box(g,C.ink,0,.66,0,w,1.18,d);this.box(g,C.brass,0,1.29,0,w+.12,.13,d+.12);this.box(g,C.brass,0,.16,0,w+.12,.18,d+.12);
   for(const side of [-1,1]){this.box(g,0x43606b,0,.72,side*(d/2+.016),w-.2,.72,.04);for(const x of [-w*.39,w*.39]){this.box(g,C.brass,x,.73,side*(d/2+.05),.09,.87,.07);for(const y of [.38,1.06])this.mesh(g,this.geo('SphereGeometry',.045,6,4),C.ivory,x,y,side*(d/2+.1));}}
   this.panel(g,w-.32,.82,d/2+.075);this.panel(g,w-.32,.82,-d/2-.075,true);
   const cap=new T.Mesh(this.geo('PlaneGeometry',w-.12,d-.08),this.materials.get('enamel'));cap.rotation.x=-Math.PI/2;cap.position.y=1.36;cap.receiveShadow=true;g.add(cap);
   for(const x of [-w*.4,w*.4])this.box(g,C.ink,x,.17,0,.25,.25,d+.35);
  }else if(p.kind==='crate'){
   this.box(g,C.wood,0,h/2+.15,0,w,h,d);for(const side of [-1,1]){this.box(g,C.ink,side*w*.34,.57,0,.09,h+.05,d+.07);this.box(g,C.brass,side*w*.34,1.02,0,.11,.055,d+.08);this.rod(g,C.brass,[-w*.4,.25,side*(d/2+.025)],[w*.4,.94,side*(d/2+.025)],.035);}this.box(g,C.ivory,0,.63,d/2+.04,w*.28,.25,.025);this.box(g,C.ink,0,.63,d/2+.06,w*.16,.06,.02);
  }else{
   const r=w*.48;this.cylinder(g,p.kind==='explosive'?C.red:C.wood,0,.71,0,r,h);for(const y of [.25,1.15])this.cylinder(g,C.ink,0,y,0,r+.025,.1);this.cylinder(g,C.brass,0,1.29,0,r*.85,.06);
   if(p.kind==='explosive'){
    for(const side of [-1,1]){this.box(g,C.ink,0,.73,side*r,Math.min(.58,w*.7),.52,.035);for(const slant of [-1,1]){const stripe=this.box(g,C.ivory,0,.73,side*(r+.028),.075,.4,.025);stripe.rotation.z=slant*.75;}}
    this.cylinder(g,C.ink,0,1.4,0,.12,.2);this.mesh(g,this.geo('SphereGeometry',.09,8,6),0xffbc58,0,1.56,0,true);
   }else this.box(g,C.brass,0,.73,r,.24,.27,.05);
  }
  const cracks=new T.Group();g.add(cracks);cracks.visible=false;for(const side of [-1,1]){this.rod(cracks,0x342823,[-w*.12,.89,side*(d/2+.06)],[w*.07,.65,side*(d/2+.06)],.025);this.rod(cracks,0x342823,[w*.07,.65,side*(d/2+.06)],[-w*.06,.42,side*(d/2+.06)],.025);}g.userData.cracks=cracks;g.position.set(p.x,.05,p.z);return g;
 }
 loot(p){const g=new T.Group();
  if(p.kind==='heal'){this.box(g,C.ivory,0,0,0,.5,.37,.32);this.box(g,C.ink,0,.22,0,.25,.1,.14);for(const side of [-1,1]){this.box(g,C.red,0,0,side*.17,.27,.065,.02);this.box(g,C.red,0,0,side*.17,.065,.25,.02);}}
  else{for(let j=0;j<3;j++){const m=this.cylinder(g,C.brass,(j-1)*.12,j*.06,0,.19,.075);m.rotation.z=.2*(j-1);}this.box(g,C.ivory,0,.2,0,.055,.015,.24);}
  g.position.set(p.x,.55,p.z);return g;
 }
 barrier(layout,deckIndex,otherIndex){const d=layout.decks[deckIndex],other=layout.decks[otherIndex],dx=other.x-d.x,dz=other.z-d.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,reach=Math.min(d.r/(Math.abs(ux)||1e-8),d.r/(Math.abs(uz)||1e-8),d.r*1.42/(Math.abs(ux)+Math.abs(uz))),g=new T.Group();g.position.set(d.x+ux*reach,.18,d.z+uz*reach);g.rotation.y=Math.atan2(dx,dz);
  for(const side of [-1,1]){this.box(g,C.ink,side*1.45,.7,0,.23,1.4,.32);this.box(g,C.brass,side*1.45,1.42,0,.3,.12,.38);this.mesh(g,this.geo('SphereGeometry',.105,8,6),0xffb86a,side*1.45,1.59,0,true);}
  const shutter=new T.Group();g.add(shutter);g.userData.shutter=shutter;
  this.box(shutter,C.brass,0,.14,0,2.9,.12,.18);this.box(shutter,C.brass,0,1.22,0,2.9,.09,.12);
  for(let j=-4;j<=4;j++){this.box(shutter,C.ink,j*.31,.68,0,.075,1.05,.1);this.box(shutter,0xffba70,j*.31,.68,.065,.024,.93,.025,true);}
  const marks=new T.Group();g.add(marks);g.userData.marks=marks;
  // Paired deck chevrons indicate the actual bridge axis without covering actors.
  for(const z of [-.9,-.35])for(const side of [-1,1]){const chevron=this.box(marks,C.mint,side*.16,.07,z,.07,.025,.42,true);chevron.rotation.y=side*.65;}
  g.userData.lamps=[];for(const side of [-1,1])g.userData.lamps.push(this.mesh(g,this.geo('SphereGeometry',.12,8,6),C.mint,side*1.45,1.61,0,true));
  return g;
 }
 draw(s,layout,reduced=false){const floor=s.id+':'+layout.key;if(this.floor!==floor){this.clear();this.floor=floor;}const keep=new Set();
  for(const p of s.props||[]){if(p.broken)continue;const key='prop:'+p.id;keep.add(key);let g=this.models.get(key);if(!g){g=this.prop(p);this.models.set(key,g);this.root.add(g);}g.userData.cracks.visible=p.kind!=='wall'&&p.hp<p.maxHp*.6;}
  for(const p of s.loot||[]){const key='loot:'+p.id;keep.add(key);let g=this.models.get(key);if(!g){g=this.loot(p);this.models.set(key,g);this.root.add(g);}g.position.set(p.x,.61+(reduced?0:Math.sin(s.time*3+(Number(p.id)||0))*.08),p.z);g.rotation.y=reduced?.35:s.time*1.4;}
  const rooms=s.expedition?.rooms,active=rooms?.active;
  if(rooms?.list)for(const [a,b]of layout.links)for(const [deck,other]of [[a,b],[b,a]]){
   const key='barrier:'+deck+':'+other;keep.add(key);let g=this.models.get(key);
   if(!g){g=this.barrier(layout,deck,other);g.userData.closed=active===deck?1:0;g.userData.lastTime=s.time;this.models.set(key,g);this.root.add(g);}
   const closed=active===deck,target=closed?1:0,elapsed=Math.max(0,Math.min(.1,s.time-g.userData.lastTime));g.userData.lastTime=s.time;
   g.userData.closed=reduced?target:g.userData.closed+(target-g.userData.closed)*Math.min(1,elapsed*12);
   g.userData.shutter.scale.y=Math.max(.001,g.userData.closed);g.userData.shutter.visible=g.userData.closed>.015;
   const next=rooms.list.find(r=>r.deck===other),color=closed?C.red:next?.state==='unvisited'?C.ivory:C.mint;
   for(const lamp of g.userData.lamps)lamp.material=this.material(color,true);
   g.userData.marks.visible=!closed;for(const mark of g.userData.marks.children)mark.material=this.material(color,true);
  }
  for(const[key,g]of this.models)if(!keep.has(key)){g.removeFromParent();this.models.delete(key);}
 }
 clear(){for(const g of this.models.values())g.removeFromParent();this.models.clear();}
 dispose(){this.clear();this.root.removeFromParent();for(const g of this.geometry.values())g.dispose();for(const m of this.materials.values())m.dispose();this.panelTexture?.dispose();}
}
