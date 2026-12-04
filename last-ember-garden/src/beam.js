// World-space geometry is shared by the damage query and the emitted visual.
export const OWL_BEAM_RANGE=520;
export const OWL_BEAM_WIDTH=38;
export function owlBeam(source,target,level){
 const dx=target.x-source.x,dy=target.y-source.y,distance=Math.hypot(dx,dy);
 const ux=distance>0?dx/distance:(source.face===-1?-1:1),uy=distance>0?dy/distance:0;
 const piercing=level>=3,length=piercing?OWL_BEAM_RANGE:distance;
 return {x:source.x,y:source.y,toX:source.x+ux*length,toY:source.y+uy*length,width:piercing?OWL_BEAM_WIDTH:20,piercing};
}
export function beamHits(beam,target){
 const dx=beam.toX-beam.x,dy=beam.toY-beam.y,length=Math.hypot(dx,dy);
 if(!length)return false;
 const along=((target.x-beam.x)*dx+(target.y-beam.y)*dy)/length;
 // A creature behind the caster is never hit, even if its radius overlaps.
 if(along<=0)return false;
 const across=Math.abs((target.x-beam.x)*dy-(target.y-beam.y)*dx)/length;
 const gapAlong=Math.max(0,along-length),gapAcross=Math.max(0,across-beam.width/2);
 return Math.hypot(gapAlong,gapAcross)<=Math.max(0,target.r||0);
}
