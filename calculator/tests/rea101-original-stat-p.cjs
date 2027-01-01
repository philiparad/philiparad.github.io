/* PLUS regression. The older ES-only Distr commands are not available.
 * Keep the numerical reference cases using supported integration and STAT.
 */
'use strict';
const assert=require('node:assert/strict');
const {probabilities,area,normalized,checkUnsupported}=require('./audit133/normal-integrals.cjs');
for(const [t,p] of [
 [0,0.5],[-0,0.5],
 [-1,0.1586552539314570514],[1,0.8413447460685429486],
 [-2,0.0227501319481792072],[2,0.9772498680518207928],
 [-3,0.0013498980316300945],[3,0.9986501019683699055],
 [-4,0.00003167124183311992],[4,0.99996832875816688],
 [-6,9.865876450376981e-10],[-8,6.22096057427178e-16],
 [-10,7.61985302416047e-24],[-12,1.77648211207768e-33],
 [6,0.9999999990134124],[10,1]
]){
 const result=probabilities(t);
 assert.ok(Math.abs(result.P-p)<=Math.max(1e-45,Math.abs(p)*2e-12),'lower tail '+t);
 assert.ok(Math.abs(result.P+probabilities(-t).P-1)<1e-12);
 checkUnsupported('P',t);
}
const app=require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/app.js'),'utf8');
const menu=app.slice(app.indexOf('function statMenu(){'),app.indexOf('function statAdvance(){'));
assert.match(menu,/7\. Reg/);
assert.doesNotMatch(menu,/Distr/);
console.log('REA-101 lower-tail integrals and PLUS menu passed');
