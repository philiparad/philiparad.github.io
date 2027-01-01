/* REA-094: PLUS 2014 catalog values and input handling. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const CONST=require('../js/scientific-constants.js');
// Frozen PLUS 2014 catalog regression values, not a new physical measurement.
const reference=[
 1.672621898e-27,1.674927471e-27,9.10938356e-31,1.883531594e-28,
 5.2917721067e-11,6.62607004e-34,5.050783699e-27,9.274009994e-24,
 1.0545718e-34,0.0072973525664,2.8179403227e-15,2.4263102367e-12,
 267522190,1.32140985396e-15,1.31959090481e-15,10973731.568508,
 1.66053904e-27,1.4106067873e-26,-9.28476462e-24,-9.662365e-27,
 -4.49044826e-26,96485.33289,1.6021766208e-19,6.022140857e23,
 1.38064852e-23,0.022710947,8.3144598,299792458,
 3.74177179e-16,0.0143877736,5.670367e-8,8.854187817e-12,
 1.2566370614359173e-6,2.067833831e-15,9.80665,7.748091731e-5,
 376.730313461,273.15,6.67408e-11,101325
];
let checks=0;
function check(name,fn){try{fn();checks++}catch(e){e.message=name+': '+e.message;throw e}}
assert.equal(CONST.ITEMS.length,40);
assert.equal(reference.length,40);
for(const [i,value] of reference.entries()){
 const code=String(i+1).padStart(2,'0');
 const item=CONST.select('fx-991es-plus',code);
 check('PLUS constant '+code,()=>{
  assert.equal(item.code,code);
  assert.equal(item.year,2014);
  assert.equal(item.value,value);
  assert.match(CONST.literal(item),/^\([\d.-]+\*10\^\([-+]?\d+\)\)$/);
 });
}
for(const code of ['00','41','99','-1','abc','']){
 check('reject code '+JSON.stringify(code),()=>assert.throws(
  ()=>CONST.select('fx-991es-plus',code),/Argument ERROR/));
}
check('keyed 01 selection',()=>{
 const e=CONST.codeEditor();assert.equal(CONST.type(e,'0','fx-991es-plus'),null);
 assert.equal(CONST.type(e,'1','fx-991es-plus').value,reference[0]);
});
check('keyed 40 selection',()=>{
 const e=CONST.codeEditor();assert.equal(CONST.type(e,'4','fx-991es-plus'),null);
 assert.equal(CONST.type(e,'0','fx-991es-plus').value,101325);
});
check('key cancel/backspace',()=>{
 const e=CONST.codeEditor();CONST.type(e,'2','fx-991es-plus');CONST.backspace(e);
 assert.equal(e.buffer,'');assert.equal(e.error,'');
});
check('invalid second digit',()=>{
 const e=CONST.codeEditor();CONST.type(e,'4','fx-991es-plus');
 assert.throws(()=>CONST.type(e,'1','fx-991es-plus'),/Argument ERROR/);
});
check('invalid keypad nonnumeric',()=>assert.throws(
 ()=>CONST.type(CONST.codeEditor(),'A','fx-991es-plus'),/Argument ERROR/));
check('CONST is routed via SHIFT 7, two-digit and BASE-N restricted',()=>{
 const s=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8');
 assert.match(s,/function constantStart\(\)/);
 assert.match(s,/state\.mode==='BASE-N'/);
 assert.match(s,/function constantCodeHandle\(key\)/);
 assert.match(s,/CONST\.type\(editor,key,state\.model\)/);
 assert.match(s,/if\(key==='AC'\)/);
 assert.match(s,/if\(key==='DEL'\|\|key==='LEFT'\)/);
 assert.match(s,/CONST\.literal\(item\)/);
});
console.log('REA-094 PASS '+checks+' PLUS catalog, profile isolation and CONST routing source checks');
