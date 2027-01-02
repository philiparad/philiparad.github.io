/* Independent numerical/expression engine. No eval, new Function, CASIO binary or ROM. */
(function(global){'use strict';
const R=global.FreshRational||(typeof require==='function'?require('./rational.js'):null);
const TAU=2*Math.PI;
const SETTINGS={angle:'DEG',format:'Norm2',digits:3,math:true};
class MathFault extends Error{constructor(message){super(message);this.name='CalculatorError'}}
const fail=(message)=>{throw new MathFault(message)};
// REA-031: source-backed integer domains and bounded exact intermediates.
// Convert to the calculator's 15-significant-digit numerical model only after
// the exact integer is known; do not round huge combinations to JS integers.
const COMB_LIMIT=10n**100n;
function calculatorInteger(n){
 if(!Number.isFinite(n)||!Number.isInteger(n)||n<0||n>=1e10)fail('Math ERROR');
 return BigInt(n);
}
function toCalculatorNumber(exact){
 if(exact>=COMB_LIMIT)fail('Math ERROR');
 const number=Number(exact);
 if(!Number.isFinite(number))fail('Math ERROR');
 return Number(number.toPrecision(15));
}
function factorial(n){
 if(!Number.isInteger(n)||n<0||n>69)fail('Math ERROR');
 let exact=1n;
 for(let k=2n;k<=BigInt(n);k++)exact*=k;
 return toCalculatorNumber(exact);
}
function permutation(n,r){
 const N=calculatorInteger(n),R=calculatorInteger(r);
 if(R>N)fail('Math ERROR');
 let exact=1n;
 for(let k=0n;k<R;k++){
  exact*=N-k;
  if(exact>=COMB_LIMIT)fail('Math ERROR');
 }
 return toCalculatorNumber(exact);
}
function combination(n,r){
 const N=calculatorInteger(n),R=calculatorInteger(r);
 if(R>N)fail('Math ERROR');
 const K=R<N-R?R:N-R;
 let exact=1n;
 for(let k=1n;k<=K;k++){
  exact=exact*(N-k+1n)/k;
  if(exact>=COMB_LIMIT)fail('Math ERROR');
 }
 return toCalculatorNumber(exact);
}
// REA-032: model-specific input domains and exact cardinal-angle values.
const TRIG_LIMIT={DEG:9e9,RAD:157079632.7,GRAD:1e10};
const ANGLE_QUARTER={DEG:90,RAD:Math.PI/2,GRAD:100};
function checkedTrig(name,x,unit){
 if(!Number.isFinite(x)||Math.abs(x)>=TRIG_LIMIT[unit])fail('Math ERROR');
 const quarter=ANGLE_QUARTER[unit],scaled=x/quarter,nearest=Math.round(scaled);
 // Snap only inputs numerically indistinguishable from an exact right angle.
 // This avoids tan(pi/2) leaking a huge finite answer, and cos(90) ~= 6e-17.
 const cardinal=Math.abs(scaled-nearest)<=8*Number.EPSILON*Math.max(1,Math.min(Math.abs(scaled),16));
 if(cardinal){
  const k=((nearest%4)+4)%4;
  if(name==='sin')return [0,1,0,-1][k];
  if(name==='cos')return [1,0,-1,0][k];
  if(k%2!==0)fail('Math ERROR');
  return 0;
 }
 const radians=toRadians(x,unit);
 const result=name==='sin'?Math.sin(radians):name==='cos'?Math.cos(radians):Math.tan(radians);
 if(!Number.isFinite(result))fail('Math ERROR');
 return result;
}
function checkedInverseTrig(name,x,unit){
 if(!Number.isFinite(x))fail('Math ERROR');
 if((name==='asin'||name==='acos')&&Math.abs(x)>1)fail('Math ERROR');
 if(name==='atan'&&Math.abs(x)>9.999999999e99)fail('Math ERROR');
 const radians=name==='asin'?Math.asin(x):name==='acos'?Math.acos(x):Math.atan(x);
 return fromRadians(radians,unit);
}
function checkedHyperbolic(name,x){
 if(!Number.isFinite(x))fail('Math ERROR');
 const abs=Math.abs(x);
 if((name==='sinh'||name==='cosh')&&abs>230.2585092)fail('Math ERROR');
 if(name==='asinh'&&abs>4.999999999e99)fail('Math ERROR');
 if(name==='acosh'&&(x<1||x>4.999999999e99))fail('Math ERROR');
 if(name==='atanh'&&abs>0.9999999999)fail('Math ERROR');
 if((name==='tanh'||name==='atanh')&&abs>9.999999999e99)fail('Math ERROR');
 const result=Math[name](x);
 if(!Number.isFinite(result)||Math.abs(result)>9.999999999e99)fail('Math ERROR');
 return result;
}

// REA-036: injectable randomness and reproducible test sequences.
// This seeded generator is for tests only, not a representation of CASIO's PRNG.
function createSeededRandom(seed){
 if(!Number.isSafeInteger(seed))fail('Argument ERROR');
 let state=(seed>>>0)||0x6d2b79f5;
 return function(){
  state^=state<<13;state^=state>>>17;state^=state<<5;
  return (state>>>0)/4294967296;
 };
}
function randomUnit(opts){
 const rng=typeof opts.random==='function'?opts.random:Math.random;
 const sample=rng();
 if(typeof sample!=='number'||!Number.isFinite(sample)||sample<0||sample>=1)
  fail('Math ERROR');
 return sample;
}
function randomThreeDigits(opts){return Math.floor(randomUnit(opts)*1000)/1000}
function randomInteger(args,opts){
 if(args.length!==2||!args.every(Number.isSafeInteger))fail('Argument ERROR');
 const [a,b]=args;
 if(!(a<b)||Math.abs(a)>=1e10||Math.abs(b)>=1e10||b-a>=1e10)
  fail('Argument ERROR');
 return a+Math.floor(randomUnit(opts)*(b-a+1));
}
function roundCalculated(value,settings){
 if(!Number.isFinite(value))fail('Math ERROR');
 const mode=settings.format||'Norm2';
 if(mode==='Fix'||mode==='Sci'){
  const numberFormat=global.FreshNumberFormat;
  if(!numberFormat)fail('Math ERROR');
  const formatted=numberFormat.format(value,{...settings,decimalSeparator:'dot'});
  const rounded=Number(formatted.replace('×10^','e'));
  if(!Number.isFinite(rounded))fail('Math ERROR');
  return Object.is(rounded,-0)?0:rounded;
 }
 return Number(value.toPrecision(10));
}
function toRadians(n,unit){return unit==='RAD'?n:unit==='GRAD'?n*Math.PI/200:n*Math.PI/180}
function fromRadians(n,unit){return unit==='RAD'?n:unit==='GRAD'?n*200/Math.PI:n*180/Math.PI}
function gcd(a,b){while(b!==0n){const t=a%b;a=b;b=t}return a<0n?-a:a}
function fraction(value,tolerance=1e-11,maxDenominator=10000){
 if(!Number.isFinite(value))return null;
 if(Math.abs(value)<tolerance)return [0,1];
 if(Math.abs(value)>1e10)return null;
 const sign=value<0?-1:1;let x=Math.abs(value),n0=0,n1=1,d0=1,d1=0;
 for(let i=0;i<25;i++){
  const a=Math.floor(x),n=a*n1+n0,d=a*d1+d0;
  if(d>maxDenominator)break;
  if(Math.abs(value-sign*n/d)<=tolerance*Math.max(1,Math.abs(value)))return [sign*n,d];
  n0=n1;n1=n;d0=d1;d1=d;const rem=x-a;if(rem<1e-14)break;x=1/rem;
 }
 return null;
}
function format(value,settings={},preferFraction=false){
 const cfg={...SETTINGS,...settings};
 if(typeof value==='string')return value;
 if(!Number.isFinite(value))return 'Math ERROR';
 if(preferFraction&&cfg.math&&cfg.format.startsWith('Norm')){
  const f=fraction(value);
  if(f&&f[1]!==1)return f[0]+'/'+f[1];
 }
 return global.FreshNumberFormat?
  global.FreshNumberFormat.format(value,cfg):Number(value.toPrecision(10)).toString();
}
const T={NUMBER:'number',IDENT:'identifier',OP:'operator'};
function tokenize(source){
 if(/[\d.]\s+[\d.]/.test(String(source)))fail('Syntax ERROR');
 let raw=[],s=String(source).replace(/RanInt#/gi,'RanInt').replace(/Ran#/gi,'Ran').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3').replace(/\s+/g,'');
 for(let i=0;i<s.length;){const sub=s.slice(i);let m;
  if((m=/^(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/.exec(sub))){raw.push({type:T.NUMBER,value:Number(m[0]),text:m[0]});i+=m[0].length;continue}
  if(s.startsWith('nPr',i)||s.startsWith('nCr',i)){raw.push({type:T.OP,value:s.slice(i,i+3)});i+=3;continue}
  if(s.startsWith('▶t',i)){raw.push({type:T.OP,value:'▶t'});i+=2;continue}
  if((m=/^[A-Za-z_][A-Za-z_0-9]*/.exec(sub))){
   // DRG▶ radians/grads are postfix operators, never variable names.
   // They convert only the immediately preceding expression/operand.
   const word=m[0];
   raw.push({type:word==='r'||word==='g'?T.OP:T.IDENT,value:word});
   i+=word.length;continue}
  if('+-*/^!()% ,°′″'.includes(s[i])&&s[i]!== ' '){raw.push({type:T.OP,value:s[i]});i++;continue}
  fail('Syntax ERROR');
 }
 return raw;
}
// REA-037: finite product Π with an explicit optional web step.
// CASIO's native Π(expr,a,b) always uses integer step 1.
// The fourth argument is a labeled educational extension.
function evaluate(source,opts={}){
 // Validate the command-stack budget before the optional decimal fast path.
 // That optimizer must not bypass the original hardware nesting limit.
 let commandDepth=0;
 for(const ch of String(source)){
  if(ch==='('&&++commandDepth>24)fail('Stack ERROR');
  if(ch===')'&&--commandDepth<0)fail('Syntax ERROR');
 }
 if(global.FreshSexagesimal)source=global.FreshSexagesimal.normalize(source);
 // REA-021: exact base-10 intermediates for numeric arithmetic expressions.
 // Scientific functions, register variables and unsupported powers use the existing engine.
 // Keep long arithmetic in the full stack-limited parser. Otherwise
 // the fast path could accept unary/power chains exceeding the 24-frame cap.
 const fastSafe=(String(source).match(/[-+*/^()]/g)||[]).length<=23;
 if(global.FreshDecimal&&fastSafe){
  try{
   const decimalValue=global.FreshDecimal.evaluate(source,opts);
   if(decimalValue!==null)return decimalValue;
  }catch(error){fail(error instanceof SyntaxError?'Syntax ERROR':'Math ERROR')}
 }
 const st={...SETTINGS,...opts};const memory=opts.memory||{};
 const raw=tokenize(source);
 // fx-991ES PLUS: numeric stack 10 levels, command stack 24 levels.
 let numericSlots=0,commandSlots=0;
 const enterCommand=()=>{if(++commandSlots>24)fail('Stack ERROR')};
 const leaveCommand=()=>{commandSlots--};
 const holdNumber=()=>{if(++numericSlots>10)fail('Stack ERROR')};
 const releaseNumber=()=>{numericSlots--};
 // Recombine nPr/nCr even if the tokenizer recognized the letters as identifiers.
 for(const token of raw)if(token.type===T.IDENT&&/^(nPr|nCr)$/.test(token.value))token.type=T.OP;
 let i=0;const peek=()=>raw[i];const take=()=>raw[i++];
 const names=new Set(['nthroot','sin','cos','tan','asin','acos','atan','sinh','cosh','tanh','asinh','acosh','atanh','log','ln','sqrt','cbrt','abs','exp','floor','ceil','round','rnd','ranint','pol','rec','min','max','sign','RanInt']);
 const variables={pi:Math.PI,e:Math.E,Ans:opts.ans??0,PreAns:opts.preAns??0,...memory};
 function call(name,args){
  const x=args[0];const unit=st.angle;
  switch(name.toLowerCase()){
   case 'sin':case 'cos':case 'tan':return checkedTrig(name.toLowerCase(),x,unit);
   case 'asin':case 'acos':case 'atan':return checkedInverseTrig(name.toLowerCase(),x,unit);
   case 'sinh':case 'cosh':case 'tanh':
   case 'asinh':case 'acosh':case 'atanh':return checkedHyperbolic(name.toLowerCase(),x);
   case 'ln':if(args.length!==1||x<=0)fail('Math ERROR');return Math.log(x);
   case 'log':
    if(args.length===1){if(x<=0)fail('Math ERROR');return Math.log10(x)}
    if(args.length!==2||x<=0||x===1||args[1]<=0)fail('Math ERROR');
    return Math.log(args[1])/Math.log(x);
   case 'nthroot':{
    if(args.length!==2||x===0)fail('Math ERROR');
    const radicand=args[1],index=x;
    if(radicand<0){
     if(!Number.isInteger(index)||Math.abs(index)%2!==1)fail('Math ERROR');
     const answer=-Math.pow(-radicand,1/index);
     if(!Number.isFinite(answer))fail('Math ERROR');
     return answer;
    }
    if(radicand===0&&index<0)fail('Math ERROR');
    const answer=Math.pow(radicand,1/index);
    if(!Number.isFinite(answer))fail('Math ERROR');
    return answer;
   }
   case 'sqrt':if(x<0)fail('Math ERROR');return Math.sqrt(x);
   case 'cbrt':return Math.cbrt(x);
   case 'abs':return Math.abs(x);
   case 'exp':return Math.exp(x);case 'floor':return Math.floor(x);case 'ceil':return Math.ceil(x);
   case 'round':return Math.round(x);
   case 'rnd':if(args.length!==1)fail('Syntax ERROR');return roundCalculated(x,st);
   case 'min':return Math.min(...args);case 'max':return Math.max(...args);case 'sign':return Math.sign(x);
   case 'ranint':return randomInteger(args,opts);
   default:fail('Syntax ERROR');
  }
 }
 function begin(t){return t&&(t.type===T.IDENT||t.type===T.NUMBER||t.value==='(')}
 function primary(){const t=take();if(!t)fail('Syntax ERROR');
  if(t.value==='+'){enterCommand();const v=expr(25);leaveCommand();return v}
  if(t.value==='-'){enterCommand();const v=expr(25);leaveCommand();return -v}
  if(t.value==='('){enterCommand();const x=expr(0);if(!peek()||take().value!==')')fail('Syntax ERROR');leaveCommand();return x}
  if(t.type===T.NUMBER)return t.value;
  if(t.type===T.IDENT){
   if(t.value==='Ran'||t.value==='rand'||t.value==='ran')return randomThreeDigits(opts);
   if(peek()?.value==='('&&(names.has(t.value)||names.has(t.value.toLowerCase()))){take();enterCommand();let args=[];if(peek()?.value!==')'){while(true){args.push(expr(0));if(peek()?.value!==',')break;take()}}if(!peek()||take().value!==')')fail('Syntax ERROR');leaveCommand();return call(t.value,args)}
   if(Object.prototype.hasOwnProperty.call(variables,t.value))return Number(variables[t.value]);
   fail('Variable ERROR: '+t.value);
  }
  fail('Syntax ERROR');
 }
 // Only recover a fraction from the parsed exponent itself. A decimal close
 // to 1/3 must not be guessed to be 1/3. Never re-evaluate functions or RNG.
 function realPower(base,exponent,start,end){
  if(base===0&&exponent<=0)fail('Math ERROR');
  if(base>=0||Number.isInteger(exponent))return Math.pow(base,exponent);
  if(!Number.isFinite(exponent))fail('Math ERROR');
  const source=raw.slice(start,end).map(t=>{
   // Parenthesize integer registers to retain implicit multiplication and signs.
   if(t.type===T.IDENT&&/^[A-FMXY]$/.test(t.value)&&Number.isSafeInteger(variables[t.value]))
    return '('+variables[t.value]+')';
   return t.text??t.value;
  }).join('');
  const fraction=R&&R.evaluate(source,opts);
  if(!fraction||fraction.d%2n===0n)fail('Math ERROR');
  const magnitude=fraction.d===3n&&Math.abs(Number(fraction.n))<=3?
   Math.pow(Math.cbrt(-base),Number(fraction.n)):Math.pow(-base,R.toNumber(fraction));
  return fraction.n%2n===0n?magnitude:-magnitude;
 }
 function expr(min){let left=primary();while(true){const t=peek();if(!t||t.value===')'||t.value===',')break;
  if(t.value==='!'||t.value==='%'||t.value==='°'||t.value==='r'||t.value==='g'||t.value==='′'||t.value==='″'){
   if(45<min)break;
   take();
   if(t.value==='!')left=factorial(left);
   else if(t.value==='%')left=left/100;
   else if(t.value==='r'||t.value==='g'){
    left=fromRadians(toRadians(left,t.value==='r'?'RAD':'GRAD'),st.angle);
   }else left=fromRadians(toRadians(left/(t.value==='°'?1:t.value==='′'?60:3600),'DEG'),st.angle);
   continue;
  }
  const implicit=begin(t);const operator=implicit?'*':t.value;
  // Implicit and explicit multiplication share Priority 8, left-to-right.
  // fx-991ES PLUS: omitted-sign multiplication binds more strongly.
  const implicitPriority=24;
  const binding=implicit?implicitPriority:{'nPr':22,'nCr':22,'+':10,'-':10,'*':20,'/':20,'^':30}[operator];
  if(binding===undefined||binding<min)break;
  if(!implicit)take();holdNumber();enterCommand();
  const rightStart=i;
  const right=expr(operator==='^'?binding:binding+1);
  leaveCommand();releaseNumber();
  if(operator==='+')left+=right;else if(operator==='-')left-=right;
  else if(operator==='*')left*=right;else if(operator==='/'){if(right===0)fail('Math ERROR');left/=right}
  else if(operator==='^')left=realPower(left,right,rightStart,i);else if(operator==='nPr')left=permutation(left,right);
  else if(operator==='nCr')left=combination(left,right);
 }
 return left}
 if(!raw.length)fail('Syntax ERROR');const result=expr(0);if(i<raw.length)fail('Syntax ERROR');if(!Number.isFinite(result))fail('Math ERROR');if(Math.abs(result)>9.999999999e99)fail('Math ERROR');return result;
}
// REA-038: guarded, tolerance-controlled numerical algorithms.
// These approximate CASIO's documented behavior, not its private firmware.
const NUMERIC_EVAL_LIMIT=60000;
function numericTolerance(tol,defaultValue){
 const t=tol===undefined?defaultValue:Number(tol);
 if(!Number.isFinite(t)||t<1e-14||t>0.1)fail('Argument ERROR');
 return t;
}
function checkedSample(fn,x){
 if(!Number.isFinite(x))fail('Math ERROR');
 let y;
 try{y=fn(x)}catch(e){throw e}
 if(typeof y!=='number'||!Number.isFinite(y)||Math.abs(y)>9.999999999e99)fail('Math ERROR');
 return y;
}
// Preserve cancellation within an arithmetic term before conversion to
// Number. For derivatives, subtract the fixed reference in rational form.
function calculusSampler(source,fn,at){
 if(!R||!source.includes('X')||!/^[\d.XEe+*/^()\s-]+$/.test(source))return fn;
 const exact=x=>R.evaluate(source.replace(/X/g,'('+x+')'));
 const center=at===undefined?null:exact(at);
 if(at!==undefined&&!center)return fn;
 return x=>{
  const value=fn(x); // Keep the regular syntax, stack and range checks.
  const term=exact(x);
  if(!center)return term?R.toNumber(term):value;
  if(!term)return value-R.toNumber(center);
  const diff=R.rational(term.n*center.d-center.n*term.d,term.d*center.d);
  if(!diff)fail('Math ERROR');
  return R.toNumber(diff);
 };
}
function derivative(fn,x,tol=1e-10){
 const threshold=numericTolerance(tol,1e-10);
 if(!Number.isFinite(x)||Math.abs(x)>9.999999999e99)fail('Argument ERROR');
 const scale=Math.max(1,Math.abs(x)),middle=checkedSample(fn,x);
 let h=Math.max(1e-4,Math.pow(Number.EPSILON,1/5))*scale,last=null;
 // For opaque callbacks the baseline may dwarf the local variation.
 // Check symmetric slopes at expanding binary steps before shrinking h.
 const noise=Math.abs(middle)*Number.EPSILON;
 if(noise>h*1e-6){
  let step=2**Math.floor(Math.log2(h)),previous=null,stable=0;
  for(let i=0;i<24;i++,step*=2){
   let plus,minus;
   try{plus=checkedSample(fn,x+step);minus=checkedSample(fn,x-step)}catch{break}
   const span=plus-minus;
   if(i===0&&Math.abs(span)>noise*1e6)break;
   const slope=span/(2*step);
   if(slope!==0&&slope===previous&&Math.abs((plus-middle)+(minus-middle))<=2*noise){
    if(++stable===3)return slope;
   }else stable=0;
   previous=slope;
  }
 }
 for(let k=0;k<17;k++){
  if(x+h===x||x-h===x)fail('Time Out');
  const p=checkedSample(fn,x+h),m=checkedSample(fn,x-h);
  const p2=checkedSample(fn,x+2*h),m2=checkedSample(fn,x-2*h);
  const slope=(8*(p-m)-(p2-m2))/(12*h);
  const left=(middle-m)/h,right=(p-middle)/h;
  // A cusp or jump has unequal one-sided derivatives even at tiny h.
  if(k>=5&&Math.abs(left-right)>Math.max(1e-4,20*h/scale*Math.max(1,Math.abs(slope))))
   fail('Math ERROR');
  if(last!==null&&Math.abs(slope-last)<=Math.max(threshold,threshold*Math.abs(slope))){
   const hh=Math.max(1e-5*scale,16*Number.EPSILON*scale);
   const leftCheck=(middle-checkedSample(fn,x-hh))/hh;
   const rightCheck=(checkedSample(fn,x+hh)-middle)/hh;
   if(Math.abs(leftCheck-rightCheck)>Math.max(1e-4,10*hh/scale*Math.max(1,Math.abs(slope))))
    fail('Math ERROR');
   return Math.abs(slope)<threshold?0:slope;
  }
  last=slope;h/=2;
 }
 fail('Time Out');
}
function integrate(fn,a,b,tol=1e-5){
 const threshold=numericTolerance(tol,1e-5);
 if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>=1e10||Math.abs(b)>=1e10)
  fail('Argument ERROR');
 if(a===b)return 0;
 const sign=a>b?-1:1;
 if(sign<0){const tmp=a;a=b;b=tmp}
 let calls=0;
 const sample=x=>{if(++calls>NUMERIC_EVAL_LIMIT)fail('Time Out');return checkedSample(fn,x)};
 // Embedded Gauss (7) and Kronrod (15) rules share samples. Nonuniform
 // nodes avoid the evenly spaced zeros that can fool a Simpson estimate.
 const nodes=[.9914553711208126,.9491079123427585,.8648644233597691,
  .7415311855993945,.5860872354676911,.4058451513773972,.2077849550078985];
 const kronrod=[.02293532201052922,.06309209262997855,.1047900103222502,
  .1406532597155259,.1690047266392679,.1903505780647854,.2044329400752989,.2094821410847278];
 const gauss=[.1294849661688697,.2797053914892767,.3818300505051189,.4179591836734694];
 function panel(left,right,fl,fr,depth){
  const mid=(left+right)/2,half=(right-left)/2;
  if(mid===left||mid===right)fail('Time Out');
  const fm=sample(mid);
  let fine=kronrod[7]*fm,coarse=gauss[3]*fm,peak=Math.abs(fm);
  for(let i=0;i<nodes.length;i++){
   const offset=half*nodes[i],u=sample(mid-offset),v=sample(mid+offset);
   fine+=kronrod[i]*(u+v);
   if(i%2)coarse+=gauss[(i-1)/2]*(u+v);
   peak=Math.max(peak,Math.abs(u),Math.abs(v));
  }
  let error=half*Math.abs(fine-coarse);
  // Neither rule includes endpoints. Refine a steep boundary peak even
  // when the two interior estimates agree.
  const edge=Math.max(Math.abs(fl),Math.abs(fr));
  if(edge>4*peak)error=Math.max(error,half*edge);
  return {left,right,fl,fr,mid,fm,depth,value:half*fine,error};
 }
 // Start across the entire domain before accepting any estimate.
 const panels=[];
 let left=a,fl=sample(a);
 for(let i=1;i<=4;i++){
  const right=i===4?b:a+(b-a)*(i/4),fr=sample(right);
  panels.push(panel(left,right,fl,fr,2));
  left=right;fl=fr;
 }
 const absolute=Math.min(threshold,Math.max(1e-12,threshold*1e-5));
 let result;
 for(;;){
  let sum=0,correction=0,error=0,worst=0;
  for(let i=0;i<panels.length;i++){
   const p=panels[i],y=p.value-correction,t=sum+y;
   correction=(t-sum)-y;sum=t;error+=p.error;
   if(p.error>panels[worst].error)worst=i;
  }
  // Use relative accuracy for small integrals too, with an absolute
  // fallback near zero for cancellation between positive and negative areas.
  if(error<=Math.max(absolute,threshold*Math.abs(sum))){result=sign*sum;break}
  const p=panels[worst];
  if(p.depth>=24)fail('Time Out');
  panels[worst]=panel(p.left,p.mid,p.fl,p.fm,p.depth+1);
  panels.push(panel(p.mid,p.right,p.fm,p.fr,p.depth+1));
 }
 if(!Number.isFinite(result)||Math.abs(result)>9.999999999e99)fail('Math ERROR');
 return result===0?0:result;
}
function summation(fn,a,b){
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||
    Math.abs(a)>=1e10||Math.abs(b)>=1e10||a>b)fail('Argument ERROR');
 // Bound work independently of the worker's wall-clock timeout.
 const limit=100000;
 if(b-a+1>limit){
  const fault=new MathFault('Argument ERROR');
  fault.sumLimit=limit;
  throw fault;
 }
 let total=0,correction=0;
 for(let k=a;k<=b;k++){
  const item=checkedSample(fn,k),y=item-correction,t=total+y;
  correction=(t-total)-y;total=t;
  if(!Number.isFinite(total)||Math.abs(total)>9.999999999e99)fail('Math ERROR');
 }
 return total;
}
// Browser-only PRODUCT extension used by numeric-worker; CASIO native 2nd-edition
// parity is not asserted. Keep its separate 20,000-term budget.
function finiteProduct({expression,a,b,step='1'},opts={}){
 const read=value=>evaluate(String(value),opts);
 const from=read(a),to=read(b),stride=read(step);
 if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||
    !Number.isSafeInteger(stride)||stride<=0||
    Math.abs(from)>=1e10||Math.abs(to)>=1e10||from>to)
  fail('Argument ERROR');
 const count=Math.floor((to-from)/stride)+1;
 if(count>20000)fail('Argument ERROR');
 let total=1;
 for(let i=0;i<count;i++){
  const x=from+i*stride;
  const item=checkedSample(v=>evaluate(String(expression),{
   ...opts,memory:{...(opts.memory||{}),X:v},math:false
  }),x);
  total*=item;
  if(!Number.isFinite(total)||Math.abs(total)>9.999999999e99)
   fail('Math ERROR');
 }
 return total;
}
function solve(fn,start=1,tol=1e-10){
 const threshold=numericTolerance(tol,1e-10);
 if(!Number.isFinite(start)||Math.abs(start)>=1e10)fail('Argument ERROR');
 let x=start,fx=checkedSample(fn,x),lastStep=Infinity;
 const good=(v,at)=>Math.abs(v)<=threshold*Math.max(1,Math.abs(at));
 for(let i=0;i<100;i++){
  // Reject pole-induced "roots" by always checking function residual.
  if(good(fx,x)&&(i===0||lastStep<=Math.sqrt(threshold)*Math.max(1,Math.abs(x))))
   return x;
  let slope;
  try{slope=derivative(fn,x,Math.max(1e-9,threshold))}catch(e){slope=NaN}
  let proposal=Number.isFinite(slope)&&Math.abs(slope)>1e-14?x-fx/slope:NaN;
  if(!Number.isFinite(proposal)||Math.abs(proposal)>1e10)
   proposal=x+Math.max(.1,Math.abs(x)*.1)*(fx>0?-1:1);
  let accepted=false;
  for(let j=0;j<22;j++){
   const next=x+(proposal-x)*Math.pow(.5,j);
   if(next===x)break;
   try{
    const candidate=checkedSample(fn,next);
    if(Math.abs(candidate)<Math.abs(fx)||good(candidate,next)){
     lastStep=Math.abs(next-x);x=next;fx=candidate;accepted=true;break;
    }
   }catch(e){}
  }
  if(!accepted){
   // Solve can legitimately fail for flat functions, poles and poor initial guesses.
   fail("Can't Solve");
  }
 }
 fail("Can't Solve");
}
function quadratic(a,b,c){if(a===0){if(b===0)fail('Math ERROR');return [-c/b]}const d=b*b-4*a*c;if(d<0)return [];const s=Math.sqrt(d);return d===0?[-b/(2*a)]:[(-b+s)/(2*a),(-b-s)/(2*a)]}
function matrixSolve(rows){const n=rows.length;const m=rows.map(r=>r.slice());for(let i=0;i<n;i++){let pivot=i;for(let j=i+1;j<n;j++)if(Math.abs(m[j][i])>Math.abs(m[pivot][i]))pivot=j;[m[i],m[pivot]]=[m[pivot],m[i]];if(Math.abs(m[i][i])<1e-12)fail('Math ERROR');const d=m[i][i];for(let k=i;k<=n;k++)m[i][k]/=d;for(let j=0;j<n;j++)if(j!==i){const f=m[j][i];for(let k=i;k<=n;k++)m[j][k]-=f*m[i][k]}}return m.map(row=>row[n])}
function descriptiveStats(data){if(!data.length)fail('Argument ERROR');const n=data.length,mean=data.reduce((a,b)=>a+b,0)/n,variance=data.reduce((a,b)=>a+(b-mean)**2,0)/n;return {n,sum:data.reduce((a,b)=>a+b,0),mean,variance,sd:Math.sqrt(variance),sampleSD:n>1?Math.sqrt(variance*n/(n-1)):null,min:Math.min(...data),max:Math.max(...data)}}
function parseNumbers(text){const vals=String(text).split(/[,;\s]+/).filter(Boolean).map(Number);if(!vals.length||vals.some(n=>!Number.isFinite(n)))fail('Argument ERROR');return vals}
// Restrict numeric cells to arithmetic. In particular, an incomplete
// exponent must never be interpreted as the memory register E.
function cellValue(text){
 if(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/.test(text))return Number(text);
 const tokens=text.match(/(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?|[()+*/-]/g);
 if(!tokens||tokens.join('')!==text)fail('Syntax ERROR');
 let operand=true,depth=0;
 for(const token of tokens){
  if(operand){
   if(token==='(')depth++;
   else if(/^[\d.]/.test(token))operand=false;
   else if(token!=='+'&&token!=='-')fail('Syntax ERROR');
  }else if(token===')'){
   if(--depth<0)fail('Syntax ERROR');
  }else if(/^[+*/-]$/.test(token))operand=true;
  else fail('Syntax ERROR');
 }
 if(operand||depth)fail('Syntax ERROR');
 return evaluate(text,{math:false});
}
const API=Object.freeze({calculusSampler,cellValue,evaluate,format,fraction,MathFault,SETTINGS,summation,finiteProduct,numericTolerance,createSeededRandom,randomThreeDigits,randomInteger,roundCalculated,toRadians,fromRadians,factorial,permutation,combination,derivative,integrate,solve,quadratic,matrixSolve,descriptiveStats,parseNumbers});
global.FreshMath=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
