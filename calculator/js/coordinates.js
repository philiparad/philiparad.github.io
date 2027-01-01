/* REA-033: rectangular/polar conversion, independent of calculator UI. */
(function(global){'use strict';
const TO_RAD={DEG:Math.PI/180,RAD:1,GRAD:Math.PI/200};
const FROM_RAD={DEG:180/Math.PI,RAD:1,GRAD:200/Math.PI};
function domainError(){throw new RangeError('Math ERROR')}
function syntaxError(){throw new SyntaxError('Syntax ERROR')}
function splitArguments(body){
 let level=0,start=0,parts=[];
 for(let i=0;i<body.length;i++){
  if(body[i]==='(')level++;
  else if(body[i]===')'){level--;if(level<0)syntaxError()}
  else if(body[i]===','&&level===0){parts.push(body.slice(start,i).trim());start=i+1}
 }
 if(level!==0)syntaxError();
 parts.push(body.slice(start).trim());
 if(parts.length!==2||parts.some(x=>!x))syntaxError();
 return parts;
}
function parse(source){
 const expression=String(source).trim();
 const name=/^(Pol|Rec)\(/.exec(expression);
 if(!name)return null;
 const body=expression.slice(name[0].length);
 let level=1,end=-1;
 for(let i=0;i<body.length;i++){
  if(body[i]==='(')level++;
  else if(body[i]===')'){level--;if(level===0){end=i;break}if(level<0)syntaxError()}
 }
 if(end<0||end!==body.length-1)syntaxError();
 return {operation:name[1],arguments:splitArguments(body.slice(0,end))};
}
// Rotate from the nearest axis in the original unit. This makes exact
// quarter turns exact zeros without erasing genuine near-axis components.
function direction(angle,unit){
 const quarter=unit==='DEG'?90:unit==='GRAD'?100:Math.PI/2;
 // Keep native trig argument reduction for large radian arguments.
 if(unit==='RAD'&&Math.abs(angle)>4*quarter&&angle%quarter!==0){
  return [Math.cos(angle),Math.sin(angle)];
 }
 const reduced=angle%(4*quarter);
 const turns=Math.round(reduced/quarter);
 const residual=(reduced-turns*quarter)*TO_RAD[unit];
 const c=Math.cos(residual),s=Math.sin(residual);
 switch((turns+4)%4){
  case 1:return [-s,c];
  case 2:return [-c,-s];
  case 3:return [s,-c];
  default:return [c,s];
 }
}
function coordinate(operation,a,b,unit='DEG'){
 if(!Object.prototype.hasOwnProperty.call(TO_RAD,unit))domainError();
 if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>9.999999999e99||Math.abs(b)>9.999999999e99)domainError();
 if(operation==='Pol'){
  const r=Math.hypot(a,b);
  if(!Number.isFinite(r)||r>9.999999999e99)domainError();
  const theta=a===0&&b===0?0:Math.atan2(b,a)*FROM_RAD[unit];
  const period=unit==='DEG'?360:unit==='RAD'?2*Math.PI:400;
  const half=period/2;
  // atan2 yields (-half,half]; repair its negative-axis -half endpoint.
  const normalized=theta<=-half?theta+period:theta>half?theta-period:theta;
  return Object.freeze({kind:'coordinate',operation,first:r,second:normalized===0?0:normalized,
   firstLabel:'r',secondLabel:'θ',unit});
 }
 if(operation==='Rec'){
  // A signed radius remains a valid polar vector; apply its sign to x/y.
  const [cosine,sine]=direction(b,unit);
  const x=a===0||cosine===0?0:a*cosine;
  const y=a===0||sine===0?0:a*sine;
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>9.999999999e99||Math.abs(y)>9.999999999e99)domainError();
  return Object.freeze({kind:'coordinate',operation,first:x,second:y,
   firstLabel:'X',secondLabel:'Y',unit});
 }
 syntaxError();
}
function evaluate(source,opts,evalScalar){
 const parsed=parse(source);
 if(!parsed)return null;
 const args=parsed.arguments.map(part=>evalScalar(part,opts));
 return coordinate(parsed.operation,args[0],args[1],opts?.angle||'DEG');
}
const api=Object.freeze({parse,splitArguments,coordinate,evaluate});
global.FreshCoordinates=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
