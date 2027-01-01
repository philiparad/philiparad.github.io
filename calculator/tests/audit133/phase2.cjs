'use strict';
const assert=require('node:assert/strict');
require('../../js/decimal-core');
require('../../js/math-engine');
const matrix=require('../../js/matrix-registers');
const vector=require('../../js/vector-registers');
const stat=require('../../js/stat-editor');
const eqn=require('../../js/eqn-coeff-editor');

for(const [api,name] of [[matrix,'MatA'],[vector,'VctA']]){
 const e=api.editor(api.store(),name);
 for(const [text,value] of [['1/2',0.5],['1+2*3',7],['(1+2)*3',9],['-1E-4',-0.0001]]){
  for(const c of text)api.type(e,c);
  api.commit(e);
  assert.equal(Number(e.buffer),value);
 }
 for(const invalid of ['1/0','1E','1E-','1..5','1/','2(4)','(1+2','1E100']){
  const cell=api.editor(api.store(),name);
  for(const c of invalid)api.type(cell,c);
  assert.throws(()=>api.next(cell),/ERROR/);
  assert.equal(cell.matrix?.data[0][0]??cell.vector.data[0],0);
  assert.equal(cell.buffer,invalid);
 }
}

for(const bad of ['1/2','-2','1/0','1.5','100001']){
 const s=stat.create(true,true);
 for(const value of ['3/2','4/2']){
  stat.type(s,value);
  stat.move(s,0,1);
 }
 stat.type(s,'4/2');
 stat.commit(s);
 assert.equal(stat.calculate(s).n,2);
 stat.type(s,bad);
 assert.throws(()=>stat.commit(s),/ERROR/);
 stat.finish(s);
 assert.deepEqual(s.rows[0],{X:1.5,Y:2,FREQ:2});
}
const e=eqn.create('QUAD');
for(const c of '-1E+4')eqn.enter(e,c);
eqn.sign(e);
assert.equal(e.buffer,'-1E-4');
eqn.sign(e);
assert.equal(e.buffer,'-1E4');
eqn.caret(e,-1);
eqn.sign(e);
assert.equal(e.buffer,'-1E-4');
assert.equal(e.cursor,4);
console.log('Phase 2 editor checks passed');
