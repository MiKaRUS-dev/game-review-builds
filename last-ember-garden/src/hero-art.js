// Original generated art. Flat technical magenta is removed once at load time.
export const HERO_ROWS={warden:0,ranger:1,ember:2,seer:3,storm:4,thorn:5};
export const heroPortraits={},equipmentPortraits={},skillPortraits={};
const anchors=new Map();
export const heroAnchor=key=>anchors.get(key)??.98;
function cleanCell(source,col,row,columns,rows,keyBackground=true){
 const c=document.createElement('canvas');c.width=Math.floor(source.width/columns);c.height=Math.floor(source.height/rows);
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,col*source.width/columns,row*source.height/rows,source.width/columns,source.height/rows,0,0,c.width,c.height);
 const pixels=ctx.getImageData(0,0,c.width,c.height),d=pixels.data;let left=c.width,top=c.height,right=0,bottom=0;const solidRows=new Uint16Array(c.height);
 for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],magenta=Math.min(r,b)-g;
  if(keyBackground&&magenta>80&&r>140&&b>140)d[i+3]=0;
  else{if(keyBackground&&magenta>35&&r>110&&b>110){d[i]=Math.min(r,g+45);d[i+2]=Math.min(b,g+45);}if(d[i+3]>120){const x=i/4%c.width,y=Math.floor(i/4/c.width);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);solidRows[y]++;}}
 }
 ctx.putImageData(pixels,0,0);let foot=c.height-1;while(foot>0&&solidRows[foot]<3)foot--;
 return {canvas:c,left,top,right,bottom,foot};
}
export function installHeroArt(scene){
 const source=scene.textures.get('heroes-motion').getSourceImage();
 for(const [id,row] of Object.entries(HERO_ROWS)){
  const cells=Array.from({length:4},(_,col)=>cleanCell(source,col,row,4,6));
  const left=Math.min(...cells.map(c=>c.left)),top=Math.min(...cells.map(c=>c.top)),right=Math.max(...cells.map(c=>c.right)),bottom=Math.max(...cells.map(c=>c.bottom));
  for(let col=0;col<4;col++){const cell=cells[col],c=document.createElement('canvas');c.width=right-left+3;c.height=bottom-top+3;c.getContext('2d').drawImage(cell.canvas,left-1,top-1,c.width,c.height,0,0,c.width,c.height);const key=`hero-${id}-${col}`;scene.textures.addCanvas(key,c);anchors.set(key,(cell.foot-top+1.5)/c.height);if(!col)heroPortraits[id]=c.toDataURL();}
 }
 // The first summoner keeps the familiar portrait and original eight-pose walk.
 heroPortraits.warden=scene.textures.get('unit0').getSourceImage().toDataURL();
 const equipment=scene.textures.get('equipment').getSourceImage();
 for(let i=0;i<10;i++){const cell=cleanCell(equipment,i%4,Math.floor(i/4),4,4);scene.textures.addCanvas(`equipment-${i}`,cell.canvas);equipmentPortraits[i]=cell.canvas.toDataURL();}
 const mastery=scene.textures.get('mastery-icons').getSourceImage();
 for(let i=0;i<16;i++){const cell=cleanCell(mastery,i%4,Math.floor(i/4),4,4,false);if(i<10){equipmentPortraits[10+i]=cell.canvas.toDataURL();scene.textures.addCanvas(`equipment-${10+i}`,cell.canvas);}else skillPortraits[i-10]=cell.canvas.toDataURL();}
}
export function heroPose(player,heroId,view,reduced){
 const moved=Math.hypot(player.x-(view.heroX??player.x),player.y-(view.heroY??player.y));view.heroX=player.x;view.heroY=player.y;
 if(moved>.03&&moved<100&&player.moving!==false)view.heroWalk=(view.heroWalk||0)+moved/15;
 const frame=reduced?0:[0,1,0,2][Math.floor(view.heroWalk||0)%4];
 return `hero-${Object.hasOwn(HERO_ROWS,heroId)?heroId:'warden'}-${frame}`;
}
export function startHeroDeath(scene,reduced){if(scene.heroDeath)return;scene.heroDeath={elapsed:0,duration:reduced?.5:1.6,reduced:!!reduced};}
export function resetHeroDeath(scene){scene.heroDeath?.soul?.destroy();scene.heroDeath=null;}
export function tickHeroDeath(scene,delta){if(scene.heroDeath&&!document.hidden)scene.heroDeath.elapsed=Math.min(scene.heroDeath.duration,scene.heroDeath.elapsed+Math.min(.1,Math.max(0,delta/1000)));}
export function drawHeroDeath(scene,state,view){
 const death=scene.heroDeath;if(!death)return;const t=death.elapsed/death.duration,p=state.player,id=Object.hasOwn(HERO_ROWS,state.heroId)?state.heroId:'warden';
 if(death.reduced||t>.16){view.pose=`hero-${id}-3`;view.sprite.setTexture(view.pose).setOrigin(.5,heroAnchor(view.pose));const img=view.sprite.texture.getSourceImage();view.sprite.setDisplaySize(82*img.width/img.height,82);}
 // Keep the fallen hero readable even when a guardian or enemy stands on the same tile.
 view.sprite.setDepth(6100).setTint(Phaser.Display.Color.GetColor(Math.round(255-70*t),Math.round(255-75*t),Math.round(255-70*t))).setAlpha(1-t*.12);
 for(const other of scene.views.values())if(other!==view)other.sprite.setAlpha(.8-t*.25);
 view.shadow.setAlpha(.45*(1-t*.5));
 const camera=scene.cameras.main.worldView;scene.front.fillStyle(0x0e101a,t*.26).fillRect(camera.x,camera.y,camera.width,camera.height);
 if(!death.reduced&&t>.2){if(!death.soul)death.soul=scene.add.image(p.x,p.y-45,'spells-3-1').setDepth(6200).setTint(0xffd990);const phase=(t-.2)/.8;death.soul.setPosition(p.x,p.y-45-phase*42).setDisplaySize(24*(1-phase*.4),42*(1-phase*.35)).setRotation(-Math.PI/2).setAlpha(Math.sin(phase*Math.PI)*.75);}
}
