/* PLUS regression. The older ES-only Distr commands are not available.
 * Keep the numerical reference cases using supported integration and STAT.
 */
'use strict';
const assert=require('node:assert/strict');
const {probabilities,area,normalized,checkUnsupported}=require('./audit133/normal-integrals.cjs');
const R=require('../js/stat-regression'),S=require('../js/stat-editor');
let passed=0;
const check=(name,fn)=>{try{fn();passed++}catch(e){e.message=name+': '+e.message;throw e}};
const close=(v,w,t=5e-12)=>assert.ok(Math.abs(v-w)<=t*Math.max(1,Math.abs(w)),v+' != '+w);
const sample=()=>{
 const xs=[0,1,2,3,4,5,6,7,9,10],freq=[1,2,1,2,2,2,3,4,2,1];
 const table=S.create(false,true);
 table.regressionType='1VAR';
 table.rows=xs.map((X,i)=>({X,Y:null,FREQ:freq[i]}));
 return table;
};
check('manufacturer weighted sample n 20',()=>assert.equal(R.summary(sample()).n,20));
check('manufacturer weighted sample mean 5.1',()=>close(R.summary(sample()).meanX,5.1));
check('population SD not sample SD',()=>{
 const s=R.summary(sample());
 close(s.sdX,2.7549954627911823);
 assert.ok(Math.abs(s.sdX-s.sampleSDX)>0.05);
});
check('normalized X=3 example -0.762...',()=>{
 const t=normalized(3,R.summary(sample()));
 close(t,-0.7622517090726589);
 assert.equal(t.toFixed(3),'-0.762');
});
check('P(t) example 0.223',()=>{
 const t=normalized(3,R.summary(sample()));
 const p=probabilities(t).P;
 close(p,0.22295489479915048,2e-13);
 assert.equal(p.toFixed(3),'0.223');
});
check('R(t) X=7 example 0.245',()=>{
 const t=normalized(7,R.summary(sample()));
 close(t,0.6896563082085964);
 assert.equal(probabilities(t).R.toFixed(3),'0.245');
});
check('Q(t) left-of-zero has signed area',()=>{
 close(probabilities(-1).Q,-0.341344746068543);
});
check('P(0)=0.5',()=>assert.equal(probabilities(0).P,0.5));
check('Q(0)=0',()=>assert.equal(probabilities(0).Q,0));
check('R(0)=0.5',()=>assert.equal(probabilities(0).R,0.5));
for(const [t,p,r] of [
 [-4,0.00003167124183311998,0.9999683287581669],
 [-3,0.0013498980316300933,0.9986501019683699],
 [-2,0.02275013194817921,0.9772498680518208],
 [-1,0.15865525393145707,0.8413447460685429],
 [1,0.8413447460685429,0.15865525393145707],
 [2,0.9772498680518208,0.02275013194817921],
 [3,0.9986501019683699,0.0013498980316300933],
 [4,0.9999683287581669,0.00003167124183311998]
]){
 check('CDF '+t,()=>close(probabilities(t).P,p,3e-13));
 check('upper tail '+t,()=>close(probabilities(t).R,r,3e-13));
 check('P+R invariant '+t,()=>close(probabilities(t).P+probabilities(t).R,1));
 check('P-Q half relation '+t,()=>close(probabilities(t).P-probabilities(t).Q,.5));
}
for(const t of [-12,-10,-8,-5,-.2,0,.2,5,8,10,12]){
 check('P(t) symmetry '+t,()=>close(probabilities(t).P,probabilities(-t).R));
 check('Q(t) odd symmetry '+t,()=>close(probabilities(t).Q,-probabilities(-t).Q));
}

const table=sample(),before=JSON.stringify(table);
for(const x of [0,3,7,10])assert.ok(Number.isFinite(normalized(x,R.summary(table))));
assert.equal(JSON.stringify(table),before);
const models=require('../js/model-profiles');
assert.equal(models.hasFeature(models.MODEL,'basic-stat'),true);
assert.equal(models.supports(models.MODEL,'DIST'),false);
console.log('REA-084',passed,'weighted summary and integration checks passed');
