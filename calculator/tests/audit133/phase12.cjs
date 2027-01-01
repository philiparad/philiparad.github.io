'use strict';
const assert = require('node:assert/strict');
require('../../js/number-format');
const R = require('../../js/result-format');
const M = require('../../js/matrix-registers');
global.FreshTable = require('../../js/table-engine');
const lcd = require('../../js/display');

function tableCell(f) {
 const tableData = {columns:['X','F(X)'], row:0, col:1, dual:false, rows:[{x:1,f}]};
 const runs = lcd.getTextRuns({power:true,screen:'table-grid',mode:'TABLE',tableData});
 return runs.filter(t=>t.y===8 && t.x>=49).map(t=>t.c).join('');
}
assert.equal(tableCell(-1/3), '-0.33333333');
assert.equal(tableCell(-2/3), '-0.66666667');
assert.equal(tableCell(-1e-99), '-1e-99');
assert.equal(tableCell(null), 'ERROR');

const matrix = data=>M.create(2,2,data);
const a = matrix([[1,2],[3,4]]);
const inverse = M.inverse(a);
assert.deepEqual(inverse.data,[[-2,1],[1.5,-0.5]]);
assert.deepEqual(M.multiply(inverse,a),M.identity(2));
assert.equal(M.inverse(matrix([[1,1e-17],[0,1]])).data[0][1],-1e-17);
assert.throws(()=>M.inverse(matrix([[1,2],[2,4]])),/Math ERROR/);

function fraction(n,d) {
 const exactRational = {numerator:String(n),denominator:String(d)};
 const result = R.calculate(Number(n)/Number(d),n+'/'+d,{math:true,format:'Norm2'},{exactRational});
 assert.deepEqual(result.fraction,exactRational);
 return result.chosen.text;
}
assert.equal(fraction(1,'1'+'0'.repeat(99)), '1×10^-99');
assert.equal(fraction(-1,'1'+'0'.repeat(99)), '-1×10^-99');
assert.equal(fraction(836310949,'5'+'0'.repeat(35)), '1.672621898×10^-27');
assert.equal(fraction(1,3),'1/3');
console.log('Phase 12 LCD, inverse and exact fraction checks passed');
