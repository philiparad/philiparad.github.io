'use strict';
const assert=require('node:assert/strict');
const M=require('../../js/math-engine.js');
const MODELS=require('../../js/model-profiles.js');
const restricted=['GCD(12,18)','LCM(4,6)','Int(3.7)','Intg(-3.2)','Π(X,1,4)','Prod(X,1,4)','Product(X,1,4)'];
// The historical fixture includes two retired models. A model override
// must never enable their commands in the shipped single-model engine.
for(const model of [undefined,'fx-991es','fx-991es-plus','fx-991es-plus-c']){
 for(const expr of restricted){
  const expected=expr.startsWith('Π')?'Syntax ERROR':'Variable ERROR: '+expr.split('(')[0];
  assert.throws(()=>M.evaluate(expr,{model}),{message:expected},expr);
 }
 for(const mode of ['INEQ','VERIF','DIST'])assert.equal(MODELS.supports(model,mode),false);
 for(const feature of ['gcd','lcm','finite-product'])assert.equal(MODELS.hasFeature(model,feature),false);
 assert.equal(M.evaluate('2+3*4',{model}),14);
 assert.equal(M.evaluate('sqrt(9)',{model}),3);
 assert.equal(M.evaluate('5 nCr 2',{model}),10);
}
assert.equal(M.finiteProduct({expression:'X',a:1,b:4,step:1},{}),24);
console.log('PLUS edition boundaries passed');
