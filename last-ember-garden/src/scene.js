import {clearMasteryArt,drawMasteryArt} from './mastery-scene.js';
import {installBuildArt,clearBuildArt,drawBuildArt} from './build-scene.js';
import {installHeroArt,heroPose,heroAnchor,startHeroDeath,resetHeroDeath,tickHeroDeath,drawHeroDeath} from './hero-art.js';
export {heroPortraits,equipmentPortraits} from './hero-art.js';
import {spiritSheet,spiritPortraitKey,spiritScale,SPIRIT_ROWS} from './spirit-forms.js';
import {installAtlases,animationPose,spellImage,groundAnchor,ENEMY_ART} from './animation.js';
import {WORLD,ROLES,clamp} from './core.js';
import {ComboLabels} from './combo-labels.js';
export const portraits={};
export function makeScene(api){return class Garden extends Phaser.Scene{
 constructor(){super('garden');this.views=new Map();this.projectiles=new Map();this.fx=[];this.comboLabels=new ComboLabels();this.comboTexts=new Map();this.frames=[];this.costs=[];}
 preload(){for(const name of ['allies-motion','enemies-motion','new-allies-motion','new-enemies-motion','allies-young','allies-awakened','new-allies-young','new-allies-awakened','spells','relics','heroes-motion','equipment','mastery-icons','runner-motion'])this.load.image(name,'assets/'+name+'.png');this.load.image('raw','assets/spirits.png');this.load.image('garden','assets/garden.png');this.load.on('loaderror',file=>api.fail(`Не загрузился ресурс ${file.key}. Перезагрузи страницу.`));}
 create(){installAtlases(this);installBuildArt(this);
 const raw=this.textures.get('raw').getSourceImage(),cw=raw.width/4,ch=raw.height/2;
 for(let n=0;n<8;n++){const c=document.createElement('canvas');c.width=cw;c.height=ch;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(raw,(n%4)*cw,Math.floor(n/4)*ch,cw,ch,0,0,cw,ch);const d=ctx.getImageData(0,0,cw,ch);let minX=cw,minY=ch,maxX=0,maxY=0;
 for(let i=0;i<d.data.length;i+=4){const r=d.data[i],g=d.data[i+1],b=d.data[i+2];const magenta=Math.min(r,b)-g;if(magenta>75&&r>145&&b>145){d.data[i+3]=0;}else{const x=(i/4)%cw,y=Math.floor(i/4/cw);if(d.data[i+3]>20){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}if(magenta>35&&r>120&&b>120){d.data[i]=Math.min(r,g+55);d.data[i+2]=Math.min(b,g+55);}}}ctx.putImageData(d,0,0);
 const trim=document.createElement('canvas');trim.width=maxX-minX+3;trim.height=maxY-minY+3;trim.getContext('2d').drawImage(c,minX-1,minY-1,trim.width,trim.height,0,0,trim.width,trim.height);this.textures.addCanvas('unit'+n,trim);portraits[n]=trim.toDataURL();}
 for(let n=8;n<16;n++){const canvas=this.textures.get(`${n<12?'new-allies-motion':'new-enemies-motion'}-${n%4}-0`).getSourceImage();this.textures.addCanvas('unit'+n,canvas);portraits[n]=canvas.toDataURL();}
 for(const role of Object.keys(SPIRIT_ROWS))for(const level of [1,3,5]){const canvas=this.textures.get(`${spiritSheet(role,level)}-${SPIRIT_ROWS[role]}-0`).getSourceImage();portraits[spiritPortraitKey(role,level)]=canvas.toDataURL();}
 for(const [kind,{sheet,row}] of Object.entries(ENEMY_ART)){const canvas=this.textures.get(`${sheet}-${row}-0`).getSourceImage();portraits[`enemy:${kind}`]=canvas.toDataURL();}
 installHeroArt(this);
 this.add.image(700,700,'garden').setDisplaySize(WORLD,WORLD).setDepth(-20);this.floor=this.add.graphics().setDepth(-5);this.lines=this.add.graphics().setDepth(5000);this.ground=this.add.graphics().setDepth(-1);this.front=this.add.graphics().setDepth(6000);
 this.cameras.main.setBounds(0,0,WORLD,WORLD);this.scale.on('resize',()=>this.fit());this.events.once('shutdown',()=>this.clearEffects());this.fit();api.ready(this,portraits);
 }
 fit(){const w=this.scale.width,h=this.scale.height;this.cameras.main.setZoom(Math.max(.46,w/WORLD,h/WORLD,Math.min(w/670,h/620)));}
 update(time,delta){if(!this.floor)return;const started=performance.now();api.tick(Math.min(delta/1000,.05));tickHeroDeath(this,delta);const s=api.state();this.draw(s,api.paused());this.costs.push(performance.now()-started);if(this.costs.length>1200)this.costs.shift();this.frames.push(delta);if(this.frames.length>1200)this.frames.shift();}
 beginDeath(reduced=false){startHeroDeath(this,reduced);}
 deathComplete(){return !!this.heroDeath&&this.heroDeath.elapsed>=this.heroDeath.duration;}
 clearEffects(){clearMasteryArt(this);resetHeroDeath(this);clearBuildArt(this);this.comboLabels.clear();for(const text of this.comboTexts.values())text.destroy();this.comboTexts.clear();for(const e of this.fx){e.label?.destroy();e.visual?.destroy();}this.fx=[];for(const v of this.projectiles.values())v.visual?.destroy();this.projectiles.clear();this.lastT=undefined;}
 emit(events){for(const e of events){if(['hit','pickup'].includes(e.type)&&api.reduced())continue;if(e.type==='combo')this.comboLabels.add(e);const duration=e.type==='combo'?1:e.type==='victory'?2:e.type==='fire'||(e.type==='beam'&&e.piercing)?.55:.4;this.fx.push({...e,life:duration,max:duration});}if(this.fx.length>180)for(const e of this.fx.splice(0,this.fx.length-180)){e.label?.destroy();e.visual?.destroy();}}
 drawComboLabels(dt,paused){
 this.comboLabels.advance(dt,paused);
 const active=new Set(this.comboLabels.active.map(label=>label.id));
 for(const [id,text]of this.comboTexts)if(!active.has(id)){text.destroy();this.comboTexts.delete(id);}else text.setVisible(false);
 const camera=this.cameras.main,zoom=camera.zoom;
 // centerOn updates scroll before the camera's worldView is refreshed by rendering.
 const left=camera.scrollX+(camera.width-camera.width/zoom)/2,top=camera.scrollY+(camera.height-camera.height/zoom)/2;
 const canvas=this.game?.canvas.getBoundingClientRect(),obstacles=[];
 if(canvas?.width&&canvas.height)for(const element of document.querySelectorAll('#notice, #encounter-panel:not([hidden]), #loadout:not([hidden])')){
  const rect=element.getBoundingClientRect();
  if(rect.width&&rect.height&&element.textContent)obstacles.push({x:(rect.left-canvas.left)*camera.width/canvas.width,y:(rect.top-canvas.top)*camera.height/canvas.height,width:rect.width*camera.width/canvas.width,height:rect.height*camera.height/canvas.height});
 }
 const rows=this.comboLabels.layout({x:10,y:10,width:camera.width-20,height:camera.height-20},(content,id)=>{
  let text=this.comboTexts.get(id);
  if(!text){text=this.add.text(0,0,content,{fontFamily:'Segoe UI',fontSize:'14px',color:'#ffdf9b',stroke:'#211a25',strokeThickness:4,padding:{x:4,y:2}}).setOrigin(0).setDepth(7000).setVisible(false);this.comboTexts.set(id,text);}
  if(text.text!==content)text.setText(content);
  return {width:text.width,height:text.height};
 },label=>({x:(label.x-left)*zoom,y:(label.y-top)*zoom}),obstacles);
 for(const row of rows)this.comboTexts.get(row.id).setPosition(left+row.x/zoom,top+row.y/zoom).setScale(1/zoom).setAlpha(row.alpha).setVisible(true);
 }
 draw(s,paused){const p=s.player;this.cameras.main.centerOn(p.x,p.y-20);this.floor.clear();this.ground.clear();this.lines.clear();this.front.clear();const g=this.ground,l=this.lines,f=this.front;
 drawBuildArt(this,s,api.reduced());drawMasteryArt(this,s,api.reduced());
 const shrine=s.shrine,active=shrine.done<Math.floor(s.t/(shrine.interval||120))&&shrine.done<(shrine.max||5);
 if(active){g.fillStyle(0xd7b15a,.10).fillCircle(700,700,76);g.lineStyle(3,0xffd884,.8).strokeCircle(700,700,73);g.lineStyle(7,0x9ae6c9,.85).beginPath().arc(700,700,78,-Math.PI/2,-Math.PI/2+Math.PI*2*shrine.charge/3,false).strokePath();}
 const ids=new Set();const all=[...s.enemies,...s.allies,{...p,kind:'player'}];
 for(const e of all){ids.add(e.id);let v=this.views.get(e.id);const role=e.role;const idx=role?ROLES[role].frame:({player:0,boss:7,shaman:6,bat:12,brute:13,spider:14,wisp:15}[e.kind]??5);
 if(!v){v={sprite:this.add.image(e.x,e.y,'unit'+idx).setOrigin(.5,.98),shadow:this.add.ellipse(e.x,e.y,40,16,0x080a10,.45)};this.views.set(e.id,v);}if(!paused||!v.pose)v.pose=e.kind==='player'&&s.heroId&&s.heroId!=='warden'?heroPose(e,s.heroId,v,api.reduced()):animationPose(e,s,v,api.reduced());v.sprite.setTexture(v.pose);
 const size=(e.kind==='boss'?155:e.kind==='player'?82:({guard:89,salamander:64,fox:67,owl:68,hare:63,boar:79,moth:65,serpent:66}[role]??{shaman:79,runner:44,bat:56,brute:96,spider:66,wisp:78}[e.kind]??55))*(e.elite?1.16:1)*(role?spiritScale(e.level):1);
 const flying=['owl','moth'].includes(role)||['bat','wisp'].includes(e.kind),bob=flying&&!api.reduced()?Math.sin(s.t*3+e.id)*2:0;
 v.sprite.setOrigin(.5,v.pose.startsWith('hero-')?heroAnchor(v.pose):flying?.98:groundAnchor(v.pose));
 const h=size,w=h*v.sprite.texture.getSourceImage().width/v.sprite.texture.getSourceImage().height;v.sprite.setDisplaySize(w,h).setPosition(e.x,e.y+bob-(flying?15:0)).setFlipX(e.face===-1).setDepth(e.y+50);v.shadow.setPosition(e.x,e.y+2).setDisplaySize(size*.55,size*.18).setDepth(e.y-100).setAlpha(.45);
 v.sprite.setAlpha(e.kind==='player'&&e.inv>0?(.6+Math.sin(s.t*40)*.3):1);v.sprite.setTint(e.hit>0?0xffa49a:e.elite?0xffe2a1:e.poison>0?0xc7ef94:0xffffff);
 if(e.elite){g.lineStyle(3,0xf4bf58,.95).strokeEllipse(e.x,e.y+3,size*.8,24);l.lineStyle(2,0xffd77c,.95).beginPath().moveTo(e.x-11,e.y-size-5).lineTo(e.x-11,e.y-size-14).lineTo(e.x-4,e.y-size-9).lineTo(e.x,e.y-size-17).lineTo(e.x+4,e.y-size-9).lineTo(e.x+11,e.y-size-14).lineTo(e.x+11,e.y-size-5).closePath().strokePath();}
 if(role){g.lineStyle(2,ROLES[role].color,.7).strokeEllipse(e.x,e.y+2,size*.55,15);if(e.level>=3){g.lineStyle(1,0xefc777,.8).strokeEllipse(e.x,e.y+2,size*.75,22);}}
 if(e.kind==='player'){g.lineStyle(2,0xf9e4a8,.85).strokeEllipse(e.x,e.y+2,38,15);}
 if(e.hp&&e.hp<e.maxHp&&e.kind!=='player'){l.fillStyle(0x17121c,.85).fillRoundedRect(e.x-20,e.y-size*.8-9,40,5,2);l.fillStyle(e.kind==='boss'?0xff7880:0xe79893,1).fillRoundedRect(e.x-20,e.y-size*.8-9,40*e.hp/e.maxHp,5,2);}
 if(e.mark>0){l.lineStyle(2,0x91e3dd,.9);l.strokeCircle(e.x,e.y-size*.66,10);l.lineBetween(e.x-15,e.y-size*.66,e.x+15,e.y-size*.66);}
 if(e.slow>0||e.root>0){g.lineStyle(e.root?3:1,0x96d4a3,.8).strokeEllipse(e.x,e.y+6,44,20);if(e.root){g.lineBetween(e.x-20,e.y+5,e.x+12,e.y-14);g.lineBetween(e.x+20,e.y+5,e.x-12,e.y-14);}}
 if(e.kind==='shaman'&&e.attack>0){l.lineStyle(2,0xfc8d8b,.8).strokeCircle(e.x,e.y-28,12+Math.sin(s.t*14)*2);}
 if(e.kind==='brute'&&e.tele>0){g.fillStyle(0xe65e76,.15).fillCircle(e.tx,e.ty,88);g.lineStyle(3,0xffb590,.95).strokeCircle(e.tx,e.ty,88);g.lineStyle(3,0xff6b77,.85).strokeCircle(e.tx,e.ty,88*clamp(1-e.tele/.95,0,1));}
 if(e.kind==='boss'&&e.tele>0){const mode=e.action%3;if(mode===0){const angle=Math.atan2(e.ty-e.y,e.tx-e.x),endX=e.x+Math.cos(angle)*420,endY=e.y+Math.sin(angle)*420;g.lineStyle(65,0xe65e76,.22).lineBetween(e.x,e.y,endX,endY);g.lineStyle(3,0xff9b98,.95).lineBetween(e.x,e.y,endX,endY);}else if(mode===1){g.lineStyle(3,0xff8b91,.85).strokeCircle(e.x,e.y,85+(1.25-e.tele)*30);}else for(const q of e.spots){g.fillStyle(0xd84f69,.18).fillCircle(q.x,q.y,64);g.lineStyle(3,0xff8e91,.9).strokeCircle(q.x,q.y,64);g.lineBetween(q.x-15,q.y-15,q.x+15,q.y+15);g.lineBetween(q.x+15,q.y-15,q.x-15,q.y+15);}}
 }
 for(const [id,v]of this.views)if(!ids.has(id)){v.sprite.destroy();v.shadow.destroy();this.views.delete(id);}
 for(const o of s.orbs){g.fillStyle(0x9c692d,.25).fillCircle(o.x,o.y,11);g.fillStyle(0xffd683,1).fillCircle(o.x,o.y,4+(o.value>1?2:0));g.fillStyle(0xfff2c1,1).fillCircle(o.x-1,o.y-1,2);}
 const liveBolts=new Set();for(const b of s.bolts){liveBolts.add(b.id);let visual=this.projectiles.get(b.id);if(!visual){visual={};this.projectiles.set(b.id,visual);}const row=b.kind==='fire'?0:['spore','web','venom'].includes(b.kind)?1:2,frame=Math.floor(s.t*12+b.id)%4,angle=Math.atan2(b.kind==='fire'?b.ty-b.y:b.vy,b.kind==='fire'?b.tx-b.x:b.vx),size=b.kind==='fire'?78:b.kind==='spore'?55:65;spellImage(this,visual,'spells-'+row+'-'+frame,b.x,b.y,size,size,angle).setOrigin(.75,.5).setTint(b.kind==='venom'?0xa6ff80:b.kind==='web'?0xc5d1ff:0xffffff);}
 for(const [id,v]of this.projectiles)if(!liveBolts.has(id)){v.visual?.destroy();this.projectiles.delete(id);}
 for(const z of s.zones)if(z.kind==='root'&&z.wait<=0){g.fillStyle(0xd5526f,.18).fillCircle(z.x,z.y,z.r);g.lineStyle(2,0xffa6a0,.8).strokeCircle(z.x,z.y,z.r);}
 for(const z of s.zones)if(z.kind==='web'){const waiting=z.wait>0;g.fillStyle(0x8d75ac,waiting?.1:.19).fillCircle(z.x,z.y,z.r);g.lineStyle(2,waiting?0xffa9bd:0xcfc2ef,.85).strokeCircle(z.x,z.y,z.r);if(waiting)g.lineStyle(2,0xff91b8,.9).strokeCircle(z.x,z.y,z.r*clamp(1-z.wait,0,1));else{for(let a=0;a<Math.PI*2;a+=Math.PI/4)g.lineStyle(1,0xc4b6dd,.35).lineBetween(z.x,z.y,z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r);g.strokeCircle(z.x,z.y,z.r*.6);}}
 const dt=paused?0:Math.max(0,Math.min(.1,s.t-(this.lastT??s.t)));this.lastT=s.t;for(const x of this.fx){x.life-=dt;const a=Math.max(0,x.life/x.max),v=1-a;const color=['shield','call','summon','beam','bloom','roots'].includes(x.type)?0x9debd1:x.type==='hurt'?0xff7189:0xffc276;
 if(x.type==='fire'){spellImage(this,x,'spells-3-0',x.x,x.y,x.r*(1+v),x.r*(1+v),0,a,4000);}
 else if(['beam','lightning','charge'].includes(x.type)){const x0=x.x0??x.x,y0=x.y0??x.y,x1=x.toX??x.x,y1=x.toY??x.y;spellImage(this,x,'spells-3-1',(x0+x1)/2,(y0+y1)/2,Math.max(1,Math.hypot(x1-x0,y1-y0)),x.type==='beam'?(x.width||38):x.type==='lightning'?26:38,Math.atan2(y1-y0,x1-x0),a).setTint(x.type==='lightning'?0xbcefff:x.type==='charge'?0xc9e996:x.piercing?0xc2fff4:0xffffff);}
 else if(x.type==='beamImpact'){const size=Math.max(34,(x.r||16)*2.3)*(api.reduced()?1:1+v*.45);spellImage(this,x,'spells-3-3',x.x,x.y,size,size,0,a*.9).setTint(0xb9fff0);}
 else if(['venom','web','slam'].includes(x.type)){const key=x.type==='web'?'spells-3-3':'spells-3-0',size=(x.r||60)*2*(.8+v*.3);spellImage(this,x,key,x.x,x.y,size,size,0,a*.75,4000).setTint(x.type==='venom'?0x91e672:x.type==='web'?0xd0bbf2:0xffbd86);}
 else if(x.type==='moonpulse'){const size=(x.r||170)*2*(.7+v*.3);spellImage(this,x,'spells-3-3',x.x,x.y,size,size,0,a*.55,4000).setTint(0xd2baff);}
 else if(x.type==='bite'){spellImage(this,x,'spells-3-2',x.x,x.y-12,70,70,-.3+v*.5,a);}
 else if(x.type==='mend'){spellImage(this,x,'spells-3-1',x.x+(p.x-x.x)*v,x.y+(p.y-x.y)*v,25,25,Math.atan2(p.y-x.y,p.x-x.x),a);}
 else if(x.type==='hit'){spellImage(this,x,'spells-3-2',x.x,x.y-15,25,25,0,a);}
 else if(['shield','call','dash','summon','bloom','victory','roots','upgrade','level','evolution','arenaComplete','reward'].includes(x.type)){const size=(x.r||75)*(1+v);spellImage(this,x,'spells-3-3',x.x,x.y,size,size,v*.3,a*.8,4000);}
 }
 for(const x of this.fx)if(x.life<=0){x.label?.destroy();x.visual?.destroy();}this.fx=this.fx.filter(x=>x.life>0);
 this.drawComboLabels(dt,paused);
 if(this.heroDeath){const hero=this.views.get(p.id);if(hero)drawHeroDeath(this,s,hero);}
 // Read-only telemetry is limited to visible state plus renderer measurements; no mutable debug API.
 document.querySelector('#game').dataset.entities=String(all.length);
 }
 metrics(){const q=a=>{const b=[...a].sort((x,y)=>x-y);return {p50:b[Math.floor(b.length*.5)],p95:b[Math.floor(b.length*.95)],max:Math.max(...b)};};return {updateMs:q(this.costs),frameMs:q(this.frames),samples:this.frames.length};}
};}
