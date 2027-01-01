// Independent numerical expectations. Red cases are failures, never passes.
const m=require('../../js/math-engine.js'),eq=require('../../js/equation-engine.js'),
 s=require('../../js/solve-session.js'), a=require('../../js/matrix-registers.js'),
 co=require('../../js/coordinates.js');
const tests=[];
function test(id,expected,fn,tol=0){
 let actual;try{actual=fn()}catch(e){actual=e.message}
 const same=(x,y)=>Array.isArray(y)?Array.isArray(x)&&x.length===y.length&&y.every((v,i)=>same(x[i],v)):
 typeof y==='number'?Number.isFinite(x)&&Math.abs(x-y)<=tol:x===y;
 tests.push({id,expected,actual,tol,passed:same(actual,expected)});
}
test('P0-01',5,()=>s.iterate(x=>(x-5)/1e12,m,1).value,1e-8);
// The session throws on failure. Neither a continuation nor an unrelated
// exception establishes the expected SOLVE verdict.
test('P0-02',"Can't Solve",()=>s.iterate(x=>(x*x+1)/1e12,m,1).status);
const roots=(name,cs)=>eq.solve(name,Object.fromEntries(cs.map((v,i)=>["abcd"[i],v]))).solutions.map(v=>v.value).sort((x,y)=>x-y);
test('P0-03',[-.01,0,.01],()=>roots('CUBIC',[1,0,-.0001,0]),1e-10);
test('P0-04',[-1e-8,1e-8],()=>roots('QUAD',[1,0,-1e-16]),1e-15);
test('P0-07',2*Math.PI,()=>m.integrate(x=>Math.sin(x)**2,0,4*Math.PI),1e-5);
test('P0-08',(Math.atan(9000)+Math.atan(1000))/10000,()=>m.integrate(x=>1/(1+1e8*(x-.1)**2),0,1),1e-5);
for(const [id,n] of [['P0-09',1e12],['P0-10',1e16]])test(id,1,()=>m.derivative(x=>n+x,0),1e-6);
const mat=d=>a.create(d.length,d[0].length,d);
test('P0-33',0,()=>a.det(mat([[.1,.3],[.3,.9]])));
test('P0-34',1,()=>a.det(mat([[1e8,99999999],[100000001,1e8]])));
test('P0-35',1,()=>a.det(mat([[1e8,99999999,0],[100000001,1e8,0],[0,0,1]])));
test('P0-36',1,()=>a.multiply(mat([[1e9,1,-1e9]]),mat([[1e9],[1],[1e9]])).data[0][0]);
test('P0-50',1e-14,()=>co.coordinate('Pol',1e-14,0).first,1e-25);
test('P0-51',1e-14,()=>co.coordinate('Rec',1e-14,90).second,1e-25);
test('P0-52',1,()=>{const p=co.coordinate('Pol',1e15,1);return co.coordinate('Rec',p.first,p.second).second},1e-9);
test('integral',1/3,()=>m.integrate(x=>x*x,0,1),1e-9);
test('derivative',6,()=>m.derivative(x=>x*x,3),1e-6);
test('solve',5,()=>s.iterate(x=>x-5,m,1).value,1e-8);
test('cubic',[-1,0,1],()=>roots('CUBIC',[1,0,-1,0]),1e-9);
test('det',-2,()=>a.det(mat([[1,2],[3,4]])));
test('polar',5,()=>co.coordinate('Pol',3,4).first);
for(let r=1;r<=3;r++)for(let c=1;c<=3;c++)for(let h=1;h<=3;h++)for(let w=1;w<=3;w++){
 const grid=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const x=mat(grid(r,i=>grid(c,j=>i*c+j+1))),y=mat(grid(h,i=>grid(w,j=>i*w+j+1)));
 const expected=grid(r,i=>grid(w,j=>{let t=0;for(let k=0;k<c;k++)t+=(i*c+k+1)*(k*w+j+1);return t}));
 test('product-'+[r,c,h,w].join(''),c===h?expected:'Dimension ERROR',()=>a.multiply(x,y).data)
}
console.log(JSON.stringify(tests));
process.exitCode=tests.some(t=>!t.passed)?1:0;

