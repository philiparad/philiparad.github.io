'use strict';
const assert=require('node:assert/strict');
const math=require('../../js/math-engine');
const solve=require('../../js/solve-session');
let checks=0;
function root(fn,guess,expected){
 const out=solve.iterate(fn,math,guess);
 assert.equal(out.status,'solved');
 assert.ok(Math.abs(out.value-expected)<1e-10,JSON.stringify(out));
 assert.equal(out.residual,fn(out.value));
 checks++;
}
function reject(fn,guess){
 assert.throws(()=>solve.iterate(fn,math,guess),{message:"Can't Solve"});
 checks++;
}
for(const scale of [1,-1,1e-9,1e-12,-1e-12,1e-24,1e-80]){
 root(x=>(x-5)*scale,1,5);
 root(x=>(x*x-2)*scale,-2,-Math.SQRT2);
 root(x=>(x*x-2)*scale,2,Math.SQRT2);
 reject(x=>(x*x+1)*scale,1);
 reject(x=>(x*x+1)*scale,0);
 reject(()=>scale,1);
}
assert.equal(solve.iterate(x=>(x-5)/1e12,math,5).iterations,0);
reject(x=>x-1e9+.05,1e9);
const slow=x=>(x-1)**7;
const first=solve.iterate(slow,math,2);
const second=solve.iterate(slow,math,2,first.resume);
assert.equal(first.resume.iterations,20);
assert.equal(second.resume.iterations,40);
assert.ok(second.resume.x<first.resume.x);
const linear=x=>(x-5)/1e12;
const partial=solve.iterate(linear,math,1,null,1);
assert.equal(partial.status,'continue');
assert.equal(solve.iterate(linear,math,1,partial.resume).value,5);
console.log(checks+3,'SOLVE cases passed');
