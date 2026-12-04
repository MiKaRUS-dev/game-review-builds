// Original encounter curves. Primary-client research establishes the distinction
// between composition, spawn cadence and population caps, not these values.
export function experienceForLevel(level){return 28+10*Math.max(0,level-1);}
export function encounterWave(chapter,time,boss=false){
 const phase=Math.min(4,Math.floor(time/18));
 const intervals=[1.55,1.25,1.8,1.1,1.45];
 return {interval:boss?2.8:Math.max(.65,intervals[phase]-chapter*.16),cap:boss?14:26+chapter*12};
}
export function openingComposition(time){return time<25?['jackal','jackal','wisp']:time<45?['jackal','wisp','scorpion']:['jackal','sentinel','scorpion','wisp'];}
