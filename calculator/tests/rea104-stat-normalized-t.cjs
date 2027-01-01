/* PLUS regression. The older ES-only Distr commands are not available.
 * Keep the numerical reference cases using supported integration and STAT.
 */
'use strict';
const assert=require('node:assert/strict');
const {probabilities,area,normalized,checkUnsupported}=require('./audit133/normal-integrals.cjs');
const REG=require('../js/stat-regression');
const data=(xs,weights)=>({paired:false,frequency:!!weights,regressionType:'1VAR',rows:xs.map((X,i)=>({X,Y:null,FREQ:weights?weights[i]:1}))});
const cases=[
 [data([2,4,6]),6,1.224744871391589],
 [data([2,4,6]),2,-1.224744871391589],
 [data([2,4,6]),4,0],
 [data([1,3,5],[1,3,2]),5,1.2126781251816647],
 [data([-5,0,5],[1,2,1]),-5,-Math.SQRT2],
 [data([10,20],[1,3]),10,-Math.sqrt(3)],
 [data([10,20],[1,3]),20,1/Math.sqrt(3)],
 [data([-9,1,7],[1,2,1]),1,0.17407765595569785]
];
for(const [table,x,want] of cases){
 const before=JSON.stringify(table),summary=REG.summary(table);
 assert.ok(Math.abs(normalized(x,summary)-want)<1e-11);
 assert.ok(Math.abs(summary.sdX-Math.sqrt(summary.varianceX))<1e-11);
 assert.equal(JSON.stringify(table),before);
 checkUnsupported('t',x);
}
for(const xs of [[1,1],[0,0,0]])assert.throws(()=>normalized(3,REG.summary(data(xs))),/Math ERROR/);
console.log('REA-104 population normalization via PLUS STAT and arithmetic passed');
