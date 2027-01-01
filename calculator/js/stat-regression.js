/* REA-048: independent weighted STAT regression models; no firmware or eval. */
(function(g){'use strict';
const TYPES=Object.freeze([['1VAR','1-VAR'],['LIN','A+BX'],['QUAD','_+CX2'],['LOG','ln X'],['EXP','e^X'],['ABEXP','A*B^X'],['POWER','A*X^B'],['INV','1/X']].map(([id,label],i)=>Object.freeze({id,label,paired:i>0})));
const fail=(reason='Math ERROR')=>{throw Error(reason)};
const finite=v=>{if(!Number.isFinite(v)||Math.abs(v)>9.999999999e99)fail();return v};
function observations(t){
 if(!t||!Array.isArray(t.rows))fail('Argument ERROR');
 let n=0;const rows=[];
 for(const r of t.rows){
  if(r.X===null){if(t.paired&&r.Y!==null)fail('Argument ERROR');continue}
  if(!Number.isFinite(r.X)||t.paired&&!Number.isFinite(r.Y))fail('Argument ERROR');
  const w=t.frequency?r.FREQ:1;
  if(!Number.isInteger(w)||w<0||w>100000)fail('Argument ERROR');
  if(!w)continue;n+=w; // Aggregate weight does not allocate additional rows.
  rows.push({x:finite(r.X),y:t.paired?finite(r.Y):0,w});
 }
 if(!n)fail('Argument ERROR');
 return {rows,n};
}
// REA-106: a 1-VAR standard deviation can be representable even when
// ΣX² and Σ(X-mean)² exceed the calculator's displayable number range.
// Use scaled, weighted residuals to compute σ without squaring huge X.
// Keep aggregate sums as raw numbers: REG.format() enforces range if a
// user explicitly requests an unavailable Sum X / Sum X2 value.
// REA-115: Neumaier compensated summation retains small terms added
// between large positive/negative terms. Unlike ordinary addition it is
// much less sensitive to the order of valid STAT observations.
function compensatedSum(rows,term){
 let sum=0,correction=0;
 for(const r of rows){
  const value=r.w*term(r);
  const next=sum+value;
  if(Math.abs(sum)>=Math.abs(value))correction+=(sum-next)+value;
  else correction+=(value-next)+sum;
  sum=next;
 }
 return sum+correction;
}
function oneVarSummary(rows,n){
 const sumX=compensatedSum(rows,r=>r.x);
 const sumX2=compensatedSum(rows,r=>r.x*r.x);
 // Use folds; spreading a large STAT table into Math.max overflows
 // the JavaScript argument stack on some engines.
 // REA-113: derive variance in an anchor-relative coordinate system.
 // A rounded *reported* mean can lose a half-ULP offset (e.g. 1e16+1)
 // although the actual samples have a precisely representable difference.
 const anchor=rows[0].x;
 const span=rows.reduce((max,r)=>Math.max(max,Math.abs(r.x-anchor)),0);
 const offset=span===0?0:rows.reduce(
  (sum,r)=>sum+r.w*((r.x-anchor)/span),0)/n;
 const meanX=finite(sumX/n);
 const normalizedVariance=span===0?0:rows.reduce((sum,r)=>{
  const deviation=(r.x-anchor)/span-offset;
  return sum+r.w*deviation*deviation;
 },0)/n;
 const sdX=finite(span*Math.sqrt(Math.max(0,normalizedVariance)));
 // A sample σ can exceed the LCD range even when the population σ is
 // valid. Preserve it internally; parameter selection enforces the limit.
 const sampleSDX=n>1?sdX*Math.sqrt(n/(n-1)):null;
 return {n,sumX,sumX2,meanX,varianceX:sdX*sdX,sdX,sampleSDX,
  minX:rows.reduce((min,r)=>Math.min(min,r.x),Infinity),
  maxX:rows.reduce((max,r)=>Math.max(max,r.x),-Infinity)};
}
function summary(t){
 const {rows,n}=observations(t);
 if(!t.paired)return oneVarSummary(rows,n);
 // REA-107: paired STAT's Var and MinMax commands do not depend on
 // potentially unrepresentable Sum X² / Sum Y² / cross moments.
 // Delay range checks until an aggregate is actually selected.
 const xStats=oneVarSummary(rows,n);
 const yStats=oneVarSummary(rows.map(r=>({x:r.y,w:r.w})),n);
 const rawSum=fn=>compensatedSum(rows,fn);
 const out={
  n,sumX:xStats.sumX,sumX2:xStats.sumX2,
  meanX:xStats.meanX,varianceX:xStats.varianceX,
  sdX:xStats.sdX,sampleSDX:xStats.sampleSDX,
  minX:xStats.minX,maxX:xStats.maxX,
  sumY:yStats.sumX,sumY2:yStats.sumX2,
  meanY:yStats.meanX,varianceY:yStats.varianceX,
  sdY:yStats.sdX,sampleSDY:yStats.sampleSDX,
  minY:yStats.minX,maxY:yStats.maxX,
  sumXY:rawSum(r=>r.x*r.y),
  sumX3:rawSum(r=>r.x**3),
  sumX2Y:rawSum(r=>r.x*r.x*r.y),
  sumX4:rawSum(r=>r.x**4)
 };
 return out;
}
// REA-108: scale centered residuals before forming regression moments.
// Raw xx/yy/xy can overflow even when A, B and r are representable.
// REA-114: center in normalized anchor-relative coordinates. A rounded
// absolute mean can lose an offset at large magnitudes and bias slope/r.
function linear(rows){
 const n=rows.reduce((sum,r)=>sum+r.w,0);
 const anchorX=rows[0].x,anchorY=rows[0].y;
 const spanX=rows.reduce((v,r)=>Math.max(v,Math.abs(r.x-anchorX)),0);
 const spanY=rows.reduce((v,r)=>Math.max(v,Math.abs(r.y-anchorY)),0);
 if(!Number.isFinite(spanX)||spanX===0)fail();
 const normalized=(value,anchor,span)=>span===0?0:(value-anchor)/span;
 const offsetX=rows.reduce((sum,r)=>sum+r.w*normalized(r.x,anchorX,spanX),0)/n;
 const offsetY=spanY===0?0:rows.reduce(
  (sum,r)=>sum+r.w*normalized(r.y,anchorY,spanY),0)/n;
 let xx=0,yy=0,xy=0;
 for(const r of rows){
  const dx=normalized(r.x,anchorX,spanX)-offsetX;
  const dy=normalized(r.y,anchorY,spanY)-offsetY;
  xx+=r.w*dx*dx;
  yy+=r.w*dy*dy;
  xy+=r.w*dx*dy;
 }
 if(!Number.isFinite(xx)||xx<=0)fail();
 const B=finite(spanY===0?0:(xy/xx)*(spanY/spanX));
 const A=finite((anchorY-B*anchorX)+(offsetY*spanY-B*offsetX*spanX));
 const correlation=yy>0?Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))):null;
 return {A,B,correlation};
}
// Scale each column's stored decimal values to a common integer unit.
// Exact weighted moments prevent roundoff from inventing curvature or
// shifting a zero vertex. No tolerance is used to discard small coefficients.
function integerColumn(rows,key){
 let places=0;
 const parts=rows.map(row=>{
  const [digits,exponent='0']=String(row[key]).split('e');
  const fraction=(digits.split('.')[1]||'').length;
  const scale=fraction-Number(exponent);
  places=Math.max(places,scale);
  return {n:BigInt(digits.replace('.','')),scale};
 });
 return {unit:10n**BigInt(places),values:parts.map(p=>p.n*10n**BigInt(places-p.scale))};
}
function coefficient(n,d){
 if(n===0n)return 0;
 // Divide before conversion, retaining guard digits even if either
 // integer alone is too large to convert to a finite Number.
 const magnitude=n<0n?-n:n;
 const shift=Math.max(0,22+String(d).length-String(magnitude).length);
 const digits=magnitude*10n**BigInt(shift)/d;
 return finite(Number((n<0n?'-':'')+digits+'e-'+shift));
}
function quad(rows){
 const x=integerColumn(rows,'x'),y=integerColumn(rows,'y');
 let n=0n,s1=0n,s2=0n,s3=0n,s4=0n,t0=0n,t1=0n,t2=0n;
 for(let i=0;i<rows.length;i++){
  const u=x.values[i],v=y.values[i],w=BigInt(rows[i].w),uu=u*u;
  n+=w;s1+=w*u;s2+=w*uu;s3+=w*uu*u;s4+=w*uu*uu;
  t0+=w*v;t1+=w*u*v;t2+=w*uu*v;
 }
 // Eliminate the intercept from the weighted least-squares equations.
 // The remaining 2 by 2 system is singular for fewer than three distinct X.
 const xx=n*s2-s1*s1,xq=n*s3-s1*s2,qq=n*s4-s2*s2;
 const xy=n*t1-s1*t0,qy=n*t2-s2*t0;
 const det=xx*qq-xq*xq;
 if(det<=0n)fail();
 const b=xy*qq-qy*xq,c=qy*xx-xy*xq,a=t0*det-b*s1-c*s2;
 const denominator=det*y.unit;
 return {A:coefficient(a,n*denominator),B:coefficient(b*x.unit,denominator),
  C:coefficient(c*x.unit*x.unit,denominator),correlation:null};
}
function fit(t,type){
 if(!TYPES.some(x=>x.id===type)||type==='1VAR'||!t.paired)fail('Argument ERROR');
 const {rows}=observations(t);
 if(type==='QUAD')return {type,...quad(rows)};
 const mapped=rows.map(({x,y,w})=>{
  let u=x,v=y;
  if(type==='LOG'){if(x<=0)fail();u=Math.log(x)}
  if(type==='EXP'||type==='ABEXP'){if(y<=0)fail();v=Math.log(y)}
  if(type==='POWER'){if(x<=0||y<=0)fail();u=Math.log(x);v=Math.log(y)}
  if(type==='INV'){if(x===0)fail();u=1/x}
  return {x:finite(u),y:finite(v),w};
 });
 let {A,B,correlation}=linear(mapped);
 if(['EXP','ABEXP','POWER'].includes(type))A=finite(Math.exp(A));
 if(type==='ABEXP')B=finite(Math.exp(B));
 return {type,A,B,C:null,correlation};
}
// REA-116/117: double-double Horner evaluation of quadratic and linear predictions.
// TwoSum/TwoProduct retain cancellation terms discarded by plain A+B*x+C*x*x.
// REA-118: share compensated arithmetic with quadratic inversion.
const ddAdd=(a,b)=>{
  const s=a.hi+b.hi,part=s-a.hi;
  const error=(a.hi-(s-part))+(b.hi-part);
  const tail=error+a.lo+b.lo;
  const hi=s+tail;
  return {hi,lo:tail-(hi-s)};
 };
