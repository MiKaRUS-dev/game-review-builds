import {WORLD,clamp} from './core.js';
import {BY_FAMILIAR,HEROES,ENEMIES,BOSSES,CHAPTERS,COLORS,ENCOUNTERS} from './data.js';
import {FLOORS} from './terrain.js';
export class Renderer{
 constructor(canvas,art,settings){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.art=art;this.settings=settings;this.resize();window.addEventListener('resize',()=>this.resize());}
 resize(){this.w=innerWidth;this.h=innerHeight;this.dpr=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);}
 circle(x,y,r,fill,stroke=null){const c=this.ctx;c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
 draw(s){const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle='#142e35';c.fillRect(0,0,this.w,this.h);
  if(!s){const img=this.art.images['world-court'];if(img){const z=Math.max(this.w/img.width,this.h/img.height);c.drawImage(img,(this.w-img.width*z)/2,(this.h-img.height*z)/2,img.width*z,img.height*z);}return;}
  const top=this.h<500?58:76,bottom=this.h<500?68:100,available=this.h-top-bottom;
  const scale=this.w<600?this.w/660:Math.min(this.w/1100,available/650);
  const viewW=this.w/scale,viewH=available/scale;const cx=viewW>=WORLD.w?WORLD.w/2:clamp(s.player.x,viewW/2,WORLD.w-viewW/2),cy=viewH>=WORLD.h?WORLD.h/2:clamp(s.player.y,viewH/2,WORLD.h-viewH/2);
  const ox=this.w/2-cx*scale,oy=top+available/2-cy*scale;this.camera={scale,ox,oy};c.translate(ox,oy);c.scale(scale,scale);
  const bg=this.art.images[CHAPTERS[s.chapter].world];c.drawImage(bg,0,0,WORLD.w,WORLD.h);
  const floor=FLOORS[s.chapter];c.beginPath();floor.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.strokeStyle='#293d4e80';c.lineWidth=7;c.stroke();c.strokeStyle='#e5c78a';c.lineWidth=2;c.stroke();
  for(const [x,y] of floor)this.star(x,y,7,'#efd9a3');
  for(const z of s.zones){const frame=this.settings.reduced?3:2+Math.floor(s.time*7+z.x/80)%3,row=z.element==='water'?1:z.element==='moon'?2:z.element==='fire'?0:3;c.save();c.globalAlpha=z.owner==='enemy'?.85:.7;if(z.element==='fire'){for(let i=0;i<3;i++){const a=i*Math.PI*2/3;this.effectSprite('ground-effects',0,frame,z.x+Math.cos(a)*z.r*.2,z.y+Math.sin(a)*z.r*.2,z.r*1.3,z.r,a);}}else this.effectSprite('ground-effects',row,frame,z.x,z.y,z.r*2,z.r*2);c.restore();this.circle(z.x,z.y,z.r,null,z.owner==='enemy'?'#af183a':'#246b7977');}
  for(const o of s.objectives){if(s.encounter.includes('archive')||s.encounter==='pilgrim'){this.circle(o.x,o.y,150,'#f2e9bc10','#f2e9bc60');this.circle(o.x,o.y,11,'#fff1b6');}else{this.circle(o.x,o.y,65,o.progress>=1?'#a4dbc24a':'#172b4b4a',o.progress>=1?'#b6edcb':'#e6cea1');c.lineWidth=5;c.strokeStyle='#d8f4d9';c.beginPath();c.arc(o.x,o.y,58,-Math.PI/2,-Math.PI/2+o.progress*Math.PI*2);c.stroke();c.lineWidth=2;this.star(o.x,o.y,20,'#ead9ac');}}
  for(const b of s.obstacles){this.circle(b.x,b.y+8,b.r,'#15272b70');this.art.sprite(c,'relics',1,3,b.x,b.y+b.r,70,1);}
  for(const g of s.gems){c.save();c.translate(g.x,g.y);c.rotate(Math.PI/4);c.fillStyle='#ffe9a2';c.strokeStyle='#67502a';c.lineWidth=2;c.fillRect(-4,-4,8,8);c.strokeRect(-4,-4,8,8);c.restore();}
  for(const t of s.telegraphs){const ratio=1-t.delay/t.maxDelay;this.circle(t.x,t.y,t.r,'#9b263b25','#e53c4c');this.circle(t.x,t.y,t.r*ratio,'#e7444a38');c.strokeStyle='#ffb392';c.lineWidth=3;c.beginPath();c.moveTo(t.x-10,t.y);c.lineTo(t.x+10,t.y);c.moveTo(t.x,t.y-10);c.lineTo(t.x,t.y+10);c.stroke();}
  for(const body of s.corpses||[]){const d=(body.boss?BOSSES:ENEMIES).find(e=>e.id===body.kind);this.fallen(d.sheet,d.row,body,body.boss?145:['tank','spawn','shield'].includes(d.ai)?80:63,1-body.life/body.maxLife);}
  const actors=[...s.enemies.map(e=>({type:'enemy',o:e})),...s.squad.map(f=>({type:'familiar',o:f})),{type:'hero',o:s.player}].sort((a,b)=>a.o.y-b.o.y);
  for(const {type,o}of actors){
   if(type==='hero'&&o.hp<=0)continue;
   let sheet,row,size,frame,alpha=1;const attack=o.attack||o.cast||0;frame=attack>0?(attack>.34?3:attack>.12?4:5):Math.floor(o.walk||0)%3;
   if(this.settings.reduced)frame=attack>0?4:0;
   if(type==='hero'){sheet='heroes';row=HEROES.find(h=>h.id===s.hero).row;size=83;if(o.inv>0)alpha=.65+.35*Math.sin(s.time*28);this.circle(o.x,o.y,24,'#1e31383d','#fff1ac');if(o.shield>0)this.circle(o.x,o.y-22,41,null,'#a8eee5bb');}
   else if(type==='familiar'){const d=BY_FAMILIAR[o.kind];sheet=d.sheet;row=d.row;size=60+(o.rank-1)*5+(o.evolution!==null?5:0);this.circle(o.x,o.y,20,'#183d3244',COLORS[d.element]+'aa');if(o.evolution!==null){this.circle(o.x,o.y,25,null,'#e8cc8c99');}}
   else{const d=(o.boss?BOSSES:ENEMIES).find(e=>e.id===o.kind);sheet=d.sheet;row=d.row;size=o.boss?145:d.ai==='tank'||d.ai==='spawn'||d.ai==='shield'?80:63;if(o.spawn>0)alpha=clamp(1-o.spawn,.05,1);this.circle(o.x,o.y,o.r,'#73293945',o.objective?'#ffdf89':null);if(o.hp<o.maxHp||o.boss||o.objective){const w=o.boss?90:38;c.fillStyle='#3e292b';c.fillRect(o.x-w/2,o.y-size-9,w,4);c.fillStyle='#efaa8e';c.fillRect(o.x-w/2,o.y-size-9,w*Math.max(0,o.hp/o.maxHp),4);}if(o.status.frozen>0||o.status.frost>0)this.circle(o.x,o.y-15,o.r+4,'#b1f6f333');if(o.status.fire>0){this.circle(o.x-12,o.y-12,6,'#ffb858aa');this.circle(o.x+13,o.y-25,4,'#ffe292bb');}if(o.status.void>0)this.star(o.x,o.y-size-18,6,'#d79aeb');}
   if(s.phase==='dying')alpha*=.35;
   c.save();c.globalAlpha=alpha*.4;c.fillStyle='#0e2535';c.beginPath();c.ellipse(o.x,o.y+2,size*.28,size*.09,0,0,Math.PI*2);c.fill();c.restore();this.art.sprite(c,sheet,row,frame,o.x,o.y+8,size,o.face||1,alpha);
  }
  for(const b of s.projectiles){const angle=Math.atan2(b.vy,b.vx),frame=this.settings.reduced?2:Math.floor(s.time*14+b.id)%6;c.save();c.translate(b.x,b.y);c.rotate(angle);c.shadowColor=b.enemy?'#240e28':'#123c59';c.shadowBlur=3;c.shadowOffsetY=1;if(!b.enemy&&b.element==='moon')this.effectSprite('ground-effects',2,frame,0,0,30,30);else if(!b.enemy&&b.element==='stone')this.effectSprite('effects',3,frame,0,0,28,28);else this.effectSprite('effects',b.enemy?0:1,frame,-12,0,b.enemy?65:56,b.enemy?27:28);c.restore();}
  for(const f of s.fx)if(s.phase!=='dying'||f.kind==='hurt')this.fx(f,s);
  if(s.player.hp<=0){c.fillStyle='#10172188';c.fillRect(0,0,WORLD.w,WORLD.h);this.fallen('heroes',HEROES.find(h=>h.id===s.hero).row,s.player,83,Math.min(1,(s.deathElapsed||0)/1.8),true);}
  c.setTransform(this.dpr,0,0,this.dpr,0,0);
  if(['dying','aftermath'].includes(s.phase)){const dead=s.phase==='dying',w=Math.min(390,this.w-28);c.fillStyle=dead?'#301e2beb':'#172736eb';c.fillRect((this.w-w)/2,top+16,w,62);c.strokeStyle=dead?'#d48c85':'#e7bd72';c.strokeRect((this.w-w)/2,top+16,w,62);c.textAlign='center';c.fillStyle='#f5dec2';c.font='bold 23px Georgia';c.fillText(this.settings.lang==='ru'?(dead?'Герой погиб':'Бой завершён'):(dead?'Your hero has fallen':'Battle complete'),this.w/2,top+43);c.font='14px Arial';c.fillText(this.settings.lang==='ru'?(dead?'Заработанные знания сохранятся':'Отряд выстоял. Впереди — награды.'):(dead?'Earned knowledge will be kept':'Your squad held out. Rewards are next.'),this.w/2,top+66);}
  const encounter=ENCOUNTERS.find(e=>e.id===s.encounter),remaining=encounter?Math.ceil(encounter.duration-s.roomTime):99;
  if(s.phase==='fight'&&s.objectiveDone&&remaining>0&&remaining<=5){const width=Math.min(370,this.w-30);c.fillStyle='#172736f2';c.fillRect((this.w-width)/2,top+16,width,48);c.strokeStyle='#e7bd72';c.lineWidth=1;c.strokeRect((this.w-width)/2,top+16,width,48);c.fillStyle='#ffe2a0';c.textAlign='center';c.font=`${this.w<600?16:20}px Georgia`;c.fillText(this.settings.lang==='ru'?`До завершения боя: ${remaining} с`:`Battle ends in ${remaining}s`,this.w/2,top+47);}
  if(s.phase==='fight'&&s.startCountdown>0){const text=this.settings.lang==='ru'?'Приготовься':'Get ready';c.fillStyle='#102330e8';c.fillRect(this.w/2-130,this.h/2-60,260,120);c.strokeStyle='#d8b77b';c.lineWidth=1;c.strokeRect(this.w/2-130,this.h/2-60,260,120);c.textAlign='center';c.fillStyle='#f6e1b3';c.font='24px Georgia';c.fillText(text,this.w/2,this.h/2-20);c.font='bold 42px Georgia';c.fillText(Math.ceil(s.startCountdown),this.w/2,this.h/2+32);}
 }
 fallen(sheet,row,body,size,progress,hero=false){
  const c=this.ctx,reduced=this.settings.reduced;
  // Fall, rest on the floor, then dissolve. Reduced motion keeps a still fallen pose.
  const fall=reduced?1:Math.min(1,progress/.38),ease=1-(1-fall)**3;
  const alpha=hero?1-Math.max(0,progress-.78)*1.8:Math.max(0,1-Math.max(0,progress-.62)/.38);
  c.save();c.translate(body.x,body.y+6);c.globalAlpha=alpha*.38;c.fillStyle='#101925';c.beginPath();c.ellipse(0,3,size*(.24+.18*ease),size*.08,0,0,Math.PI*2);c.fill();
  c.globalAlpha=alpha;c.translate((body.face||1)*size*.14*ease,0);c.rotate((body.face||1)*Math.PI*.47*ease);c.scale(1,1-.16*ease);c.filter=`saturate(${1-(hero?.3:.85)*ease}) brightness(${1-(hero?.1:.24)*ease})`;
  this.art.sprite(c,sheet,row,0,0,0,size,body.face||1,alpha);c.restore();
 }
 effectSprite(sheet,row,frame,x,y,w,h,angle=0){const f=this.art.frames[sheet]?.[row]?.[Math.min(5,Math.max(0,frame))];if(!f)return;const c=this.ctx;c.save();c.translate(x,y);c.rotate(angle);c.drawImage(f,-w/2,-h/2,w,h);c.restore();}
 star(x,y,r,color){const c=this.ctx;c.fillStyle=color;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,rad=i%2?r*.33:r;c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);}c.closePath();c.fill();}
 fx(f,s){const c=this.ctx,t=1-f.life/f.maxLife,col=COLORS[f.element]||'#e6dfbc';c.save();c.globalAlpha=Math.min(1,f.life*4);c.lineWidth=3;
  if(['hit','hurt','heal'].includes(f.kind)){if(f.value&&f.kind!=='hit'||f.kind==='hit'&&f.value>=25){c.font='bold 15px Arial';c.textAlign='center';c.fillStyle=f.kind==='hurt'?'#ffe2d7':f.kind==='heal'?'#c9ffdc':'#fff5d4';c.strokeStyle='#1b2837';c.lineWidth=3;const text=(f.kind==='heal'?'+':f.kind==='hurt'?'−':'')+f.value;c.strokeText(text,f.x,f.y-55-t*22);c.fillText(text,f.x,f.y-55-t*22);}if(f.kind==='hit')this.effectSprite('effects',f.element==='fire'?2:3,Math.floor(t*6),f.x,f.y-20,42,42);}
  else if(f.kind==='chain'||f.kind==='charge'){const dx=f.tx-f.x,dy=f.ty-f.y,n=Math.max(4,Math.ceil(Math.hypot(dx,dy)/20)),path=[];for(let i=0;i<=n;i++){const u=i/n,offset=i===0||i===n?0:Math.sin(i*17.7+Math.floor(t*8))*13;path.push([f.x+dx*u-dy/(Math.hypot(dx,dy)||1)*offset,f.y-20+dy*u+dx/(Math.hypot(dx,dy)||1)*offset]);}for(const [width,color]of [[8,'#292456bb'],[4,'#8076ef'],[1.5,'#f7f1ff']]){c.strokeStyle=color;c.lineWidth=width;c.beginPath();path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}this.effectSprite('effects',3,Math.floor(t*6),f.tx,f.ty-20,55,55);}
  else if(f.kind==='cone'){this.effectSprite('ground-effects',0,Math.floor(t*6),f.x+Math.cos(f.angle)*f.r*.45,f.y-20+Math.sin(f.angle)*f.r*.45,f.r,f.r*.9,f.angle);}
  else if(f.kind==='slash'){this.effectSprite('effects',f.element==='fire'?2:3,Math.floor(t*6),f.x,f.y-25,85,85);}
  else if(f.kind==='pickup'){this.star(f.x,f.y-35,9*(1-t),'#fff2af');}
  else{const r=(f.r||45),ground=['aura','shield','rally','reward','spawn'].includes(f.kind),frost=f.element==='frost'||f.kind==='shatter';this.effectSprite(ground||frost?'ground-effects':'effects',ground?2:frost?3:f.element==='fire'?2:3,Math.floor(t*6),f.x,f.y-12,r*1.7,r*1.7);}
  c.restore();
 }
}
