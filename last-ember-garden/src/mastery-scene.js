// Persistent skill areas follow simulation time, so pausing freezes their animation.
export function clearMasteryArt(scene){
 for(const image of scene.masteryViews?.values()||[])image.destroy();
 scene.masteryViews?.clear();
}
export function drawMasteryArt(scene,s,reduced){
 scene.masteryViews??=new Map();
 const p=s.player,objects=[];
 if(p.skillShield>0&&p.skillShieldTime>0)objects.push({key:'ward',x:p.x,y:p.y-30,size:112,color:0xa5edbe,alpha:.3,depth:p.y+25});
 if(p.thornGuard>0)objects.push({key:'thorn',x:p.x,y:p.y-24,size:125,color:0xe7b67e,alpha:.32,depth:p.y+25});
 if(s.heroField?.life>0)objects.push({key:'twilight',x:s.heroField.x,y:s.heroField.y,size:500,color:0xc8aceb,alpha:.19,depth:2});
 for(const z of s.zones)if(z.source==='skill:ember'&&z.life>0)objects.push({key:'flame'+z.id,x:z.x,y:z.y,size:z.r*2,color:0xffb375,alpha:.2,depth:2,texture:'spells-3-0'});
 const alive=new Set();
 for(const o of objects){alive.add(o.key);let image=scene.masteryViews.get(o.key);if(!image){image=scene.add.image(o.x,o.y,o.texture||'spells-3-3');scene.masteryViews.set(o.key,image);}image.setPosition(o.x,o.y).setDisplaySize(o.size,o.size).setTint(o.color).setDepth(o.depth).setAlpha(o.alpha*(reduced?1:.92+Math.sin(s.t*2)*.08)).setRotation(reduced?0:s.t*.06);}
 for(const [key,image]of scene.masteryViews)if(!alive.has(key)){image.destroy();scene.masteryViews.delete(key);}
}
