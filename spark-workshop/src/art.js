export const art={};
export async function loadArt(){
 await Promise.all(['wood','launcher','receiver'].map(async name=>{const img=new Image();img.src=new URL('../assets/art/'+name+'.png',import.meta.url);await img.decode();if(!img.naturalWidth)throw Error('Empty '+name);art[name]=img;}));
}
export const crops={wood:[535,80,185,1095],launcher:[12,104,1753,555],receiver:[51,220,1152,797]};
export function sprite(ctx,name,x,y,w,h){ctx.drawImage(art[name],...crops[name],x,y,w,h);}
