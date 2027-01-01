'use strict';
const assert=require('node:assert/strict');
const C=require('../../js/complex-engine');
const E=require('../../js/structured-editor');
let checks=0;
function equal(actual,expected){
 assert.deepEqual(actual,expected);
 checks++;
}
function near(actual,expected){
 assert.ok(Math.abs(actual/expected-1)<1e-13,actual+' expected '+expected);
 checks++;
}
for(const denominator of [
 '0','0.1+0.2-0.3','0.1i+0.2i-0.3i','0.1*0.2-0.02','0.3/0.1-3',
 '(0.1+0.2i)*(0.1-0.2i)-0.05','(0.3+0.6i)/(0.1+0.2i)-3','1∠90-i'
]){
 assert.throws(()=>C.evaluate('1/('+denominator+')'),/^Error: Math ERROR$/);
 checks++;
}
for(const [expression,re,im] of [
 ['1/(0.1+0.2-0.3+1e-14)',1e14,0],
 ['1/(0.1*0.2-0.02+1e-14i)',0,-1e14],
 ['1/(1.000000000000001-1)',1e15,0],
 ['1/(1e-99i)',0,-1e99],
 ['(1e99+1e99i)/(1e99+1e99i)',1,0],
 ['(1e-99+1e-99i)/(1e-99-1e-99i)',0,1],
 ['1/(1+1e-99i)',1,-1e-99],
 ['(3+4i)/(1-2i)',-1,2],
 ['1e-14∠90',0,1e-14],
 ['1/(1e-14∠90)',0,-1e14]
])equal(C.evaluate(expression),{re,im});
for(const [angle,q] of [['DEG',90],['RAD',Math.PI/2],['GRAD',100]]){
 const polar=(radius,t)=>C.polar(C.complex(radius),C.complex(t),angle);
 for(const r of [1e-99,1e-14,1,1e99]){
  equal(polar(r,q),{re:0,im:r});
  equal(polar(r,-q),{re:0,im:-r});
  equal(polar(r,q*2),{re:-r,im:0});
 }
 const diagonal=polar(1e-14,q/2);
 near(diagonal.re,Math.SQRT1_2*1e-14);
 near(diagonal.im,Math.SQRT1_2*1e-14);
 near(polar(1,1e-14).im,1e-14*Math.PI/(2*q));
 near(C.normalizedAngle(1,1e-15,angle),1e-15*(2*q)/Math.PI);
}
const ed=E.fromString('1');
E.template(ed,'exp10');
E.insert(ed,'-14');
E.insert(ed,'∠');
equal(E.cursor(ed),{path:[],offset:3});
E.undo(ed);
equal(E.fieldText(ed),'-14');
E.insert(ed,'∠');
E.insert(ed,'90');
equal(E.serialize(ed,true),'1E-14∠90');
console.log(checks+' Phase 13 checks passed');
