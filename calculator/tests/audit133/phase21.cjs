'use strict';
const assert=require('node:assert/strict');
const T=require('../../js/teaching-tools');
const constants=require('../../js/scientific-constants');
const natural={kind:'fraction',text:'1/3',numerator:1,denominator:3,privateData:'omit'};
const decimal={kind:'decimal',text:'0.3333333333'};
const s={power:true,screen:'result',result:'1/3',model:'fx-991es-plus',
 resultPresentation:{chosen:natural,natural,decimal},input:'a',resultSource:'a',
 editor:{root:[{lcdToken:{source:'a',unit:'cm'}}]}};
const before=JSON.stringify(s);
assert.deepEqual(T.boardAnswer(s),{display:'1/3'});
assert.deepEqual(T.boardAnswer(s,true),{display:'1/3',math:{kind:'fraction',text:'1/3',
 exact:{kind:'fraction',text:'1/3',numerator:'1',denominator:'3'},decimal:decimal.text,unit:'cm'}});
assert.equal(JSON.stringify(s),before);
for(const change of [{power:false},{screen:'edit'},{screen:'error'},{result:'2'},{resultPresentation:null}])
 assert.equal(T.boardAnswer({...s,...change},true),null);
for(const text of [' ','a'.repeat(161),'1\n2','\ufffc','1\u007f'])
 assert.equal(T.boardAnswer({...s,result:text,resultPresentation:{chosen:{text}}}),null);
for(const change of [{input:'a+1'},{resultSource:'a+1'},{editor:null}])
 assert.equal(T.comparison({...s,...change}).unit,'');
for(const {code,unit} of constants.ITEMS){
 const editor={root:[{lcdToken:{source:'a',code}}]};
 assert.equal(T.comparison({...s,editor}).unit,unit);
}
assert.deepEqual(T.cellDetail({screen:'matrix-table',matrixEditor:{
 name:'MatA',row:1,col:2,editing:true,buffer:'-0.00'}}),
 {label:'MatA · Row 2 · Column 3',value:'-0.00'});
assert.equal(T.cellDetail(s),null);
assert.deepEqual(T.errorDetail({screen:'error',errorSource:'1++2',errorOffset:2}),
 {before:'1+',mark:'+',after:'2'});
assert.equal(T.errorDetail({screen:'error',errorSource:'1+',errorOffset:20}).mark,'▏');
assert.equal(T.errorDetail(s),null);
console.log('Phase 21 teaching details and answer transfer passed');
