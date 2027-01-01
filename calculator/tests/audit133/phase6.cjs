'use strict';
const assert=require('node:assert/strict');
require('../../js/decimal-core');
const math=require('../../js/math-engine');
let checks=0;
function near(actual,expected){
 assert.ok(Math.abs(actual-expected)<1e-8,actual+' expected '+expected);
 checks++;
}
function sample(source,at){
 const fn=X=>math.evaluate(source,{memory:{X},math:false,angle:'RAD'});
 return math.calculusSampler(source,fn,at);
}
for(const power of [12,16]){
 const n=10**power;
 for(const slope of [-3,-1,0,.5,1,2,3]){
  near(math.derivative(x=>n+slope*x,0),slope);
  const text='10^('+power+')+('+slope+')*X';
  for(const x of [0,-2,3])near(math.derivative(sample(text,x),x),slope);
 }
}
for(const [source,x,expected] of [
 ['10^16+X^2',3,6],['10^16+X^3',-2,12],['10^16+X/3',0,1/3],
 ['sin(X)',0,1],['X^2',3,6],['10^16-X',2,-1]
])near(math.derivative(sample(source,x),x),expected);
for(const [source,a,b,expected] of [
 ['10^(16)+X-10^(16)',2,3,5],['10^16+X-10^16',-3,-2,-5],
 ['10^16+X^2-10^16',-2,2,10],['10^16+X/3-10^16',1,3,2],
 ['10^16+2X-10^16',2,3,10],['X^2',1,5,55],['sin(X)',0,1,Math.sin(1)],
 ['X',1,20000,200010000],['X',1,20001,200030001]
])near(math.summation(sample(source),a,b),expected);
assert.throws(()=>math.summation(sample('1/X'),-1,1),/Math ERROR/);
assert.throws(()=>math.summation(sample('X'),1,100001),/Argument ERROR/);
assert.throws(()=>math.derivative(sample('abs(X)',0),0),/Math ERROR/);
console.log(checks+3,'derivative and summation cases passed');
