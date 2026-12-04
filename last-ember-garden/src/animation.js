import {spiritSheet} from './spirit-forms.js';
// One visual identity per enemy, shared by arena poses and the bestiary.
export const ENEMY_ART={beetle:{sheet:'enemies-motion',row:1},runner:{sheet:'runner-motion',row:0},shaman:{sheet:'enemies-motion',row:2},boss:{sheet:'enemies-motion',row:3},bat:{sheet:'new-enemies-motion',row:0},brute:{sheet:'new-enemies-motion',row:1},spider:{sheet:'new-enemies-motion',row:2},wisp:{sheet:'new-enemies-motion',row:3}};
// Generated, articulated poses: 4 locomotion + 4 attack frames per creature.
const groundAnchors=new Map();
export const groundAnchor=pose=>groundAnchors.get(pose)??.98;
export function installAtlases(scene){
 for(const [sheet,columns,rows] of [['allies-motion',8,4],['enemies-motion',8,4],['new-allies-motion',8,4],['new-enemies-motion',8,4],['allies-young',8,4],['allies-awakened',8,4],['new-allies-young',8,4],['new-allies-awakened',8,4],['spells',4,4]]){
  const source=scene.textures.get(sheet).getSourceImage(),cw=Math.floor(source.width/columns),ch=Math.floor(source.height/rows);
  for(let row=0;row<rows;row++){const cells=[],feet=[];let left=cw,top=ch,right=0,bottom=0;for(let col=0;col<columns;col++){
   const c=document.createElement('canvas');c.width=cw;c.height=ch;const ctx=c.getContext('2d');
   ctx.drawImage(source,col*source.width/columns,row*source.height/rows,source.width/columns,source.height/rows,0,0,cw,ch);
   // Preserve supplied alpha; support flat chroma only when a generator returned it.
   const pixels=ctx.getImageData(0,0,cw,ch),keyed=pixels.data[3]>240&&pixels.data[0]>180&&pixels.data[2]>180&&pixels.data[1]<60;for(let i=0;keyed&&i<pixels.data.length;i+=4){const [r,g,b]=pixels.data.slice(i,i+3);if(r>180&&b>180&&g<60)pixels.data[i+3]=0;}ctx.putImageData(pixels,0,0);
   cells.push(c);const solidRows=new Uint16Array(ch);
   if(sheet!=='spells')for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]>120){const x=i/4%cw,y=Math.floor(i/4/cw);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);solidRows[y]++;}
   // A few opaque pixels identify the planted foot without following stray glow pixels.
   let foot=ch-1;while(foot>0&&solidRows[foot]<3)foot--;feet.push(foot);
  }for(let col=0;col<columns;col++){let c=cells[col];const key=`${sheet}-${row}-${col}`;
   if(sheet!=='spells'){const crop=document.createElement('canvas');crop.width=right-left+3;crop.height=bottom-top+3;crop.getContext('2d').drawImage(c,left-1,top-1,crop.width,crop.height,0,0,crop.width,crop.height);c=crop;groundAnchors.set(key,(feet[col]-top+1.5)/crop.height);}
   scene.textures.addCanvas(key,c);
  }}
 }
 installRunnerAtlas(scene);
}
// Two rows hold a single creature's eight poses. A shared crop keeps the body
// scale stable between walking and biting, while each pose keeps planted feet.
function installRunnerAtlas(scene){
 const source=scene.textures.get('runner-motion').getSourceImage(),cw=Math.floor(source.width/4),ch=Math.floor(source.height/2),cells=[];
 let left=cw,top=ch,right=0,bottom=0;
 for(let frame=0;frame<8;frame++){
  const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,frame%4*source.width/4,Math.floor(frame/4)*source.height/2,source.width/4,source.height/2,0,0,cw,ch);
  const pixels=ctx.getImageData(0,0,cw,ch),d=pixels.data,rows=new Uint16Array(ch);
  const keyed=d[3]>240&&d[0]>180&&d[2]>180&&d[1]<60;
  for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],magenta=Math.min(r,b)-g;
   if(keyed&&magenta>80&&r>140&&b>140)d[i+3]=0;
   else{if(keyed&&magenta>35&&r>110&&b>110){d[i]=Math.min(r,g+45);d[i+2]=Math.min(b,g+45);}if(d[i+3]>120){const x=i/4%cw,y=Math.floor(i/4/cw);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);rows[y]++;}}
  }
  ctx.putImageData(pixels,0,0);let foot=ch-1;while(foot>0&&rows[foot]<3)foot--;cells.push({canvas,foot});
 }
 for(let frame=0;frame<8;frame++){const cell=cells[frame],canvas=document.createElement('canvas');canvas.width=right-left+3;canvas.height=bottom-top+3;canvas.getContext('2d').drawImage(cell.canvas,left-1,top-1,canvas.width,canvas.height,0,0,canvas.width,canvas.height);const key=`runner-motion-0-${frame}`;scene.textures.addCanvas(key,canvas);groundAnchors.set(key,(cell.foot-top+1.5)/canvas.height);}
}
// Distance per complete four-pose step cycle. Small legs take short, quick steps;
// a fixed time clock would moonwalk when slowed or keep walking while rooted.
const stride={spider:24,beetle:32,runner:48,shaman:30,brute:42,boss:64,player:64,guard:60,salamander:48,fox:80,hare:72,boar:68,serpent:58};
export function animationPose(e,s,v,reduced){
 const moved=Math.hypot(e.x-(v.lastX??e.x),e.y-(v.lastY??e.y));v.lastX=e.x;v.lastY=e.y;
 const flying=['owl','moth'].includes(e.role)||['bat','wisp'].includes(e.kind);
 const walking=moved>.03&&moved<100&&!(e.root>0)&&e.moving!==false;
 if(walking)v.walk=(v.walk||0)+moved*4/(stride[e.role||e.kind]||56);
 // Keep the last planted pose on stopping instead of snapping every idle actor to frame 0.
 let frame=flying?Math.floor(s.t*7+e.id)%4:Math.floor(v.walk||0)%4;
 if(e.kind==='player'&&s.call>3.1)frame=4+Math.min(3,Math.floor((3.5-s.call)*10));
 else if(e.wind>0)frame=4+Math.min(1,Math.floor((.48-e.wind)/.24));
 else if(e.kind==='boss'&&e.tele>0)frame=4+Math.min(1,Math.floor((1.25-e.tele)/.625));
 else if(e.kind==='brute'&&e.tele>0)frame=4+Math.min(1,Math.floor((.95-e.tele)/.475));
 else if(e.charge>0)frame=6;
 else if(['shaman','spider','wisp'].includes(e.kind)&&e.attack>0&&e.cd<.7)frame=4+Math.min(1,Math.floor((.7-e.cd)/.35));
 else if(e.attack>0)frame=4+Math.min(3,Math.floor(Math.max(0,1-e.attack/(e.kind==='beetle'||e.kind==='runner'?.4:.3))*4));
 if(reduced&&frame<4)frame=0;
 const freshAlly={hare:0,boar:1,moth:2,serpent:3}[e.role],enemy=ENEMY_ART[e.kind];
 const ally={guard:0,salamander:1,fox:2,owl:3}[e.role],row=freshAlly??ally??enemy?.row??0;
 const sheet=e.role?spiritSheet(e.role,e.level):enemy?.sheet||'enemies-motion';
 return `${sheet}-${row}-${clampFrame(frame)}`;
}
const clampFrame=frame=>Math.max(0,Math.min(7,frame));
export function spellImage(scene,owner,key,x,y,w,h,angle=0,alpha=1,depth=5000){
 if(!owner.visual)owner.visual=scene.add.image(x,y,key);
 owner.visual.setTexture(key).setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setAlpha(alpha).setDepth(depth);
 return owner.visual;
}
