'use strict';
const assert=require('node:assert/strict');
const {announcement,limitHint,translate}=require('../../js/keyboard');
const stat=require('../../js/stat-editor');
const base={power:true,screen:'error',mode:'COMP'};
for(const [error,pattern] of [['Stack ERROR',/nested/],['Time Out',/precision/],
 ["Can't Solve",/starting value/],['Math ERROR',/domain/],['Insufficient MEM',/Reduce/]]){
 assert.match(limitHint({...base,error}),pattern);
 assert.equal(limitHint({...base,error,power:false}),'');
 assert.equal(limitHint({...base,error,screen:'edit'}),'');
}
for(const [paired,freq,capacity] of [[false,false,80],[false,true,40],[true,false,40],[true,true,26]]){
 const statTable=stat.create(paired,freq);
 statTable.error='Data Full';
 assert.match(limitHint({...base,screen:'stat-table',statTable}),new RegExp(capacity+' rows'));
}
assert.match(limitHint({...base,screen:'flow-result',outputLines:["Can't Solve"]}),/converge/);
assert.match(limitHint({...base,screen:'prompt',mode:'TABLE',info:'Argument ERROR'}),/positive Step/);
assert.match(limitHint({...base,error:'Argument ERROR',errorSource:'Sum(X,1,100001)'}),/100,000/);
assert.equal(limitHint({...base,error:'Argument ERROR',errorSource:'sin(1,2)'}),'');
assert.equal(announcement({power:false},'old result',''),'Calculator off');
assert.equal(announcement({...base,screen:'calculating'},'old result',''),'Calculating');
assert.equal(announcement({...base,screen:'menu',menuTitle:'MODE',menu:[{number:1,label:'1. COMP'}]},'',''),'MODE, 1. COMP');
assert.equal(announcement({...base,alpha:true},'x','hint'),'ALPHA, x. hint');
for(const key of ['Tab','?','Enter','Escape'])assert.equal(translate({key,target:null}),null);
console.log('Phase 22 limits, announcements and keyboard routing passed');
