/* REA-098 — model-specific operation gates and keyboard checks.
 * Run: node calculator/tests/rea098-edition-gates.cjs
 * Isolated JavaScript/source checks, not browser DOM or hardware captures.
 */
'use strict';
const assert=require('node:assert/strict');
const P=require('../js/model-profiles.js'),M=require('../js/math-engine.js'),K=require('../js/keyboard.js');
let passed=0;
function test(label,fn){try{fn();passed++}catch(e){e.message=label+': '+e.message;throw e}}
const models=['fx-991es-plus'];
const common=['COMP','CMPLX','STAT','BASE-N','EQN','MATRIX','TABLE','VECTOR'];
const cOnly=['INEQ','VERIF','DIST'];
const editionOnly=['ineq','verif','dist','recurring','dual-table'];
for(const model of models){
 for(const mode of common)test(model+' mode '+mode,()=>assert.equal(P.supports(model,mode),true));
 for(const mode of cOnly)test(model+' C mode '+mode,()=>assert.equal(P.supports(model,mode),false));
 for(const feature of editionOnly)test(model+' C feature '+feature,
  ()=>assert.equal(P.hasFeature(model,feature),false));
 test(model+' random base',()=>assert.equal(P.hasFeature(model,'ran'),true));
 test(model+' random integer availability',()=>assert.equal(P.hasFeature(model,'ranint'),true));
 test(model+' model E/F register',()=>assert.equal(P.hasRegister(model,'E'),true));
 test(model+' model F register',()=>assert.equal(P.hasRegister(model,'F'),true));
 test(model+' random fraction',()=>assert.equal(M.evaluate('Ran#',{model,random:()=>0.512}),0.512));
 test(model+' RanInt execution',()=>{
  assert.equal(M.evaluate('RanInt#(1,4)',{model,random:()=>0.2}),1);
 });
 test(model+' random integer direct synonym',()=>{
  assert.equal(M.evaluate('RanInt(1,4)',{model,random:()=>0.2}),1);
 });
 test(model+' basic arithmetic stable',()=>assert.equal(M.evaluate('2+3*4',{model}),14));
 test(model+' unknown model feature fail-closed',()=>assert.equal(P.hasFeature('unknown','ranint'),false));
}
for(const mode of common.concat(cOnly))
 test('unknown model rejects mode '+mode,()=>assert.equal(P.supports('unknown',mode),false));
for(const model of ['fx-991es','fx-991es-plus-c']){
 test(model+' must not expose a retired profile',()=>{
  assert.equal(P.get(model),null);
  assert.deepEqual(P.registers(model),[]);
  for(const mode of common.concat(cOnly))assert.equal(P.supports(model,mode),false);
 });
}
test('keyboard routes physical keys without inventing direct modes',()=>{
 const context={mode:'COMP',screen:'edit',model:'fx-991es-plus'};
 for(const [key,expected] of [['F1','SHIFT'],['F2','ALPHA'],['F3','MODE'],['F4','ON'],['Enter','EQUAL']]){
  const e={key,target:{closest:q=>q==='#face'}};
  assert.deepEqual(K.translate(e,context).keys,[expected]);
 }
});
test('keyboard preserves browser focus and ctrl shortcuts',()=>{
 const e={key:'a',target:{closest:q=>q.includes('input')?{}:null}};
 assert.equal(K.translate(e,{model:'fx-991es-plus',mode:'COMP',screen:'edit'}),null);
});
console.log('REA-098 PASS '+passed+' edition-gating and keyboard/source checks; browser/hardware unverified');
