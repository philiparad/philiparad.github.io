'use strict';
const assert=require('node:assert/strict');
const eq=require('../../js/equation-engine');
const exact=require('../../js/eqn-exact');
let count=0;
function real(coeff,expected){
 const solve=coeff.length===4?eq.cubic:eq.quadratic;
 const result=exact.decorate(solve(coeff),coeff);
 assert.equal(result.nonRealCount,0);
 assert.equal(result.solutions.length,expected.length);
 result.solutions.forEach((root,i)=>{
  const x=expected[i];
  assert.ok(Math.abs(root.value-x)<=1e-12*Math.abs(x),root.text+' expected '+x);
  for(const math of [true,false]){
   const display=exact.display(root,math);
   const [n,d=1]=display.split('/').map(Number);
   assert.ok(Math.abs(n/d-x)<=1e-11*Math.abs(x),display+' expected '+x);
  }
 });
 count++;
}
for(const scale of [1,-1,1e-60,-1e60]){
 real([scale,0,-1e-4*scale,0],[-.01,.01,0]);
 real([scale,0,-1e-16*scale],[-1e-8,1e-8]);
 real([scale,0,-7e-8*scale,6e-12*scale],[-3e-4,2e-4,1e-4]);
 real([scale,-2e-8*scale,1e-16*scale],[1e-8]);
 real([scale,-3e-5*scale,3e-10*scale,-1e-15*scale],[1e-5]);
}
real([1,0,-1e-30],[-1e-15,1e-15]);
real([1,0,-1e-30,0],[-1e-15,1e-15,0]);
real([1,0,0,0],[0]);
real([1,-2,1,0],[0,1]);
real([1,-2,0,0],[0,2]);
real([1,-2,-1,2],[-1,2,1]);
for(const result of [eq.quadratic([1,0,1e-16]),eq.cubic([1,0,1e-16,0])]){
 assert.equal(result.nonRealCount,2);
 assert.deepEqual(result.solutions.slice(-2).map(r=>r.complex),[{re:0,im:1e-8},{re:0,im:-1e-8}]);
 count++;
}
console.log(count,'Phase 3 polynomial cases passed');
