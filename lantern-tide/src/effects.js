import {tileArt} from './art.js';

const running=new Set();let paused=false;
export function pauseEffects(value){paused=value;for(const a of running){if(value)a.pause();else a.play();}}

// The rules supply actual origins, including off-board refill rows. Visuals never
// invent destinations or change game state; cancellation leaves the settled board.
export async function playTurn({app,before,result,lang,reduced,onLand}){
 const board=app.querySelector('.board');if(!board)return;
 const cells=[...board.querySelectorAll('.cell')];
 const layer=document.createElement('div');layer.className='turn-effects';layer.setAttribute('aria-hidden','true');board.append(layer);
 // Absolute children use the effect layer's origin, inside the board border.
 // Using the board's outer rect shifted every sprite by that border's width.
 const rect=layer.getBoundingClientRect();
 const boxes=cells.map(c=>{const b=c.getBoundingClientRect();return {x:b.left-rect.left,y:b.top-rect.top,w:b.width,h:b.height};});
 const stepX=boxes[1].x-boxes[0].x,stepY=boxes[6].y-boxes[0].y;
 const pending=[],nodes=[];
 const animate=(el,frames,options)=>{const a=el.animate(frames,options);running.add(a);if(paused)a.pause();pending.push(a.finished.catch(()=>{}).finally(()=>running.delete(a)));return a;};
 const node=(cls,html='')=>{const n=document.createElement('div');n.className=cls;n.innerHTML=html;layer.append(n);nodes.push(n);return n;};
 const p=result.preview,points=p.points||0;
 try{
  if(reduced){
   for(const i of p.cells)animate(cells[i],[{background:'#b9be82'},{background:'#244d5a'}],{duration:110});
  }else{
   // Brief outgoing silhouettes preserve the cause before replacement pieces enter.
   for(const i of p.cells){
    const b=boxes[i];if(!b)continue;
    if(!before.ice[i]&&!before.crates?.[i]&&!before.vines?.[i]){
     const ghost=node('clear-ghost',tileArt(before.board[i]));Object.assign(ghost.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
     animate(ghost,[{transform:'scale(1)',opacity:1,filter:'brightness(1)'},{transform:'scale(1.24)',opacity:1,filter:'brightness(2)',offset:.35},{transform:'scale(.15)',opacity:0,filter:'brightness(3)'}],{duration:190,easing:'ease-out',fill:'forwards'});
    }
   }
   const motion=result.motion||[];
   for(const m of motion){
    const el=cells[m.to]?.querySelector('.lantern');if(!el||before.crates?.[m.to]&&result.state.crates?.[m.to])continue;
    const dx=((m.from%6+6)%6-m.to%6)*stepX,dy=(Math.floor(m.from/6)-Math.floor(m.to/6))*stepY;
    if(!dx&&!dy&&!m.spawn)continue;
    // Overlay sprites travel above cell backgrounds; transforming children inside
    // isolated buttons would hide them behind other rows and look like teleporting.
    const inner=el.getBoundingClientRect(),b={x:inner.left-rect.left,y:inner.top-rect.top,w:inner.width,h:inner.height},sprite=node('falling-lantern',tileArt(m.type));
    Object.assign(sprite.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
    el.style.visibility='hidden';
    const a=animate(sprite,[{transform:`translate(${dx}px,${dy}px)`,opacity:1},{transform:'translate(0,0)',opacity:1}],{duration:Math.min(490,280+Math.abs(dy)*.45),delay:125+(m.to%6)*14,fill:'both',easing:'cubic-bezier(.25,.05,.35,1)'});
    a.finished.catch(()=>{}).finally(()=>{el.style.visibility='';sprite.remove();});
   }
   const big=p.chains>0||p.kind==='doubleSun'||p.kind==='sunBeam'||p.kind==='beam';
   if(big){
    const ring=node('blast-ring');animate(ring,[{transform:'scale(.18)',opacity:.85},{transform:'scale(1.45)',opacity:0}],{duration:480,easing:'ease-out',fill:'forwards'});
    const rows=new Set(p.cells.map(i=>Math.floor(i/6))),cols=new Set(p.cells.map(i=>i%6));
    for(const row of rows){if(!Array.from({length:6},(_,x)=>row*6+x).every(i=>p.cells.includes(i)))continue;const ray=node('light-ray');ray.style.top=(boxes[row*6].y+boxes[0].h/2)+'px';animate(ray,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.4},{transform:'scaleX(1)',opacity:0}],{duration:360,fill:'forwards',easing:'ease-out'});}
    for(const col of cols){if(!Array.from({length:6},(_,y)=>y*6+col).every(i=>p.cells.includes(i)))continue;const ray=node('light-ray vertical');ray.style.left=(boxes[col].x+boxes[0].w/2)+'px';animate(ray,[{transform:'scaleY(0)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.4},{transform:'scaleY(1)',opacity:0}],{duration:360,fill:'forwards',easing:'ease-out'});}
   }
   // Bounded deterministic particles: sparkle, wood and leaf chips share no timers.
   for(let n=0;n<Math.min(32,p.cells.length*2);n++){
    const i=p.cells[n%p.cells.length],b=boxes[i],chip=node(before.crates?.[i]?'spark wood':before.vines?.[i]?'spark leaf':'spark');
    Object.assign(chip.style,{left:(b.x+b.w/2)+'px',top:(b.y+b.h/2)+'px'});
    const angle=n*2.39996,dist=24+(n%5)*9;
    animate(chip,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist+18}px) rotate(${n*53}deg) scale(.15)`,opacity:0}],{duration:370+n%4*30,fill:'forwards',easing:'ease-out'});
   }
  }
  if(points){
   const text=node('score-pop',`<b>+${points.toLocaleString(lang)}</b>${p.multiplier>1?`<span>${lang==='ru'?'Комбо':'Combo'} ×${p.multiplier.toLocaleString(lang)}</span>`:''}`);
   animate(text,reduced?[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.85},{opacity:0}]:[{transform:'translate(-50%,10px) scale(.65)',opacity:0},{transform:'translate(-50%,-4px) scale(1.12)',opacity:1,offset:.2},{transform:'translate(-50%,-12px) scale(1)',opacity:1,offset:.7},{transform:'translate(-50%,-35px) scale(.9)',opacity:0}],{duration:reduced?240:690,fill:'forwards',easing:'ease-out'});
   const counter=app.querySelector('#score-value');if(counter&&!reduced)animate(counter,[{transform:'scale(1)',color:'#fff0ad'},{transform:'scale(1.22)',color:'#fff',offset:.4},{transform:'scale(1)',color:'#ffe2a0'}],{duration:500,delay:180});
  }
  await Promise.allSettled(pending);onLand?.();
 }finally{layer.remove();}
}
