/* PLUS regression. The older ES-only Distr commands are not available.
 * Keep the numerical reference cases using supported integration and STAT.
 */
'use strict';
const assert=require('node:assert/strict');
const {probabilities,area,normalized,checkUnsupported}=require('./audit133/normal-integrals.cjs');
const cases=[
 [0,0.5],[1,0.841344746068543],[-1,0.158655253931457],
 [2,0.977249868051821],[-2,0.0227501319481792],
 [3,0.99865010196837],[-3,0.00134989803163009],
 [-5,2.86651571879193e-7],[-8,6.22096057427178e-16],
 [-10,7.61985302416047e-24],[5,0.999999713348428],
 [8,0.9999999999999993]
];
for(const [x,expected] of cases){
 const result=probabilities(x);
 const actual=result.P;
 assert.ok(Math.abs(actual-expected)<=Math.max(1e-45,Math.abs(expected)*2e-10),
  'P at '+x+' expected '+expected+' got '+actual);
 assert.ok(Math.abs(result.P+result.R-1)<1e-12);
 assert.ok(Math.abs(result.P-result.Q-.5)<1e-12);
 assert.ok(Math.abs(area(-x,x)-2*result.Q)<1e-12);
 checkUnsupported('P',x);
}
console.log(cases.length,'P reference integrals and command exclusions passed');
