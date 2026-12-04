import * as T from '../vendor/three.module.js';
import {character} from './scene.js';

// Preview ownership is isolated from the world's shared geometry/material caches.
export function createPreviewModel({role='hero',enemy=false,kit='standard',boss=null,captain='rally'}={}){
 const model=character(role,enemy,kit,boss,captain),geometries=new Map(),materials=new Map();
 model.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,m=o.material;if(!geometries.has(g))geometries.set(g,g.clone());if(!materials.has(m))materials.set(m,m.clone());o.geometry=geometries.get(g);o.material=materials.get(m);o.castShadow=false;o.receiveShadow=false;});
 const bounds=new T.Box3().setFromObject(model.root),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
 model.root.position.sub(center);const pivot=new T.Group();pivot.add(model.root);
 const scene=new T.Scene();scene.add(pivot,new T.HemisphereLight(0xffecc7,0x31454f,2.7));
 const key=new T.DirectionalLight(0xffdfac,3.4);key.position.set(-3,5,6);scene.add(key);const rim=new T.DirectionalLight(0x88dce0,2);rim.position.set(4,2,-3);scene.add(rim);
 const camera=new T.OrthographicCamera(-2,2,2,-2,.01,50);camera.position.set(0,size.y*.12,8);camera.lookAt(0,0,0);
 let disposed=false;
 return {model,pivot,scene,camera,size,resources:{geometries,materials},dispose(){if(disposed)return;disposed=true;for(const g of geometries.values())g.dispose();for(const m of materials.values())m.dispose();scene.clear();geometries.clear();materials.clear();}};
}

export function intersectPreviewRects(a,b){const left=Math.max(a.left,b.left),top=Math.max(a.top,b.top),right=Math.min(a.right,b.right),bottom=Math.min(a.bottom,b.bottom);return right>left&&bottom>top?{left,top,right,bottom,width:right-left,height:bottom-top}:null;}
function descriptor(el){return {role:el.dataset.modelRole,enemy:el.dataset.modelEnemy==='true',kit:el.dataset.modelKit||'standard',boss:el.dataset.modelBoss||null,captain:el.dataset.modelCaptain||'rally'};}
function clipRect(el,root,window){let rect=intersectPreviewRects(el.getBoundingClientRect(),{left:0,top:0,right:window.innerWidth,bottom:window.innerHeight});for(let p=el.parentElement;rect&&p;p=p.parentElement){const style=window.getComputedStyle(p);if(style.visibility==='hidden'||style.display==='none')return null;if(/auto|scroll|hidden|clip/.test(`${style.overflowX} ${style.overflowY}`)){rect=intersectPreviewRects(rect,p.getBoundingClientRect());}if(p===root)break;}
 // Sticky headings paint above scrolled cards; they are not part of overflow clipping.
 for(const header of root.querySelectorAll('.panel-head,.screen-header')){const style=window.getComputedStyle(header),h=header.getBoundingClientRect();if(rect&&(style.position==='sticky'||style.position==='fixed')&&rect.left<h.right&&rect.right>h.left&&rect.top<h.bottom&&rect.bottom>h.top)rect=intersectPreviewRects(rect,{left:rect.left,right:rect.right,top:h.bottom,bottom:rect.bottom});}
 return rect;
}

