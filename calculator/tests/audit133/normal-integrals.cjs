/* Regression adapter for the original ES probability reference tables.
 * PLUS has numerical integration and STAT summaries, no Distr menu.
 * Exercise those production paths, without providing a replacement API.
 */
'use strict';
const assert=require('node:assert/strict');
const math=require('../../js/math-engine');
const model='fx-991es-plus';
function area(a,b){
 return math.integrate(x=>Math.exp(-x*x/2),a,b,1e-12)/Math.sqrt(2*Math.PI);
}
function probabilities(t){
 // Integrate the smaller tail directly so subtraction cannot erase it.
 // Scale out exp(-t²/2) for the historical 10σ and 12σ test points.
 const x=Math.abs(t);
 const small=Math.exp(-x*x/2)*math.integrate(u=>Math.exp(-u*(x+u/2)),0,14,1e-12)/Math.sqrt(2*Math.PI);
 return {P:t===0 ? 0.5 : t<0 ? small : 1-small, Q:area(0,t), R:t===0 ? 0.5 : t<0 ? 1-small : small};
}
function normalized(x,s){
 return math.evaluate('(X-A)/B',{model,memory:{X:x,A:s.meanX,B:s.sdX}});
}
function checkUnsupported(kind,t){
 for(const mode of ['COMP','STAT','TABLE']){
  const source=kind==='t'?t+'▶t':kind+'('+t+')';
  assert.throws(()=>math.evaluate(source,{model,mode,statOriginalDistr:true}),
   /Variable ERROR|Syntax ERROR|Argument ERROR/,source+' must not silently evaluate');
 }
}
module.exports={probabilities,area,normalized,checkUnsupported};
