// Independently written from behavioral observations of the user's Terraria client.
// No Terraria source is included. See evidence/research/PRIMARY-REFERENCES.md.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function selectCompanionTarget({companion,owner,enemies,range,preferredId=null,previousId=null,visible=()=>true,mode='nearest'}){
 const ranked=enemies.filter(e=>e.hp>0&&e.spawn<=0).map(e=>{
  const nearCompanion=visible(companion,e)?distance(companion,e):Infinity;
  const nearOwner=visible(owner,e)?distance(owner,e):Infinity;
  return {e,d:Math.min(nearCompanion,nearOwner)};
 }).filter(x=>x.d<=range);
 const preferred=ranked.find(x=>x.e.id===preferredId);if(preferred)return preferred.e;
 const previous=ranked.find(x=>x.e.id===previousId);if(previous)return previous.e;
 ranked.sort((a,b)=>mode==='focus'?b.e.maxHp-a.e.maxHp||a.d-b.d:mode==='execute'?a.e.hp/a.e.maxHp-b.e.hp/b.e.maxHp||a.d-b.d:a.d-b.d);
 return ranked[0]?.e??null;
}
// VS's existing-weapon preference motivates one guaranteed development slot.
// Ours is deterministic, finite, unique by creature; it does not reproduce its RNG.
export function developmentOffers(pool,draw,count=3){
 const favored=pool.filter(o=>o.kind==='familiar'||o.kind==='evolve');
 const first=favored.length?favored[Math.min(favored.length-1,Math.floor(draw()*favored.length))]:null;
 const result=first?[first]:[],remaining=pool.filter(o=>!first||o.id!==first.id||o.kind!==first.kind);
 while(result.length<count&&remaining.length){
  const i=Math.min(remaining.length-1,Math.floor(draw()*remaining.length));const offer=remaining.splice(i,1)[0];
  result.push(offer);
  for(let j=remaining.length-1;j>=0;j--)if(remaining[j].kind===offer.kind&&remaining[j].id===offer.id)remaining.splice(j,1);
 }
 return result;
}
// Brotato's prior-shop exclusions motivate fresh draft choices. Our finite
// selection keeps one development option and uses old cards only as fallback.
export const offerKey=o=>`${o.kind}:${o.id}`;
export function refreshedOffers(pool,previous,draw,development=false,count=3){
 const seen=new Set(previous.map(offerKey)),fresh=pool.filter(o=>!seen.has(offerKey(o)));
 if(!fresh.length)return null;
 const result=[],remaining=[...pool];
 const take=choices=>{const pick=choices[Math.min(choices.length-1,Math.floor(draw()*choices.length))];result.push(pick);for(let i=remaining.length-1;i>=0;i--)if(offerKey(remaining[i])===offerKey(pick))remaining.splice(i,1);};
 if(development){const favored=remaining.filter(o=>o.kind==='familiar'||o.kind==='evolve'),newFavored=favored.filter(o=>!seen.has(offerKey(o)));if(favored.length)take(newFavored.length?newFavored:favored);}
 while(result.length<count&&remaining.length){const unseen=remaining.filter(o=>!seen.has(offerKey(o)));take(unseen.length?unseen:remaining);}
 return result;
}
