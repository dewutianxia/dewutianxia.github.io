/* Independently locate isolated columns on flat, light-background reports.
   The second pass only assists review. It never replaces the original transcription. */
function runs(counts,maxGap){
 const out=[]
 let first=-1,last=-1
 for(let i=0;i<counts.length;i++)if(counts[i]>0){
   if(first!==-1&&i>last+maxGap+1){out.push([first,last+1]);first=-1}
   if(first===-1)first=i
   last=i
 }
 if(first!==-1)out.push([first,last+1])
 return out
}
export function numericView(image,expected){
 const w=image.width,h=image.height
 const data=image.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data
 const ink=new Uint8Array(w*h),counts=new Uint32Array(h)
 for(let i=0;i<ink.length;i++){
   const p=i*4
   if(data[p]+data[p+1]+data[p+2]<390){ink[i]=1;counts[Math.floor(i/w)]++}
 }
 const rows=runs(counts,2).filter(([a,b])=>b-a>9&&b-a<180)
 if(rows.length!==expected||!rows.length||rows.length>55)return null
 const cutouts=[]
 for(const [y0,y1] of rows){
   const cols=new Uint32Array(w)
   for(let y=y0;y<y1;y++)for(let x=0;x<w;x++)cols[x]+=ink[y*w+x]
   const pieces=runs(cols,Math.max(6,Math.round((y1-y0)*.42)))
   if(pieces.length<2||pieces.length>16)return null
   const [a,b]=pieces[1]
   if((b-a)>10*(y1-y0))return null
   cutouts.push([a,y0,b-a,y1-y0])
 }
 const out=document.createElement('canvas')
 out.width=390;out.height=64*cutouts.length
 const g=out.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,out.width,out.height)
 g.imageSmoothingQuality='high'
 cutouts.forEach(([x,y,dx,dy],i)=>{
   g.drawImage(image,x,y,dx,dy,18,i*64+11,Math.round(38*dx/dy),38)
 })
 return out
}
