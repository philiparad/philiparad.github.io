'use strict';
const assert=require('node:assert/strict');
const matrix=require('../../js/matrix-registers');
const math=require('../../js/math-engine');
const inline=require('../../js/inline-calculus');
const stat=require('../../js/stat-editor');
const reg=require('../../js/stat-regression');
const base=require('../../js/base-n');
const units=require('../../js/metric-conversions');
const coord=require('../../js/coordinates');
let count=0;
function equal(actual,expected){assert.deepEqual(actual,expected);count++}
function fails(fn,pattern){assert.throws(fn,pattern);count++}
const square=rows=>matrix.create(rows.length,rows.length,rows);
for(const scale of [1e-13,1e-50,1e-90]){
 for(const rows of [
  [[1,0],[0,scale]],[[0,scale],[1,0]],[[1,scale],[1,-scale]],
  [[1,1],[scale,-scale]],[[0,scale,0],[1,0,0],[0,0,1]]
 ]){
  const a=square(rows),inverse=matrix.inverse(a);
  equal(matrix.multiply(a,inverse),matrix.identity(rows.length));
  equal(matrix.multiply(inverse,a),matrix.identity(rows.length));
 }
}
for(const rows of [[[1,2],[2,4]],[[1e-13,2e-13],[1,2]],[[0,0],[1,2]],[[1,1],[1,1+1e-14]]])
 fails(()=>matrix.inverse(square(rows)),/Math ERROR/);
equal(math.summation(x=>x,1,20001),200030001);
equal(math.summation(x=>x,1,100000),5000050000);
equal(math.summation(()=>1,-50000,49999),100000);
fails(()=>math.summation(()=>1,0,100000),/Argument ERROR/);
fails(()=>math.summation(x=>x,2,1),/Argument ERROR/);
equal(inline.parse('Sum((X+1),1,5)').fields,['(X+1)','1','5']);
fails(()=>inline.parse('Sum(X,1,)'),/Syntax ERROR/);

for(const invalid of ['1.5','-2','1/2','100001']){
 const t=stat.create(false,true);
 stat.type(t,'5');stat.move(t,0,1);stat.type(t,invalid);
 fails(()=>stat.commit(t),/Argument ERROR/);
 stat.finish(t);
 equal(t.rows,[{X:null,Y:null,FREQ:1}]);
 equal(t.editing,false);
 t.rows[0]={X:7,Y:null,FREQ:3};stat.move(t,0,1);
 stat.type(t,invalid);stat.finish(t);
 equal(reg.summary(t).n,3);
 equal(reg.summary(t).meanX,7);
}
for(const paired of [false,true]){
 const t=stat.create(paired,true);
 const capacity=paired?26:40;
 equal(stat.rowCapacity(t),capacity);
 t.rows=Array.from({length:capacity},(_,i)=>({X:i,Y:paired?i*2:null,FREQ:100000}));
 for(const summary of [reg.summary(t),stat.calculate(t)]){
  equal(summary.n,capacity*100000);
  equal(summary.meanX,(capacity-1)/2);
 }
 fails(()=>stat.append(t),/Data Full/);
}
for(const [text,radix] of [['1021','BIN'],['181','OCT']])
 fails(()=>base.evaluate(text,radix),/Syntax ERROR/);
equal(units.convert(36,units.select('fx-991es-plus','19')),10);
for(const angle of [-360000,-360,360,360000]){
 const point=coord.coordinate('Rec',2,angle,'DEG');
 equal([point.first,point.second],[2,0]);
}
console.log(count+' Phase 17 checks passed');
