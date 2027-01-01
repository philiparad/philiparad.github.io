'use strict';
const assert=require('node:assert/strict');
const reg=require('../../js/stat-regression');
const fit=points=>reg.fit({paired:true,frequency:true,
 rows:points.map(([X,Y,FREQ=1])=>({X,Y,FREQ}))},'QUAD');
function coefficients(m,a,b,c){
 assert.deepEqual([m.A,m.B,m.C],[a,b,c]);
}
const line=[[1,3],[2,5],[3,7]];
const parabola=[[1,1],[2,4],[3,9]];
for(const weights of [[1,1,1],[2,1,3],[99998,1,1]]){
 const weighted=rows=>rows.map(([x,y],i)=>[x,y,weights[i]]);
 for(const order of [[0,1,2],[2,1,0],[1,2,0]]){
  const model=rows=>fit(order.map(i=>weighted(rows)[i]));
  const linear=model(line);
  coefficients(linear,1,2,0);
  assert.deepEqual(reg.estimateX(linear,9),[4]);
  const curve=model(parabola);
  coefficients(curve,0,0,1);
  assert.deepEqual(reg.estimateX(curve,0),[0,0]);
  assert.deepEqual(reg.estimateX(curve,4),[-2,2]);
  assert.throws(()=>reg.estimateX(curve,-1),/Math ERROR/);
 }
}
const noisy=[[-2,4],[-1,1,2],[0,3,3],[1,1,2],[2,4],[100,123,0]];
const weighted=fit(noisy);
coefficients(weighted,1.8,0,.4);
assert.deepEqual(weighted,fit(noisy.flatMap(([x,y,w=1])=>Array(w).fill([x,y]))));
coefficients(fit([[.1,.03],[.2,.05],[.3,.07]]),.01,.2,0);
const tiny=fit([[-1,1e-20],[0,0],[1,1e-20]]);
coefficients(tiny,0,0,1e-20);
assert.deepEqual(reg.estimateX(tiny,1e-20),[-1,1]);
coefficients(fit([[-1e90,1],[0,0],[1e90,1]]),0,0,1e-180);
assert.throws(()=>fit([[1,1,2],[1,1],[2,4],[3,9,0]]),/Math ERROR/);
assert.throws(()=>reg.estimateX(fit([[1,5],[2,5],[3,5]]),5),/Math ERROR/);
console.log('Phase 7 weighted regression checks passed');
