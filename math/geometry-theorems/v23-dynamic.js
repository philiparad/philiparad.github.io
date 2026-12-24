/* Geometry V23: new, independent mathematical explorations. Historical drawings
   remain in their own renderer. All coordinates and measurements are generated
   analytically from the stated hypotheses, not inferred from the old figure. */
(function(root) {
'use strict';
const R=Math.PI/180, TOL=1e-8;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const scale=(a,k)=>[a[0]*k,a[1]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1], cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const len=a=>Math.hypot(...a), dist=(a,b)=>len(sub(a,b)), mid=(a,b)=>scale(add(a,b),.5);
const unit=a=>scale(a,1/len(a)), polar=(r,a)=>[r*Math.cos(a*R),r*Math.sin(a*R)];
const angle=(a,b,c)=>Math.acos(Math.max(-1,Math.min(1,dot(unit(sub(a,b)),unit(sub(c,b))))))/R;
const area=(a,b,c)=>Math.abs(cross(sub(b,a),sub(c,a)))/2;
const project=(p,a,b)=>add(a,scale(sub(b,a),dot(sub(p,a),sub(b,a))/dot(sub(b,a),sub(b,a))));
const lineIntersection=(a,b,c,d)=>add(a,scale(sub(b,a),cross(sub(c,a),sub(d,c))/cross(sub(b,a),sub(d,c))));
const circum=(a,b,c)=>{const u=sub(b,a),v=sub(c,a),s=2*cross(u,v);return add(a,[(dot(u,u)*v[1]-dot(v,v)*u[1])/s,(u[0]*dot(v,v)-v[0]*dot(u,u))/s]);};
const incenter=(a,b,c)=>scale(add(add(scale(a,dist(b,c)),scale(b,dist(a,c))),scale(c,dist(a,b))),1/(dist(b,c)+dist(a,c)+dist(a,b)));
const bisector=(a,b,c)=>scale(add(scale(b,dist(a,c)),scale(c,dist(a,b))),1/(dist(a,b)+dist(a,c)));
const fmt=x=>Math.abs(x)<1e-9?'0':Number(x.toFixed(2)).toString();
const ctl=(key,label,min,max,step,value,suffix='')=>({key,label,min,max,step,value,suffix});
const C= {
 a:ctl('a','זווית',25,75,1,55,'°'), h:ctl('h','גובה',1.2,3.2,.1,2.3),
 x:ctl('x','מיקום אופקי',.6,3.4,.1,1.7), l:ctl('l','אורך',1.6,3.3,.1,2.4),
 w:ctl('w','רוחב',3.6,5.5,.1,4.4), n:ctl('n','מספר הצלעות',3,9,1,5),
 k:ctl('k','יחס',.25,.75,.05,.5), s:ctl('s','יחס הדמיון',.5,1.5,.05,.8),
 p:ctl('p','מיקום על המעגל',20,70,1,45,'°')
};
function model(){return {points:{},segments:[],circles:[],metrics:[],checks:[],notes:[]};}
function pt(m,name,xy){m.points[name]=xy;return xy;}
function seg(m,a,b,aux=false){m.segments.push({a,b,aux});}
function poly(m,ns,aux=false){for(let i=0;i<ns.length;i++)seg(m,ns[i],ns[(i+1)%ns.length],aux);}
function circ(m,center,r,aux=false){m.circles.push({center,r,aux});}
function metric(m,label,value,unit=''){m.metrics.push({label,value,unit});}
function eq(m,label,a,b){m.checks.push({label,a,b,pass:Math.abs(a-b)<=TOL*Math.max(1,Math.abs(a),Math.abs(b))});}
function gt(m,label,a,b){m.checks.push({label,a,b,relation:'>',pass:a>b+1e-8});}
const specs=new Map();
function define(ids,controls,prompt,formula,build){for(const id of ids)specs.set(id,{id,controls,prompt,formula,build});}
define([1,2],[C.a],'שנו את הזווית שבין הישרים. השוו את הזוויות הצמודות או הקודקודיות.','',({a},id)=>{
 const m=model(),O=pt(m,'O',[0,0]),A=pt(m,'A',[-3,0]),B=pt(m,'B',[3,0]),P=pt(m,'C',polar(3,a)),Q=pt(m,'D',scale(P,-1));
 seg(m,'A','B');seg(m,'C','D');
 const x=angle(B,O,P),y=angle(P,O,A),z=angle(A,O,Q);
 metric(m,'∠BOC',x,'°');metric(m,'∠COA',y,'°');metric(m,'∠AOD',z,'°');
 if(id===1)eq(m,'צמודות',x+y,180);else eq(m,'קודקודיות',x,z);return m;
});
define([3,4,5,6,7,8],[C.a],'שימו לב לזוויות שתוחם הישר החותך. בשאלה ההפוכה, הדגם נבנה כך שתנאי הזוויות מתקיים.','',({a},id)=>{
 const m=model(),s=Math.tan(a*R),x=1/s;
 const A=pt(m,'A',[-4,1]),B=pt(m,'B',[4,1]),C0=pt(m,'C',[-4,-1]),D=pt(m,'D',[4,-1]),P=pt(m,'P',[x,1]),Q=pt(m,'Q',[-x,-1]),U=pt(m,'U',[1.65*x,1.65]),V=pt(m,'V',[-1.65*x,-1.65]);
 seg(m,'A','B');seg(m,'C','D');seg(m,'V','U');
 if(id<=4){const v=angle(B,P,U),w=angle(D,Q,P);metric(m,'∠BPU',v,'°');metric(m,'∠DQP',w,'°');eq(m,'זוויות מתאימות',v,w);}
 else if(id<=6){const v=angle(A,P,Q),w=angle(D,Q,P);metric(m,'∠APQ',v,'°');metric(m,'∠DQP',w,'°');eq(m,'זוויות מתחלפות פנימיות',v,w);}
 else{const v=angle(A,P,Q),w=angle(C0,Q,P);metric(m,'∠APQ',v,'°');metric(m,'∠CQP',w,'°');eq(m,'זוויות פנימיות חד־צדדיות',v+w,180);}
 if(id%2===1)eq(m,'שיפועי הישרים',(B[1]-A[1])/(B[0]-A[0]),(D[1]-C0[1])/(D[0]-C0[0]));
 return m;
});
function tri(m,v){const a=pt(m,'A',[0,0]),b=pt(m,'B',[4,0]),c=pt(m,'C',[v.x,v.h]);poly(m,['A','B','C']);return [a,b,c];}
define([9,10,29],[C.x,C.h],'שנו את מיקום הקדקוד C ובדקו כיצד הזוויות משתנות.','', (v,id)=>{
 const m=model(),[a,b,c]=tri(m,v),A=angle(c,a,b),B=angle(a,b,c),C0=angle(a,c,b);
 metric(m,'∠A',A,'°');metric(m,'∠B',B,'°');metric(m,'∠C',C0,'°');
 if(id===9)eq(m,'סכום זוויות',A+B+C0,180);
 else{const d=pt(m,'D',[5.4,0]);seg(m,'B','D',true);const ext=angle(c,b,d);metric(m,'∠CBD',ext,'°');eq(m,'זווית חיצונית',ext,A+C0);if(id===29){gt(m,'גדולה מ־∠A',ext,A);gt(m,'גדולה מ־∠C',ext,C0);}}
 return m;
});
define([11,12,20,21,22,23,24,25],[C.w,C.h],'שנו את הבסיס ואת הגובה. במקרים ההפוכים הדגם מקיים את תנאי המשפט; בדקו גם את השוקיים.','',(v,id)=>{
 const m=model(),a=pt(m,'A',[0,v.h]),b=pt(m,'B',[-v.w/2,0]),c=pt(m,'C',[v.w/2,0]),d=pt(m,'D',[0,0]);poly(m,['A','B','C']);seg(m,'A','D',true);
 metric(m,'AB',dist(a,b));metric(m,'AC',dist(a,c));metric(m,'∠ABC',angle(a,b,c),'°');metric(m,'∠ACB',angle(a,c,b),'°');
 eq(m,'שוקיים',dist(a,b),dist(a,c));eq(m,'זוויות בסיס',angle(a,b,c),angle(a,c,b));
 if([21,23,24,25].includes(id)){metric(m,'BD',dist(b,d));metric(m,'DC',dist(d,c));metric(m,'∠ADB',angle(a,d,b),'°');eq(m,'תיכון',dist(b,d),dist(d,c));eq(m,'גובה',angle(a,d,b),90);eq(m,'חוצה זווית',angle(b,a,d),angle(d,a,c));}return m;
});
define([13],[C.x,C.h],'שנו את המרובע הקמור ופרקו אותו לשני משולשים בעזרת אלכסון.','',(v)=>{
 const m=model(),a=pt(m,'A',[0,0]),b=pt(m,'B',[4,0]),c=pt(m,'C',[4.6,v.h]),d=pt(m,'D',[v.x*.35-1,v.h+.4]);poly(m,['A','B','C','D']);seg(m,'A','C',true);
 const as=[angle(d,a,b),angle(a,b,c),angle(b,c,d),angle(c,d,a)];as.forEach((x,i)=>metric(m,'∠'+'ABCD'[i],x,'°'));eq(m,'סכום הזוויות',as.reduce((a,b)=>a+b),360);return m;
});
define([14,15,121,122],[C.n,C.l],'בחרו מספר צלעות במצולע משוכלל. הספרה והשרטוט משתנים יחד; הסכומים חלים גם על מצולעים קמורים שאינם משוכללים.','',(v,id)=>{
 const m=model(),ns=Array.from({length:v.n},(_,i)=>String.fromCharCode(65+i)),O=pt(m,'O',[0,0]);
 ns.forEach((x,i)=>pt(m,x,polar(v.l,i*360/v.n+90)));poly(m,ns);
 if(id===14){for(let i=2;i<v.n-1;i++)seg(m,ns[0],ns[i],true);metric(m,'מספר משולשים',v.n-2);const sum=ns.reduce((s,x,i)=>s+angle(m.points[ns[(i+ns.length-1)%ns.length]],m.points[x],m.points[ns[(i+1)%ns.length]]),0);eq(m,'סכום הזוויות',sum,180*(v.n-2));}
 else if(id===15){let count=0;for(let i=0;i<v.n;i++)for(let j=i+2;j<v.n;j++)if(!(i===0&&j===v.n-1)){seg(m,ns[i],ns[j],true);count++;}eq(m,'מספר האלכסונים',count,v.n*(v.n-3)/2);}
 else if(id===121){circ(m,'O',v.l);ns.forEach(x=>eq(m,'O'+x,dist(O,m.points[x]),v.l));metric(m,'רדיוס המעגל',v.l);}
 else {const r=v.l*Math.cos(Math.PI/v.n);circ(m,'O',r);ns.forEach((x,i)=>eq(m,'מרחק מ־'+x+ns[(i+1)%v.n],dist(O,project(O,m.points[x],m.points[ns[(i+1)%v.n]])),r));metric(m,'רדיוס המעגל החסום',r);}
 return m;
});
function pairedTriangle(v,similar=false){
 const m=model(),a=pt(m,'A',[0,0]),b=pt(m,'B',[3,0]),c=pt(m,'C',[v.x*.65+.1,v.h]);poly(m,['A','B','C']);
 const k=similar?v.s:1,trans=p=>add([4.6,0],scale(p,k));
 const d=pt(m,'D',trans(a)),e=pt(m,'E',trans(b)),f=pt(m,'F',trans(c));poly(m,['D','E','F']);
 return {m,a,b,c,d,e,f,k};
}
define([16,17,18,19],[C.x,C.h],'שנו את הצורה של שני המשולשים. הדגם מציג מקרה של תנאי החפיפה, ולא הוכחה של המשפט.','',(v,id)=>{
 const {m,a,b,c,d,e,f}=pairedTriangle(v);[['AB',a,b,'DE',d,e],['AC',a,c,'DF',d,f],['BC',b,c,'EF',e,f]].forEach(([x,u,w,y,p,q])=>{metric(m,x,dist(u,w));metric(m,y,dist(p,q));eq(m,x+' = '+y,dist(u,w),dist(p,q));});
 eq(m,'∠A = ∠D',angle(b,a,c),angle(e,d,f));eq(m,'∠B = ∠E',angle(a,b,c),angle(d,e,f));eq(m,'∠C = ∠F',angle(a,c,b),angle(d,f,e));return m;
});
define([26,27,28],[C.h,C.l],'שנו את מיקום קדקודי הדלתון. בדקו את תכונות האלכסון הראשי.','',(v,id)=>{
 const m=model(),a=pt(m,'A',[0,v.h]),b=pt(m,'B',[-v.l,0]),c=pt(m,'C',[0,-1.1]),d=pt(m,'D',[v.l,0]),o=pt(m,'O',[0,0]);poly(m,['A','B','C','D']);seg(m,'A','C');seg(m,'B','D');
 eq(m,'AB = AD',dist(a,b),dist(a,d));eq(m,'CB = CD',dist(c,b),dist(c,d));
 if(id===26){eq(m,'חוצה זווית A',angle(b,a,o),angle(o,a,d));eq(m,'חוצה זווית C',angle(b,c,o),angle(o,c,d));}
 if(id===27)eq(m,'BO = OD',dist(b,o),dist(o,d));
 if(id===28)eq(m,'∠AOB',angle(a,o,b),90);
 return m;
});
define([30,31,32],[C.x,C.h],'שנו את צלעות המשולש והשוו כל זוג צלעות לזוויות שמולן.','',(v,id)=>{
 const m=model(),[a,b,c]=tri(m,v),sides=[dist(b,c),dist(a,c),dist(a,b)],angles=[angle(b,a,c),angle(a,b,c),angle(a,c,b)];
 sides.forEach((x,i)=>{metric(m,['BC','AC','AB'][i],x);metric(m,'∠'+'ABC'[i],angles[i],'°');});
 if(id===32){for(let i=0;i<3;i++)gt(m,'אי־שוויון משולש '+(i+1),sides[(i+1)%3]+sides[(i+2)%3],sides[i]);}
 else {for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){if(Math.abs(sides[i]-sides[j])<TOL)eq(m,'זוג שווה',angles[i],angles[j]);else gt(m,'הצלע הגדולה מול הזווית הגדולה',Math.max(angles[i],angles[j]),Math.min(angles[i],angles[j]));}const rank1=sides.map((s,i)=>[s,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const rank2=angles.map((s,i)=>[s,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);eq(m,'התאמת סדר הזוויות והצלעות',rank1.reduce((n,x,i)=>n+x*10**i,0),rank2.reduce((n,x,i)=>n+x*10**i,0));}
 return m;
});
define([33,34,35,36,92,93,94],[C.x,C.h],'שנו את המשולש ועקבו אחרי מפגש הישרים המיוחדים.','',(v,id)=>{
 const m=model(),[a,b,c]=tri(m,v);const inc=[33,94].includes(id),cent=[34,92].includes(id),ort=id===35;
 const foots=inc?[bisector(a,b,c),bisector(b,c,a),bisector(c,a,b)]:ort?[project(a,b,c),project(b,c,a),project(c,a,b)]:[mid(b,c),mid(c,a),mid(a,b)];
 const g=inc?incenter(a,b,c):cent?scale(add(add(a,b),c),1/3):ort?lineIntersection(a,foots[0],b,foots[1]):circum(a,b,c);pt(m,'O',g);
 ['D','E','F'].forEach((n,i)=>{pt(m,n,foots[i]);seg(m,(inc||cent||ort)?'ABC'[i]:'O',n,true);});
 if(inc){['ABC','BCA','CAB'].forEach((s,i)=>{const p=m.points[s[0]],q=m.points[s[1]],r=m.points[s[2]];eq(m,'חוצה ∠'+s[0],angle(q,p,g),angle(g,p,r));});const r=dist(g,project(g,a,b));[ [a,b],[b,c],[c,a] ].forEach(([x,y])=>eq(m,'מרחק לצלע',dist(g,project(g,x,y)),r));if(id===94)circ(m,'O',r);}
 else if(cent){[a,b,c].forEach((p,i)=>eq(m,'יחס תיכון '+(i+1),dist(p,g),2*dist(g,foots[i])));}
 else if(ort){[a,b,c].forEach((p,i)=>{const n=[a,b,c];eq(m,'מכפלה סקלרית של גובה וצלע',dot(sub(g,p),sub(n[(i+1)%3],n[(i+2)%3])),0);});}
 else {eq(m,'OA = OB',dist(g,a),dist(g,b));eq(m,'OB = OC',dist(g,b),dist(g,c));if(id===93)circ(m,'O',dist(g,a));}
 return m;
});
define([37,38],[C.l],'שנו את אורך היתר של משולש 30°–60°–90°.','',(v)=>{
 const m=model(),a=pt(m,'A',[0,0]),b=pt(m,'B',[v.l*Math.sqrt(3)/2,0]),c=pt(m,'C',[0,v.l/2]);poly(m,['A','B','C']);metric(m,'BC (יתר)',dist(b,c));metric(m,'AC',dist(a,c));metric(m,'∠ABC',angle(a,b,c),'°');eq(m,'∠BAC',angle(b,a,c),90);eq(m,'מול 30°',dist(a,c),dist(b,c)/2);eq(m,'∠ABC',angle(a,b,c),30);return m;
});
define([39,40,41,106,107],[C.p,C.l],'שנו את הנקודה על חצי המעגל ואת רדיוסו.','',(v,id)=>{
 const m=model(),O=pt(m,'O',[0,0]),a=pt(m,'A',[-v.l,0]),b=pt(m,'B',[v.l,0]),c=pt(m,'C',polar(v.l,2*v.p));poly(m,['A','B','C']);circ(m,'O',v.l);
 metric(m,'∠ACB',angle(a,c,b),'°');eq(m,'זווית ישרה',angle(a,c,b),90);
 if(id===39||id===40){seg(m,'C','O',true);metric(m,'CO',dist(c,O));metric(m,'AB',dist(a,b));eq(m,'תיכון ליתר',dist(c,O),dist(a,b)/2);}
 if(id===41){const h=pt(m,'H',project(c,a,b));seg(m,'C','H',true);eq(m,'גובה ליתר',angle(c,h,b),90);eq(m,'∠ACH = ∠ABC',angle(a,c,h),angle(a,b,c));eq(m,'∠HCB = ∠BAC',angle(h,c,b),angle(b,a,c));}return m;
});
define([42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80],[C.l,C.h,C.a],'שנו את הפרמטרים החופשיים של המרובע, תוך שמירה על תנאי המשפט. במקרים הפוכים זהו מקרה בדיקה, לא הוכחה.','',(v,id)=>{
 const m=model(),rect=id>=51&&id<=55,rh=id>=56&&id<=65,sq=id>=66;
 const L=v.l,H=sq||rh?L:v.h,th=rect||sq?90:v.a;
 const a=pt(m,'A',[0,0]),b=pt(m,'B',[L,0]),d=pt(m,'D',polar(H,th)),c=pt(m,'C',add(b,d)),o=pt(m,'O',mid(a,c));poly(m,['A','B','C','D']);seg(m,'A','C',true);seg(m,'B','D',true);
 const ab=dist(a,b),bc=dist(b,c),cd=dist(c,d),da=dist(d,a),ac=dist(a,c),bd=dist(b,d),A=angle(d,a,b),B=angle(a,b,c),CC=angle(b,c,d),D=angle(c,d,a);
 metric(m,'AB',ab);metric(m,'BC',bc);metric(m,'AC',ac);metric(m,'BD',bd);metric(m,'∠A',A,'°');metric(m,'∠B',B,'°');
 eq(m,'צלעות נגדיות AB ו־CD',ab,cd);eq(m,'צלעות נגדיות BC ו־DA',bc,da);eq(m,'זוויות נגדיות A ו־C',A,CC);eq(m,'זוויות נגדיות B ו־D',B,D);eq(m,'זוויות סמוכות',A+B,180);eq(m,'AO = OC',dist(a,o),dist(o,c));eq(m,'BO = OD',dist(b,o),dist(o,d));
 if(id>=46&&id<=50){eq(m,'מקבילות AB ו־DC',cross(sub(b,a),sub(c,d)),0);eq(m,'מקבילות AD ו־BC',cross(sub(d,a),sub(c,b)),0);}
 if(rect||sq){eq(m,'∠A',A,90);eq(m,'∠B',B,90);eq(m,'שוויון האלכסונים',ac,bd);}
 if(rh||sq){eq(m,'צלעות סמוכות',ab,bc);eq(m,'אלכסונים מאונכים',angle(a,o,b),90);eq(m,'חוצה ∠A',angle(d,a,o),angle(o,a,b));eq(m,'חוצה ∠B',angle(a,b,o),angle(o,b,c));}
 if(sq)m.notes.push('כאן זווית הבסיס קבועה 90° ושתי הצלעות הסמוכות שוות.');
 else if(rect)m.notes.push('כאן זווית הבסיס קבועה 90°; ניתן לשנות רוחב וגובה.');
 else if(rh)m.notes.push('כאן השוק והבסיס שווים; ניתן לשנות צלע וזווית.');
 return m;
});
define([81,82,83,84,85,86,90,91],[C.l,C.h],'שנו את בסיס הטרפז ואת גובהו ובדקו את היחסים הנשמרים.','',(v,id)=>{
 const m=model(),a=pt(m,'A',[-3,0]),b=pt(m,'B',[3,0]),d=pt(m,'D',[-v.l/2+(id===82?.45:0),v.h]),c=pt(m,'C',[v.l/2+(id===82?.45:0),v.h]);poly(m,['A','B','C','D']);
 const A=angle(d,a,b),B=angle(a,b,c),CC=angle(b,c,d),D=angle(c,d,a);
 metric(m,'AB',dist(a,b));metric(m,'CD',dist(c,d));
 if(id===82){eq(m,'זוויות ליד שוק AD',A+D,180);eq(m,'זוויות ליד שוק BC',B+CC,180);}
 else if(id<=86){metric(m,'∠A',A,'°');metric(m,'∠B',B,'°');metric(m,'AC',dist(a,c));metric(m,'BD',dist(b,d));eq(m,'שוקיים',dist(a,d),dist(b,c));eq(m,'זוויות בסיס',A,B);eq(m,'אלכסונים',dist(a,c),dist(b,d));eq(m,'זוויות נגדיות',A+CC,180);if(id===83||id===86){seg(m,'A','C',true);seg(m,'B','D',true);}}
 else{const e=pt(m,'E',mid(a,d)),f=pt(m,'F',mid(b,c));seg(m,'E','F');eq(m,'מקבילות לבסיס',cross(sub(f,e),sub(b,a)),0);eq(m,'אורך קטע אמצעים',dist(e,f),(dist(a,b)+dist(c,d))/2);eq(m,'AE = ED',dist(a,e),dist(e,d));eq(m,'BF = FC',dist(b,f),dist(f,c));}
 return m;
});
define([87,88,89],[C.x,C.h],'שנו את המשולש והשוו את הקטע המחבר אמצעי צלעות לבסיס.','',(v,id)=>{
 const m=model(),[a,b,c]=tri(m,v),d=pt(m,'D',mid(c,a)),e=pt(m,'E',mid(c,b));seg(m,'D','E');
 metric(m,'DE',dist(d,e));metric(m,'AB',dist(a,b));eq(m,'מקביליות',cross(sub(e,d),sub(b,a)),0);eq(m,'מחצית הבסיס',dist(d,e),dist(a,b)/2);eq(m,'CD = DA',dist(c,d),dist(d,a));eq(m,'CE = EB',dist(c,e),dist(e,b));return m;
});
define([95,96,97,98,99,100,101],[C.p,C.l],'שנו את הרדיוס ואת הזווית המרכזית. השוו מיתרים שווים או את האנך למיתר.','',(v,id)=>{
 const m=model(),o=pt(m,'O',[0,0]),a=pt(m,'A',polar(v.l,v.p)),b=pt(m,'B',polar(v.l,-v.p)),h=pt(m,'H',mid(a,b));circ(m,'O',v.l);seg(m,'O','A');seg(m,'O','B');seg(m,'A','B');seg(m,'O','H',true);
 if([95,96,100,101].includes(id)){const c=pt(m,'C',polar(v.l,180-v.p)),d=pt(m,'D',polar(v.l,180+v.p)),k=pt(m,'K',mid(c,d));seg(m,'O','C');seg(m,'O','D');seg(m,'C','D');seg(m,'O','K',true);metric(m,'AB',dist(a,b));metric(m,'CD',dist(c,d));eq(m,'מיתרים שווים',dist(a,b),dist(c,d));eq(m,'זוויות מרכזיות',angle(a,o,b),angle(c,o,d));eq(m,'מרחק מהמרכז',dist(o,h),dist(o,k));}
 else{eq(m,'∠OHA',angle(o,h,a),90);eq(m,'AH = HB',dist(a,h),dist(h,b));eq(m,'חוצה הזווית המרכזית',angle(a,o,h),angle(h,o,b));if(id===99){const p=pt(m,'P',polar(v.l,0));seg(m,'H','P',true);eq(m,'קשתות שוות דרך P (במעלות)',angle(a,o,p),angle(p,o,b));}}
 return m;
});
define([104],[C.p,C.l],'שנו את הרדיוס ואת מיקום קצות המיתרים. הזוויות כאן היקפיות, וקודקודן E על המעגל.','',(v)=>{
 const m=model(),o=pt(m,'O',[0,0]),a=pt(m,'A',polar(v.l,v.p)),b=pt(m,'B',polar(v.l,-v.p)),c=pt(m,'C',polar(v.l,180-v.p)),d=pt(m,'D',polar(v.l,180+v.p)),e=pt(m,'E',polar(v.l,90));circ(m,'O',v.l);seg(m,'A','B');seg(m,'C','D');['A','B','C','D'].forEach(n=>seg(m,'E',n));const x=angle(a,e,b),y=angle(c,e,d);metric(m,'∠AEB',x,'°');metric(m,'∠CED',y,'°');metric(m,'AB',dist(a,b));metric(m,'CD',dist(c,d));eq(m,'זוויות היקפיות שוות',x,y);eq(m,'מיתרים שווים',dist(a,b),dist(c,d));return m;
});
define([102,103,105],[C.p,C.l],'שנו את הזווית המרכזית. הזוויות ההיקפיות נשענות כולן על אותה קשת קטנה AB.','',(v,id)=>{
 const m=model(),O=pt(m,'O',[0,0]),a=pt(m,'A',polar(v.l,v.p)),b=pt(m,'B',polar(v.l,-v.p)),c=pt(m,'C',polar(v.l,150)),d=pt(m,'D',polar(v.l,230));circ(m,'O',v.l);seg(m,'O','A',true);seg(m,'O','B',true);poly(m,['A','C','B','D']);
 const t=angle(a,O,b),s=angle(a,c,b),u=angle(a,d,b);metric(m,'∠AOB',t,'°');metric(m,'∠ACB',s,'°');metric(m,'∠ADB',u,'°');eq(m,'זווית מרכזית כפולה מהיקפית',t,2*s);eq(m,'זוויות היקפיות על אותה קשת',s,u);return m;
});
define([110,111,114],[C.p,C.l],'שנו את הרדיוס ואת מיקום המיתר. המשיק נבנה בנקודת A, בניצבות לרדיוס.','',(v,id)=>{
 const m=model(),o=pt(m,'O',[0,0]),a=pt(m,'A',[v.l,0]),t=pt(m,'T',[v.l,1.4*v.l]),u=pt(m,'U',[v.l,-1.2*v.l]);circ(m,'O',v.l);seg(m,'O','A');seg(m,'T','U');eq(m,'רדיוס ומשיק',angle(o,a,t),90);metric(m,'∠OAT',angle(o,a,t),'°');
 if(id===114){const b=pt(m,'B',polar(v.l,2*v.p)),c=pt(m,'C',polar(v.l,240));poly(m,['A','B','C']);metric(m,'∠TAB',angle(t,a,b),'°');metric(m,'∠ACB',angle(a,c,b),'°');eq(m,'זווית משיק ומיתר מול היקפית',angle(t,a,b),angle(a,c,b));}return m;
});
define([112,113],[C.p,C.l],'שנו את נקודת P שמחוץ למעגל. שתי נקודות ההשקה נבנות באופן מדויק.','',(v,id)=>{
 const m=model(),o=pt(m,'O',[0,0]),p=pt(m,'P',[v.l/Math.cos(v.p*R),0]),a=pt(m,'A',polar(v.l,v.p)),b=pt(m,'B',polar(v.l,-v.p));circ(m,'O',v.l);seg(m,'P','A');seg(m,'P','B');seg(m,'O','A',true);seg(m,'O','B',true);seg(m,'P','O',true);
 metric(m,'PA',dist(p,a));metric(m,'PB',dist(p,b));eq(m,'משיקים',dist(p,a),dist(p,b));eq(m,'∠OAP',angle(o,a,p),90);eq(m,'∠OBP',angle(o,b,p),90);eq(m,'OP חוצה את זווית P',angle(a,p,o),angle(o,p,b));return m;
});
define([115],[C.p,C.l],'שנו את מרחק המרכזים. לשני המעגלים ברדיוס שווה שתי נקודות חיתוך.','',(v)=>{
 const m=model(),d=v.l*Math.cos(v.p*R),h=v.l*Math.sin(v.p*R),a=pt(m,'O',[-d,0]),b=pt(m,'P',[d,0]),c=pt(m,'C',[0,h]),e=pt(m,'D',[0,-h]),m0=pt(m,'M',[0,0]);circ(m,'O',v.l);circ(m,'P',v.l);seg(m,'O','P');seg(m,'C','D');eq(m,'CM = MD',dist(c,m0),dist(m0,e));eq(m,'∠OMC',angle(a,m0,c),90);return m;
});
define([116],[C.l,ctl('kind','0: השקה מבחוץ · 1: השקה מבפנים',0,1,1,0)],'בחרו השקה מבחוץ או מבפנים. בדקו את נקודת ההשקה ביחס לישר המרכזים.','',(v)=>{
 const m=model(),o=pt(m,'O',[0,0]),r=v.l*.44,p=pt(m,'P',[v.kind?v.l-r:v.l+r,0]),t=pt(m,'T',[v.l,0]);circ(m,'O',v.l);circ(m,'P',r);seg(m,'O','P');if(v.kind)seg(m,'P','T',true);eq(m,'OT',dist(o,t),v.l);eq(m,'PT',dist(p,t),r);eq(m,'O, P, T באותו ישר',cross(sub(p,o),sub(t,o)),0);return m;
});
define([117,118],[C.p,C.l],'שנו את קדקודי המרובע החסום. במקרה ההפוך הדגם מקיים סכום זוויות נגדיות של 180°.','',(v)=>{
 const m=model();pt(m,'O',[0,0]);const a=pt(m,'A',polar(v.l,v.p)),b=pt(m,'B',polar(v.l,130)),c=pt(m,'C',polar(v.l,215)),d=pt(m,'D',polar(v.l,300));circ(m,'O',v.l);poly(m,['A','B','C','D']);
 const A=angle(d,a,b),B=angle(a,b,c),CC=angle(b,c,d),D=angle(c,d,a);metric(m,'∠A',A,'°');metric(m,'∠C',CC,'°');eq(m,'זוויות נגדיות A + C',A+CC,180);eq(m,'זוויות נגדיות B + D',B+D,180);return m;
});
define([119],[C.a,C.l],'שנו את המרובע החוסם. כל ארבעת הישרים משיקים, והצלעות הן הקטעים בין מפגשי המשיקים.','',(v)=>{
 const m=model(),o=pt(m,'O',[0,0]),theta=v.a+30,ns=[0,theta,180,270].map(x=>polar(1,x)),line=n=>[scale(n,v.l),add(scale(n,v.l),[-n[1],n[0]])],lines=ns.map(line),p=lines.map((l,i)=>lineIntersection(...l,...lines[(i+1)%4]));['A','B','C','D'].forEach((n,i)=>pt(m,n,p[i]));poly(m,['A','B','C','D']);circ(m,'O',v.l);
 const sides=p.map((x,i)=>dist(x,p[(i+1)%4]));sides.forEach((x,i)=>metric(m,['AB','BC','CD','DA'][i],x));eq(m,'AB + CD = BC + DA',sides[0]+sides[2],sides[1]+sides[3]);return m;
});
define([123,124],[C.l,C.h],'שנו את אורכי הניצבים. בדקו את השוויון בין ריבועי אורכי הצלעות.','',(v)=>{
 const m=model(),a=pt(m,'A',[0,0]),b=pt(m,'B',[v.l,0]),c=pt(m,'C',[0,v.h]);poly(m,['A','B','C']);metric(m,'AB²',dist(a,b)**2);metric(m,'AC²',dist(a,c)**2);metric(m,'BC²',dist(b,c)**2);eq(m,'AB² + AC² = BC²',dist(a,b)**2+dist(a,c)**2,dist(b,c)**2);eq(m,'∠BAC',angle(b,a,c),90);return m;
});
define([125,126,128],[C.x,C.h,C.k],'שנו את המשולש ואת מיקום הקטע המקביל לבסיס. בדקו את היחסים.','',(v)=>{
 const m=model(),[b,c,a]=tri(m,v); /* A,B,C in tri labels differ; rebuild explicit labels */
 m.points={};m.segments=[];pt(m,'A',a);pt(m,'B',b);pt(m,'C',c);poly(m,['A','B','C']);
 const d=pt(m,'D',add(a,scale(sub(b,a),v.k))),e=pt(m,'E',add(a,scale(sub(c,a),v.k)));seg(m,'D','E');
 metric(m,'AD/AB',dist(a,d)/dist(a,b));metric(m,'AE/AC',dist(a,e)/dist(a,c));metric(m,'DE/BC',dist(d,e)/dist(b,c));eq(m,'AD/AB = AE/AC',dist(a,d)/dist(a,b),dist(a,e)/dist(a,c));eq(m,'AD/AB = DE/BC',dist(a,d)/dist(a,b),dist(d,e)/dist(b,c));eq(m,'AD/DB = AE/EC',dist(a,d)/dist(d,b),dist(a,e)/dist(e,c));eq(m,'מקביליות',cross(sub(e,d),sub(c,b)),0);return m;
});
define([127],[C.x,C.h,C.k],'שנו את קנה המידה של המשולש השני. AE ו־BD נחתכים ב־C, והבסיסים מקבילים.','',(v)=>{
 const m=model(),c=pt(m,'C',[0,0]),a=pt(m,'A',[-v.x,v.h]),b=pt(m,'B',[3,v.h]),e=pt(m,'E',scale(a,-v.k)),d=pt(m,'D',scale(b,-v.k));poly(m,['A','B','C']);poly(m,['D','E','C']);eq(m,'AC/CE = BC/CD',dist(a,c)/dist(c,e),dist(b,c)/dist(c,d));eq(m,'AC/CE = AB/DE',dist(a,c)/dist(c,e),dist(a,b)/dist(d,e));eq(m,'בסיסים מקבילים',cross(sub(b,a),sub(d,e)),0);return m;
});
define([129,130],[C.x,C.h],'שנו את המשולש. בדקו כיצד חוצה הזווית מחלק את הצלע שמול הקדקוד.','',(v)=>{
 const m=model(),[b,c,a]=tri(m,v);m.points={};m.segments=[];pt(m,'A',a);pt(m,'B',b);pt(m,'C',c);poly(m,['A','B','C']);
 const d=pt(m,'D',bisector(a,b,c));seg(m,'A','D');metric(m,'BD/DC',dist(b,d)/dist(d,c));metric(m,'AB/AC',dist(a,b)/dist(a,c));eq(m,'יחס החלוקה',dist(b,d)/dist(d,c),dist(a,b)/dist(a,c));eq(m,'חוצה זווית A',angle(b,a,d),angle(d,a,c));return m;
});
define([131,132],[ctl('x','מיקום קדקוד',.25,.95,.05,.6),ctl('h','גובה',1.1,1.9,.1,1.5)],'שנו את הקדקוד A כך שהשוקיים אינן שוות. E הוא נקודת החלוקה החיצונית של הישר BC.','',(v)=>{
 const m=model(),b=pt(m,'B',[0,0]),c=pt(m,'C',[4,0]),a=pt(m,'A',[v.x,v.h]);poly(m,['A','B','C']);const ab=dist(a,b),ac=dist(a,c),e=pt(m,'E',scale(c,ab/(ab-ac))),f=pt(m,'F',add(a,scale(sub(a,c),.8)));seg(m,'E','B',true);seg(m,'A','E');seg(m,'A','F',true);
 metric(m,'BE/CE',dist(b,e)/dist(c,e));metric(m,'AB/AC',ab/ac);eq(m,'יחס חלוקה חיצונית',dist(b,e)/dist(c,e),ab/ac);eq(m,'חוצה זווית חיצונית',angle(b,a,e),angle(e,a,f));return m;
});
define([133,134,135,136,137,138,139,140],[C.x,C.h,C.s],'שנו את הצורה ויחס הדמיון בין המשולשים.','',(v,id)=>{
 const {m,a,b,c,d,e,f,k}=pairedTriangle(v,true);
 eq(m,'DE/AB',dist(d,e)/dist(a,b),k);eq(m,'DF/AC',dist(d,f)/dist(a,c),k);eq(m,'EF/BC',dist(e,f)/dist(b,c),k);eq(m,'∠A = ∠D',angle(b,a,c),angle(e,d,f));eq(m,'∠B = ∠E',angle(a,b,c),angle(d,e,f));
 if(id>=136&&id<=138){const fun=id===136?bisector:id===137?((a,b,c)=>mid(b,c)):project;const p=pt(m,'P',fun(c,a,b)),q=pt(m,'Q',fun(f,d,e));seg(m,'C','P',true);seg(m,'F','Q',true);eq(m,'FQ/CP',dist(f,q)/dist(c,p),k);}
 if(id===139)eq(m,'יחס היקפים',(dist(d,e)+dist(e,f)+dist(f,d))/(dist(a,b)+dist(b,c)+dist(c,a)),k);
 if(id===140)eq(m,'יחס שטחים',area(d,e,f)/area(a,b,c),k*k);
 metric(m,'יחס הדמיון',k);return m;
});
function rootsOnCircle(p,u,r){const b=dot(p,u),c=dot(p,p)-r*r,disc=b*b-c;return [-b-Math.sqrt(disc),-b+Math.sqrt(disc)];}
function intersecting(m,p,u,r,n1,n2){const rs=rootsOnCircle(p,u,r);return rs.map((t,i)=>pt(m,[n1,n2][i],add(p,scale(u,t))));}
define([141],[C.a,C.l],'שנו את כיוון המיתר השני. שני המיתרים עוברים דרך נקודה P בתוך המעגל.','',(v)=>{
 const m=model();pt(m,'O',[0,0]);const p=pt(m,'P',[.33*v.l,0]);circ(m,'O',v.l);const [a,b]=intersecting(m,p,[1,0],v.l,'A','B'),[c,d]=intersecting(m,p,polar(1,v.a),v.l,'C','D');seg(m,'A','B');seg(m,'C','D');const x=dist(p,a)*dist(p,b),y=dist(p,c)*dist(p,d);metric(m,'PA·PB',x);metric(m,'PC·PD',y);eq(m,'מכפלות קטעי מיתרים',x,y);return m;
});
define([142],[ctl('a','כיוון החותך',5,25,1,15,'°'),C.l],'שנו את החותך השני. השוו מכפלת חותך בחלקו החיצוני לריבוע המשיק.','',(v)=>{
 const m=model();pt(m,'O',[0,0]);const p=pt(m,'P',[1.8*v.l,0]);circ(m,'O',v.l);const [a,b]=intersecting(m,p,[-1,0],v.l,'A','B'),[c,d]=intersecting(m,p,polar(1,180-v.a),v.l,'C','D');const t=pt(m,'T',[v.l/1.8,v.l*Math.sqrt(1-1/1.8**2)]);seg(m,'P','B');seg(m,'B','A');seg(m,'P','D');seg(m,'D','C');seg(m,'P','T');seg(m,'O','T',true);const x=dist(p,a)*dist(p,b),y=dist(p,c)*dist(p,d),z=dist(p,t)**2;metric(m,'PA·PB',x);metric(m,'PC·PD',y);metric(m,'PT²',z);eq(m,'חזקת נקודה',x,y);eq(m,'ריבוע המשיק',x,z);return m;
});
// Remove controls that are constrained by a particular figure.
for(const [id,s] of specs){
 if(id>=51&&id<=55)s.controls=[C.l,C.h];
 if(id>=56&&id<=65)s.controls=[C.l,C.a];
 if(id>=66&&id<=80)s.controls=[C.l];
}
const formulaGroups=[
 [[1,7,8,44,50,58,82,84,117,118],String.raw`\alpha+\beta=180^\circ`],
 [[2,3,4,5,6,11,12,20,22,26,42,47,57,60,71,81,85,95,96,98,103,105,113,114],String.raw`\alpha=\beta`],
 [[9],String.raw`\alpha+\beta+\gamma=180^\circ`],
 [[10,29],String.raw`\delta=\alpha+\gamma`],
 [[13],String.raw`\alpha_1+\alpha_2+\alpha_3+\alpha_4=360^\circ`],
 [[14],String.raw`\alpha_1+\alpha_2+\cdots+\alpha_n=(n-2)\cdot180^\circ`],
 [[15],String.raw`d=\frac{n(n-3)}2`],
 [[16,17,18,19],String.raw`\triangle ABC\cong\triangle DEF`],
 [[21,23,24,25],String.raw`BD=DC,\quad AD\perp BC`],
 [[27],String.raw`BO=OD`],[[28],String.raw`AC\perp BD`],
 [[32],String.raw`a+b>c`],[[34,92],String.raw`AO=2\cdot OD`],
 [[35],String.raw`AO\perp BC`],[[36,93],String.raw`OA=OB=OC`],
 [[37,38],String.raw`AC=\frac{BC}2`],[[39,40],String.raw`CO=\frac{AB}2`],
 [[41],String.raw`\triangle ACH\sim\triangle ABC`],
 [[43,46,48,52],String.raw`AB=CD,\quad AD=BC`],
 [[45,49,59,68],String.raw`AO=OC,\quad BO=OD`],
 [[51,54,66,72,77,106,107],String.raw`\angle A=90^\circ`],
 [[53,55,69,73,74,75,76,78,83,86],String.raw`AC=BD`],
 [[56,62,63,67,79],String.raw`AB=BC=CD=DA`],
 [[61,64,70],String.raw`AC\perp BD`],
 [[65,80],String.raw`\angle DAO=\angle OAB`],
 [[87,88,89],String.raw`DE=\frac{AB}{2},\quad DE\parallel AB`],
 [[90,91],String.raw`EF=\frac{AB+CD}{2}`],
 [[97],String.raw`AH=HB`],
 [[102],String.raw`\angle AOB=2\angle ACB`],
 [[104],String.raw`\angle AEB=\angle CED\Rightarrow AB=CD`],
 [[110,111],String.raw`OA\perp AT`],[[112],String.raw`PA=PB`],
 [[115],String.raw`OP\perp CD,\quad CM=MD`],
 [[119],String.raw`AB+CD=BC+DA`],
 [[123,124],String.raw`AB^2+AC^2=BC^2`],
 [[125,126,128],String.raw`\frac{AD}{AB}=\frac{AE}{AC}=\frac{DE}{BC}`],
 [[127],String.raw`\frac{AC}{CE}=\frac{BC}{CD}=\frac{AB}{DE}`],
 [[129,130],String.raw`\frac{BD}{DC}=\frac{AB}{AC}`],
 [[131,132],String.raw`\frac{BE}{CE}=\frac{AB}{AC}`],
 [[133,134,135],String.raw`\triangle ABC\sim\triangle DEF`],
 [[136,137,138],String.raw`\frac{FQ}{CP}=k`],
 [[139],String.raw`\frac{P_{DEF}}{P_{ABC}}=k`],[[140],String.raw`\frac{S_{DEF}}{S_{ABC}}=k^2`],
 [[141],String.raw`PA\cdot PB=PC\cdot PD`],[[142],String.raw`PA\cdot PB=PC\cdot PD=PT^2`]
];
for(const [ids,f] of formulaGroups)for(const id of ids){const s=specs.get(id);if(s)s.formula=f;}
// Correct chart-specific labels rather than use generic theorem letters.
for(const id of [106,107])specs.get(id).formula=String.raw`\angle ACB=90^\circ`;
specs.get(41).formula=String.raw`\triangle ACH\sim\triangle ABC`;
specs.get(84).formula=String.raw`\angle A+\angle C=180^\circ`;
specs.get(121).prompt='בחרו מצולע משוכלל והגדילו את מספר צלעותיו. כל הקדקודים נמצאים על המעגל החוסם.';
specs.get(122).prompt='בחרו מצולע משוכלל ובדקו שהמעגל החסום נוגע בכל אחת מצלעותיו.';
specs.get(30).formula=String.raw`BC>AC\Rightarrow\angle A>\angle B`;
specs.get(31).formula=String.raw`\angle A>\angle B\Rightarrow BC>AC`;
specs.get(33).formula=String.raw`\angle BAO=\angle OAC`;
specs.get(94).formula=String.raw`d(O,AB)=d(O,BC)=d(O,CA)`;
specs.get(99).formula=String.raw`\angle AOP=\angle POB`;
specs.get(100).formula=String.raw`AB=CD\Rightarrow OH=OK`;
specs.get(101).formula=String.raw`OH=OK\Rightarrow AB=CD`;

define([108],[C.a,C.l],'שנו את המיתר השני. השוו את הזווית הפנימית בין המיתרים לסכום הזוויות ההיקפיות הנשענות על הקשתות BD ו־AC.',String.raw`\angle BPD=\angle BAD+\angle ABC`,(v)=>{
 const m=model();pt(m,'O',[0,0]);const p=pt(m,'P',[.33*v.l,0]);circ(m,'O',v.l);
 const [a,b]=intersecting(m,p,[1,0],v.l,'A','B'),[c,d]=intersecting(m,p,polar(1,v.a),v.l,'C','D');seg(m,'A','B');seg(m,'C','D');seg(m,'A','D',true);seg(m,'B','C',true);
 const x=angle(b,p,d),y=angle(b,a,d),z=angle(a,b,c);metric(m,'∠BPD',x,'°');metric(m,'∠BAD',y,'°');metric(m,'∠ABC',z,'°');eq(m,'סכום הזוויות ההיקפיות',x,y+z);return m;
});
define([109],[ctl('a','כיוון החותך',5,25,1,15,'°'),C.l],'שנו את החותך השני. P מחוץ למעגל; A ו־C הן נקודות החיתוך הקרובות, B ו־D הרחוקות.',String.raw`\angle APC=\angle BAD-\angle ABC`,(v)=>{
 const m=model();pt(m,'O',[0,0]);const p=pt(m,'P',[1.8*v.l,0]);circ(m,'O',v.l);
 const [a,b]=intersecting(m,p,[-1,0],v.l,'A','B'),[c,d]=intersecting(m,p,polar(1,180-v.a),v.l,'C','D');seg(m,'P','A');seg(m,'A','B');seg(m,'P','C');seg(m,'C','D');seg(m,'A','D',true);seg(m,'B','C',true);
 const x=angle(a,p,c),y=angle(b,a,d),z=angle(a,b,c);metric(m,'∠APC',x,'°');metric(m,'∠BAD',y,'°');metric(m,'∠ABC',z,'°');eq(m,'הפרש הזוויות ההיקפיות',x,y-z);return m;
});
define([120],[C.a,C.l],'דוגמה למרובע קמור שבו מתקיים תנאי סכומי הצלעות, ובו המעגל החסום מצוי בפועל. שנו את זווית המשיקים.',String.raw`AB+CD=BC+DA`,(v)=>{
 const m=specs.get(119).build(v);const o=m.points.O,ns=['A','B','C','D'];ns.forEach((n,i)=>{const a=m.points[n],b=m.points[ns[(i+1)%4]],h=project(o,a,b);eq(m,'מרחק המרכז מהצלע '+n+ns[(i+1)%4],dist(o,h),v.l);});return m;
});

// V26_1_QA_059_087 — labels aligned with the independently checked historical illustrations.
// Scoped overrides: no change to other model IDs. Parameters express only genuine freedoms.
function reviewedQuad059087(v,id,square){
 const m=model(),L=v.l,theta=(square?90:v.a)*R;
 let a,b,c,d;
 if(square){a=pt(m,'A',[-L/2,L/2]);b=pt(m,'B',[L/2,L/2]);c=pt(m,'C',[L/2,-L/2]);d=pt(m,'D',[-L/2,-L/2]);}
 else{const x=L*Math.cos(theta/2),y=L*Math.sin(theta/2);a=pt(m,'A',[-x,0]);b=pt(m,'B',[0,y]);c=pt(m,'C',[x,0]);d=pt(m,'D',[0,-y]);}
 poly(m,['A','B','C','D']);
 const center=mid(a,c),diags=[59,60,61,64,65,68,69,70,71,73,74,75,76,78].includes(id);
 if(diags){pt(m,'M',center);seg(m,'A','C',true);seg(m,'B','D',true);}
 else if(id===80)seg(m,'A','C',true);
 const ab=dist(a,b),bc=dist(b,c),cd=dist(c,d),da=dist(d,a),ac=dist(a,c),bd=dist(b,d);
 const A=angle(d,a,b),B=angle(a,b,c),CC=angle(b,c,d),D=angle(c,d,a);
 metric(m,'AB',ab);metric(m,'AD',da);metric(m,'BC',bc);metric(m,'CD',cd);
 metric(m,'∠A',A,'°');metric(m,'∠B',B,'°');
 eq(m,'AB = AD',ab,da);eq(m,'BC = CD',bc,cd);eq(m,'AB = BC',ab,bc);
 eq(m,'מקבילות AB ו־DC',cross(sub(b,a),sub(c,d)),0);eq(m,'מקבילות AD ו־BC',cross(sub(d,a),sub(c,b)),0);
 if(diags||id===80){metric(m,'AC',ac);if(diags)metric(m,'BD',bd);
  if(diags){eq(m,'AM = MC',dist(a,center),dist(center,c));eq(m,'BM = MD',dist(b,center),dist(center,d));eq(m,'אלכסונים מאונכים',angle(a,center,b),90);}
  eq(m,'חוצה ∠A',angle(d,a,center),angle(center,a,b));eq(m,'חוצה ∠C',angle(b,c,center),angle(center,c,d));
  if(diags){eq(m,'חוצה ∠B',angle(a,b,center),angle(center,b,c));eq(m,'חוצה ∠D',angle(c,d,center),angle(center,d,a));}
 }
 if(square){for(const [n,x] of [['A',A],['B',B],['C',CC],['D',D]])eq(m,'∠'+n,x,90);
  if(diags){eq(m,'AC = BD',ac,bd);if(id===68)eq(m,'AM = BM',dist(a,center),dist(b,center));}
  m.notes.push('בריבוע הזוויות קבועות ב־90° וכל הצלעות שוות; משנים רק את אורך הצלע.');
 }else m.notes.push('במעוין ארבע הצלעות שוות. משנים את אורכן ואת זווית A, בלי לשנות את תנאי המשפט.');
 return m;
}
define([59,60,61,62,63,64,65],[C.l,ctl('a','זווית A',25,155,1,55,'°')],
 'שנו את צלע המעוין ואת זווית A. במצבים ההפוכים זו דוגמה שמקיימת את הנתונים, לא הוכחה.',
 '',(v,id)=>reviewedQuad059087(v,id,false));
define([66,67,68,69,70,71,72,73,74,75,76,77,78,79,80],[C.l],
 'שנו את אורך הצלע של הריבוע. במצבים ההפוכים זו דוגמה שמקיימת את הנתונים, לא הוכחה.',
 '',(v,id)=>reviewedQuad059087(v,id,true));
define([81,82,83,84,85,86],[C.l,C.h],
 'שנו את אורך הבסיס BC ואת הגובה. הסימון תואם לשרטוט המשפט: הבסיסים AD ו־BC, השוקיים AB ו־CD.',
 '',(v,id)=>{
 const m=model(),offset=id===82?.45:0;
 const a=pt(m,'A',[-3,0]),b=pt(m,'B',[-v.l/2+offset,v.h]),c=pt(m,'C',[v.l/2+offset,v.h]),d=pt(m,'D',[3,0]);
 poly(m,['A','B','C','D']);
 const A=angle(d,a,b),B=angle(a,b,c),CC=angle(b,c,d),D=angle(c,d,a);
 metric(m,'AD (בסיס)',dist(a,d));metric(m,'BC (בסיס)',dist(b,c));metric(m,'AB (שוק)',dist(a,b));metric(m,'CD (שוק)',dist(c,d));
 eq(m,'מקבילות AD ו־BC',cross(sub(d,a),sub(c,b)),0);
 eq(m,'זוויות ליד שוק AB',A+B,180);eq(m,'זוויות ליד שוק CD',CC+D,180);
 if(id!==82){metric(m,'∠A',A,'°');metric(m,'∠D',D,'°');metric(m,'AC',dist(a,c));metric(m,'BD',dist(b,d));
  eq(m,'שוקיים AB ו־CD',dist(a,b),dist(c,d));eq(m,'זוויות בסיס A ו־D',A,D);eq(m,'זוויות בסיס B ו־C',B,CC);
  eq(m,'אלכסונים AC ו־BD',dist(a,c),dist(b,d));eq(m,'זוויות נגדיות A ו־C',A+CC,180);eq(m,'זוויות נגדיות B ו־D',B+D,180);
  if(id===83||id===86){seg(m,'A','C',true);seg(m,'B','D',true);}
 }
 return m;
});
define([87],[C.x,C.h],
 'שנו את קודקוד A. הנקודה D היא אמצע AB, הנקודה E היא אמצע AC והבסיס הוא BC — בדיוק לפי סימון המשפט.',
 String.raw`ED\parallel BC,\quad ED=\frac{BC}{2}`,(v)=>{
 const m=model(),a=pt(m,'A',[v.x,v.h]),b=pt(m,'B',[4,0]),c=pt(m,'C',[0,0]),d=pt(m,'D',mid(a,b)),e=pt(m,'E',mid(a,c));
 poly(m,['A','B','C']);seg(m,'D','E');
 metric(m,'DE',dist(d,e));metric(m,'BC (בסיס)',dist(b,c));eq(m,'מקביליות DE ו־BC',cross(sub(e,d),sub(c,b)),0);eq(m,'DE = BC/2',dist(d,e),dist(b,c)/2);eq(m,'AD = DB',dist(a,d),dist(d,b));eq(m,'AE = EC',dist(a,e),dist(e,c));return m;
});


// V26_1_QA_030_058 — verified dynamic nomenclature and line visibility.
// These demonstrations have their own independent A/B/C labels; every formula below
// uses those labels and distinguishes known conditions from the desired implication.
const rev030058Formulas={
 30:String.raw`BC>AC\Rightarrow\angle A>\angle B`,
 31:String.raw`\angle A>\angle B\Rightarrow BC>AC`,
 32:String.raw`\begin{gathered}AB+BC>AC\\AB+AC>BC\\AC+BC>AB\end{gathered}`,
 33:String.raw`\begin{gathered}\angle BAO=\angle OAC,\;\angle ABO=\angle OBC\\\angle ACO=\angle OCB\end{gathered}`,
 34:String.raw`AO=2OD,\quad BO=2OE,\quad CO=2OF`,
 35:String.raw`\begin{gathered}AD\perp BC,\;BE\perp CA,\;CF\perp AB\\O\in\overleftrightarrow{AD},\;O\in\overleftrightarrow{BE},\;O\in\overleftrightarrow{CF}\end{gathered}`,
 36:String.raw`OA=OB=OC`,
 37:String.raw`\begin{gathered}\angle BAC=90^\circ,\;\angle ABC=30^\circ\\\Rightarrow AC=\frac{BC}{2}\end{gathered}`,
 38:String.raw`\begin{gathered}\angle BAC=90^\circ,\;AC=\frac{BC}{2}\\\Rightarrow\angle ABC=30^\circ\end{gathered}`,
 39:String.raw`\angle ACB=90^\circ\Rightarrow CO=\frac{AB}{2}`,
 40:String.raw`CO=AO=BO\Rightarrow\angle ACB=90^\circ`,
 41:String.raw`\triangle ABC\sim\triangle ACH\sim\triangle CBH`,
 42:String.raw`\angle A=\angle C,\quad\angle B=\angle D`,
 43:String.raw`AB=CD,\quad AD=BC`,
 44:String.raw`\begin{gathered}\angle A+\angle B=\angle B+\angle C=180^\circ\\\angle C+\angle D=\angle D+\angle A=180^\circ\end{gathered}`,
 45:String.raw`AO=OC,\quad BO=OD`,
 46:String.raw`AB=CD,\;AB\parallel CD\Rightarrow AD\parallel BC`,
 47:String.raw`\begin{gathered}\angle A=\angle C,\;\angle B=\angle D\\\Rightarrow AB\parallel CD,\;AD\parallel BC\end{gathered}`,
 48:String.raw`\begin{gathered}AB=CD,\;AD=BC\\\Rightarrow AB\parallel CD,\;AD\parallel BC\end{gathered}`,
 49:String.raw`\begin{gathered}AO=OC,\;BO=OD\\\Rightarrow AB\parallel CD,\;AD\parallel BC\end{gathered}`,
 50:String.raw`\begin{gathered}\angle A+\angle B=180^\circ,\;\angle B+\angle C=180^\circ\\\Rightarrow AB\parallel CD,\;AD\parallel BC\end{gathered}`,
 51:String.raw`\angle A=\angle B=\angle C=\angle D=90^\circ`,
 52:String.raw`AB=CD,\quad AD=BC`,
 53:String.raw`AC=BD,\;AO=OC,\;BO=OD`,
 54:String.raw`\begin{gathered}AB\parallel CD,\;AD\parallel BC,\;\angle A=90^\circ\\\Rightarrow\angle B=\angle C=\angle D=90^\circ\end{gathered}`,
 55:String.raw`\begin{gathered}AB\parallel CD,\;AD\parallel BC,\;AC=BD\\\Rightarrow\angle A=\angle B=90^\circ\end{gathered}`,
 56:String.raw`AB=BC=CD=DA`,
 57:String.raw`\angle A=\angle C,\quad\angle B=\angle D`,
 58:String.raw`\begin{gathered}\angle A+\angle B=\angle B+\angle C=180^\circ\\\angle C+\angle D=\angle D+\angle A=180^\circ\end{gathered}`
};
for(const [id,f] of Object.entries(rev030058Formulas))specs.get(+id).formula=f;
specs.get(37).prompt='שנו את אורך היתר BC. בדוגמה זו הזווית הישרה ב־A ו־30° ב־B; הניצב AC מול B.';
specs.get(38).prompt='שנו את אורך היתר BC. בדוגמה זו AC חצי BC והזווית הישרה ב־A; בדקו את זווית B. הדגם אינו הוכחה כללית.';
specs.get(39).prompt='שנו את C על חצי המעגל ואת הרדיוס. כאן AB היתר, O אמצע AB, והזווית הישרה ב־C.';
specs.get(40).prompt='כאן AB הצלע החצויה, O אמצעה, CO שווה למחצית AB. בדקו את זווית C; הדגם אינו הוכחה כללית.';
specs.get(41).prompt='שנו את C על חצי המעגל. CH גובה ליתר AB; השוו את זוויות שני המשולשים הקטנים למשולש ABC.';
specs.get(35).prompt='שנו את המשולש ובדקו את מפגש ישרי הגבהים O. במשולש קהה מוצגים גם המשכים לגבהים מחוץ למשולש.';
specs.get(36).prompt='שנו את המשולש ועקבו אחרי מרכז המעגל החוסם O. במשולש ישר זווית מרכז המעגל מתלכד עם אמצע היתר; האנך האמצעי עדיין ישר, לא קטע באורך אפס.';
{
 const s=specs.get(35),original=s.build;
 s.build=(v,id)=>{const m=original(v,id),o=m.points.O;
   ['ABC','BCA','CAB'].forEach((q,i)=>{
      const a=m.points[q[0]],foot='DEF'[i],f=m.points[foot],w=sub(f,a),den=dot(w,w);
      if(den<1e-18){
       // A right-angle vertex can already lie on its opposite side only in a degenerate
       // triangle (excluded); this branch is merely a protective assertion.
       return;
      }
      const k=dot(sub(o,a),w)/den;
      if(k< -1e-8&&dist(o,a)>1e-9)seg(m,'O',q[0],true);
      else if(k>1+1e-8&&dist(o,f)>1e-9)seg(m,foot,'O',true);
   });return m;};
}
{
 const s=specs.get(36),original=s.build;
 s.build=(v,id)=>{const m=original(v,id),o=m.points.O;
   const assoc=['BC','CA','AB'];
   m.segments=m.segments.filter(e=>{
    if(e.a!=='O'||!assoc['DEF'.indexOf(e.b)])return true;
    if(dist(o,m.points[e.b])>1e-9)return true;
    const chars=assoc['DEF'.indexOf(e.b)],x=m.points[chars[0]],y=m.points[chars[1]],u=unit(sub(y,x)),perp=[-u[1],u[0]],f=m.points[e.b],h1='X'+e.b,h2='Y'+e.b;
    pt(m,h1,add(f,scale(perp,.85)));pt(m,h2,add(f,scale(perp,-.85)));
    (m.hiddenLabels||(m.hiddenLabels=[])).push(h1,h2);
    return false;
   });
   for(const name of m.hiddenLabels||[])if(name[0]==='X')seg(m,name,'Y'+name.slice(1),true);
   return m;};
}
for(let id=42;id<=58;id++){
 const s=specs.get(id),original=s.build;
 s.build=(v,modelId)=>{const m=original(v,modelId),a=m.points.A,b=m.points.B,c=m.points.C,d=m.points.D;
   if(!m.metrics.some(x=>x.label==='∠C'))metric(m,'∠C',angle(b,c,d),'°');
   if(!m.metrics.some(x=>x.label==='∠D'))metric(m,'∠D',angle(c,d,a),'°');
   if(!m.metrics.some(x=>x.label==='CD'))metric(m,'CD',dist(c,d));
   if(!m.metrics.some(x=>x.label==='DA'))metric(m,'DA',dist(d,a));
   return m;};
}

// V26_1_QA_DYNAMIC_FORMULA_WRAP
for(const [id,f] of Object.entries({"33": "\\begin{gathered}\\angle BAO=\\angle OAC\\\\\\angle ABO=\\angle OBC\\\\\\angle ACO=\\angle OCB\\end{gathered}", "34": "\\begin{gathered}AO=2OD\\\\BO=2OE\\\\CO=2OF\\end{gathered}", "35": "\\begin{gathered}AD\\perp BC,\\;O\\in\\overleftrightarrow{AD}\\\\BE\\perp CA,\\;O\\in\\overleftrightarrow{BE}\\\\CF\\perp AB,\\;O\\in\\overleftrightarrow{CF}\\end{gathered}", "40": "\\begin{gathered}CO=AO=BO\\\\\\Rightarrow\\angle ACB=90^\\circ\\end{gathered}", "46": "\\begin{gathered}AB=CD,\\;AB\\parallel CD\\\\\\Rightarrow AD\\parallel BC\\end{gathered}", "50": "\\begin{gathered}\\angle A+\\angle B=180^\\circ\\\\\\angle B+\\angle C=180^\\circ\\\\\\Rightarrow\\begin{cases}AB\\parallel CD\\\\AD\\parallel BC\\end{cases}\\end{gathered}", "53": "\\begin{gathered}AC=BD\\\\AO=OC\\\\BO=OD\\end{gathered}", "54": "\\begin{gathered}AB\\parallel CD,\\;AD\\parallel BC\\\\\\angle A=90^\\circ\\\\\\Rightarrow\\begin{cases}\\angle B=90^\\circ\\\\\\angle C=90^\\circ\\\\\\angle D=90^\\circ\\end{cases}\\end{gathered}", "55": "\\begin{gathered}AB\\parallel CD,\\;AD\\parallel BC\\\\AC=BD\\\\\\Rightarrow\\angle A=\\angle B=90^\\circ\\end{gathered}", "94": "\\begin{gathered}d(O,AB)=d(O,BC)\\\\d(O,BC)=d(O,CA)\\end{gathered}"}))specs.get(+id).formula=f;
const noModel={};
function simulate(id,values={}){
 const s=specs.get(Number(id));if(!s)return null;
 const v={};s.controls.forEach(c=>{const n=Number(values[c.key]??c.value);v[c.key]=Math.max(c.min,Math.min(c.max,Number.isFinite(n)?n:c.value));});
 // Some reused family functions receive harmless defaults for constrained variables.
 const defaults={};Object.values(C).forEach(c=>defaults[c.key]=c.value);
 const m=s.build({...defaults,...v},s.id);
 return {...m,id:s.id,values:v};
}
function manifest(){return {schema:1,covered:specs.size,total:142,
 definitions:[...specs.values()].sort((a,b)=>a.id-b.id).map(s=>({id:s.id,prompt:s.prompt,formula:s.formula,controls:s.controls.map(c=>({...c})),type:'analytic-example'})),
 notCovered:Object.entries(noModel).map(([id,reason])=>({id:Number(id),reason})),
 note:'Analytic examples and measured relations; not general proofs, historical-source review or mathematical certification.'};}
let loadPromise=null;
function loadJXG(){
 if(root.JXG?.JSXGraph)return Promise.resolve(root.JXG);
 if(root._geoGraphLoader)return Promise.resolve(root._geoGraphLoader).then(()=>{if(!root.JXG?.JSXGraph)throw new Error('JSXGraph unavailable');return root.JXG;});
 if(loadPromise)return loadPromise;
 loadPromise=new Promise((resolve,reject)=>{
   const doc=root.document;
   if(!doc.querySelector('link[href$="jsxgraph.css"]')){const l=doc.createElement('link');l.rel='stylesheet';l.href='assets/vendor/jsxgraph.css';doc.head.append(l);}
   const script=doc.createElement('script');script.src='assets/vendor/jsxgraphcore.js';
   script.onload=()=>root.JXG?.JSXGraph?resolve(root.JXG):reject(new Error('JSXGraph unavailable'));
   script.onerror=()=>reject(new Error('JSXGraph unavailable'));
   doc.head.append(script);
 });
 root._geoGraphLoader=loadPromise;
 return loadPromise;
}
function bounds(m){
 const p=Object.values(m.points).map(x=>x.slice());
 for(const c of m.circles){const a=m.points[c.center];p.push(add(a,[c.r,c.r]),sub(a,[c.r,c.r]));}
 const xx=p.map(x=>x[0]),yy=p.map(x=>x[1]),xmin=Math.min(...xx),xmax=Math.max(...xx),ymin=Math.min(...yy),ymax=Math.max(...yy),pad=Math.max((xmax-xmin),(ymax-ymin))*.14+.3;
 return [xmin-pad,ymax+pad,xmax+pad,ymin-pad];
}
function pointGroups(m){
 const groups=[];
 for(const [name,xy] of Object.entries(m.points)){
  const g=groups.find(x=>dist(x.xy,xy)<1e-6);
  if(g)g.names.push(name);else groups.push({xy,names:[name]});
 }return groups;
}
function drawBoard(JXG,div,m){
 const visual=root.GEO_V25_VISUAL;
 visual.guardPrint(JXG);
 const b=JXG.JSXGraph.initBoard(div.id,{boundingbox:visual.normalizedBounds(m,div.clientWidth,div.clientHeight),axis:false,grid:false,keepaspectratio:true,showCopyright:false,showNavigation:false,showInfobox:false,pan:{enabled:false},zoom:{enabled:false,wheel:false,pinch:false},renderer:'svg',keyboard:{enabled:false},title:'שרטוט המחשה לימודית למשפט '+m.id,description:'שרטוט דינמי הנשלט באמצעות המחוונים הסמוכים; הצבעים להבחנה בלבד והמדידות מוצגות בטקסט בנפרד.'});
 return visual.draw(b,div,m,{dynamicAnchors:true});
}
function drawFallback(div,m){root.GEO_V25_VISUAL.svgFallback(div,m);}
let count=0;
function mount(container,theoremId){
 const s=specs.get(Number(theoremId)),doc=container?.ownerDocument;if(!container||!doc)return ()=>{};
 if(!s){container.textContent='למשפט זה לא נוספה המחשה דינמית; ניתן לעיין בשרטוט המקורי ובהסבר.';return ()=>{};}
 const id='v23-explore-'+(++count),wrap=doc.createElement('section');wrap.className='v23-explore';wrap.setAttribute('aria-labelledby',id+'-title');container.replaceChildren(wrap);
 const el=(tag,cls,txt,parent=wrap)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(txt!==undefined){if(String(txt).includes('∠'))root.GEO_ANGLE_TEXT.set(e,txt);else e.textContent=txt;}parent.append(e);return e;};
 const title=el('h2','', 'מעבדת חקר: המחשה משתנה');title.id=id+'-title';
 el('p','v23-explore-intro',s.prompt);
 el('p','v23-explore-note','המחשה לימודית חדשה, נפרדת מהשרטוט ההיסטורי. המדידות מחושבות מהדגם; דוגמה מספרית אינה הוכחה כללית.');
 if(s.formula){const f=el('div','v23-explore-formula','\\('+s.formula+'\\)');f.dir='ltr';}
 const controls=el('div','v23-explore-controls'),inputs={};
 for(const c of s.controls){const field=el('div','v23-control',undefined,controls),lab=el('label','',c.label,field),input=el('input','',undefined,field),out=el('output','',fmt(c.value)+c.suffix,field);input.type='range';input.id=id+'-'+c.key;lab.htmlFor=input.id;out.htmlFor=input.id;input.min=c.min;input.max=c.max;input.step=c.step;input.value=c.value;input.setAttribute('aria-valuetext',fmt(c.value)+c.suffix);inputs[c.key]={input,out,c};}
 const reset=el('button','button secondary small v23-explore-reset','איפוס ההמחשה',controls);reset.type='button';
 const figure=el('div','jxgbox v23-explore-board');figure.id=id+'-board';figure.dir='ltr';
 const state=el('p','v23-explore-engine','טוען את ספריית JSXGraph…');state.setAttribute('role','status');state.id=id+'-status';figure.setAttribute('role','img');figure.setAttribute('aria-label','שרטוט המחשה לימודית משתנה למשפט '+s.id);
 const measurement=el('div','v23-explore-measurements');
 const checkList=el('ul','v23-explore-checks');checkList.setAttribute('aria-label','מדידות וקשרים בדוגמה בלבד');
 const notes=el('p','v23-explore-example-note','');
 let disposed=false,board=null,jx=null,fallback=false,frame=0,latest=simulate(s.id);
 function cleanupBoard(){if(board){try{jx.JSXGraph.freeBoard(board);}catch(_){}board=null;}figure.replaceChildren();}
 function redraw(){
  frame=0;if(disposed)return;
  latest=simulate(s.id,Object.fromEntries(Object.entries(inputs).map(([k,x])=>[k,Number(x.input.value)])));
  measurement.replaceChildren();for(const x of latest.metrics){const row=el('div','v23-metric',undefined,measurement);el('span','',x.label,row);const v=el('b','',fmt(x.value)+x.unit,row);v.dir='ltr';}
  checkList.replaceChildren();
  const focus={42:[2,3],43:[0,1],44:[4],45:[5,6],46:[0,7,8],47:[2,3,7,8],48:[0,1,7,8],49:[5,6,7,8],50:[4,7,8],51:[7,8],52:[0,1],53:[5,6,9],54:[7,8],55:[9,7,8],56:[0,1,7],57:[2,3],58:[4],59:[5,6],60:[9,10],61:[8],62:[0,1,7],63:[7],64:[8,7],65:[9,10,7],66:[7,8],67:[0,1,10],68:[5,6],69:[9],70:[11],71:[12,13],72:[7,8,10],73:[5,6,9,11,10,7],74:[5,6,9,12,10,7],75:[9,11,10,7],76:[9,10,7],77:[7,10],78:[11,10,7],79:[10,7],80:[12,10,7]};
  // V26_1_FOCUS_059_080: stable check labels for reviewed models, not old positional indexes.
  const half=['AM = MC','BM = MD'],side=['AB = AD','AB = BC','BC = CD'],par=['מקבילות AB ו־DC','מקבילות AD ו־BC'], angles=['∠A','∠B','∠C','∠D'],bis=['חוצה ∠A','חוצה ∠B','חוצה ∠C','חוצה ∠D'],perp='אלכסונים מאונכים',equal='AC = BD';
  const revisedFocus={59:half,60:bis,61:[perp],62:[...side,...par],63:side,64:[perp,...side],65:[...bis,...side],
   66:angles,67:side,68:[...half,equal,'AM = BM'],69:[equal],70:[perp],71:[...angles,...bis],72:[...side,'∠D'],
   73:[...half,equal,perp,...side],74:[...half,equal,'חוצה ∠A',...side],75:[equal,perp,...side],76:[equal,...angles],
   77:[...side,...angles],78:[perp,...side],79:[...side,...angles],80:['חוצה ∠A','∠A',...side]};
  const selected=revisedFocus[s.id]?revisedFocus[s.id].map(label=>latest.checks.find(c=>c.label===label)).filter(Boolean):focus[s.id]?focus[s.id].map(i=>latest.checks[i]).filter(Boolean):latest.checks;
  for(const c of selected){const row=el('li',c.pass?'v23-relation-ok':'v23-relation-error',undefined,checkList);el('span','',c.label,row);const text=el('b','',fmt(c.a)+' '+(c.relation||'≈')+' '+fmt(c.b),row);text.dir='ltr';if(!c.pass)el('span','',' (חריגה בדגם)',row);}
  root.GEO_ANGLE_TEXT.set(notes,latest.notes.join(' '));
  if(jx||fallback){cleanupBoard();try{if(jx)board=drawBoard(jx,figure,latest);else drawFallback(figure,latest);}catch(error){jx=null;fallback=true;figure.replaceChildren();drawFallback(figure,latest);state.textContent='JSXGraph לא נטען או לא הצליח לצייר; מוצגת המחשת SVG סטטית חלופית.';}}
 }
 function schedule(){if(frame)return;frame=root.requestAnimationFrame(redraw);}
 for(const x of Object.values(inputs)){x.input.addEventListener('input',()=>{x.out.value=fmt(Number(x.input.value))+x.c.suffix;x.input.setAttribute('aria-valuetext',x.out.value);schedule();});}
 reset.addEventListener('click',()=>{for(const x of Object.values(inputs)){x.input.value=x.c.value;x.out.value=fmt(x.c.value)+x.c.suffix;x.input.setAttribute('aria-valuetext',x.out.value);}schedule();});
 redraw();
 // Avoid touching the historical board's renderer or its lifecycle.
 loadJXG().then(j=>{if(disposed)return;jx=j;state.textContent='המחשת JSXGraph פעילה; אפשר להשתמש במחוונים גם באמצעות המקלדת.';schedule();}).catch(()=>{if(disposed)return;fallback=true;state.textContent='JSXGraph אינו זמין; מוצגת המחשת SVG סטטית חלופית המתעדכנת עם המחוונים.';schedule();});
 if(root.MathJax?.typesetPromise)Promise.resolve(root.MathJax.startup?.promise).then(()=>!disposed&&root.MathJax.typesetPromise([wrap])).catch(()=>{});
 return ()=>{if(disposed)return;disposed=true;if(frame)root.cancelAnimationFrame(frame);cleanupBoard();try{root.MathJax?.typesetClear?.([wrap]);}catch(_){}wrap.remove();};
}
const api={has:id=>specs.has(Number(id)),simulate,mount,getManifest:manifest};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.GEO_V23_DYNAMIC=api;
})(typeof window==='object'?window:globalThis);
