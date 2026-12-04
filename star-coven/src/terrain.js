// Walkable floor traced against the four 1400 × 960 painted backgrounds.
// Convex boundaries also keep dash, knockback and enemy spawns off the scenery.
export const FLOORS = [
 [[330,145],[1070,145],[1245,250],[1290,590],[1120,740],[980,875],[410,875],[245,800],[110,640],[110,290]],
 [[325,150],[1080,150],[1230,255],[1270,590],[1090,780],[850,845],[480,840],[265,745],[125,570],[160,320]],
 [[290,155],[1110,155],[1255,280],[1255,720],[1090,815],[320,815],[150,700],[150,280]],
 [[320,150],[1070,150],[1265,280],[1265,690],[1080,810],[910,875],[420,875],[195,735],[120,550],[150,300]]
];
export function constrainToFloor(body, chapter) {
 const polygon=FLOORS[chapter]||FLOORS[0], radius=body.r||12;
 // Repeating handles a circle touching two edges at a corner.
 for(let pass=0;pass<4;pass++) for(let i=0;i<polygon.length;i++) {
  const a=polygon[i],b=polygon[(i+1)%polygon.length],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  const nx=-dy/length,ny=dx/length,d=(body.x-a[0])*nx+(body.y-a[1])*ny;
  if(d<radius){body.x+=nx*(radius-d);body.y+=ny*(radius-d);}
 }
 return body;
}
export function insideFloor(body,chapter){const p=FLOORS[chapter]||FLOORS[0];return p.every((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1];return ((body.x-a[0])*-dy+(body.y-a[1])*dx)/Math.hypot(dx,dy)>=(body.r||12)-.01;});}
