/* PLUS regression. The older ES-only Distr commands are not available.
 * Keep the numerical reference cases using supported integration and STAT.
 */
'use strict';
const assert=require('node:assert/strict');
const {probabilities,area,normalized,checkUnsupported}=require('./audit133/normal-integrals.cjs');
const cases=[
 [0,0],[1,0.341344746068543],[-1,-0.341344746068543],
 [2,0.477249868051821],[-2,-0.477249868051821],
 [3,0.49865010196837],[-3,-0.49865010196837],
 [5,0.499999713348428],[-5,-0.499999713348428],
 [8,0.4999999999999993],[-8,-0.4999999999999993],
 [10,0.5],[-10,-0.5]
];
for(const [x,expected] of cases){
 const result=probabilities(x);
 const actual=result.Q;
 assert.ok(Math.abs(actual-expected)<=Math.max(1e-45,Math.abs(expected)*2e-10),
  'Q at '+x+' expected '+expected+' got '+actual);
 assert.ok(Math.abs(result.P+result.R-1)<1e-12);
 assert.ok(Math.abs(result.P-result.Q-.5)<1e-12);
 assert.ok(Math.abs(area(-x,x)-2*result.Q)<1e-12);
 checkUnsupported('Q',x);
}
console.log(cases.length,'Q reference integrals and command exclusions passed');
