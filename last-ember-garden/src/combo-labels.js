export const COMBO_LABEL_LIMIT=3;
export const COMBO_LABEL_LIFETIME=1.4;
const gap=8;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

export class ComboLabels{
 constructor(){this.active=[];this.nextId=0;}
 add(event){
  if(event.type!=='combo'||!event.text||!Number.isFinite(event.x)||!Number.isFinite(event.y))return;
  const existing=this.active.find(label=>label.text===event.text);
  if(existing){existing.count=Math.min(1000,existing.count+1);return;}
  if(this.active.length>=COMBO_LABEL_LIMIT)return;
  this.active.push({id:this.nextId++,text:event.text,x:event.x,y:event.y-55,count:1,life:COMBO_LABEL_LIFETIME});
 }
 advance(dt,paused=false){
  if(paused||!Number.isFinite(dt)||dt<=0)return;
  for(const label of this.active)label.life-=dt;
  this.active=this.active.filter(label=>label.life>0);
 }
 clear(){this.active=[];}
 layout(bounds,measure,project=label=>label,obstacles=[]){
  const placed=[],occupied=[...obstacles];
  for(const label of this.active){
   const text=label.text+(label.count>1?` \u00d7${label.count>=1000?'999+':label.count}`:'');
   const {width,height}=measure(text,label.id,bounds.width);
   if(!(width>0&&height>0)||width>bounds.width||height>bounds.height)continue;
   const anchor=project(label),x=clamp(anchor.x-width/2,bounds.x,bounds.x+bounds.width-width);
   const preferred=clamp(anchor.y-height/2,bounds.y,bounds.y+bounds.height-height);
   const candidates=[preferred,bounds.y,bounds.y+bounds.height-height];
   for(const other of occupied)candidates.push(other.y-height-gap,other.y+other.height+gap);
   const y=candidates.filter(y=>y>=bounds.y&&y+height<=bounds.y+bounds.height)
    .sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred))
    .find(y=>occupied.every(other=>x+width+gap<=other.x||other.x+other.width+gap<=x||y+height+gap<=other.y||other.y+other.height+gap<=y));
   if(y!==undefined){const row={id:label.id,text,x,y,width,height,alpha:Math.min(1,label.life/.3)};placed.push(row);occupied.push(row);}
  }
  return placed;
 }
}
