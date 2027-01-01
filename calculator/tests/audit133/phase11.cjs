'use strict';
const assert=require('node:assert/strict');
const {coordinate}=require('../../js/coordinates');
let checks=0;
function near(actual,expected){
 if(expected===0)assert.equal(actual,0);
 else assert.ok(Math.abs(actual/expected-1)<1e-12,actual+' expected '+expected);
 checks++;
}
for(const [unit,quarter] of [['DEG',90],['RAD',Math.PI/2],['GRAD',100]]){
 const rec=(r,t)=>coordinate('Rec',r,t,unit);
 const pol=(x,y)=>coordinate('Pol',x,y,unit);
 for(const radius of [1e-14,-1e-14,1e15]){
  for(const turns of [-6,-3,-2,-1,0,1,2,3,4,5,6]){
   const point=rec(radius,turns*quarter);
   near(point.first,radius*[1,0,-1,0][(turns+8)%4]);
   near(point.second,radius*[0,1,0,-1][(turns+8)%4]);
  }
 }
 for(const [x,y] of [[1e-14,0],[0,-1e-14],[1e15,1],[1e15,-1],[1e15,1e-14],[3e-30,4e-30]]){
  const p=pol(x,y);
  near(p.first,Math.hypot(x,y));
  const point=rec(p.first,p.second);
  near(point.first,x);
  near(point.second,y);
 }
 const delta=quarter*Number.EPSILON;
 assert.ok(rec(1,quarter-delta).first>0);
 assert.ok(rec(1,quarter+delta).first<0);
 checks+=2;
 near(pol(-1,-0).second,2*quarter);
 if(unit!=='RAD'){
  for(const sign of [-1,1]){
   const whole=rec(2,sign*4000*quarter);
   near(whole.first,2);
   near(whole.second,0);
  }
 }
}
console.log(checks,'coordinate precision checks passed');
