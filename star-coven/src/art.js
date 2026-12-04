import {FAMILIARS,HEROES,ENEMIES,BOSSES} from './data.js';
export const SHEETS=['familiars-a','familiars-b','familiars-c','heroes','enemies-a','enemies-b','enemies-c','bosses'];
export class Art {
 constructor(){this.frames={};this.images={};this.portraits={};this.metrics={};}
 async load(){
  await Promise.all([...SHEETS,'world-court','world-tide','world-forge','world-vault','relics','relic-items','effects','ground-effects'].map(async name=>{
   const img=new Image();img.src=`./assets/${name}.png`;await img.decode();this.images[name]=img;
   if(SHEETS.includes(name)||name==='effects'||name==='ground-effects')this.slice(name,img,6,4);else if(name==='relics'||name==='relic-items')this.slice(name,img,4,4);
  }));
  for(const f of [...FAMILIARS,...ENEMIES,...BOSSES])this.portraits[f.id]=this.frames[f.sheet][f.row][0].toDataURL();
  for(const h of HEROES)this.portraits[h.id]=this.frames.heroes[h.row][0].toDataURL();
  for(let i=0;i<16;i++)this.portraits['relic'+i]=this.frames['relic-items'][Math.floor(i/4)][i%4].toDataURL();
 }
 slice(name,img,cols,rows){
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const id=ctx.getImageData(0,0,c.width,c.height),p=id.data;let clear=0,solid=0;
  // Chroma-key is a runtime import setting; original generated files remain intact.
  for(let i=0;i<p.length;i+=4){const excess=Math.min(p[i],p[i+2])-p[i+1];if(excess>65&&p[i]>120&&p[i+2]>120){p[i+3]=0;clear++;}else{if(excess>25){p[i]=Math.min(p[i],p[i+1]+35);p[i+2]=Math.min(p[i+2],p[i+1]+55);}p[i+3]=255;solid++;}}
  if(clear<100)throw Error(`Sprite background is not ready: ${name}`);ctx.putImageData(id,0,0);
  const cw=Math.floor(c.width/cols),ch=Math.floor(c.height/rows);this.frames[name]=[];const bounds=[];
  for(let row=0;row<rows;row++){
   let left=cw,right=0,top=ch,bottom=0;
   for(let col=0;col<cols;col++)for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){if(p[((row*ch+y)*c.width+col*cw+x)*4+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}}
   if(right<=left||bottom<=top)throw Error(`Empty sprite row: ${name}/${row}`);
   this.frames[name][row]=[];bounds.push({left,right,top,bottom});
   for(let col=0;col<cols;col++){const f=document.createElement('canvas');f.width=right-left+1;f.height=bottom-top+1;f.getContext('2d').drawImage(c,col*cw+left,row*ch+top,f.width,f.height,0,0,f.width,f.height);this.frames[name][row].push(f);}
  }
  this.metrics[name]={clear,solid,width:c.width,height:c.height,bounds};
 }
 sprite(ctx,sheet,row,frame,x,y,height,face=1,alpha=1){const f=this.frames[sheet]?.[row]?.[frame];if(!f)return;const w=height*f.width/f.height;ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.globalAlpha=alpha;ctx.drawImage(f,-w/2,-height,w,height);ctx.restore();}
}
