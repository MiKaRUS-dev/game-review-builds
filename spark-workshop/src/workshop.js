import {art} from './art.js';
const C={ink:'#f3f3de',dark:'#102638',brass:'#e9b85f',wood:'#c18a55',mint:'#a8f0cf'};
function round(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,fill);g.addColorStop(1,shade(fill,.72));ctx.fillStyle=g;ctx.fill();ctx.save();ctx.globalAlpha*=.35;ctx.strokeStyle='#f6d9a0';ctx.lineWidth=1;ctx.stroke();ctx.restore();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
function circle(ctx,x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){const g=ctx.createRadialGradient(x-r*.3,y-r*.35,1,x,y,r);g.addColorStop(0,fill);g.addColorStop(1,shade(fill,.68));ctx.fillStyle=g;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
function line(ctx,x,y,X,Y,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();}
function bolt(ctx,x,y){circle(ctx,x,y,5,'#a3a9a3');line(ctx,x-2,y+2,x+2,y-2,'#344651',2);}
export function gear(ctx,x,y,r,angle,color=C.brass){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;ctx.strokeStyle=shade(color,.6);ctx.lineWidth=1;for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.fillRect(-4,-r-4,8,10);ctx.strokeRect(-4,-r-4,8,10);}circle(ctx,0,0,r,color);circle(ctx,0,0,r*.57,C.dark);circle(ctx,0,0,5,color);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillRect(-3,0,6,r*.8);}ctx.restore();}
export function machine(ctx,type,x,y,scale,t,active,progress=6){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.shadowColor='#07192470';ctx.shadowBlur=5;ctx.shadowOffsetY=3;const time=active?t:0;
 const part=n=>ctx.globalAlpha=active||progress>=n?1:.18;
 part(1);round(ctx,-110,65,220,16,6,'#a67447');ctx.save();ctx.beginPath();ctx.roundRect(-108,67,216,12,3);ctx.clip();ctx.translate(0,73);ctx.rotate(-Math.PI/2);ctx.drawImage(art.wood,535,220,185,800,-6,-108,12,216);ctx.restore();round(ctx,-100,81,200,6,3,'#704b36');
 part(2);
 if(type===0){
  ctx.fillStyle=enamel(ctx,'#d97667');ctx.beginPath();ctx.moveTo(-35,64);ctx.lineTo(-23,-55);ctx.lineTo(23,-55);ctx.lineTo(35,64);ctx.fill();
  part(3);round(ctx,-13,30,26,35,12,C.dark);round(ctx,-9,-12,18,23,5,C.mint);part(4);gear(ctx,0,-53,18,time*.5);
  part(5);ctx.save();ctx.translate(0,-53);ctx.rotate(time*.65);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);round(ctx,7,-9,78,18,4,'#e8d59a');for(let k=25;k<80;k+=18)line(ctx,k,-8,k,8,'#ae8e5a');}ctx.restore();
  part(6);for(let i=0;i<3;i++){const xx=-80+i*80;line(ctx,xx,65,xx,40,'#8ea78b',3);circle(ctx,xx,35,9,['#f4ba70','#b5b8f0','#ed8e84'][i]);circle(ctx,xx,35,3,C.brass);}
 } else if(type===1){
  for(let j=0;j<3;j++){ctx.strokeStyle=['#3a728c','#4e8fa3','#91c4c5'][j];ctx.lineWidth=3;ctx.beginPath();for(let i=-105;i<106;i++)ctx.lineTo(i,55+j*9+Math.sin(i*.06+time*2+j)*3);ctx.stroke();}
  ctx.save();ctx.translate(0,Math.sin(time*1.3)*3);ctx.fillStyle=enamel(ctx,'#d87565');ctx.beginPath();ctx.moveTo(-88,25);ctx.lineTo(92,25);ctx.lineTo(65,56);ctx.lineTo(-65,56);ctx.fill();part(3);round(ctx,-47,-10,90,34,5,'#f4d998');part(4);round(ctx,-22,-40,22,30,3,C.dark);for(let i=-32;i<=32;i+=32)circle(ctx,i,6,8,'#5aa0b3');part(5);gear(ctx,0,36,22,time*1.4);part(6);for(let i=0;i<3;i++){const dy=((time*20+i*23)%70);circle(ctx,-12+Math.sin(time+i)*6,-47-dy,5+dy*.1,'#d3d4bd');}ctx.restore();
 } else if(type===2){
  round(ctx,-40,45,80,20,5,C.brass);line(ctx,0,50,0,-75,C.brass,7);part(3);circle(ctx,0,-25,25,'#efbd6b');
  for(let i=0;i<3;i++){part(4+i);ctx.save();ctx.translate(0,-25);ctx.rotate(time*(.4+i*.18)+i);ctx.strokeStyle='#6e9aab';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,65+i*12,24+i*7,0,0,Math.PI*2);ctx.stroke();circle(ctx,65+i*12,0,9+i*2,['#9dd9c4','#d97c79','#bcb2f2'][i]);ctx.restore();}
 } else {
  line(ctx,0,60,0,-55,C.brass,6);part(3);ctx.fillStyle=enamel(ctx,'#d97667');ctx.beginPath();ctx.moveTo(-95,-28);ctx.quadraticCurveTo(0,-115,95,-28);ctx.closePath();ctx.fill();
  line(ctx,-95,-28,95,-28,C.brass,6);round(ctx,-82,45,164,20,9,C.brass);
  for(let i=0;i<4;i++){part(4+Math.floor(i/2));const a=time+i*Math.PI/2,xx=Math.sin(a)*70;line(ctx,xx,-25,xx,35,'#dfd8a3',3);ctx.save();ctx.translate(xx,25+Math.cos(time*2+i)*7);round(ctx,-14,-6,28,14,5,['#a8f0cf','#bcb2f2','#efbd6b','#9dd7e5'][i]);circle(ctx,12,-10,7,C.ink);ctx.restore();}
  part(6);circle(ctx,0,-72,9,C.brass);
 }
 ctx.globalAlpha=1;if(!active){for(let i=0;i<6;i++)circle(ctx,-40+i*16,104,4,i<progress?C.mint:'#416074');}
 ctx.restore();
}

function shade(hex,f){return '#'+hex.slice(1).match(/../g).map(s=>Math.round(parseInt(s,16)*f).toString(16).padStart(2,'0')).join('');}
export function workshopBackdrop(c,theme){const dark=theme!=='light';const g=c.createLinearGradient(0,0,680,480);g.addColorStop(0,dark?'#284954':'#f6ecd7');g.addColorStop(1,dark?'#182f3c':'#e3d2b4');c.fillStyle=g;c.fillRect(0,0,680,480);for(const x of [12,352])for(const y of [10,250]){round(c,x,y,316,220,12,null,dark?'#4e626a':'#baa785');}for(const x of [25,655])for(const y of [23,467])bolt(c,x,y);}

function enamel(c,col){const g=c.createLinearGradient(-90,-80,80,70);g.addColorStop(0,col);g.addColorStop(.4,col);g.addColorStop(1,shade(col,.65));return g;}
