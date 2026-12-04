// The keyboard indicator follows input intent, including focus moved by modal navigation.
// Native form controls retain their built-in keyboard and accessibility semantics.
export function installInputMode(root=document.documentElement){
 root.dataset.inputMode='pointer';
 document.addEventListener('keydown',e=>{if(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' ','Escape','Home','End'].includes(e.key))root.dataset.inputMode='keyboard';},true);
 document.addEventListener('pointerdown',()=>{root.dataset.inputMode='pointer';},true);
 // Compatibility mouse events can arrive without pointerdown after touch input.
 document.addEventListener('mousedown',()=>{root.dataset.inputMode='pointer';},true);
 document.addEventListener('touchstart',()=>{root.dataset.inputMode='pointer';},{capture:true,passive:true});
 document.addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>3)root.dataset.inputMode='pointer';},{capture:true,passive:true});
 document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&(Math.abs(e.movementX)+Math.abs(e.movementY)>3))root.dataset.inputMode='pointer';},{capture:true,passive:true});
}
