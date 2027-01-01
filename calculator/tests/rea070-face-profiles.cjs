/* REA-070: model-specific visible face and printed legends.
 * Usage: node calculator/tests/rea070-face-profiles.cjs
 * Source-only assertions; photographic hardware parity is not certified.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const K=require('../js/keypad.js');
const modelIds=['fx-991es-plus'];
const byId=(items,id)=>items.find(item=>item.id===id);
let count=0;
const check=(message,fn)=>{fn();count++};
check('50 unique physical keys',()=>{
 assert.equal(K.keys.length,50);
 assert.equal(new Set(K.keys.map(k=>k.id)).size,50);
});
const expected={
 'fx-991es-plus':{COS:{alpha:'E'},TAN:{alpha:'F'},'6':{shift:''},DOT:{alpha:'RanInt'}},
};
for(const model of modelIds){
 const keys=K.keysForModel(model);
 check(model+' exactly 50 keys',()=>assert.equal(keys.length,50));
 check(model+' preserves key IDs',()=>assert.deepEqual(keys.map(x=>x.id),K.keys.map(x=>x.id)));
 check(model+' preserves measured baseline geometry',()=>{
  for(let i=0;i<keys.length;i++){
   for(const coord of ['cx','cy','w','h'])assert.equal(keys[i][coord],K.keys[i][coord],keys[i].id+': '+coord);
  }
 });
 for(const [id,legends] of Object.entries(expected[model]))
  for(const [field,value] of Object.entries(legends))
   check(model+' '+id+' '+field,()=>assert.equal(byId(keys,id)[field],value));
}
for(const retired of ['fx-991es','fx-991es-plus-c'])
 assert.throws(()=>K.keysForModel(retired),/Unsupported calculator model/);
const app=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8');
check('mount uses requested initial model',()=>assert.match(app,/K\.mount\(\$\('keys'\),press,state\.model\)/));
check('render drives selected model',()=>assert.match(app,/face\.dataset\.model=state\.model/));
check('PLUS edition label',()=>assert.ok(app.includes("'2nd edition'")));
console.log('REA-070 PASS '+count+' model face/legend/source invariants');
