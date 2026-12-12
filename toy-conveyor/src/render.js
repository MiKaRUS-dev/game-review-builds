import {materialSprite} from './materials.js';
import {EDGE,capacity,duration} from './core.js';
import {layoutFor,machineEdges,has} from './layouts.js';
export const positions={source:[.15,.24],assembly:[.48,.24],a:[.78,.24],paint:[.78,.46],b:[.48,.59],pack:[.48,.80],ship:[.79,.80],buffer:[.15,.59]};
const crops=[[[0,0,450,405],[470,0,340,400],[870,0,340,400]],[[0,405,450,390],[470,405,340,390],[870,405,340,390]],[[0,795,400,459],[415,795,400,459],[825,795,429,459]]];
export const icon=(kind,paint=true)=>`<svg class="toy-icon" aria-hidden="true" viewBox="${crops[paint?0:1][kind].join(' ')}"><image href="assets/atlas.png" width="1254" height="1254"/></svg>`;
export function sprite(ctx,atlas,kind,row,x,y,size){const [sx,sy,sw,sh]=crops[row][kind],scale=size/Math.max(sw,sh);ctx.drawImage(atlas,sx,sy,sw,sh,x-sw*scale/2,y-sh*scale/2,sw*scale,sh*scale);}
function fit(canvas){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(r.width*d)||canvas.height!==Math.round(r.height*d)){canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);}const ctx=canvas.getContext('2d');ctx.setTransform(d,0,0,d,0,0);return {ctx,w:r.width,h:r.height};}
function rr(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.2;c.stroke();}}
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const routeCache=new Map();
// The same arc-length path drives the belt, its individual slats and the toy.
// Rounded corners are sampled once per viewport, never approximated independently.
function track(edge,w,h,index=0){
 const key=`${index}:${edge}:${w}:${h}`;if(routeCache.has(key))return routeCache.get(key);
 const layout=layoutFor(index),pos=layout.points,[a,b]=machineEdges(index)[edge],p=pos[a],q=pos[b];
 const right=Math.min(.91,1-28/w),bottom=Math.min(.90,1-27/h);
 const guide=layout.via[edge]||((edge==='reject')?[[.95,p[1]],[.95,.96],[q[0],.96]]:edge==='repair'?[[.05,p[1]],[.05,q[1]]]:[]);
 const nodes=[p,...guide,q].filter((v,i,a)=>!i||v[0]!==a[i-1][0]||v[1]!==a[i-1][1]).map(v=>({x:v[0]*w,y:v[1]*h}));
 const pts=[nodes[0]],radius=Math.min(w*.075,h*.075,34);
 for(let i=1;i<nodes.length-1;i++){
  const a=nodes[i-1],v=nodes[i],b=nodes[i+1],d1=Math.hypot(v.x-a.x,v.y-a.y),d2=Math.hypot(b.x-v.x,b.y-v.y),r=Math.min(radius,d1*.44,d2*.44);
  const entry={x:v.x+(a.x-v.x)*r/d1,y:v.y+(a.y-v.y)*r/d1},exit={x:v.x+(b.x-v.x)*r/d2,y:v.y+(b.y-v.y)*r/d2};pts.push(entry);
  for(let j=1;j<=12;j++){const t=j/12,u=1-t;pts.push({x:u*u*entry.x+2*u*t*v.x+t*t*exit.x,y:u*u*entry.y+2*u*t*v.y+t*t*exit.y});}
 }
 pts.push(nodes.at(-1));const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths.at(-1)+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
 const data={pts,lengths,length:lengths.at(-1)};if(routeCache.size>48)routeCache.clear();routeCache.set(key,data);return data;
}
function along(data,t){const d=clamp(t)*data.length;let i=1;while(i<data.lengths.length-1&&data.lengths[i]<d)i++;const a=data.pts[i-1],b=data.pts[i],k=(d-data.lengths[i-1])/(data.lengths[i]-data.lengths[i-1]);return {x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),angle:Math.atan2(b.y-a.y,b.x-a.x)};}
export function point(edge,t,w,h,index=0){const {x,y}=along(track(edge,w,h,index),t);return {x,y};}
function belt(c,edge,w,h,width,time,reduced,index=0){
 const data=track(edge,w,h,index),secondary=['repair','reject'].includes(edge);
 c.beginPath();data.pts.forEach((p,i)=>i?c.lineTo(p.x,p.y+5):c.moveTo(p.x,p.y+5));c.lineCap='round';c.lineJoin='round';
 for(const [color,extra] of [['#191920',8],[secondary?'#6f5e62':'#ac8d66',4],['#293c3c',0]]){c.strokeStyle=color;c.lineWidth=width+extra;c.stroke();}
 c.save();c.beginPath();data.pts.forEach((p,i)=>i?c.lineTo(p.x,p.y+5):c.moveTo(p.x,p.y+5));c.strokeStyle='#6c858077';c.lineWidth=width-5;c.stroke();
 const pitch=12,phase=reduced?0:(time*19)%pitch;
 for(let d=phase;d<data.length;d+=pitch){const p=along(data,d/data.length);c.save();c.translate(p.x,p.y+5);c.rotate(p.angle);c.strokeStyle='#acc1aa55';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-width*.34);c.lineTo(0,width*.34);c.stroke();c.restore();}
 c.restore();
 // Small inlaid brass chevron. No keyboard glyphs in the world either.
 const p=along(data,.58);c.save();c.translate(p.x,p.y+5);c.rotate(p.angle);c.beginPath();c.moveTo(-3,-3);c.lineTo(0,0);c.lineTo(-3,3);c.strokeStyle='#e0c295';c.lineWidth=1.7;c.stroke();c.restore();
}
function shadow(c,x,y,w){c.save();c.fillStyle='#100f173b';c.beginPath();c.ellipse(x,y,w*.45,w*.12,0,0,Math.PI*2);c.fill();c.restore();}
// Contact landmarks in original sprite pixels: wheels, top tip, rocket feet.
// Transparent padding and the locomotive's projecting bumper are not support.
const contacts=[[364,371,386],[352,358,371]];
export function grounded(c,atlas,kind,paint,x,foot,size){const row=paint?0:1,crop=crops[row][kind],scale=size/Math.max(crop[2],crop[3]);sprite(c,atlas,kind,row,x,foot+(crop[3]/2-contacts[row][kind])*scale,size);}
function gateAmount(progress){return progress<.33?ease((progress-.05)/.28):progress<.67?1:1-ease((progress-.67)/.27);}
function workGate(c,index,x,foot,toy,progress){
 const closed=gateAmount(progress);if(closed<=0)return;
 const w=toy*1.12,h=toy*1.10,y=foot-h,half=w*.5;
 c.save();c.translate(x,0);c.beginPath();c.roundRect(-w/2,y,w,h,3);c.clip();
 const g=c.createLinearGradient(-w/2,y,w/2,foot);g.addColorStop(0,index===0?'#795466':'#82ac89');g.addColorStop(.5,index===0?'#553848':'#547b65');g.addColorStop(1,index===0?'#392a37':'#365448');
 for(const sign of [-1,1]){const px=sign<0?-w+half*closed:half*(1-closed);rr(c,px,y,half,h,3,g,'#bb9864');
  c.strokeStyle='#f2d9a133';c.lineWidth=1;c.strokeRect(px+3,y+3,half-6,h-6);
  for(const xx of [px+5,px+half-5])for(const yy of [y+6,foot-6]){c.fillStyle='#e2bb78';c.beginPath();c.arc(xx,yy,1.1,0,7);c.fill();}
  const handle=sign<0?px+half-5:px+5;rr(c,handle-1,y+h*.42,2,h*.17,1,'#e2c48b','#8d6e46');
 }
 c.restore();
}
function stationLip(c,atlas,i,x,y,size){
 // Redraw only the front sill above the product: real depth, no toy pasted on top.
 c.save();c.beginPath();c.rect(x-size*.52,y+size*.17,size*1.04,size*.16);c.clip();sprite(c,atlas,i,2,x,y-size*.20,size);c.restore();
}
function contactFoot(edge,t,size){
 const inside=size*.14,outside=5;
 if(['feed','paintIn','polishIn','testIn','stampIn','packIn'].includes(edge))return mix(outside,inside,ease((t-.78)/.22));
 if(['toA','paintOut','polishOut','ship'].includes(edge))return mix(inside,outside,ease(t/.22));
 return outside;
}

