/* REA-057: native TABLE data model, CASIO row limits and synchronized cursor. */
(function(g){'use strict';
const SUPPORTED_MODEL='fx-991es-plus';
function fail(message){throw Error(message)}
function dualCapable(){return false}
function dualEnabled(model,requested){return dualCapable(model)&&requested===2}
function maxRows(model,count){return dualEnabled(model,count)?20:30}
function countRows(start,end,step,limit){
 if(![start,end,step].every(Number.isFinite))fail('Argument ERROR');
 if(step<=0||end<=start)fail('Argument ERROR');
 const ratio=(end-start)/step;
 if(!Number.isFinite(ratio))fail('Insufficient MEM');
 // Include the endpoint only when the step ratio is within floating-point
 // roundoff of an integer; a broad decimal tolerance manufactures extra rows.
 const nearest=Math.round(ratio);
 const ulp=32*Number.EPSILON*Math.max(1,Math.abs(ratio));
 const aligned=Math.abs(ratio-nearest)<=ulp?nearest:ratio;
 const count=Math.floor(aligned)+1;
 if(!Number.isSafeInteger(count)||count<1||count>limit)fail('Insufficient MEM');
 return count;
}
function numeric(value,label){
 const n=Number(value);
 if(String(value).trim()===''||!Number.isFinite(n))fail('Argument ERROR');
 return n;
}
// CASIO PLUS TABLE accepts scalar f(X), not calculus,
// coordinate conversion or a sequence of statements. Check before generation.
function validateExpression(source){
 const expr=String(source).trim();
 if(!expr||expr.length>240)fail('Syntax ERROR');
 // Match function names as tokens, not substrings inside other identifiers.
 const forbidden=/(?:^|[^A-Za-z0-9_])(?:Diff|Derivative|Integral|Integrate|Sum|Sigma|Pol|Rec)\s*\(/i;
 if(forbidden.test(expr)||/[∫Σ∑]/.test(expr))fail('Argument ERROR');
 if(/[=;:]/.test(expr))fail('Syntax ERROR');
 return expr;
}
function generate({model,count=1,start,end,step,f,g=null}){
 const dual=dualEnabled(model,count);
 if(typeof f!=='function'||(dual&&typeof g!=='function'))fail('Argument ERROR');
 const a=numeric(start),b=numeric(end),h=numeric(step);
 const limit=maxRows(model,count),size=countRows(a,b,h,limit);
 const rows=[];
 for(let i=0;i<size;i++){
  const candidate=a+i*h;
  const tolerance=16*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b),Math.abs(i*h),Number.MIN_VALUE);
  const x=i===size-1&&Math.abs(candidate-b)<=tolerance?b:candidate;
  if(!Number.isFinite(x))fail('Argument ERROR');
  const value=(fn)=>{
   try{const y=fn(x);return typeof y==='number'&&Number.isFinite(y)?y:null}
   catch{return null}
  };
  rows.push({x,f:value(f),...(dual?{g:value(g)}:{})});
 }
 return {model,dual,columns:dual?['X','F(X)','G(X)']:['X','F(X)'],
  rows,row:0,col:0,start:a,end:b,step:h,maxRows:limit};
}
function navigate(table,dr,dc){
 if(!table||!Array.isArray(table.rows)||!table.rows.length)fail('Argument ERROR');
 table.row=Math.max(0,Math.min(table.rows.length-1,table.row+dr));
 table.col=Math.max(0,Math.min(table.columns.length-1,table.col+dc));
 return table;
}
function active(table){return table.rows[table.row][['x','f','g'][table.col]]}
function format(value,settings){
 if(value===null||value===undefined||!Number.isFinite(value))return 'ERROR';
 const text=String(Number(value.toPrecision(12)));
 return settings?g.FreshNumberFormat.modeText(value,settings,text):text;
}
function detail(table,settings){return table.columns[table.col]+' = '+format(active(table),settings)}
const API=Object.freeze({dualCapable,dualEnabled,maxRows,countRows,validateExpression,generate,navigate,active,format,detail});
g.FreshTable=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
