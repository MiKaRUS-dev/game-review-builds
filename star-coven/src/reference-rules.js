/* Adapted from VOID SURVIVORS, Amrendra Gupta, MIT. Full notice: assets/VOID-LICENSE.txt.
 * Upstream 1e53cf9280ac073eddb1b7ab4da104c13d6c2952, script.js 460–490, 618–624,
 * 704–719, 761–765. See REA evidence and independent executable comparisons. */
export function nearest(origin, targets, range=Infinity) {
  let target=null, minDist=Infinity;
  for(const e of targets){
    const d=Math.hypot(origin.x-e.x,origin.y-e.y);
    if(d<minDist){minDist=d;target=e;}
  }
  return minDist>range?null:target;
}
export function spawnInterval(wave){return Math.max(.4,2-wave*.15);}
export function waveFactor(wave){return 1+(wave-1)*.35;}
export function referenceEnemyType(wave,roll){
  if(wave>=6&&roll<.04)return 'boss';
  if(wave>=3&&roll<.18)return 'elite';
  if(roll<.35)return 'scout';
  return 'fighter';
}
// A ready attack waits for a target; no resetting on an empty battlefield.
export function attackClock(elapsed,dt,attacksPerSecond,hasTarget){
  const next=elapsed+dt;
  return next>=1/attacksPerSecond&&hasTarget?{elapsed:0,fire:true}:{elapsed:next,fire:false};
}
export function levelThreshold(previous){return Math.round(previous*1.4);}
