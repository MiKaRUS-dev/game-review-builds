// One illustration vocabulary for the quilt, tray and sliding puzzles.
export const COATS=[['#e9aa62','#b76b3d','#ffe3b0'],['#eee0bc','#bd9e76','#fff5db'],['#9eb9c9','#607f94','#e4edf0'],['#d6a091','#875e55','#fbe1c5'],['#b8abc8','#7d6b91','#ece0ef'],['#acc5b3','#6e907e','#ecedcd'],['#be936c','#78593f','#f1d6ad'],['#85959b','#465962','#f2eee0']];
export function outline(cells){
 const set=new Set(cells.map(c=>c.join(','))),edges=new Map();
 for(const [x,y]of cells)for(const [dx,dy,a,b]of [[0,-1,[x,y],[x+1,y]],[1,0,[x+1,y],[x+1,y+1]],[0,1,[x+1,y+1],[x,y+1]],[-1,0,[x,y+1],[x,y]]])if(!set.has([x+dx,y+dy].join(',')))edges.set(a.join(','),b);
 const first=edges.keys().next().value,points=[];let key=first;do{points.push(key.split(',').map(Number));key=edges.get(key).join(',');}while(key!==first);
 const corners=points.filter((p,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];return (p[0]-a[0])*(b[1]-p[1])!==(p[1]-a[1])*(b[0]-p[0]);});
 const inset=corners.map((p,i)=>{const a=corners[(i+corners.length-1)%corners.length],b=corners[(i+1)%corners.length];return [p[0]*100-8*(Math.sign(p[1]-a[1])+Math.sign(b[1]-p[1])),p[1]*100+8*(Math.sign(p[0]-a[0])+Math.sign(b[0]-p[0]))];});
 const near=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),r=Math.min(31,d/2.3);return [p[0]+(q[0]-p[0])*r/d,p[1]+(q[1]-p[1])*r/d];};
 return inset.map((p,i)=>`${i?'L':'M'}${near(p,inset[(i+inset.length-1)%inset.length])} Q${p} ${near(p,inset[(i+1)%inset.length])}`).join(' ')+' Z';
}
export function catSvg(cells,id){
 const [coat,shade,cream]=COATS[id%8],w=Math.max(...cells.map(c=>c[0]))+1,h=Math.max(...cells.map(c=>c[1]))+1,path=outline(cells),[hx,hy]=cells[0].map(n=>n*100);
 const ellipse=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
 let marks='';
 for(const [i,[x,y]]of cells.entries()){if(!i)continue;const cx=x*100+50,cy=y*100+50;
  if(i===1&&cells.length>2)marks+=ellipse(cx,cy+8,22,27,cream);
  marks+=`<path d="M${cx-24} ${cy-28}q8 13 18 14m0-17q7 10 17 11" fill="none" stroke="${shade}" stroke-width="7" stroke-linecap="round"/>`;
 }
 const [tx,ty]=cells.at(-1).map(n=>n*100);
 marks+=`<path d="M${tx+26} ${ty+69}q-14-38 14-40q30-1 25 25q-2 13-14 9" fill="none" stroke="${shade}" stroke-width="13" stroke-linecap="round"/><path d="M${tx+26} ${ty+69}q-14-38 14-40q30-1 25 25" fill="none" stroke="${coat}" stroke-width="7" stroke-linecap="round"/>`;
 // Ears, cheek patches and paws stay inside the occupied head cell.
 marks+=`<path d="M${hx+18} ${hy+43}L${hx+20} ${hy+14}Q${hx+22} ${hy+10} ${hx+40} ${hy+29}M${hx+60} ${hy+29}Q${hx+79} ${hy+10} ${hx+80} ${hy+14}L${hx+83} ${hy+44}" fill="${shade}" stroke="${shade}" stroke-width="4" stroke-linejoin="round"/><path d="M${hx+24} ${hy+22}L${hx+27} ${hy+38}L${hx+35} ${hy+30}M${hx+76} ${hy+22}L${hx+73} ${hy+38}L${hx+65} ${hy+30}" fill="#dca5a0"/>`;
 marks+=ellipse(hx+50,hy+49,33,26,coat)+ellipse(hx+39,hy+57,15,11,cream)+ellipse(hx+61,hy+57,15,11,cream);
 marks+=`<path d="M${hx+29} ${hy+46}q7-7 14 0M${hx+57} ${hy+46}q7-7 14 0M${hx+50} ${hy+58}v5m0 0q-5 5-9 0m9 0q5 5 9 0" fill="none" stroke="#3c4547" stroke-width="3" stroke-linecap="round"/><path d="M${hx+45} ${hy+54}Q${hx+50} ${hy+51} ${hx+55} ${hy+54}L${hx+50} ${hy+59}Z" fill="#aa6a66"/><path d="M${hx+30} ${hy+55}l-14-3m14 9l-14 3m54-9l14-3m-14 9l14 3" stroke="${shade}" stroke-width="2" stroke-linecap="round"/>`;
 marks+=ellipse(hx+32,hy+80,13,8,cream)+ellipse(hx+65,hy+80,13,8,cream);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w*100} ${h*100}" width="${w*100}" height="${h*100}"><path d="${path}" fill="${coat}" stroke="${shade}" stroke-width="3"/><path d="${path}" fill="none" stroke="${cream}" stroke-width="2"/>${marks}</svg>`;
}
export const catUrl=(cells,id)=>'data:image/svg+xml,'+encodeURIComponent(catSvg(cells,id));
