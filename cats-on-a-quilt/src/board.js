import {Application,Graphics,Sprite,Rectangle,Text} from '../vendor/pixi.mjs';
import {fromHead,cellsAt,legal} from './rules.js';
import {catSvg,outline} from './cat-art.js';
import {shape} from './rules.js';
import {THEMES} from './progression.js';
export const COLORS=[0xe8a651,0xf0d990,0x92b4ce,0xd99b87,0xb4a1d2,0x96c5b6,0xc6a16e,0xc2c8c7];
export class Board {
 async init(onCell,onHover){this.app=new Application();await this.app.init({width:600,height:600,background:'#bdd7e3',antialias:true,resolution:Math.min(devicePixelRatio||1,2),autoDensity:true,preference:'webgl',preserveDrawingBuffer:true});this.app.ticker.stop();
  this.art=new Map();
  this.canvas=this.app.canvas;this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(this.frame);});this.canvas.addEventListener('webglcontextrestored',()=>{for(const texture of this.art.values())texture.destroy(true);this.art.clear();this.level=null;requestAnimationFrame(()=>{if(this.lastDraw)this.draw(...this.lastDraw);});});this.canvas.tabIndex=0;this.canvas.setAttribute('role','application');this.canvas.setAttribute('aria-label','Quilt / Плед');this.canvas.addEventListener('contextmenu',e=>e.preventDefault());
  const cell=e=>{const b=this.canvas.getBoundingClientRect();return [Math.floor(((e.clientX-b.left)/b.width*600-12)/this.unit),Math.floor(((e.clientY-b.top)/b.height*600-12-(this.offsetY||0))/this.unit)];};
  this.canvas.addEventListener('click',e=>{const [x,y]=cell(e);onCell(x,y);});this.canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')onHover(...cell(e));});this.canvas.addEventListener('pointerleave',()=>onHover(null,null));
 }
 draw(...args){this.lastDraw=args;if(this.app.renderer.gl?.isContextLost())return;try{this.paint(...args);}catch(error){if(!this.app.renderer.gl?.isContextLost())throw error;}}
 paint(level,placed,selected,rotation,cursor,hint,theme=0){cancelAnimationFrame(this.frame);const arrivals=[],previous=this.level===level?(this.previousPlaced||new Set()):new Set();this.previousPlaced=new Set(Object.keys(placed));this.unit=576/Math.max(level.w,level.h);const u=this.unit,stage=this.app.stage,palette=THEMES[theme]||THEMES[0];stage.removeChildren().forEach(x=>x.destroy({children:true,context:true,style:true}));if(this.level!==level){for(const t of this.art.values())t.destroy(true);this.art.clear();this.level=level;}const g=new Graphics();stage.addChild(g);g.roundRect(3,3,594,594,24).fill(0x244c59);g.roundRect(9,9,582,582,19).fill(palette.ink);
  const offsetY=(576-u*level.h)/2;this.offsetY=offsetY;
  const pos=(x,y)=>[12+x*u,12+y*u+offsetY];
  for(let y=0;y<level.h;y++)for(let x=0;x<level.w;x++){const [px,py]=pos(x,y),block=level.blocked.some(c=>c[0]===x&&c[1]===y);g.roundRect(px+2,py+2,u-4,u-4,8).fill(block?0x45626a:palette.colors[(x+y)%2]);
   if(!block){for(let k=.18;k<.9;k+=.22)g.moveTo(px+u*k,py+u*.1).lineTo(px+u*(k+.1),py+u*.1).stroke({color:palette.ink,width:1,alpha:.55});}
   if(block){const type=Math.floor(level.id/6)%3;
    g.ellipse(px+u*.5,py+u*.76,u*.29,u*.12).fill({color:0x173f4a,alpha:.5});
    if(type===0){g.roundRect(px+u*.29,py+u*.5,u*.43,u*.31,5).fill(0xc18a63);g.ellipse(px+u*.37,py+u*.37,u*.14,u*.23).fill(0x98bd7e);g.ellipse(px+u*.62,py+u*.29,u*.13,u*.26).fill(0xc0d79b);}
    if(type===1){g.circle(px+u*.5,py+u*.48,u*.28).fill(0xe3b6c7);for(let k=0;k<3;k++)g.moveTo(px+u*.3,py+u*(.34+k*.12)).lineTo(px+u*.69,py+u*(.46+k*.08)).stroke({color:0x9c6d89,width:2});g.moveTo(px+u*.73,py+u*.51).bezierCurveTo(px+u*.95,py+u*.7,px+u*.56,py+u*.92,px+u*.8,py+u*.85).stroke({color:0xe3b6c7,width:3});}
    if(type===2){g.roundRect(px+u*.17,py+u*.36,u*.64,u*.4,5).fill(0xe6c08b);g.roundRect(px+u*.24,py+u*.25,u*.57,u*.31,4).fill(0xcde2da);g.rect(px+u*.3,py+u*.25,u*.07,u*.31).fill(0x73a292);g.moveTo(px+u*.26,py+u*.66).lineTo(px+u*.71,py+u*.66).stroke({color:0xfff4ce,width:3});}
   }}
  const number=(id,x,y,small=false)=>{const [px,py]=pos(x,y),r=u*(small?.125:.23),cx=px+u*(small?.8:.5),cy=py+u*(small?.8:.5);g.circle(cx,cy,r).fill(0x173f4a).stroke({color:0xfff4ce,width:2});const text=new Text({text:String(id+1),style:{fontFamily:'Comfortaa',fontSize:r*1.3,fill:0xfff4ce,fontWeight:'bold'}});text.anchor.set(.5);text.position.set(cx,cy);stage.addChild(text);};
  for(const [id,[x,y]]of Object.entries(level.pillows)){const [px,py]=pos(x,y);g.roundRect(px+u*.13,py+u*.13,u*.74,u*.74,14).fill(COLORS[id]).stroke({color:0x173f4a,width:3});number(+id,x,y);}
  const piece=(id,p,alpha=1,ghost=false,valid=true)=>{const cells=cellsAt(level.pieces[id],p);
   const local=shape(level.pieces[id].cells,p.r),w=Math.max(...local.map(c=>c[0]))+1,h=Math.max(...local.map(c=>c[1]))+1,key=id+':'+p.r;
   if(!this.art.has(key)){const art=new Graphics().svg(catSvg(local,id));const texture=this.app.renderer.generateTexture({target:art,frame:new Rectangle(0,0,w*100,h*100),resolution:2});this.art.set(key,texture);art.destroy({context:true});}
   const cat=new Sprite(this.art.get(key));cat.position.set(...pos(p.x,p.y));cat.width=w*u;cat.height=h*u;cat.alpha=alpha;stage.addChild(cat);if(!ghost&&!previous.has(String(id)))arrivals.push({cat,x:cat.x,y:cat.y,w:cat.width,h:cat.height});
   if(ghost){const edge=new Graphics().svg(`<svg><path d="${outline(local)}" fill="none" stroke="${valid?'#237b62':'#be344b'}" stroke-width="7"/></svg>`);edge.position.set(...pos(p.x,p.y));edge.scale.set(u/100);stage.addChild(edge);
    if(!valid)for(const [x,y]of cells){const [px,py]=pos(x,y);const cross=new Graphics().moveTo(px+u*.33,py+u*.33).lineTo(px+u*.67,py+u*.67).moveTo(px+u*.67,py+u*.33).lineTo(px+u*.33,py+u*.67).stroke({color:0xbe344b,width:3});stage.addChild(cross);}}
   if(!ghost){const [x,y]=cells[0];const [px,py]=pos(x,y);const tag=new Graphics().circle(px+u*.8,py+u*.8,u*.125).fill(0x173f4a);stage.addChild(tag);const tx=new Text({text:String(id+1),style:{fontFamily:'Comfortaa',fontSize:u*.17,fill:0xffffff,fontWeight:'bold'}});tx.anchor.set(.5);tx.position.set(px+u*.8,py+u*.8);stage.addChild(tx);}
  };
  for(const [id,p]of Object.entries(placed))piece(+id,p);
  if(hint&&!placed[hint.id])piece(hint.id,hint.p,.52,true);
  if(cursor&&selected!==null&&!placed[selected]){const p=fromHead(level.pieces[selected],rotation,cursor);piece(selected,p,.73,true,legal(level,placed,selected,p));}
  else if(cursor){const [px,py]=pos(...cursor);const cg=new Graphics().roundRect(px+3,py+3,u-6,u-6,8).stroke({color:0xf2b945,width:3});stage.addChild(cg);}
  this.app.render();
  if(arrivals.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const start=performance.now();const tick=now=>{if(this.app.renderer.gl?.isContextLost())return;const t=Math.min(1,(now-start)/180),e=1-(1-t)**3,s=.94+.06*e;for(const a of arrivals){a.cat.width=a.w*s;a.cat.height=a.h*s;a.cat.position.set(a.x+a.w*(1-s)/2,a.y+a.h*(1-s)/2);a.cat.alpha=.6+.4*e;}this.app.render();if(t<1)this.frame=requestAnimationFrame(tick);};this.frame=requestAnimationFrame(tick);}

 }
}

