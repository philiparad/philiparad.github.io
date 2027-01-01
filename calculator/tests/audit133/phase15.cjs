'use strict';
const assert=require('node:assert/strict');
const base=require('../../js/base-n');
const calc=require('../../js/calc-substitution');
const math=require('../../js/math-engine');
const vector=require('../../js/vector-registers');
const matrix=require('../../js/matrix-registers');
const registers=Array.from('ABCDEFMXY');
const prepare=expression=>calc.prepare(expression,registers);
let count=0;
function check(actual,expected){
 assert.deepEqual(actual,expected);
 count++;
}
for(const [src,names] of [
 ['Sum(X^2,1,5)',[]],['Sum(X+A,B,X)',['A','B','X']],
 ['Sum(Y*X+Y,1,A)',['Y','A']],['Diff(X^2,A)',['A']],
 ['Integral(X+Y,X,B)',['Y','X','B']],['X+Y:X*Y',['X','Y']],
 ['Y=X^2',['X']],['Ans+A+X+A',['A','X']]
])check(prepare(src).names,names);
const memory={X:9,Y:8,A:7};
const multi=calc.evaluate(prepare('X+Y:X*Y'),{X:'2',Y:'3'},{memory,math});
check(multi.statementResults.map(item=>item.value),[5,6]);
check(multi.value,6);
check(multi.changes,{X:2,Y:3});
check(memory,{X:9,Y:8,A:7});

const vectors=vector.store();
vector.set(vectors,'VctA',vector.create(2,[3,4]));
check(vector.expression(vectors,'Abs(VctA)'),5);
check(vector.expression(vectors,'VctA·VctA'),25);
const matrices=matrix.store();
matrix.set(matrices,'MatA',matrix.create(2,2,[[1,2],[3,4]]));
check(matrix.expression(matrices,'det(MatA)'),-2);
check(matrix.expression(matrices,'Trn(MatA)').data,[[1,3],[2,4]]);

for(const radix of ['DEC','BIN','OCT','HEX']){
 const evalBase=(expr,ans)=>base.evaluate(expr,radix,'fx-991es-plus',ans);
 check(evalBase('Ans+1',10),11n);
 check(evalBase('Ans*Ans',-3),9n);
 check(evalBase('Not(Ans)',0),-1n);
 const {min,max}=base.range(radix);
 check(evalBase('Ans',Number(min)),min);
 check(evalBase('Ans',Number(max)),max);
 for(const invalid of [Number(min)-1,Number(max)+1,0.5,NaN,Infinity]){
  assert.throws(()=>evalBase('Ans',invalid),/Math ERROR/);
  count++;
 }
}
check(base.evaluate('A+Ans','HEX',undefined,10),20n);

async function checkSum(){
 const session=prepare('Sum(X+A,1,3)');
 const output=await calc.evaluate(session,{A:'2'},{memory,math,runNumeric:async(kind,data)=>{
  check(kind,'SUM');
  check(data.memory,{X:9,Y:8,A:2});
  return {value:math.summation(x=>math.evaluate(data.expression,{memory:{...data.memory,X:x}}),1,3)};
 }});
 check(output.value,12);
 check(output.changes,{A:2});
 await assert.rejects(calc.evaluate(session,{A:'2'},{memory,math,
  runNumeric:async()=>{throw Error('Math ERROR')}}),/Math ERROR/);
 count++;
 check(memory,{X:9,Y:8,A:7});
 console.log(count+' Phase 15 checks passed');
}
checkSum().catch(err=>{console.error(err);process.exitCode=1});