/** A single WebGL context shared by every visible catalogue model. */
export class ModelPreview{
 constructor({document=globalThis.document,window=globalThis.window,rendererFactory=options=>new T.WebGLRenderer(options)}={}){this.document=document;this.window=window;this.rendererFactory=rendererFactory;this.entries=[];this.models=new Map();this.renderer=null;this.canvas=null;this.root=null;this.disposed=false;this.failed=false;this.lost=false;this.lastFrame=-Infinity;this.drag=null;this.listeners=[];}
 init(){if(this.renderer||this.failed||this.disposed)return;try{const canvas=this.document.createElement('canvas');canvas.className='model-preview-canvas';canvas.setAttribute('aria-hidden','true');Object.assign(canvas.style,{position:'fixed',left:'0',top:'0',width:'100vw',height:'100vh',pointerEvents:'none',zIndex:'2'});const renderer=this.rendererFactory({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(this.window.devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.autoClear=false;this.canvas=canvas;this.renderer=renderer;this.contextLost=e=>{e.preventDefault();this.lost=true;this.fallback(true);};this.contextRestored=()=>{this.lost=false;this.lastFrame=-Infinity;};canvas.addEventListener('webglcontextlost',this.contextLost);canvas.addEventListener('webglcontextrestored',this.contextRestored);}catch{this.failed=true;this.fallback(true);}}
 fallback(unavailable){for(const e of this.entries)e.el.dataset.modelState=unavailable?'unavailable':'ready';if(this.canvas)this.canvas.style.display=unavailable?'none':'';}
 endDrag(){const drag=this.drag;this.drag=null;if(drag?.entry.el.hasPointerCapture?.(drag.id))drag.entry.el.releasePointerCapture(drag.id);}
 sync(root){if(this.disposed)return;this.endDrag();for(const [el,type,fn]of this.listeners)el.removeEventListener(type,fn);this.listeners=[];this.root=root;const previous=new Map(this.entries.map(e=>[e.el,e]));this.entries=[...root.querySelectorAll('[data-model-role]')].map(el=>{const desc=descriptor(el),key=JSON.stringify(desc);return {el,key,desc,angle:previous.get(el)?.angle??-.35};});const keys=new Set(this.entries.map(e=>e.key));for(const [key,model]of this.models)if(!keys.has(key)){model.dispose();this.models.delete(key);}
  if(!this.entries.length){if(this.canvas)this.canvas.style.display='none';return;}
  this.init();if(this.canvas&&this.canvas.parentElement!==root)root.append(this.canvas);this.fallback(this.failed||this.lost);
  for(const e of this.entries){e.el.style.touchAction='pan-y pinch-zoom';const bind=(type,fn)=>{e.el.addEventListener(type,fn);this.listeners.push([e.el,type,fn]);};
   bind('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home'].includes(event.key))return;event.preventDefault();event.stopPropagation();e.angle=event.key==='Home'?-.35:e.angle+(event.key==='ArrowLeft'?-.25:.25);this.lastFrame=-Infinity;});
   bind('pointerdown',event=>{if(this.drag||event.isPrimary===false||event.button!==0)return;const rotating=event.pointerType==='mouse';this.drag={entry:e,x:event.clientX,y:event.clientY,id:event.pointerId,rotating};if(rotating){event.preventDefault();event.stopPropagation();e.el.focus({preventScroll:true});e.el.setPointerCapture?.(event.pointerId);}});
   bind('pointermove',event=>{const drag=this.drag;if(drag?.entry!==e||drag.id!==event.pointerId)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    // Leave vertical gestures to the scroll container, including browser cancellation.
    if(!drag.rotating){if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;if(Math.abs(dy)>=Math.abs(dx)){this.endDrag();return;}drag.rotating=true;e.el.focus({preventScroll:true});e.el.setPointerCapture?.(event.pointerId);}
    event.preventDefault();event.stopPropagation();e.angle+=dx*.012;drag.x=event.clientX;this.lastFrame=-Infinity;
   });
   const end=event=>{if(this.drag?.entry===e&&this.drag.id===event.pointerId)this.endDrag();};bind('pointerup',end);bind('pointercancel',end);bind('lostpointercapture',end);
  }this.lastFrame=-Infinity;
 }
 render(now=0,reduced=false){if(this.disposed||!this.renderer||this.failed||this.lost||!this.entries.length||this.document.hidden)return 0;if(now-this.lastFrame<33)return this.visibleCount||0;this.lastFrame=now;const w=this.window.innerWidth,h=this.window.innerHeight;if(this.width!==w||this.height!==h){this.renderer.setSize(w,h,false);this.width=w;this.height=h;}
  this.renderer.setScissorTest(false);this.renderer.clear(true,true,true);let count=0;this.canvas.style.display='';
  for(const entry of this.entries){if(!entry.el.isConnected)continue;const rect=entry.el.getBoundingClientRect(),clip=clipRect(entry.el,this.root,this.window);if(!clip||rect.width<2||rect.height<2)continue;let view=this.models.get(entry.key);if(!view){try{view=createPreviewModel(entry.desc);this.models.set(entry.key,view);}catch{entry.el.dataset.modelState='unavailable';continue;}}
   const aspect=rect.width/rect.height,radius=Math.hypot(view.size.x,view.size.z)/2,half=Math.max(view.size.y*.61,radius/aspect*1.13);Object.assign(view.camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});view.camera.updateProjectionMatrix();view.pivot.rotation.y=entry.angle+(reduced?0:Math.sin(now*.00035)*.11);for(const rotor of view.model.rotors)rotor.rotation.y=reduced?0:now*.002;
   this.renderer.setViewport(rect.left,h-rect.bottom,rect.width,rect.height);this.renderer.setScissor(clip.left,h-clip.bottom,clip.width,clip.height);this.renderer.setScissorTest(true);this.renderer.clearDepth();this.renderer.render(view.scene,view.camera);entry.el.dataset.modelState='ready';count++;
  }this.renderer.setScissorTest(false);this.visibleCount=count;return count;
 }
 dispose(){if(this.disposed)return;this.endDrag();this.disposed=true;for(const [el,type,fn]of this.listeners)el.removeEventListener(type,fn);this.listeners=[];for(const model of this.models.values())model.dispose();this.models.clear();if(this.canvas){this.canvas.removeEventListener('webglcontextlost',this.contextLost);this.canvas.removeEventListener('webglcontextrestored',this.contextRestored);this.canvas.remove();}this.renderer?.dispose();this.renderer?.forceContextLoss();this.entries=[];this.renderer=null;}
}
