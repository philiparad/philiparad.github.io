'use strict';
const assert=require('node:assert/strict');
const stats=require('../../js/stat-editor');
const regression=require('../../js/stat-regression');
const units=require('../../js/metric-conversions');
const viewport=require('../../js/lcd-viewport');
const lcd=require('../../js/display');
let count=0;
function equal(a,b){assert.deepEqual(a,b);count++}
const rows=[{X:1,Y:2,FREQ:1},{X:3,Y:4,FREQ:1}];
const summary=regression.summary({paired:true,frequency:true,rows});
const {lcdLine}=regression;
const variables=regression.varLines(summary,true);
equal(variables.map(lcdLine),[
 'n = 2','x̄ = 2','σx = 1','sx = 1.41421356237',
 'ȳ = 3','σy = 1','sy = 1.41421356237'
]);
equal(regression.sumLines(summary,true).map(lcdLine),[
 'Σx² = 10','Σx = 4','Σy² = 20','Σy = 6','Σxy = 14',
 'Σx³ = 28','Σx²y = 38','Σx⁴ = 82'
]);
equal(variables[1],'Mean X = 2');
equal(lcdLine('Mean X = 2,33'),'x̄ = 2,33');
equal(lcdLine('xHat1 = -2'),'x̂₁ = -2');
equal(lcdLine('xHat2 = 2'),'x̂₂ = 2');
equal(lcdLine('yHat = 3'),'ŷ = 3');
equal(lcdLine('xHat = 2'),'x̂ = 2');
equal(lcdLine('Repeated root'),'Repeated root');
equal(lcdLine('s Y = Math ERROR'),'sy = Math ERROR');
equal(lcdLine('maxY = 4'),'maxY = 4');
const model={type:'QUAD',A:4,B:-4,C:1};
equal(regression.estimateX(model,0),[2,2]);
equal(regression.estimateX(model,1),[1,3]);
function state(line){
 return {mode:'STAT',power:true,screen:'flow-result',outputLines:[line]};
}
for(const [key,base] of [['Mean X','x'],['Mean Y','y'],['xHat','x'],['yHat','y']]){
 const line=lcdLine(key+' = 12345678901234567890');
 const view=viewport.scrollLine([line],0,0);
 equal(view.max,1);
 equal(viewport.scrollLine([line],0,1).lines,[' = 12345678901234567890']);
 // The accent adds LCD ink above the ordinary letter.
 const ink=name=>lcd.rasterize(state(name+' = 0')).reduce((a,b)=>a+b,0);
 equal(ink(key)>ink(base),true);
}
for(const [name,text] of [['Sum X2','Σx²'],['Sum XY','Σxy'],['Sigma X','σx'],['s Y','sy'],['xHat1','x₁']]){
 equal(lcd.getTextRuns(state(name+' = 2')).map(t=>t.c).join(''),text+' = 2');
}
for(const [paired,frequency,capacity] of [[false,false,80],[false,true,40],[true,false,40],[true,true,26]]){
 const t=stats.create(paired,frequency);
 equal(stats.rowCapacity(t),capacity);
 for(let i=1;i<capacity;i++)stats.append(t);
 t.rows[t.row].X=5;
 if(paired)t.rows[t.row].Y=4;
 t.col=stats.columns(paired,frequency).length-1;
 stats.type(t,'7');stats.commit(t);stats.load(t);
 equal(t.buffer,'7');
 equal(t.error,'');
 assert.throws(()=>stats.insert(t),/Data Full/);count++;
 equal(t.rows.length,capacity);
 equal(t.rows.at(-1)[stats.active(t)],7);
}
const convert=(value,code)=>units.convert(value,units.select('fx-991es-plus',code));
equal(convert(16,'21'),453.59232);
equal(convert(100,'22').toFixed(9),'3.527396584');
equal(convert(1,'23'),0.45359237);
equal(convert(convert(16,'21'),'22'),16);
equal((convert(1,'23')*1000-convert(16,'21')).toFixed(5),'0.00005');
console.log(count+' Phase 19 checks passed');
