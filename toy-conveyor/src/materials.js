// Contact-aligned supplemental sprites. Each asset keeps its own aspect ratio.
export function prepareMaterials(image){
 const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
 const pixels=c.getImageData(0,0,image.width,image.height).data,crops=[];
 for(let row=0;row<3;row++){crops[row]=[];for(let col=0;col<3;col++){
  const x0=Math.round(col*image.width/3)+3,x1=Math.round((col+1)*image.width/3)-3,y0=Math.round(row*image.height/3)+3,y1=Math.round((row+1)*image.height/3)-3;
  let left=x1,right=x0,top=y1,bottom=y0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(pixels[(y*image.width+x)*4+3]>70){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  crops[row][col]=[left,top,right-left+1,bottom-top+1];
 }}return {image,crops};
}
export function materialSprite(c,materials,kind,row,x,foot,size){
 const [sx,sy,sw,sh]=materials.crops[row][kind],scale=size/Math.max(sw,sh);
 c.drawImage(materials.image,sx,sy,sw,sh,x-sw*scale/2,foot-sh*scale,sw*scale,sh*scale);
}
