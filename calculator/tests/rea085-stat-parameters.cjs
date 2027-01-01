/* REA-085: PLUS STAT summaries, menu order and arithmetic. */
'use strict';
const assert=require('node:assert/strict');
const E=require('../js/stat-editor.js'),R=require('../js/stat-regression.js'),M=require('../js/math-engine.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' vs '+b);
function sample(paired=false,quadratic=false){
 const table=E.create(paired,true);table.regressionType=paired?(quadratic?'QUAD':'LIN'):'1VAR';
 table.rows=paired?[
  {X:1,Y:3,FREQ:1},{X:2,Y:5,FREQ:1},{X:3,Y:7,FREQ:1},
  {X:4,Y:9,FREQ:1}
 ]:[{X:1,Y:null,FREQ:2},{X:2,Y:null,FREQ:3},{X:3,Y:null,FREQ:1}];
 return table;
}
for(const paired of [false,true]){
 const table=sample(paired),before=JSON.stringify(table),s=R.summary(table);
 const labels=lines=>lines.map(line=>R.lcdLine(line).split(' = ')[0].normalize('NFC'));
 assert.deepEqual(labels(R.sumLines(s,paired)),paired?
  ['Σx²','Σx','Σy²','Σy','Σxy','Σx³','Σx²y','Σx⁴']:['Σx²','Σx']);
 assert.deepEqual(labels(R.varLines(s,paired)),paired?
  ['n','x̄','σx','sx','ȳ','σy','sy']:['n','x̄','σx','sx']);
 assert.deepEqual(labels(R.minMaxLines(s,paired)),paired?
  ['minX','maxX','minY','maxY']:['minX','maxX']);
 const memory={A:s.meanX,B:s.n};
 close(M.evaluate('A*B',{memory}),s.sumX);
 close(M.evaluate('Ans+B',{ans:s.sumX,memory}),s.sumX+s.n);
 assert.equal(JSON.stringify(table),before);
}
const stats=R.summary(sample());
for(const [key,want] of Object.entries({n:6,sumX2:23,sumX:11,meanX:11/6,
 sdX:Math.sqrt(17/36),sampleSDX:Math.sqrt(17/30),minX:1,maxX:3}))close(stats[key],want);
const paired=sample(true),lin=R.fit(paired,'LIN');
assert.deepEqual(R.regLines(lin),['A = 1','B = 2','r = 1']);
close(R.estimateY(lin,5),11);
close(R.estimateX(lin,11)[0],5);
assert.throws(()=>M.evaluate('StatMeanX',{mode:'STAT'}),/Variable ERROR/);
console.log('REA-085 PLUS STAT menu order, weighted results and arithmetic passed');
