export {machine,gear,workshopBackdrop} from './workshop.js';
import {art,sprite} from './art.js';
const circle=(c,x,y,r,fill,stroke)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
const box=(c,x,y,w,h,r,fill,stroke)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
const line=(c,x,y,X,Y,color,width=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
function star(c,x,y,r,fill){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R=i%2?r*.45:r;const X=x+Math.cos(a)*R,Y=y+Math.sin(a)*R;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.closePath();c.fillStyle=fill;c.fill();}
function screw(c,x,y,r=3){const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#fff0bc');g.addColorStop(.5,'#b88d42');g.addColorStop(1,'#72522c');circle(c,x,y,r,g,'#8b6c3d');line(c,x-r*.5,y+r*.35,x+r*.5,y-r*.35,'#755529');}
const backdrops={};
function background(c,dark){
 const key=dark?'dark':'light';let backdrop=backdrops[key];
 if(!backdrop){backdrop=document.createElement('canvas');backdrop.width=600;backdrop.height=720;const b=backdrop.getContext('2d');
  const g=b.createLinearGradient(0,0,550,720);g.addColorStop(0,dark?'#2c5060':'#fff8e7');g.addColorStop(.5,dark?'#254652':'#eee2cb');g.addColorStop(1,dark?'#1d3542':'#d8c8aa');b.fillStyle=g;b.fillRect(0,0,600,720);
  // Deterministic fine linen/paper fibres, no moving noise or extra game objects.
  for(let y=0;y<720;y+=3)for(let x=0;x<600;x+=5){const n=((x*17+y*23)%29)/29;b.fillStyle=`rgba(${dark?'151,180,180':'109,86,51'},${.012+n*.023})`;b.fillRect(x,y,2+n*5,1);}
  b.lineWidth=1;box(b,12,12,576,690,12,null,dark?'#516572':'#cbb99a');box(b,17,17,566,680,9,null,dark?'#213945':'#fff9e6');
  const shade=b.createRadialGradient(180,110,90,300,390,520);shade.addColorStop(0,dark?'#7095900c':'#fffdf12a');shade.addColorStop(1,dark?'#081c2630':'#6648220c');b.fillStyle=shade;b.fillRect(18,18,564,678);
  for(const x of [27,573])for(const y of [27,683])screw(b,x,y,4);
  // A low-contrast inlaid maker's mark establishes scale without adding a target.
  b.save();b.globalAlpha=dark?.18:.23;b.translate(300,115);b.lineWidth=1.2;circle(b,0,0,31,null,'#8e7650');circle(b,0,0,27,null,'#8e7650');star(b,0,0,13,'#8e7650');b.restore();backdrops[key]=backdrop;
 }
 c.drawImage(backdrop,0,0);
}
function sphere(c,x,y,color,glowing=false){
 c.save();if(glowing){c.shadowBlur=12;c.shadowColor='#6da883';}const g=c.createRadialGradient(x-6,y-7,1,x,y,17);g.addColorStop(0,'#fffce5');g.addColorStop(.25,color);g.addColorStop(.8,color);g.addColorStop(1,glowing?'#386b52':'#77563b');circle(c,x,y,16,g,'#775f3c');c.shadowBlur=0;circle(c,x-5,y-6,4,'#ffffee');c.globalAlpha=.4;circle(c,x+6,y+7,2,'#fff7c7');c.restore();
}
function receiverBack(c,cx,cy,dark){c.save();c.shadowColor=dark?'#08182280':'#65462835';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=5;box(c,cx-74,cy-35,148,71,3,'#b89a65');c.restore();c.drawImage(art.receiver,180,365,888,330,cx-62,cy-29,124,49);}
function receiverWalls(c,cx,cy){
 // The 12px side walls and 16px floor are exactly the production collision bounds.
 c.drawImage(art.receiver,51,220,127,797,cx-74,cy-35,12,70);
 c.drawImage(art.receiver,1074,220,129,797,cx+62,cy-35,12,70);
 c.drawImage(art.receiver,178,735,896,282,cx-62,cy+20,124,16);
 star(c,cx,cy-7,10,'#d9b775');
 line(c,cx-62,cy+20,cx+62,cy+20,'#b79051',1);
}
let grain;
function woodPiece(c,w,h){
 if(w/h<.4){sprite(c,'wood',-w/2,-h/2,w,h);return;}
 if(!grain){const tile=document.createElement('canvas');tile.width=44;tile.height=112;tile.getContext('2d').drawImage(art.wood,590,290,80,600,0,0,44,112);grain=tile;}
 const pattern=c.createPattern(grain,'repeat');box(c,-w/2,-h/2,w,h,Math.min(3,w/8),pattern,'#bd9159');
 c.save();c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;box(c,-w/2+2,-h/2+2,w-4,h-4,2,null,'#f1cf9580');line(c,-w/2+3,h/2-2,w/2-3,h/2-2,'#986e40',2);c.restore();
}
function metal(c,w,h,light,dark){const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,light);g.addColorStop(.2,light);g.addColorStop(1,dark);box(c,-w/2,-h/2,w,h,2,g,dark);}
function rail(c,w,h,dark,lever=false){metal(c,w,h,lever?'#dfc083':dark?'#d0b58a':'#f3e4bd',lever?'#98743e':dark?'#87633e':'#a57a46');c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;for(let x=-w/2+10;x<w/2-5;x+=28)line(c,x,-3,Math.min(x+18,w/2-3),-3,'#9b774c55');screw(c,-w/2+9,1);screw(c,w/2-9,1);}
export function renderBoard(c,w,state,time){
 const v=w.presentation;
 if(v){v.clock+=state.animationDelta||0;if(w.won&&v.winAt===null)v.winAt=v.clock;w.contacts.forEach((x,i)=>{if(x.on&&v.contactTimes[i]===undefined)v.contactTimes[i]=v.clock;});v.impacts=v.impacts.filter(x=>v.clock-x.at<450);}
 const enhanced=true,dark=state.theme!=='light',motion=!state.reduced,clock=v?.clock||0;
 c.clearRect(0,0,600,720);background(c,dark);const [cx,cy]=w.level.cup;
 // Backplate wiring retains the same route and exact contact state as A.
 for(const [i,contact] of w.contacts.entries()){
  const p=contact.body.position;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x,70+i*15);c.lineTo(560-i*14,70+i*15);c.lineTo(560-i*14,cy);c.lineTo(cx,cy);c.lineWidth=4;c.strokeStyle=dark?'#0c263b80':'#9c81543c';c.stroke();c.lineWidth=1.7;c.strokeStyle=contact.on?(dark?'#91c6a7':'#4e8465'):(dark?'#9a8a68':'#a98c59');c.stroke();
  if(motion&&contact.on&&clock-v.contactTimes[i]<900){const f=Math.max(0,1-(clock-v.contactTimes[i])/900);c.save();c.lineWidth=3;c.strokeStyle=`rgba(91,155,112,${f*.6})`;c.shadowBlur=5;c.shadowColor='#6bba82';c.stroke();c.restore();}
 }
 receiverBack(c,cx,cy,dark);
 if(w.level.reflector&&state.phase==='aim'){const z=w.level.reflector.zone;c.save();c.setLineDash([8,7]);c.lineWidth=1.5;box(c,z[0]-35,z[1]-35,z[2]-z[0]+70,z[3]-z[1]+70,14,null,dark?'#83afb6':'#467c83');c.restore();}

 for(const b of w.bodies){
  const kind=b.plugin.kind;if(!['wood','rail','floor','lever','counterweight','spring','reflector'].includes(kind))continue;
  if(kind==='floor'){const g=c.createLinearGradient(0,694,0,720);g.addColorStop(0,dark?'#947044':'#bb8a51');g.addColorStop(.2,dark?'#b7935f':'#e5bf80');g.addColorStop(1,dark?'#6f5236':'#9d713e');c.fillStyle=g;c.fillRect(0,694,600,26);line(c,0,694,600,694,'#82613b',2);continue;}
  const vs=b.vertices,width=Math.hypot(vs[1].x-vs[0].x,vs[1].y-vs[0].y),height=Math.hypot(vs[2].x-vs[1].x,vs[2].y-vs[1].y);
  c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);c.shadowColor=dark?'#081d2880':'#67442140';c.shadowBlur=4;c.shadowOffsetX=2;c.shadowOffsetY=4;
  if(kind==='wood'){woodPiece(c,width,height);c.shadowBlur=0;c.shadowOffsetX=0;c.shadowOffsetY=0;const struck=v.struck.get(b.id);if(motion&&struck!==undefined&&clock-struck<320){c.globalAlpha=(1-(clock-struck)/320)*.25;box(c,-width/2,-height/2,width,height,1,'#fff3b2');}}
  else if(kind==='rail'){rail(c,width,height,dark);}
  else if(kind==='lever'){rail(c,width,height,dark,true);circle(c,0,0,8,'#263f49','#d4b57a');screw(c,0,0,5);}
  else if(kind==='counterweight'){metal(c,width,height,'#dbbd7c','#95713d');c.shadowBlur=0;c.shadowOffsetY=0;box(c,-width*.31,-height*.32,width*.62,height*.64,3,'#8a673c','#e2c48b');for(const x of [-width*.34,width*.34])screw(c,x,0,2.2);}
  else {metal(c,width,height,kind==='spring'?'#b5a8d6':'#8bbec1',kind==='spring'?'#655d87':'#396873');c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;c.save();c.beginPath();c.rect(-width/2+2,-height/2+2,width-4,height-4);c.clip();
   for(let x=-width/2+10;x<width/2-5;x+=16)line(c,x,-height/2+3,x+7,height/2-3,kind==='spring'?'#e0d2ed':'#d6e5d4',2);
   c.restore();for(const x of [-width/2+6,width/2-6])screw(c,x,0,2.3);
  }
  c.restore();if(b.plugin.anchor)screw(c,b.plugin.anchor.x,b.plugin.anchor.y,3);
 }
 receiverWalls(c,cx,cy);
 if(!w.gateOpened){const gate=w.gates[0];const p=gate.position;box(c,p.x-62,p.y-6,124,12,2,'#bd5c41','#9b402f');line(c,p.x-60,p.y-4,p.x+60,p.y-4,'#f3b79b',1);for(const x of [-52,52])screw(c,p.x+x,p.y,2);}
 for(const [i,contact] of w.contacts.entries()){
  const {x,y}=contact.body.position,r=contact.body.circleRadius;c.save();c.shadowBlur=5;c.shadowOffsetY=3;c.shadowColor='#5b452c40';const rim=c.createLinearGradient(x-r,y-r,x+r,y+r);rim.addColorStop(0,'#fff2bf');rim.addColorStop(.4,'#c79d52');rim.addColorStop(1,'#8d642e');circle(c,x,y,r+3,rim,'#99773e');c.shadowBlur=0;c.shadowOffsetY=0;
  const fill=c.createRadialGradient(x-7,y-9,1,x,y,r);fill.addColorStop(0,contact.on?'#e7ffd6':'#6d877b');fill.addColorStop(1,contact.on?'#76b37e':'#405e54');circle(c,x,y,r-2,fill,'#38584b');c.fillStyle=contact.on?'#264e3d':'#fff3cd';c.font='bold 23px Comfortaa';c.textAlign='center';c.textBaseline='middle';c.fillText(contact.on?'✓':String(i+1),x,y+1);c.restore();
  if(motion&&contact.on&&clock-v.contactTimes[i]<450){const f=(clock-v.contactTimes[i])/450;c.save();c.globalAlpha=(1-f)*.65;c.lineWidth=2;circle(c,x,y,r+5+f*8,null,'#6e9a64');c.restore();}
 }
 // Recoil belongs to the decorative launcher; the launch point and ball never move with it.
 const [lx,ly]=w.level.launch;const age=v.launchAt===null?1000:clock-v.launchAt;
 const recoil=motion&&age<220?Math.sin(Math.PI*age/220)*5:0;
 c.save();c.translate(lx,ly);box(c,-30,20,60,12,4,'#ae7f45','#765a35');screw(c,-22,26,3);screw(c,22,26,3);circle(c,0,15,10,'#a88547','#6d5531');c.rotate(-state.angle*Math.PI/180);c.translate(-recoil,0);c.shadowColor='#513c2640';c.shadowBlur=4;c.shadowOffsetY=3;sprite(c,'launcher',-41,-20,76,34);c.restore();
 if(state.phase==='aim'){const points=state.preview||[];points.forEach((p,i)=>{c.globalAlpha=1-i/(points.length+6);circle(c,p.x,p.y,i%2?3:4,dark?'#d1cd9e':'#6f7253');});c.globalAlpha=1;if(motion&&state.dragging){c.save();c.translate(lx,ly);c.rotate(-state.angle*Math.PI/180);line(c,-33,19,-33-(state.power-5)*.28,19,'#bd553d',3);c.restore();}}
 const trail=state.trail||[];trail.forEach((p,i)=>{c.globalAlpha=i/trail.length*.18;circle(c,p.x,p.y,4+8*i/trail.length,dark?'#9ccbac':'#58836c');});c.globalAlpha=1;
 sphere(c,w.ball.position.x,w.ball.position.y,state.ballColor,!w.cargo);if(w.cargo)sphere(c,w.cargo.position.x,w.cargo.position.y,'#b8dfad',true);
 // Keep material identity and consumed/attached indicators available in every variant.
 const bp=w.ball.position;c.save();c.translate(bp.x,bp.y);c.rotate(w.ball.angle);
 if(w.config.material==='standard'){c.save();c.globalAlpha=.35;for(const y of [-7,2,9])line(c,-8,y,7,y+2,'#986336',1);c.restore();}
 if(w.config.material==='heavy'){c.lineWidth=1;circle(c,0,0,11,null,'#8c6a32');for(const x of [-8,8])circle(c,x,0,1.8,'#fff0b5');}
 if(w.config.material==='rubber'){c.lineWidth=2;circle(c,0,0,10,null,'#766caa');line(c,-5,-8,6,8,'#e8dcfa',1.5);}
 if(w.config.material==='pulse'){for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,5,0,12,0,'#633827',3);}circle(c,0,0,4,w.abilityUsed?'#633827':'#fff4bd');}
 if(w.config.material==='sticky'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;circle(c,Math.cos(a)*10,Math.sin(a)*10,3,'#36735a');}if(w.attached){c.lineWidth=2;circle(c,0,0,21,null,'#518960');}}
 c.restore();
 const pulse=w.abilityEvent;if(!state.reduced&&pulse&&w.elapsed-pulse.at<500){const f=(w.elapsed-pulse.at)/500;c.save();c.globalAlpha=1-f;c.lineWidth=4;circle(c,pulse.x,pulse.y,16+f*(pulse.radius-16),null,'#b65c37');c.restore();}
 if(state.dragging&&state.phase==='aim'){const bx=Math.max(62,Math.min(538,lx));box(c,bx-52,ly+39,104,28,7,dark?'#213d49':'#faf1d9',dark?'#b49a6b':'#ad8a51');c.save();c.font='bold 14px Comfortaa';c.textAlign='center';c.textBaseline='middle';c.fillStyle=dark?'#e1d8b8':'#534631';c.fillText('Сила '+state.power,bx,ly+54);c.restore();}
 if(!enhanced){for(const p of state.particles||[]){c.globalAlpha=Math.max(0,p.life);circle(c,p.x,p.y,p.r,p.color);}c.globalAlpha=1;}
 if(motion){for(const p of v.impacts){const f=(clock-p.at)/450;c.save();c.globalAlpha=(1-f)*.7;for(let i=0;i<4;i++){const a=i*1.7;c.fillStyle=i%2?'#bb6e42':'#f7e1aa';c.fillRect(p.x+Math.cos(a)*f*12,p.y+Math.sin(a)*f*12+f*f*5,2,2);}c.restore();}}
 if(w.won){
  const age=clock-v.winAt;
  if(motion&&age<1050){const f=age/1050;c.save();c.globalAlpha=(1-f)*.6;c.lineWidth=2;circle(c,cx,cy-5,28+f*25,null,dark?'#98bea0':'#779b69');for(let i=0;i<7;i++){const a=i*Math.PI*2/7;star(c,cx+Math.cos(a)*(30+f*18),cy-5+Math.sin(a)*(30+f*18)-f*8,2.5,'#b99043');}c.restore();}
  if(enhanced){c.save();const scale=motion?1+Math.sin(Math.min(1,age/350)*Math.PI)*.16:1;c.translate(cx,cy-7);c.scale(scale,scale);star(c,0,0,10,'#fff3bd');c.restore();}
  else {c.lineWidth=3;circle(c,cx,cy,40+(Math.sin(time*2)+1)*5,null,'#7ca272');}
 }
}
