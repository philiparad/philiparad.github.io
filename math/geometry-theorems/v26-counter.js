/* V26 continuous counterexample lab. Independent of historical data and
   all pre-existing V25/V24 modules. Geometric construction is the evidence model;
   the V25 renderer supplies visual style, never theorem semantics. */
(function(root){
'use strict';
const RAW=String.raw;
const cases=[
 {id:'median',title:'משולשים · מתי התיכון לבסיס הוא גם גובה?',ref:21,
  premise:RAW`AB=AC`,conclusion:RAW`AD\perp BC`,
  fixed:'D נשאר אמצע הצלע BC; המשולש אינו מנוון.',
  change:'הזיזו את קודקוד A ימינה ממרכז הבסיס.',
  explanation:'כאשר השוקיים שוות, התיכון לבסיס הוא גם גובה. הזזה אופקית של הראש אינה מזיזה את אמצע הבסיס; לכן התיכון נשאר תיכון אך כבר איננו גובה.',
  proof:RAW`AB^2-AC^2=12x,\qquad (A-D)\cdot(C-B)=6x`,
  metrics:RAW`x\text{ הוא הסטת }A`,
  model(t){const x=2*t;const pts={A:[x,3],B:[-3,0],C:[3,0],D:[0,0]};return result(pts,[['A','B'],['A','C'],['B','C'],['A','D',1]],[],[['AB',dist(pts.A,pts.B)],['AC',dist(pts.A,pts.C)],['\\angle ADB',ang(pts.A,pts.D,pts.B)]],t===0,t===0);}},
 {id:'midsegment',title:'דמיון · קטע אמצעים במשולש',ref:87,
  premise:RAW`AD=DB,\quad AE=EC`,conclusion:RAW`DE\parallel BC,\quad DE=\frac{BC}{2}`,
  fixed:'D נשאר אמצע AB; E נע על AC ואינו מגיע לקודקודים.',
  change:'הרחיקו את E מאמצע הצלע AC לכיוון C.',
  explanation:'נקודות אמצע בשתי צלעות יוצרות קטע המקביל לבסיס ושווה למחציתו. ברגע ש־E אינו אמצע, התנאי חסר והקטע DE אינו מקביל ל־BC. אי־קיום המקבילות מספיק להפרכת המסקנה המשולבת.',
  proof:RAW`E=A+\left(\frac12+\frac{t}{4}\right)(C-A),\qquad E_y-D_y=-t`,
  metrics:RAW`0\le t\le1`,
  model(t){const A=[0,4],B=[-3,0],C=[3,0],D=[-1.5,2],r=.5+.25*t,E=[3*r,4-4*r];const pts={A,B,C,D,E};return result(pts,[['A','B'],['A','C'],['B','C'],['D','E']],[],[['AE',dist(A,E)],['EC',dist(E,C)],['DE',dist(D,E)],['BC/2',3]],t===0,t===0);}},
 {id:'parallelogram',title:'מרובעים · האם אלכסונים חוצים זה את זה?',ref:45,
  premise:RAW`AB\parallel DC,\quad AD\parallel BC`,conclusion:RAW`M_{AC}=M_{BD}`,
  fixed:'המרובע קמור ובעל זוג בסיסים מקבילים לכל אורך המחוון; בודקים אם אמצעי האלכסונים AC ו־BD הם אותה נקודה.',
  change:'האריכו את הצלע העליונה באמצעות הזזת C.',
  explanation:'במקבילית שני האלכסונים בעלי אותו אמצע. הגדלת הבסיס העליון מצד אחד משאירה זוג צלעות מקבילות בלבד; אמצעי האלכסונים נפרדים. זו דוגמה נגדית לטענה השגויה שלפיה די בזוג צלעות מקבילות.',
  proof:RAW`C=(3+2t,3),\qquad M_{AC}=(t,\frac32),\quad M_{BD}=(0,\frac32)`,
  metrics:RAW`0\le t\le1`,
  model(t){const pts={A:[-3,0],B:[3,0],C:[3+2*t,3],D:[-3,3]};const m1=mid(pts.A,pts.C),m2=mid(pts.B,pts.D);return result(pts,[['A','B'],['B','C'],['C','D'],['D','A'],['A','C',1],['B','D',1]],[],[['AB',6],['DC',6+2*t],['|M_{AC}M_{BD}|',dist(m1,m2)]],t===0,t===0);}},
 {id:'chords',title:'מעגל · מיתרים במרחק שווה מהמרכז',ref:101,
  premise:RAW`OM=ON`,conclusion:RAW`AB=CD`,
  fixed:'AB ו־CD מיתרים אופקיים באותו מעגל, M ו־N הם היטלי המרכז.',
  change:'הרחיקו את המיתר התחתון ממרכז המעגל.',
  explanation:'למיתרים באותו מעגל שמרחקיהם שווים מן המרכז יש אורך שווה. כאשר מרחק המיתר התחתון גדל, מחצית המיתר קטנה לפי פיתגורס.',
  proof:RAW`AB=2\sqrt{9-1},\qquad CD=2\sqrt{9-(1+t)^2}`,
  metrics:RAW`0\le t\le1`,
  model(t){const a=Math.sqrt(8),b=Math.sqrt(9-(1+t)**2),pts={O:[0,0],A:[-a,1],B:[a,1],C:[-b,-1-t],D:[b,-1-t],M:[0,1],N:[0,-1-t]};return result(pts,[['A','B'],['C','D'],['O','M',1],['O','N',1]],[{center:'O',r:3}],[['OM',1],['ON',1+t],['AB',2*a],['CD',2*b]],t===0,t===0);}},
 {id:'diameter',title:'מעגל · זווית היקפית הנשענת על קוטר',ref:107,
  premise:RAW`AB=2R\quad (A,B\text{ במעגל})`,conclusion:RAW`\angle APB=90^\circ`,
  fixed:'A, B ו־P הן נקודות שונות במעגל קבוע; P קבועה.',
  change:'הזיזו את B על המעגל כך שהמיתר AB יפסיק להיות קוטר.',
  explanation:'קוטר חוסם זווית היקפית ישרה. כאשר B זזה, המיתר קצר מן הקוטר והזווית APB נעשית חדה; עצם היותה זווית היקפית אינו מספיק.',
  proof:RAW`\theta=\frac{\pi t}{3},\qquad \overrightarrow{PA}\cdot\overrightarrow{PB}=9(1-\cos\theta+\sin\theta)`,
  metrics:RAW`0\le t\le1`,
  model(t){const theta=Math.PI*t/3,pts={O:[0,0],A:[-3,0],B:[3*Math.cos(theta),-3*Math.sin(theta)],P:[0,3]};return result(pts,[['A','B'],['A','P'],['P','B']],[{center:'O',r:3}],[['AB',dist(pts.A,pts.B)],['2R',6],['\\angle APB',ang(pts.A,pts.P,pts.B)]],t===0,t===0);}},
 {id:'tangent',title:'מעגל · הרדיוס מאונך למשיק',ref:110,
  premise:RAW`d(O,LM)=R,\quad A\in LM\cap\text{מעגל}`,conclusion:RAW`OA\perp LM`,
  fixed:'A היא נקודה על המעגל; הישר LM עובר דרכה תמיד.',
  change:'הטו את הישר העובר דרך A: הוא יפסיק להיות משיק ויהפוך לחותך.',
  explanation:'ישר משיק למעגל רק אם יש לו נקודת מפגש יחידה. כאשר מטים אותו סביב A, הוא חותך את המעגל גם בנקודה שנייה. מרחק המרכז מהישר קטן מן הרדיוס והישר אינו מאונך לרדיוס OA.',
  proof:RAW`\theta=\frac{\pi t}{6},\quad d(O,LM)=3\cos\theta,\quad \overrightarrow{OA}\cdot\hat{LM}=3\sin\theta`,
  metrics:RAW`0\le t\le1`,
  model(t){const theta=Math.PI*t/6,pts={O:[0,0],A:[3,0],L:[3-3.6*Math.sin(theta),-3.6*Math.cos(theta)],M:[3+3.6*Math.sin(theta),3.6*Math.cos(theta)]};return result(pts,[['L','M'],['O','A',1]],[{center:'O',r:3}],[['R',3],['d(O,LM)',3*Math.cos(theta)],['\\angle OAM',ang(pts.O,pts.A,pts.M)]],t===0,t===0);}},
 {id:'rectangle',title:'מרובעים · המסקנה יכולה להישאר נכונה!',ref:53,
  premise:RAW`ABCD\text{ מלבן}`,conclusion:RAW`AC=BD`,
  fixed:'המרובע קמור וסימטרי לכל אורך המחוון.',
  change:'קצרו את הבסיס העליון משני קצותיו באותה מידה.',
  explanation:'במלבן האלכסונים שווים, אבל זו אינה הדרך היחידה לקבל אלכסונים שווים. המרובע נהפך לטרפז שווה־שוקיים, שגם בו האלכסונים שווים. לכן זו אינה דוגמה נגדית לטענה המקורית; היא דוגמה לכך שמסקנה כשלעצמה אינה מספיקה למשפט ההפוך.',
  proof:RAW`AC^2=(6-t)^2+9=BD^2,\qquad \overrightarrow{AB}\cdot\overrightarrow{AD}=6t`,
  metrics:RAW`0\le t\le1`,
  model(t){const pts={A:[-3,0],B:[3,0],C:[3-t,3],D:[-3+t,3]};return result(pts,[['A','B'],['B','C'],['C','D'],['D','A'],['A','C',1],['B','D',1]],[],[['AC',dist(pts.A,pts.C)],['BD',dist(pts.B,pts.D)],['\\angle DAB',ang(pts.D,pts.A,pts.B)]],t===0,true);}},
 {id:'bisector',title:'זוויות · מרחקים מחוצה זווית פנימית',ref:null,
  premise:RAW`\angle AOP=\angle POB`,conclusion:RAW`PH=PK`,
  fixed:'P בתוך הזווית AOB; H,K היטלים מאונכים על ישרי השוקיים.',
  change:'הזיזו את P כלפי אחת מהשוקיים מבלי לצאת מהזווית.',
  explanation:'נקודה על חוצה זווית פנימית נמצאת במרחק שווה משתי שוקיה. כאשר היא נעה לעבר אחת השוקיים, מרחקה מאותה שוק יורד והמרחק מהשוק השנייה גדל.',
  proof:RAW`P=(2,y),\qquad PH=\frac{2-y}{\sqrt2},\quad PK=\frac{2+y}{\sqrt2}`,
  metrics:RAW`y=\frac45t,\quad0\le t\le1`,
  model(t){const y=.8*t,pts={O:[0,0],A:[3,3],B:[3,-3],P:[2,y],H:[(2+y)/2,(2+y)/2],K:[(2-y)/2,-(2-y)/2]};return result(pts,[['O','A'],['O','B'],['O','P',1],['P','H',1],['P','K',1]],[],[['PH',dist(pts.P,pts.H)],['PK',dist(pts.P,pts.K)],['\\angle AOP',ang(pts.A,pts.O,pts.P)],['\\angle POB',ang(pts.P,pts.O,pts.B)]],t===0,t===0);}}
];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const ang=(a,b,c)=>{const u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))))*180/Math.PI;};
function result(points,segments,circles,metrics,premise,conclusion){return {geometry:{points,segments:segments.map(([a,b,aux])=>({a,b,aux:!!aux})),circles},metrics,premise,conclusion};}
function sample(id,value){const x=cases.find(a=>a.id===id);if(!x)throw Error('unknown counterexample');const v=Number(value);if(!Number.isFinite(v))throw Error('invalid source parameter');return x.model(Math.max(0,Math.min(100,v))/100);}

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=v=>Number(v.toFixed(6)).toString();
let seq=0,jxgPromise;
function library(){
 if(root.JXG?.JSXGraph)return Promise.resolve(root.JXG);
 if(jxgPromise)return jxgPromise;
 jxgPromise=new Promise((resolve,reject)=>{
  const existing=document.querySelector('script[src="assets/vendor/jsxgraphcore.js"]');
  if(!document.querySelector('link[href="assets/vendor/jsxgraph.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='assets/vendor/jsxgraph.css';document.head.append(css);}
  const src=existing||document.createElement('script');src.addEventListener('load',()=>root.JXG?.JSXGraph?resolve(root.JXG):reject(Error('JSXGraph missing')),{once:true});src.addEventListener('error',()=>reject(Error('JSXGraph load failed')),{once:true});if(!existing){src.src='assets/vendor/jsxgraphcore.js';document.head.append(src);}
  // A failed earlier module may have left a script element; do not stall forever.
  setTimeout(()=>root.JXG?.JSXGraph?resolve(root.JXG):reject(Error('JSXGraph timeout')),5000);
 }).catch(e=>{jxgPromise=null;throw e;});
 return jxgPromise;
}
function mount(host,route){
 if(route!=='counter26')return ()=>{};
 let board=null,observer=null,frame=0,alive=true,generation=0,pendingTypeset=Promise.resolve(),caseId=cases[0].id,value=0,width=0;
 const q=s=>host.querySelector(s),visual=root.GEO_V25_VISUAL;
 host.innerHTML='<div class="v26-counter-lab"><div class="section-title"><div><span class="kicker">מעבדת גאומטריה · V26</span><h1>חקירת תנאים ודוגמאות נגדיות</h1><p class="muted">הפעילו את המחוון, ובדקו בנפרד את כל תנאי המשפט ואת המסקנה.</p></div></div><div class="card v26-counter-card"><label for="v26-counter-select">בחרו משפט או מקרה לחקירה</label><select id="v26-counter-select">'+cases.map(c=>'<option value="'+c.id+'">'+esc(c.title)+'</option>').join('')+'</select><section aria-labelledby="v26-counter-title"><h2 id="v26-counter-title"></h2><div id="v26-counter-given"></div><p id="v26-counter-fixed"></p><figure class="v26-counter-figure"><div id="v26-counter-board" class="v24-board v26-counter-board" aria-label="שרטוט גאומטרי דינמי" role="img"></div><div class="v26-counter-print-board" aria-hidden="true"></div><figcaption>הצבעים משמשים להבחנה בלבד. המדידות מדגימות, אך אינן הוכחה כללית.<span class="v26-counter-print-note"> בהדפסה: SVG סטטי מאותו מודל.</span></figcaption></figure><div class="v26-counter-controls no-print"><label for="v26-counter-slider" id="v26-counter-change"></label><div class="v26-counter-slider-row"><input id="v26-counter-slider" type="range" min="0" max="100" step="1" value="0" /><output for="v26-counter-slider" id="v26-counter-value">0%</output></div><div class="v26-counter-buttons"><button id="v26-counter-reset" class="button secondary" type="button">חזרה לתנאי המקורי</button><button id="v26-counter-max" class="button secondary" type="button">הסטה מרבית</button></div></div><div class="v26-counter-status"><article id="v26-counter-premise"><h3>תנאי המשפט</h3><p></p></article><article id="v26-counter-conclusion"><h3>המסקנה</h3><p></p></article></div><p class="v26-counter-verdict" id="v26-counter-verdict" aria-live="polite" role="status"></p><div class="v26-counter-metrics" id="v26-counter-metrics"></div><p class="muted v26-counter-disclaimer">הערכים מעוגלים עד שש ספרות אחרי הנקודה; מצב התנאים והמסקנה נקבע בנפרד באמצעות המודל המתמטי, לא לפי שוויון ערכים מעוגלים.</p><details id="v26-counter-details"><summary>הסבר ובדיקה מתמטית</summary><div id="v26-counter-explain"></div></details><p id="v26-counter-link"></p></section></div></div>';
 const stage=q('#v26-counter-board');stage.id+='-'+(++seq);
 function typeset(el){if(root.MathJax?.typesetPromise){pendingTypeset=pendingTypeset.catch(()=>{}).then(()=>{if(alive&&el.isConnected)return root.MathJax.typesetPromise([el]);}).catch(()=>{});}}
 function clearBoard(){if(board&&root.JXG){try{root.JXG.JSXGraph.freeBoard(board);}catch{}board=null;}stage.replaceChildren();}
 function renderBoard(){
  const gen=++generation,state=sample(caseId,value),renderedCase=caseId,renderedValue=value;stage.dataset.engine='pending';
  function fallback(){if(!alive||gen!==generation)return;clearBoard();if(visual?.svgFallback){visual.svgFallback(stage,state.geometry);stage.dataset.engine='svg-fallback';stage.dataset.case=renderedCase;stage.dataset.value=renderedValue;const p=document.createElement('p');p.className='geo-v25-fallback';p.textContent='JSXGraph אינו זמין · תצוגת SVG חלופית';stage.prepend(p);}else{stage.textContent='מנוע השרטוט אינו זמין';stage.dataset.engine='missing';}}
  library().then(J=>{if(!alive||gen!==generation||!stage.isConnected)return;clearBoard();visual.guardPrint(J);board=J.JSXGraph.initBoard(stage.id,{boundingbox:visual.normalizedBounds(state.geometry,stage.clientWidth,stage.clientHeight),axis:false,grid:false,showNavigation:false,showCopyright:false,showInfobox:false,keepaspectratio:true,pan:{enabled:false},zoom:{enabled:false},renderer:'svg',title:'המחשת תנאי המשפט',description:'מודל גאומטרי של דוגמה משתנה. צבעי הרקע אינם סימני שוויון.'});visual.draw(board,stage,state.geometry);board.update();stage.dataset.engine='jsxgraph';stage.dataset.case=renderedCase;stage.dataset.value=renderedValue;typeset(stage);}).catch(fallback);
 }
 function queueBoard(){cancelAnimationFrame(frame);frame=requestAnimationFrame(renderBoard);}
 let selected=null;
 function updateGeometry(){
  const x=cases.find(c=>c.id===caseId),s=sample(caseId,value);const changed=selected!==caseId;selected=caseId;
  if(changed){
   q('#v26-counter-title').textContent=x.title;q('#v26-counter-given').innerHTML='<div class="v26-counter-claim"><strong>תנאי:</strong><span dir="ltr">\\('+esc(x.premise)+'\\)</span><strong>מסקנה:</strong><span dir="ltr">\\('+esc(x.conclusion)+'\\)</span></div>';
   q('#v26-counter-fixed').textContent=x.fixed;q('#v26-counter-change').textContent=x.change;
   q('#v26-counter-explain').innerHTML='<p>'+esc(x.explanation)+'</p><div class="v26-counter-equations" dir="ltr">\\['+esc(x.proof)+'\\]<br/>\\('+esc(x.metrics)+'\\)</div>';
   q('#v26-counter-link').innerHTML=x.ref?'<a href="#theorem-'+x.ref+'">לכרטיס ההיסטורי הקשור: '+x.ref+'</a>':'<a href="#annex24">להרחבה בנספח 3: מרחקים מחוצה זווית (47)</a>';
   typeset(q('#v26-counter-given'));typeset(q('#v26-counter-explain'));
  }
  q('#v26-counter-slider').value=value;q('#v26-counter-slider').setAttribute('aria-valuetext',value+' אחוזים');q('#v26-counter-value').textContent=value+'%';
  for(const [key,flag,yes,no] of [['premise',s.premise,'✓ התנאי מתקיים','! התנאי חסר'],['conclusion',s.conclusion,'✓ המסקנה נכונה בדוגמה','× המסקנה שגויה בדוגמה']]){const item=q('#v26-counter-'+key);item.dataset.state=flag?'true':'false';item.querySelector('p').textContent=flag?yes:no;}
  const verdict=q('#v26-counter-verdict');
  const next=s.premise?'התנאי והמסקנה מתקיימים בדוגמה. זו המחשה למשפט, לא הוכחה כללית.':s.conclusion?'התנאי אינו מתקיים, והמסקנה בכל זאת נכונה. זו אינה דוגמה נגדית למשפט המקורי.':'התנאי חסר והמסקנה שגויה. זו דוגמה נגדית לטענה המורחבת שמוותרת על התנאי — לא למשפט המקורי.';
  if(verdict.textContent!==next)verdict.textContent=next;
  const metrics=q('#v26-counter-metrics');
  if(changed){metrics.innerHTML=s.metrics.map(([name,n],i)=>'<div class="v26-counter-metric"><span dir="ltr">\\('+esc(name)+'\\)</span><strong dir="ltr" data-metric="'+i+'"></strong></div>').join('');typeset(metrics);}
  s.metrics.forEach(([name,n],i)=>metrics.querySelector('[data-metric="'+i+'"]').textContent=format(n)+(name.includes('\\angle')?'°':''));
  if(visual?.svgFallback){const target=q('.v26-counter-print-board');visual.svgFallback(target,s.geometry);target.dataset.case=caseId;target.dataset.value=value;}
  queueBoard();
 }
 q('#v26-counter-select').onchange=e=>{caseId=e.target.value;value=0;q('#v26-counter-details').open=false;updateGeometry();};
 q('#v26-counter-slider').oninput=e=>{value=+e.target.value;updateGeometry();};
 q('#v26-counter-reset').onclick=()=>{value=0;updateGeometry();};
 q('#v26-counter-max').onclick=()=>{value=100;updateGeometry();};
 if(root.ResizeObserver){observer=new ResizeObserver(()=>{if(!alive)return;const now=stage.clientWidth;if(now>0&&now!==width){width=now;queueBoard();}});observer.observe(stage);}
 updateGeometry();
 return ()=>{alive=false;generation++;cancelAnimationFrame(frame);observer?.disconnect();clearBoard();};
}
const api={cases:cases.map(({model,...c})=>c),sample,mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.GEO_V26_COUNTER=api;
})(typeof window==='undefined'?globalThis:window);
