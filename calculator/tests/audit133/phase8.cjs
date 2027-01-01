'use strict';
const assert=require('node:assert/strict');
const M=require('../../js/matrix-registers');
const matrix=data=>M.create(data.length,data[0].length,data);
const det=data=>M.det(matrix(data));
const dot=(u,v)=>M.multiply(matrix([u]),matrix(v.map(x=>[x]))).data[0][0];

assert.equal(det([[.1,.3],[.3,.9]]),0);
assert.equal(det([[.1,.3],[.3,.9000000000000001]]),1e-17);
assert.equal(det([[-1e-50]]),-1e-50);
assert.equal(det([[1e-40,0],[0,1e-40]]),1e-80);
assert.equal(det([[1e90,0,0],[0,1e-90,0],[0,0,1]]),1);
for(const n of [1e8,1e9,1e12,1e15]){
 const rows=[[n,n-1],[n+1,n]];
 assert.equal(det(rows),1);
 assert.equal(det(rows.slice().reverse()),-1);
 const square=[[n,n-1,0],[n+1,n,0],[0,0,1]];
 assert.equal(det(square),1);
 // Add row 1 to row 3, then column 1 to column 3. Determinant stays 1.
 assert.equal(det([[n,n-1,n],[n+1,n,n+1],[n,n-1,n+1]]),1);
 const adjugate=matrix([[n,1-n],[-n-1,n]]);
 assert.deepEqual(M.multiply(matrix(rows),adjugate),M.identity(2));
 assert.equal(det([square[2],square[1],square[0]]),-1);
 assert.equal(dot([n,1,-n],[n,1,n]),1);
 assert.equal(dot([n,-1,-n],[n,1,n]),-1);
 assert.equal(dot([n,n-1],[n,-n-1]),1);
}
assert.equal(dot([.1,-.3],[.9,.3]),0);
assert.equal(dot([1e90,1e-90,-1e90],[1e90,1,1e90]),1e-90);
const grid=(n,f)=>Array.from({length:n},(_,i)=>f(i));
for(let r=1;r<=3;r++)for(let k=1;k<=3;k++)for(let c=1;c<=3;c++){
 const a=matrix(grid(r,i=>grid(k,j=>(i+j+1)/10)));
 const b=matrix(grid(k,j=>grid(c,h=>(h-j-1)/100)));
 const expected=grid(r,i=>grid(c,h=>
  grid(k,j=>(i+j+1)*(h-j-1)).reduce((x,y)=>x+y,0)/1000));
 assert.deepEqual(M.multiply(a,b).data,expected);
}
assert.throws(()=>det([[1,2]]),/Dimension ERROR/);
assert.throws(()=>det([[1e90,0],[0,1e90]]),/Argument ERROR/);
const store=M.store();
M.set(store,'MatA',matrix([[1e90]]));
M.set(store,'MatB',M.identity(1));
M.expression(store,'MatB*MatB');
const before=JSON.stringify(store);
assert.throws(()=>M.expression(store,'MatA*MatA'),/Argument ERROR/);
assert.equal(JSON.stringify(store),before);
assert.deepEqual(M.multiply(M.identity(2),M.inverse(M.identity(2))),M.identity(2));
console.log('Phase 8 matrix arithmetic and state checks passed');
