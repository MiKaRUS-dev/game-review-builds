// Original generated collectible illustrations; see ASSETS.md for source and exact prompts.
import {atlasArt,seal} from './ui-art.js';
const SHEETS=Object.freeze([Object.freeze(["secondwind","compass","shrapnel","ember","echo","medkit","ward","precision","overdrive","capacitor","ice","thorns"]),Object.freeze(["scope","catalyst","salvage","spring","siphon","battery","plating","powder","signal","magnet","fuse","heart"])]);
export const ITEM_ART_IDS=Object.freeze(SHEETS.flat());
export function itemArt(id,className='') {
 if(!ITEM_ART_IDS.includes(id))return seal('compass',className);
 const sheet=SHEETS[1].includes(id)?1:0;
 const found=SHEETS[sheet].indexOf(id),index=found<0?SHEETS[0].indexOf('compass'):found;
 return atlasArt(sheet?'relics-b.png':'relics-a.png',index,4,3,'item-art generated-art '+className);
}
