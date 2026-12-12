const preference=matchMedia('(prefers-reduced-motion: reduce)');
const active=new WeakMap();
export function motion(element,keyframes,duration=180){
 if(!element||preference.matches||!element.animate)return;active.get(element)?.cancel();
 const animation=element.animate(keyframes,{duration,easing:'cubic-bezier(.2,.7,.25,1)'});active.set(element,animation);
 animation.onfinish=()=>{if(active.get(element)===animation)active.delete(element);};
}
export function positions(root){return new Map([...root.querySelectorAll('.walk-cat')].map(e=>[e.dataset.cat,e.getBoundingClientRect()]));}
export function slideMotion(root,before){const changed=[];for(const e of root.querySelectorAll('.walk-cat')){const old=before.get(e.dataset.cat);if(!old)continue;const now=e.getBoundingClientRect(),x=old.x-now.x,y=old.y-now.y;if(Math.abs(x)+Math.abs(y)>1)changed.push({e,x,y});}if(changed.length===1){const {e,x,y}=changed[0];motion(e,[{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],210);}}