const ddProduct=(a,b)=>{
  const hi=a*b;
  const splitter=134217729;
  const ca=splitter*a,cb=splitter*b;
  const ah=ca-(ca-a),al=a-ah;
  const bh=cb-(cb-b),bl=b-bh;
  const lo=((ah*bh-hi)+ah*bl+al*bh)+al*bl;
  return {hi,lo};
 };
const ddTimes=(value,scalar)=>{
  const p=ddProduct(value.hi,scalar);
  return ddAdd(p,{hi:0,lo:value.lo*scalar});
 };
function quadraticPrediction(A,B,C,x){
 const first=ddAdd(ddTimes({hi:C,lo:0},x),{hi:B,lo:0});
 const result=ddAdd(ddTimes(first,x),{hi:A,lo:0});
 return result.hi+result.lo;
}
// REA-119: combine multiplicative regression predictions in log space
// only when the direct factor overflowed or underflowed. This keeps
// representable results even when the intermediate exponential is not.
function scaledFactor(A,factor,logFactor){
 const direct=A*factor;
 if(Number.isFinite(direct)&&!(direct===0&&A!==0))return direct;
 if(A===0)return 0;
 if(!Number.isFinite(logFactor))return direct;
 return Math.sign(A)*Math.exp(Math.log(Math.abs(A))+logFactor);
}
function estimateY(m,x){
 finite(x);let y;const {A,B,C,type}=m;
 switch(type){
 case 'LIN':y=quadraticPrediction(A,B,0,x);break;
 case 'QUAD':y=quadraticPrediction(A,B,C,x);break;
 case 'LOG':if(x<=0)fail();y=quadraticPrediction(A,B,0,Math.log(x));break;
 case 'EXP':y=scaledFactor(A,Math.exp(B*x),B*x);break;
 case 'ABEXP':y=B>0?scaledFactor(A,Math.pow(B,x),x*Math.log(B)):A*Math.pow(B,x);break;
 case 'POWER':if(x<=0)fail();y=scaledFactor(A,Math.pow(x,B),B*Math.log(x));break;
 case 'INV':if(!x)fail();{
  // REA-121: evaluate (A*x+B)/x with compensated arithmetic so the
  // rounded division B/x cannot erase small valid cancellation terms.
  const numerator=ddAdd(ddProduct(A,x),{hi:B,lo:0});
  y=(numerator.hi+numerator.lo)/x;
  break;
 }
 default:fail('Argument ERROR');
 }
 return finite(y);
}
// REA-120: avoid forming y/A when that ratio cannot be represented.
// Keep direct ratio logging in ordinary cases to preserve prior rounding.
function logPositiveRatio(y,A){
 const ratio=y/A;
 return ratio>0&&Number.isFinite(ratio)?
  Math.log(ratio):Math.log(y)-Math.log(A);
}
function estimateX(m,y){
 finite(y);const {A,B,C,type}=m;
 if(type==='QUAD'){
  if(C===0){if(!B)fail();return [finite((y-A)/B)]}
  // REA-109: avoid subtracting nearly equal numbers for the small root.
  // The product of the two roots is (A-y)/C. Recover the small root
  // from the stable large root rather than losing it to cancellation.
  const constant=A-y;
  // Retain low-order terms lost by separately rounding B² and A-y.
  const difference=ddAdd({hi:A,lo:0},{hi:-y,lo:0});
  const discriminant=ddAdd(ddProduct(B,B),ddTimes(ddTimes(difference,C),-4));
  const d=discriminant.hi+discriminant.lo;
  if(d<0||!Number.isFinite(d))fail();
  const root=Math.sqrt(d);
  const q=-0.5*(B>=0?B+root:B-root);
  if(q===0)return [finite(0),finite(0)];
  const large=finite(q/C),small=finite(constant/q);
  return B>=0?[large,small]:[small,large];
 }
 let x;
 switch(type){
 case 'LIN':if(!B)fail();x=(y-A)/B;break;
 case 'LOG':if(!B)fail();x=Math.exp((y-A)/B);break;
 case 'EXP':if(y<=0||A<=0||!B)fail();x=logPositiveRatio(y,A)/B;break;
 case 'ABEXP':if(y<=0||A<=0||B<=0||B===1)fail();x=logPositiveRatio(y,A)/Math.log(B);break;
 case 'POWER':if(y<=0||A<=0||!B)fail();{
  const ratio=y/A;
  x=ratio>0&&Number.isFinite(ratio)?Math.pow(ratio,1/B):
   Math.exp(logPositiveRatio(y,A)/B);
  break;
 }
 case 'INV':if(y===A)fail();x=B/(y-A);if(x===0)fail();break;
 default:fail('Argument ERROR');
 }
 return [finite(x)];
}
function format(v,settings){
 if(v===null)return 'N/A';
 const text=String(Number(finite(v).toPrecision(12)));
 return settings?g.FreshNumberFormat.modeText(v,settings,text):text;
}
// REA-111: a non-displayable aggregate must not suppress other valid
// STAT menu choices. The selected entry still raises Math ERROR in app.js.
function lines(pairs,settings){return pairs.map(([k,v])=>{
 try{return k+' = '+format(v,settings)}
 catch(error){
  if(error.message!=='Math ERROR')throw error;
  return k+' = Math ERROR';
 }
})}
function sumLines(s,paired,settings){
 const a=[['Sum X2',s.sumX2],['Sum X',s.sumX]];
 if(paired)a.push(['Sum Y2',s.sumY2],['Sum Y',s.sumY],['Sum XY',s.sumXY],['Sum X3',s.sumX3],['Sum X2Y',s.sumX2Y],['Sum X4',s.sumX4]);
 return lines(a,settings);
}
function varLines(s,paired,settings){
 const a=[['n',s.n],['Mean X',s.meanX],['Sigma X',s.sdX],['s X',s.sampleSDX]];
 if(paired)a.push(['Mean Y',s.meanY],['Sigma Y',s.sdY],['s Y',s.sampleSDY]);
 return lines(a,settings);
}
function minMaxLines(s,paired,settings){return lines(paired?[['minX',s.minX],['maxX',s.maxX],['minY',s.minY],['maxY',s.maxY]]:[['minX',s.minX],['maxX',s.maxX]],settings)}
function regLines(m,settings){return lines(m.type==='QUAD'?[['A',m.A],['B',m.B],['C',m.C]]:[['A',m.A],['B',m.B],['r',m.correlation]],settings)}
// Keep descriptive menu and screen-reader labels. The LCD has 23 cells.
const notation=new Map([
 ['Mean X','x̄'],['Mean Y','ȳ'],['Sigma X','σx'],['Sigma Y','σy'],
 ['s X','sx'],['s Y','sy'],['Sum X','Σx'],['Sum Y','Σy'],
 ['Sum X2','Σx²'],['Sum Y2','Σy²'],['Sum XY','Σxy'],
 ['Sum X3','Σx³'],['Sum X2Y','Σx²y'],['Sum X4','Σx⁴'],
 ['xHat','x̂'],['yHat','ŷ'],['xHat1','x̂₁'],['xHat2','x̂₂']
]);
function lcdLine(line){
 const split=line.indexOf(' = ');
 const key=split<0?line:line.slice(0,split);
 return notation.has(key)?notation.get(key)+line.slice(key.length):line;
}
const API=Object.freeze({lcdLine,TYPES,observations,summary,fit,estimateY,estimateX,format,sumLines,varLines,minMaxLines,regLines});
g.FreshStatRegression=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
