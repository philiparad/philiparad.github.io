'use strict';
const assert=require('node:assert/strict');
const {integrate}=require('../../js/math-engine');
let count=0;
function check(f,a,b,expected,epsilon=1e-10,tol=1e-5){
 const value=integrate(f,a,b,tol);
 assert.ok(Math.abs(value-expected)<=epsilon,JSON.stringify({a,b,expected,value,epsilon}));
 count++;
}
for(const frequency of [1,2,4,8,16,32]){
 check(x=>Math.sin(frequency*x)**2,0,4*Math.PI,2*Math.PI);
 check(x=>Math.cos(frequency*x)**2,4*Math.PI,0,-2*Math.PI);
}
for(const center of [0,.01,.1,.10001,.25,.3333,.51,.98765,1]){
 const area=(Math.atan(1e4*(1-center))+Math.atan(1e4*center))/1e4;
 const peak=x=>1/(1+1e8*(x-center)**2);
 check(peak,0,1,area);
 check(peak,1,0,-area);
}
check(x=>x*x,0,1,1/3,1e-14);
check(Math.sqrt,0,1,2/3,1e-9,1e-10);
check(x=>Math.sin(63*x),0,2*Math.PI,0,1e-12,1e-10);
check(()=>assert.fail('empty interval sampled'),1,1,0,0);
for(const x of [0,.5,1]){
 assert.throws(()=>integrate(t=>1/(t-x),0,1),/Math ERROR/);
 count++;
}
assert.throws(()=>integrate(Math.sin,0,1,0),/Argument ERROR/);
let calls=0;
assert.throws(()=>integrate(x=>{calls++;return Math.sin(1e8*x)},0,1,1e-12),/Time Out/);
assert.ok(calls<=60000);
console.log(count+2,'integration cases passed');
