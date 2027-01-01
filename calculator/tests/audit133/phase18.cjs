'use strict';
const assert=require('node:assert/strict');
require('../../js/number-format');
require('../../js/exact-symbolic');
const R=require('../../js/result-format');
const E=require('../../js/structured-editor');
const LCD=require('../../js/display');
const V=require('../../js/lcd-viewport');
let count=0;
function equal(actual,expected){assert.deepEqual(actual,expected);count++}
function result(source,value,settings={},options={}){
 return R.calculate(value,source,{angle:'RAD',...settings},options).chosen;
}
for(const [s,v,t] of [
 ['sqrt(2)+sqrt(3)',Math.SQRT2+Math.sqrt(3),'√2+√3'],
 ['sqrt(8)-sqrt(3)',Math.sqrt(8)-Math.sqrt(3),'2√2-√3'],
 ['sqrt(2)+sqrt(8)',3*Math.SQRT2,'3√2'],
 ['acos(0)',Math.PI/2,'π/2'],['sin(pi/6)',0.5,'1/2'],
 ['cos(π/4)',Math.SQRT1_2,'√2/2'],['sin(-pi/6)',-0.5,'-1/2'],
 ['sin(13*pi/6)',0.5,'1/2']
]){
 equal(result(s,v).text,t);
 for(const settings of [{math:false},{outputMath:false},{format:'Fix',digits:3}])
  equal(result(s,v,settings).kind,'decimal');
 equal(result(s,v,{}, {decimal:true}).kind,'decimal');
}
for(const [s,v] of [['acos(0)',1],['sin(pi/6)',0.4],['sin(0.5235987756)',0.5],
 ['sqrt(2)+sqrt(3)',3],['sqrt(2)+sqrt(3)+sqrt(5)',5.38]])
 equal(result(s,v).kind,'decimal');
for(const k of [318309,318310,-318309,-318310,1000000])
 equal(result(k+'*pi',k*Math.PI).kind,Math.abs(k*Math.PI)<1e6?'pi':'decimal');
function rows(state){
 const lines={};
 for(const {x,y,c} of LCD.getTextRuns({power:true,math:true,screen:'result',mode:'COMP',...state})){
  assert.ok(x>=0&&x+3<=V.width&&y>=0&&y+5<V.height,JSON.stringify({x,y,c}));
  lines[y]=(lines[y]||'')+c;
 }
 return lines;
}
equal(rows({result:'1×10^40'}),{18:'40',25:'1×10'});
equal(rows({result:'1e-14i',mode:'CMPLX'}),{18:'-14',25:'1×10i'});
equal(rows({input:'pi/2',result:'π/2'}),{8:'π/2',16:'π',24:'2'});
equal(rows({result:'√2/2'}),{16:'2',24:'2'});
const ed=E.fromString('1');
E.template(ed,'exp10');
E.insert(ed,'-14');E.insert(ed,'*');E.insert(ed,'i');
equal(E.serialize(ed),'1E-14*i');
equal(ed.path,[]);
const chars=s=>E.fromString(s).root;
for(const type of ['integral','derivative']){
 const parts=type==='integral'?{lower:chars('0'),upper:chars('1')}:{at:chars('3')};
 parts.expression=chars('X^2');
 const editor={...E.create(),root:[{type,parts}]};
 const lines=rows({editor,result:'6',viewport:{inputY:9}});
 equal(lines[1],type==='integral'?'12':'d2');
 equal(lines[8],type==='integral'?'0':'dxx=3');
 equal(lines[6],type==='integral'?'Xdx':'X');
}
for(const [source,label] of [['(299792458)','c₀'],['((1)*2.54)','1 in→cm']]){
 const editor=E.fromString(source);
 editor.root[0].lcdToken={source,label};
 equal(rows({editor,input:source})[8],label);
 equal(rows({editor,input:source,screen:'edit',cursor:2})[8],source.replace('*','×'));
 equal(rows({editor,input:source.slice(0,-1)})[8],source.slice(0,-1).replace('*','×'));
}
console.log(count+' Phase 18 checks passed');