const processEdges=['feed','paintIn','packIn','polishIn','testIn','stampIn'];
function work(p,upgrades){return clamp(p.work/duration(p.edge,upgrades));}
function station(c,atlas,i,x,y,size,active,progress,labelX=x){
 c.save();c.translate(x,y-size*.20);shadow(c,0,size*.48,size*.97);
 // The press head is an independent raster piece cut from the original art.
 if(i===0){const [sx,sy,sw,sh]=crops[2][0],scale=size/sh,cut={x:139,y:0,w:137,h:252};c.save();c.beginPath();c.rect(-size,-size,size*2,size*2);c.rect((cut.x-sw/2)*scale,(cut.y-sh/2)*scale,cut.w*scale,cut.h*scale);c.clip('evenodd');sprite(c,atlas,0,2,0,0,size);c.restore();const contact=active?Math.sin(Math.PI*ease(progress)):0,dy=-size*.20+size*.09*contact;c.drawImage(atlas,sx+cut.x,sy+cut.y,cut.w,cut.h,(cut.x-sw/2)*scale,(cut.y-sh/2)*scale+dy,cut.w*scale,cut.h*scale);
 }else sprite(c,atlas,i,2,0,0,size);
 c.restore();
 // Brass name plate and real status lamp sit on the station's base.
 const label=['СБОРКА','КРАСКА','УПАКОВКА'][i],ly=y+size*(i===1?.25:.40),labelWidth=i===1?Math.max(47,size*.58):size*.88;
 rr(c,labelX-labelWidth/2,ly-size*.035,labelWidth,size*.16,4,'#382b32','#9d7c58');c.fillStyle=active?'#ffdc99':'#d3b99b';c.font=`bold ${Math.max(8,Math.min(10,size*.105))}px Comfortaa`;c.textAlign='center';c.textBaseline='middle';c.fillText(label,labelX,ly+size*.05);c.textBaseline='alphabetic';
 if(active){c.fillStyle='#ffe2a0';c.beginPath();c.arc(x+size*.33,y-size*.51,2.6,0,7);c.fill();}
}
function stationContact(c,i,x,y,size,toy,progress,time,reduced){
 c.save();c.translate(x,y);
 if(i===1){
  const sweep=ease((progress-.08)/.78),headX=mix(-toy*.39,toy*.39,sweep),headY=-toy*.86;
  // A travelling brass spray head follows the finish boundary on the toy.
  c.strokeStyle='#c49c65';c.lineWidth=2;c.beginPath();c.moveTo(-size*.25,-size*.36);c.lineTo(headX,-size*.36);c.lineTo(headX,headY);c.stroke();
  rr(c,headX-4,headY-7,8,9,2,'#c7d6ae','#ffe0a2');
  if(progress>.08&&progress<.91){const spray=c.createLinearGradient(0,headY,0,toy*.22);spray.addColorStop(0,'#f4d1a470');spray.addColorStop(1,'#ed977900');c.fillStyle=spray;c.beginPath();c.moveTo(headX-2,headY+3);c.lineTo(headX+9,toy*.22);c.lineTo(headX-9,toy*.22);c.closePath();c.fill();if(!reduced)for(let j=0;j<9;j++){const t=((time*3+j*.137)%1);c.fillStyle=['#f2b392bb','#bbe4bcaa','#edd58caa'][j%3];c.beginPath();c.arc(headX+Math.sin(j*7)*t*8,headY+3+t*toy,1,0,7);c.fill();}}
 }

 c.restore();
}
export function prepareMachines(image){
 const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const pix=c.getImageData(0,0,image.width,image.height).data,crops=[];
 for(let k=0;k<3;k++){const x0=Math.round(k*image.width/3),x1=Math.round((k+1)*image.width/3);let l=x1,r=x0,t=image.height,b=0;for(let y=0;y<image.height;y++)for(let x=x0;x<x1;x++)if(pix[(y*image.width+x)*4+3]>90){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}crops.push([l,t,r-l+1,b-t+1]);}return {image,crops};
}
function newMachine(c,machines,k,x,y,size,progress){
 const [sx,sy,sw,sh]=machines.crops[k],scale=size/Math.max(sw,sh),left=x-sw*scale/2,top=y-size*.2-sh*scale/2;
 shadow(c,x,y+size*.24,size*.9);
 // The stamping head is removed from the body pass and drawn in front of the toy later.
 c.save();if(k===2){c.beginPath();c.rect(left-1,top-1,sw*scale+2,sh*scale+2);c.rect(left+sw*scale*.28,top+sh*scale*.32,sw*scale*.40,sh*scale*.29);c.clip('evenodd');}
 c.drawImage(machines.image,sx,sy,sw,sh,left,top,sw*scale,sh*scale);c.restore();
 if(k===0&&progress>0){c.save();c.beginPath();c.roundRect(left+sw*scale*.25,top+sh*scale*.37,sw*scale*.42,sh*scale*.18,8);c.clip();for(let i=0;i<8;i++){const yy=top+sh*scale*(.37+((i/8+progress*4)%1)*.18);c.strokeStyle='#e6cfaa88';c.lineWidth=1;c.beginPath();c.moveTo(left+sw*scale*.25,yy);c.quadraticCurveTo(x,yy+3,left+sw*scale*.67,yy);c.stroke();}c.restore();}
 if(k===1){c.strokeStyle=progress?'#b3e1b6':'#decaa2';c.lineWidth=2;c.beginPath();const cx=left+sw*scale*.51,cy=top+sh*scale*.31;c.moveTo(cx,cy);const a=-2.5+(progress?Math.sin(progress*Math.PI)*1.7:.2);c.lineTo(cx+Math.cos(a)*size*.09,cy+Math.sin(a)*size*.09);c.stroke();}
 return {sx,sy,sw,sh,scale,left,top};
}
function stampHead(c,machines,g,progress){
 const {sx,sy,sw,sh,scale,left,top}=g,drop=Math.sin(Math.PI*clamp((progress-.1)/.8))*sh*scale*.20;
 c.drawImage(machines.image,sx+sw*.28,sy+sh*.32,sw*.40,sh*.29,left+sw*scale*.28,top+sh*scale*.32+Math.max(0,drop),sw*scale*.40,sh*scale*.29);
}
let glossCanvas;
function gloss(c,atlas,kind,x,foot,size,phase){
 glossCanvas??=document.createElement('canvas');glossCanvas.width=Math.ceil(size*2);glossCanvas.height=Math.ceil(size*2);const g=glossCanvas.getContext('2d');grounded(g,atlas,kind,false,size,size,size);g.globalCompositeOperation='source-in';const xx=size*.5+size*phase,shine=g.createLinearGradient(xx-6,0,xx+6,0);shine.addColorStop(0,'#fff4d000');shine.addColorStop(.5,'#fff4d0bb');shine.addColorStop(1,'#fff4d000');g.fillStyle=shine;g.fillRect(0,0,size*2,size*2);c.drawImage(glossCanvas,x-size,foot-size);
}
function seal(c,x,y,size,mark){
 c.save();c.translate(x,y);c.fillStyle=mark===1?'#eac284':'#b5d4bd';c.strokeStyle='#655044';c.lineWidth=1;c.beginPath();c.arc(0,0,size,0,7);c.fill();c.stroke();c.fillStyle='#63433b';
 c.beginPath();if(mark===1){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=size*(i%2?.30:.66);i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();}else{c.arc(0,0,size*.62,0,7);c.fill();c.fillStyle='#b5d4bd';c.beginPath();c.arc(size*.28,-size*.18,size*.52,0,7);c.fill();}c.restore();
}
export function render(canvas,atlas,s,settings,effects,time,upgrades,materials,machines){
 const {ctx:c,w,h}=fit(canvas);c.clearRect(0,0,w,h);const layout=layoutFor(s.index),pos=layout.points,edges=machineEdges(s.index);
 const size=Math.max(46,Math.min(w*.25,h*.23,145)),toy=Math.max(29,Math.min(w*.112,h*.115,64)),beltWidth=Math.min(toy*.94,h*.11);
 rr(c,9,9,w-18,h-18,21,'#382b3530','#bd826a33');
 for(const x of [18,w-18])for(const y of [18,h-18]){c.fillStyle='#b28c60';c.beginPath();c.arc(x,y,2.2,0,7);c.fill();}
 // Maintenance paths appear only when in use, keeping the production plan legible.
 for(const edge of Object.keys(edges)){if(edge==='release')continue;if(['repair','reject'].includes(edge)&&!s.items.some(p=>p.edge===edge))continue;if(edge==='hold'&&!has(s.index,'hold'))continue;if(edge==='bypass'&&has(s.index,'paint')&&has(s.index,'polish'))continue;belt(c,edge,w,h,beltWidth,time*(s.fast?1.25:1),settings.reduced,s.index);}
 const active=processEdges.map(edge=>s.items.find(p=>p.edge===edge&&p.t===1)),newG={};
 for(const [i,node] of ['assembly','paint','pack'].entries()){if(!pos[node])continue;const [x,y]=pos[node];station(c,atlas,i,x*w,y*h,size,!!active[i],active[i]?work(active[i],upgrades):0,x*w);}
 for(const [k,node] of ['polish','test','stamp'].entries()){if(!pos[node])continue;const [x,y]=pos[node],p=active[k+3];newG[node]=newMachine(c,machines,k,x*w,y*h,size,p?work(p,upgrades):0);if(node==='polish'){c.fillStyle='#dec7a1';c.font='bold 9px Comfortaa';c.textAlign='center';c.fillText('ПОЛИРОВКА',x*w,y*h+size*.41);}}
 const [dx,dy]=pos.ship.map((n,i)=>n*(i?h:w));shadow(c,dx,dy+size*.23,size*.70);rr(c,dx-size*.32,dy-size*.18,size*.64,size*.38,8,'#547867','#a5b797');rr(c,dx-size*.25,dy-size*.12,size*.50,size*.25,5,'#304b44','#b99b6f');
 c.strokeStyle='#a4c7a6';c.lineWidth=2;c.beginPath();c.moveTo(dx-6,dy);c.lineTo(dx-1,dy+5);c.lineTo(dx+8,dy-5);c.stroke();c.fillStyle='#dbc9ac';c.font='bold 9px Comfortaa';c.textAlign='center';c.fillText('ЗАКАЗ',dx,dy+size*.39);
 const n=capacity(upgrades);for(let i=0;i<n;i++){const x=w*pos.buffer[0]+(i-(n-1)/2)*Math.min(16,w*.037),y=h*pos.buffer[1]+34;rr(c,x-6,y-6,12,12,3,'#28232c','#74605e');if(s.buffer[i])sprite(c,atlas,s.buffer[i].kind,s.buffer[i].paint?0:1,x,y,22);}
 for(const p of s.items){
  const xy=point(p.edge,p.t,w,h,s.index),stationIndex=processEdges.indexOf(p.edge),working=stationIndex>=0&&p.t===1,progress=working?work(p,upgrades):0;
  const [from,to]=edges[p.edge],machine=node=>['assembly','paint','polish','test','stamp','pack'].includes(node),start=machine(from)?size*.14:5,end=machine(to)?size*.14:5;
  let foot=xy.y+(p.t<.22?mix(start,5,ease(p.t/.22)):p.t>.78?mix(5,end,ease((p.t-.78)/.22)):5),x=xy.x;
  const stage=p.stage===0&&working&&progress>=.5?1:working&&stationIndex===2&&progress>=.5?3:p.stage;
  shadow(c,x,foot+1,toy*.9);
  c.save();if(working&&stationIndex===4&&progress>0&&!settings.reduced){const wave=Math.sin(progress*Math.PI*6);if(p.kind===0)x+=wave*toy*.06;if(p.kind===2)foot-=Math.sin(progress*Math.PI)*toy*.22;if(p.kind===1){c.translate(x,foot);c.scale(.72+Math.abs(Math.cos(progress*Math.PI*6))*.28,1);c.translate(-x,-foot);}}
  if(stage===0)materialSprite(c,materials,p.kind,0,x,foot,toy*.96);
  else if(stage===3)materialSprite(c,materials,p.kind,p.paint?1:2,x,foot,toy);
  else{
   grounded(c,atlas,p.kind,p.paint,x,foot,toy);
   if(working&&stationIndex===1){const sweep=ease((progress-.08)/.78);c.save();c.beginPath();c.rect(x-toy*.6,foot-toy*1.2,toy*1.2*sweep,toy*1.3);c.clip();grounded(c,atlas,p.kind,true,x,foot,toy);c.restore();}
   if(p.polished||(working&&stationIndex===3&&progress>.3))gloss(c,atlas,p.kind,x,foot,toy,settings.reduced?.5:working?progress:(time*.35+p.id)%1);
  }
  c.restore();
  const mark=p.mark||(working&&stationIndex===5&&progress>.55?p.setting:0);if(mark)seal(c,x+toy*.23,foot-toy*.28,toy*.10,mark);
  if(p.polished){c.fillStyle='#e8c188';c.beginPath();c.arc(x-toy*.32,foot-toy*.16,2.5,0,7);c.fill();}
  if(working){if(stationIndex===1)stationContact(c,1,x,foot-toy*.30,size,toy,progress,time,settings.reduced);else if(stationIndex<3)workGate(c,stationIndex,x,foot,toy,progress);}
 }
 for(const [i,node] of ['assembly','paint','pack'].entries()){if(!pos[node])continue;const [x,y]=pos[node];stationLip(c,atlas,i,x*w,y*h,size);}
 if(newG.stamp)stampHead(c,machines,newG.stamp,active[5]?work(active[5],upgrades):0);
 if(!settings.reduced)for(const e of effects){const node={assemble:'assembly',paint:'paint',polish:'polish',test:'test',stamp:'stamp',pack:'pack',deliver:'ship'}[e.type];if(!node||!pos[node])continue;const [x,y]=pos[node],age=time-e.start;if(age>1)continue;c.save();c.globalAlpha=(1-age)*.8;c.fillStyle='#ffe3a3';c.beginPath();c.arc(x*w+toy*.4,y*h-toy*.55-age*10,2+Math.sin(age*Math.PI)*2,0,7);c.fill();c.restore();}
}
