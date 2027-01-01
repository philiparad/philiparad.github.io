'use strict';
const assert=require('node:assert/strict');
const N=require('../../js/number-format');
const C=require('../../js/complex-engine');
const R=require('../../js/stat-regression');
const E=require('../../js/equation-engine');
const X=require('../../js/eqn-exact');
const T=require('../../js/table-engine');
const indicators=require('../../js/lcd-indicators');
const fix={format:'Fix',digits:2},sci={format:'Sci',digits:3};
const comma={decimalSeparator:'comma'},fixedComma={...fix,...comma};
let count=0;
function check(value,expected){
 assert.deepEqual(value,expected);
 count++;
}
const z=C.complex(1/3,-1/3);
check(C.format(z,'DEG','rectangular',fix),'0.33-0.33i');
check(C.components(z,'DEG','rectangular',fixedComma),['0,33','-0,33i']);
check(C.format(C.complex(3,4),'DEG','rectangular',sci),'3.00×10^0+4.00×10^0i');
check(C.format(C.complex(0,1),'DEG','polar',fix),'1.00∠90.00');
check(C.format(C.complex(0,-1),'DEG','rectangular',fix),'-1.00i');
check(C.format(C.complex(2,1),'DEG','rectangular',{}),'2+i');
check(z,{re:1/3,im:-1/3});
check(C.format(C.mul(z,C.complex(3)),'DEG','rectangular',fix),'1.00-1.00i');
check(N.format(-0,fixedComma),'0,00');
check(N.format(0,{...sci,...comma}),'0,00×10^0');
check(N.format(-0.004,fix),'0.00');
check(N.format(0,{format:'Fix',digits:0}),'0');
check(N.format(1.005,fix),'1.01');
check(N.format(9.999,sci),'1.00×10^1');

const summary=R.summary({paired:false,frequency:false,rows:[{X:1},{X:2},{X:4}]});
check(R.varLines(summary,false,fix)[1],'Mean X = 2.33');
check(R.varLines(summary,false,sci)[1],'Mean X = 2.33×10^0');
check(R.varLines(summary,false,fixedComma)[1],'Mean X = 2,33');
check(R.format(1.5,comma),'1,5');
check(R.format(null,fix),'N/A');
check(summary.meanX,7/3);
check(R.sumLines(summary,false,fix)[1],'Sum X = 7.00');
check(R.minMaxLines(summary,false,fix),['minX = 1.00','maxX = 4.00']);
check(R.regLines({type:'QUAD',A:0,B:-1,C:1},fix),['A = 0.00','B = -1.00','C = 1.00']);

const roots=X.decorate(E.quadratic([3,0,-1]),[3,0,-1]).solutions;
for(const [settings,expected] of [
 [fix,['-0.58','0.58']],[fixedComma,['-0,58','0,58']],
 [sci,['-5.77×10^-1','5.77×10^-1']],[{},['-√3/3','√3/3']]
])check(roots.map(root=>X.display(root,true,settings)),expected);
check(X.display({complex:{re:1,im:-2}},true,fix),'1.00-2.00i');
check(Math.abs(roots[0].value+Math.sqrt(1/3))<1e-14,true);
check(T.format(null,fix),'ERROR');
check(T.format(1/3,fix),'0.33');
check(T.format(1/3,sci),'3.33×10^-1');
check(T.detail({columns:['X','F(X)'],row:0,col:1,rows:[{x:1,f:1/3}]},fixedComma),'F(X) = 0,33');
for(const mode of ['CMPLX','STAT','EQN','TABLE']){
 for(const [settings,flag] of [[fix,'FIX'],[sci,'SCI'],[comma,'']]){
  check(indicators.derive({power:true,mode,screen:'result',...settings}).format,flag);
 }
}
console.log(count+' Phase 16 checks passed');
