(function(root){
'use strict';
const A=(u,v)=>[u[0]+v[0],u[1]+v[1]], S=(u,v)=>[u[0]-v[0],u[1]-v[1]], K=(u,k)=>u.map(x=>x*k), D=(u,v)=>u[0]*v[0]+u[1]*v[1], d=(u,v)=>Math.hypot(...S(u,v)), P=(x,u,v)=>A(u,K(S(v,u),D(S(x,u),S(v,u))/D(S(v,u),S(v,u))));
const O=(a,b,c)=>{let u=S(b,a),v=S(c,a),e=2*(u[0]*v[1]-u[1]*v[0]);return A(a,[(D(u,u)*v[1]-D(v,v)*u[1])/e,(u[0]*D(v,v)-v[0]*D(u,u))/e]);};
const I=(a,b,c)=>K(A(A(K(a,d(b,c)),K(b,d(a,c))),K(c,d(a,b))),1/(d(b,c)+d(a,c)+d(a,b)));
const polar=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)];
function model(f,param=0){
 let pts={},segs=[],circs=[],metrics=[];
 const pt=(n,v)=>pts[n]=v, seg=(a,b,dash=false)=>segs.push({a,b,dash}), poly=(...a)=>a.forEach((x,i)=>seg(x,a[(i+1)%a.length])), circle=(o,r)=>circs.push({o,r});
 switch(f){
 case 'bisector': {let t=28+param*18;pt('O',[0,0]);pt('A',polar(4,t));pt('B',polar(4,-t));pt('P',[2.6,0]);pt('H',P(pts.P,pts.O,pts.A));pt('K',P(pts.P,pts.O,pts.B));seg('O','A');seg('O','B');seg('O','P',true);seg('P','H',true);seg('P','K',true);metrics=[d(pts.P,pts.H),d(pts.P,pts.K)];break;}
 case 'isosceles':case 'perp': {pt('A',[-2,0]);pt('B',[2,0]);pt('M',[0,0]);pt('P',[0,2+param]);if(f==='isosceles'){pts={A:pts.P,B:pts.A,C:pts.B,D:pts.M};poly('A','B','C');seg('A','D',true);}else{poly('P','A','B');seg('P','M',true);}break;}
 case 'incircle':case 'circumcircle':case 'midsegment':case 'similar':case 'similarCircum': {pt('A',[.3+param*.4,3.3+param*.5]);pt('B',[-2.5,-1]);pt('C',[3,-1]);poly('A','B','C');if(f==='incircle'){pt('I',I(pts.A,pts.B,pts.C));pt('H',P(pts.I,pts.B,pts.C));circle('I',d(pts.I,pts.H));seg('I','H',true);['A','B','C'].forEach(n=>seg(n,'I',true));}else if(f==='circumcircle'){pt('O',O(pts.A,pts.B,pts.C));circle('O',d(pts.O,pts.A));['A','B','C'].forEach(n=>seg(n,'O',true));}else if(f==='midsegment'){pt('D',K(A(pts.A,pts.B),.5));pt('E',K(A(pts.A,pts.C),.5));seg('D','E');}else{let l=.55+param*.3;['A','B','C'].forEach(n=>pt(n+'′',A(K(pts[n],l),[5.1,.4])));poly('A′','B′','C′');if(f==='similarCircum'){pt('O',O(pts.A,pts.B,pts.C));pt('O′',O(pts['A′'],pts['B′'],pts['C′']));circle('O',d(pts.O,pts.A));circle('O′',d(pts['O′'],pts['A′']));}else{pt('I',I(pts.A,pts.B,pts.C));pt('I′',I(pts['A′'],pts['B′'],pts['C′']));circle('I',d(pts.I,P(pts.I,pts.B,pts.C)));circle('I′',d(pts['I′'],P(pts['I′'],pts['B′'],pts['C′'])));}}break;}
 case 'trapezoid':case 'unequaldiag':case 'oneparallel':{pt('A',[-3,0]);pt('B',[3,0]);pt('C',[1,3]);pt('D',[-1,3]);poly('A','B','C','D');if(f==='trapezoid'){pt('O',[0,1/6]);circle('O',d(pts.O,pts.A));}else if(f==='unequaldiag'){seg('A','C',true);seg('B','D',true);}break;}
 case 'rectangle':{pt('A',[-3,0]);pt('B',[3,0]);pt('C',[3,2+param]);pt('D',[-3,2+param]);poly('A','B','C','D');seg('A','C',true);seg('B','D',true);break;}
 case 'chords':case 'unequalchords':{pt('O',[0,0]);circle('O',3);let t=1+.5*param,u=f==='chords'?-t:-2.15;pt('A',[-Math.sqrt(9-t*t),t]);pt('B',[Math.sqrt(9-t*t),t]);pt('C',[-Math.sqrt(9-u*u),u]);pt('D',[Math.sqrt(9-u*u),u]);pt('M',[0,t]);pt('N',[0,u]);seg('A','B');seg('C','D');seg('O','M',true);seg('O','N',true);if(f==='chords'){['A','B','C','D'].forEach(n=>seg('O',n,true));}metrics=[d(pts.A,pts.B),d(pts.C,pts.D)];break;}
 case 'inscribed':{pt('O',[0,0]);circle('O',3);[140,60,-40,-120].forEach((a,i)=>pt('ABCD'[i],polar(3,a)));poly('A','B','C','D');seg('A','C',true);seg('B','D',true);break;}
 case 'tangents':{pt('O',[0,0]);circle('O',2.5);let a=20+param*50,v=polar(2.5,a),u=polar(2.9,a+90);pt('A',v);pt('B',K(v,-1));pt('T',A(v,u));pt('U',S(v,u));pt('V',A(pts.B,u));pt('W',S(pts.B,u));seg('T','U');seg('V','W');seg('A','B',true);break;}
 case 'tangentPoint':{pt('O',[0,0]);circle('O',2.5);pt('P',[4.5,0]);let x=6.25/4.5,y=Math.sqrt(6.25-x*x);pt('A',[x,y]);pt('B',[x,-y]);poly('O','A','P','B');seg('O','P',true);break;}
 case 'rightalt':{let b=1.6+param*1.2,c=3.6;pt('B',[-b,0]);pt('C',[c,0]);pt('D',[0,0]);pt('A',[0,Math.sqrt(b*c)]);poly('A','B','C');seg('A','D',true);break;}

 case 'mixed1':{pt('A',[0,8]);pt('B',[0,0]);pt('C',[12,0]);poly('A','B','C');pt('D',K(A(pts.A,pts.B),.5));pt('E',K(A(pts.A,pts.C),.5));seg('D','E');break;}
 case 'mixed2':{let t=Math.acos(.8)*180/Math.PI;pt('O',[0,0]);pt('A',polar(7,t));pt('B',polar(7,-t));pt('P',[5,0]);pt('H',P(pts.P,pts.O,pts.A));pt('K',P(pts.P,pts.O,pts.B));seg('O','A');seg('O','B');seg('O','P',true);seg('P','H',true);seg('P','K',true);break;}
 case 'mixed3':{let h=2*Math.sqrt(3);pt('A',[-3,0]);pt('B',[3,0]);pt('C',[1,h]);pt('D',[-1,h]);poly('A','B','C','D');pt('O',[0,(h*h-8)/(2*h)]);circle('O',d(pts.O,pts.A));break;}
 case 'mixed4':{pt('O',[0,0]);circle('O',5);pt('A',[-4,3]);pt('B',[4,3]);pt('C',[-3,-4]);pt('D',[3,-4]);pt('M',[0,3]);pt('N',[0,-4]);seg('A','B');seg('C','D');seg('O','M',true);seg('O','N',true);break;}
 case 'mixed5':{let r=2.5,pp=r/Math.sin(35*Math.PI/180),x=r*r/pp,y=Math.sqrt(r*r-x*x);pt('O',[0,0]);circle('O',r);pt('P',[pp,0]);pt('A',[x,y]);pt('B',[x,-y]);poly('O','A','P','B');seg('O','P',true);break;}
 case 'mixed6':{pt('B',[-4,0]);pt('C',[9,0]);pt('D',[0,0]);pt('A',[0,6]);poly('A','B','C');seg('A','D',true);break;}
 case 'mixed7':{pt('A',[0,0]);pt('B',[4,0]);pt('C',[0,3]);['A','B','C'].forEach(n=>pt(n+'′',A(K(pts[n],1.5),[8,0])));poly('A','B','C');poly('A′','B′','C′');for(const suf of ['', '′']){let a=pts['A'+suf],b=pts['B'+suf],c=pts['C'+suf],o='O'+suf,i='I'+suf;pt(o,O(a,b,c));pt(i,I(a,b,c));circle(o,d(pts[o],a));circle(i,d(pts[i],P(pts[i],a,b)));}break;}
 case 'diameter':{pt('O=M',[0,0]);circle('O=M',3);pt('A',[-3,0]);pt('B',[3,0]);seg('A','B');break;}
 case 'twoCircles':{pt('A',[-2,0]);pt('B',[2,0]);pt('O₁',[0,0]);pt('O₂',[0,2]);circle('O₁',2);circle('O₂',Math.sqrt(8));seg('A','B');seg('O₁','O₂',true);break;}
 case 'slanted':{pt('A',[0,3]);pt('B',[-2,0]);pt('C',[4,0]);pt('D',[0,0]);poly('A','B','C');seg('A','D',true);break;}
 case 'crossed':{pt('O',[0,0]);circle('O',3);pt('A',[-2,Math.sqrt(5)]);pt('B',[2,-Math.sqrt(5)]);pt('C',[2,Math.sqrt(5)]);pt('D',[-2,-Math.sqrt(5)]);poly('A','B','C','D');break;}
 default:throw Error('unknown family '+f);
 }
 const b=Object.values(pts).map(p=>[...p]);for(const c of circs){b.push(A(pts[c.o],[c.r,c.r]),S(pts[c.o],[c.r,c.r]));}
 let xmin=Math.min(...b.map(x=>x[0]))-.65,xmax=Math.max(...b.map(x=>x[0]))+.65,ymin=Math.min(...b.map(x=>x[1]))-.65,ymax=Math.max(...b.map(x=>x[1]))+.65;
 return {pts,segs,circs,metrics,bbox:[xmin,ymax,xmax,ymin]};
}
root.GEO_V24_MODEL={model,d,D,S,P,I,O};
})(typeof window==='undefined'?globalThis:window);
