// Run directly with Node. Keep the scientific fallback independent of the fast paths.
'use strict';
const assert=require('node:assert/strict');
const M=require('../../js/math-engine.js');
const R=require('../../js/rational.js');
const S=require('../../js/exact-symbolic.js');
const tests=[];
let total=0,failed=0;
function check(name,fn){tests.push([name,fn])}
function powerCases(label,calculate){
 for(const expr of ['0^0','(2-2)^(3-3)','0^(-1)','(-8)^(1/2)','(-8)^(3/6)','(-8)^0.3333333333333333']){
  check(label+' '+expr,()=>assert.throws(()=>calculate(expr),/Math ERROR/));
 }
 for(const [expr,expected] of [
  ['0^2',0],['0^(1/3)',0],['(-8)^((1)/(3))',-2],['(-8)^(2/3)',4],
  ['(-27)^(-1/3)',-1/3],['(-8)^(2/6)',-2],['(-32)^0.2',-2],
  ['(-2)^(1/3)',-Math.cbrt(2)],['(-8)^(-2/3)',.25],['(-8)^(1/3)+5',3],
  ['(-8)^(1/3)^2',-Math.pow(8,1/9)],['-2^2',-4],['(-2)^2',4],
  ['2^3^2',512],['(-8)^(1/-3)',-.5],['(-1/8)^(1/3)',-.5]
 ])check(label+' '+expr,()=>assert.ok(Math.abs(calculate(expr)-expected)<1e-12));
}
powerCases('scientific',expr=>M.evaluate(expr));
check('variable base',()=>assert.equal(M.evaluate('X^(1/3)',{memory:{X:-8}}),-2));
check('variable zero',()=>assert.throws(()=>M.evaluate('X^0',{memory:{X:0}}),/Math ERROR/));
check('Ans exact exponent',()=>assert.equal(M.evaluate('(-8)^Ans',{ans:1/3,ansRational:{numerator:'1',denominator:'3'}}),-2));
check('exact negative exponent',()=>assert.deepEqual(R.evaluate('(-27)^(-1/3)'),{n:-1n,d:3n}));
check('rational zero',()=>assert.throws(()=>R.evaluate('0^0'),/Math ERROR/));
check('symbolic domain',()=>assert.equal(S.evaluate('0^0'),null));
check('integer variable numerator',()=>assert.equal(M.evaluate('(-8)^(X/3)',{memory:{X:2}}),4));
check('exact variable denominator',()=>assert.equal(M.evaluate('(-8)^(1/X)',{memory:{X:3}}),-2));
check('no fractional guessing',()=>assert.throws(()=>M.evaluate('(-8)^X',{memory:{X:1/3}}),/Math ERROR/));
run();
const C=require('../../js/complex-engine.js');
for(const [expr,re,im] of [
 ['0.1+0.2-0.3',0,0],['0.3-0.2-0.1',0,0],['0.1i+0.2i-0.3i',0,0],
 ['(0.1-0.3i)+(0.2+0.1i)',.3,-.2],['1e-16+i',1e-16,1],
 ['1.000000000000001-1',1e-15,0],['1/1e-14',1e14,0],
 ['(1+i)^2',0,2],['sqrt(-1)',0,1],['(1e99+1e99i)/(1e99+1e99i)',1,0]
])check('complex '+expr,()=>assert.deepEqual(C.evaluate(expr),{re,im}));
check('zero denominator',()=>assert.throws(()=>C.evaluate('1/(0.1+0.2-0.3)'),/Math ERROR/));
check('nonzero denominator',()=>assert.equal(C.evaluate('1/(0.1+0.2-0.3+1e-14)').re,1e14));

function run(){
 for(const [name,fn] of tests.splice(0)){
  try{fn()}catch(e){console.error('FAIL',name,e.message);failed++}
  total++;
 }
}

run();
const D=require('../../js/decimal-core.js');
check('decimal zero',()=>assert.throws(()=>D.evaluate('0^0'),/Math ERROR/));
powerCases('with decimal',expr=>M.evaluate(expr));
run();
console.log(total-failed+'/'+total+' Phase 1 checks passed');
process.exitCode=failed?1:0;
