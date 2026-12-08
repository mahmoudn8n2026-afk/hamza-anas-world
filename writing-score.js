// Distances are measured in a 100 × 100 handwriting coordinate space.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function resample(stroke,step=2){
 if(!stroke.length)return [];
 const out=[stroke[0]];
 for(let i=1;i<stroke.length;i++){
  const a=stroke[i-1],b=stroke[i],segments=Math.max(1,Math.ceil(distance(a,b)/step));
  for(let j=1;j<=segments;j++)out.push({x:a.x+(b.x-a.x)*j/segments,y:a.y+(b.y-a.y)*j/segments});
 }
 return out;
}
export function scoreWriting(model,attempt){
 const actual=attempt.filter(s=>s.length).map(s=>resample(s)),ink=actual.flat(),goal=model.flat();
 if(!ink.length||!goal.length)return {coverage:0,precision:0,flow:0,stars:0};
 const close=(p,pts,r=8)=>pts.some(q=>distance(p,q)<=r);
 const coverage=model.reduce((n,stroke)=>n+stroke.filter(p=>close(p,ink)).length/stroke.length,0)/model.length;
 const precision=ink.filter(p=>close(p,goal)).length/ink.length;
 let aligned=0;
 model.forEach((s,i)=>{
  const a=actual[i];if(!a)return;
  // Compare sequence quartiles as well as endpoints for closed loops.
  for(const f of [0,.25,.5,.75,1]){
   const p=s[Math.round((s.length-1)*f)],q=a[Math.round((a.length-1)*f)];
   if(distance(p,q)<18)aligned+=.2;
  }
 });
 const flow=Math.min(1,aligned/Math.max(model.length,actual.length));
 const stars=coverage>.81&&precision>.72&&flow>.64?3:coverage>.60&&precision>.60?2:1;
 return {coverage,precision,flow,stars};
}
