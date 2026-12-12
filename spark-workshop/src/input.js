// One shared mapping for mouse, touch and the visible handle. Board coordinates
// remain invariant when the canvas changes CSS size.
export const AIM_SCALE=12;
export function aimFromPoint(origin,x,y,previousAngle=48){
 const dx=x-origin[0],dy=origin[1]-y,distance=Math.hypot(dx,dy);
 return {angle:distance<8?previousAngle:Math.round(Math.max(5,Math.min(165,Math.atan2(dy,dx)*180/Math.PI))),power:Math.max(5,Math.min(18,Math.round(distance/AIM_SCALE*4)/4))};
}
export function aimHandle(origin,angle,power){const a=angle*Math.PI/180;return {x:origin[0]+Math.cos(a)*power*AIM_SCALE,y:origin[1]-Math.sin(a)*power*AIM_SCALE};}
