'use strict';
const assert=require('node:assert/strict');
const LCD=require('../../js/display');
const V=require('../../js/lcd-viewport');
const C=require('../../js/metric-conversions');
const D=require('../../js/decimal-core');
const E=require('../../js/structured-editor');
let checks=0;
function equal(actual,expected){
 assert.deepEqual(actual,expected);
 checks++;
}
function rows(state){
 const output={};
 for(const {x,y,c} of LCD.getTextRuns({power:true,math:true,mode:'COMP',screen:'result',...state})){
  assert.ok(x>=0 && x+3<=V.width && y>=0 && y+5<V.height,JSON.stringify({x,y,c}));
  output[y]=(output[y]||'')+c;
 }
 return output;
}
function chars(text){return E.fromString(text).root}
const frac=d=>({type:'fraction',parts:{numerator:chars('1'),denominator:chars(d)}});
const sum={type:'summation',parts:{lower:chars('-2'),upper:chars('10'),expression:chars('X+1')}};
for(const [root,upper,body,lower] of [
 [[frac('2'),...chars('+'),frac('3')],'11','+','23'],
 [[sum],'10','X+1','-2']
]){
 const editor={...E.create(),root};
 const output=rows({editor,viewport:{inputY:8},result:'42'});
 equal([output[1],output[5],output[8],output[25]],[upper,body,lower,'42']);
}
const vector={dimension:3,data:[-3/7,4/7,-1e-99]};
const output=rows({mode:'VECTOR',screen:'vector-result',vectorView:{name:'VctAns',index:2,vector}});
equal(output[8],' X =-0.428571428571');
equal(output[16],' Y =0.571428571429');
equal(output[24],'>Z =-1e-99');
equal(vector.data,[-3/7,4/7,-1e-99]);

for(const [kind,first,second] of [
 ['complex','0.333333333333','+0.333333333333i'],
 ['complex','-1.23456789e-15','-9.87654321e+23i'],
 ['complex','1.23456789e+24','∠-1.23456789e-12'],
 ['coordinate','r=2.236067977','θ=63.43494882'],
 ['coordinate','X=-0.7071067812','Y=0.7071067812']
]){
 const result=first+(kind==='complex'?'':'  ')+second;
 const mode=kind==='complex'?'CMPLX':'COMP';
 const text=rows({mode,result,resultPresentation:{chosen:{kind}},viewport:{resultX:result.length-23}});
 equal([text[17],text[25]],[first,second]);
}
equal(rows({mode:'CMPLX',result:'1+i',resultPresentation:{chosen:{kind:'complex'}}})[25],'1+i');
equal(rows({screen:'flow-result',outputLines:['xHat1 = -2','xHat2 = 2']}),{7:'xHat1 = -2',15:'xHat2 = 2'});
const speed=C.select('fx-991es-plus','19'),reverse=C.select('fx-991es-plus','20');
for(const [kmh,ms] of [[36,10],[90,25],[0,0],[-18,-5],[3.6,1]]){
 equal(C.convert(kmh,speed),ms);
 equal(C.convert(ms,reverse),kmh);
 equal(D.evaluate(C.literal(speed,String(kmh))),ms);
 equal(D.evaluate(C.literal(reverse,String(ms))),kmh);
}
equal(D.evaluate(C.insert('2+36',speed)),12);
equal(D.evaluate(C.literal(speed,'36')+'-10'),0);
console.log(checks+' Phase 14 checks passed');
