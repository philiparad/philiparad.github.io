/* REA-069 — PLUS variable inventory and assignment guards. */
'use strict';
const assert=require('node:assert/strict');
const MODELS=require('../js/model-profiles.js');
const M=require('../js/math-engine.js');
const COMPLEX=require('../js/complex-engine.js');
const fs=require('node:fs');
const path=require('node:path');
let count=0;
function check(name,action){try{action();count++}catch(e){e.message=name+': '+e.message;throw e}}
const profiles={'fx-991es-plus':['A','B','C','D','E','F','X','Y','M']};
for(const id of ['fx-991es','fx-991es-plus-c'])assert.deepEqual(MODELS.registers(id),[]);
for(const [model,registers] of Object.entries(profiles)){
 check(model+' inventory',()=>assert.deepEqual(MODELS.registers(model),registers));
 for(const key of [...registers,'Q','Z']){
  check(model+' register '+key,()=>assert.equal(MODELS.hasRegister(model,key),registers.includes(key)));
 }
 for(const key of ['E','F']){
  const opts={model,memory:{E:3,F:4}};
  check(model+' COMP accepts '+key,()=>assert.equal(M.evaluate(key+'+1',opts),key==='E'?4:5));
  check(model+' CMPLX accepts '+key,()=>{
    const z=COMPLEX.evaluate(key+'+i',opts);
    assert.equal(z.re,key==='E'?3:4);assert.equal(z.im,1);
  });
 }
}
check('real e constant survives register guard',()=>assert.ok(Math.abs(M.evaluate('e+pi',{model:'fx-991es-plus'})-Math.E-Math.PI)<1e-12));
check('E scientific exponent survives register guard',()=>assert.equal(M.evaluate('1E-3+2',{model:'fx-991es-plus'}),2.001));
const controller=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8');
new Function(controller);
for(const [desc,expr] of [
 ['STO/RCL guard',/if\(!registerAllowed\(name\)\)\{notify\('Register unavailable/],
 ['register assignment guard',/function assignRegister\(name,value\)\{\s*if\(!registerAllowed\(name\)\)/],
 ['ALPHA guard',/if\(!registerAllowed\(variables\[key\]\)\)/],
 ['CALC guard',/CALCS\.prepare\(source,MODELS\.registers\(state\.model\)/],
 ['model reaches worker',/model:state\.model,angle:state\.angle/],
 ['model reaches complex parser',/model:state\.model\}\)/]
]){
 check(desc,()=>assert.match(controller,expr));
}
console.log('REA-069 PASS: '+count+' model/register/expression/controller checks');
