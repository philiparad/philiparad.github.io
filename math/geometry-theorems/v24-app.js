(function(root){
'use strict';
const ANNEX=root.GEO_V24_ANNEX, PROOFS=root.GEO_V24_PROOFS, COUNTERS=root.GEO_V24_COUNTERS,MIXED=root.GEO_V24_MIXED, MODEL=root.GEO_V24_MODEL;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reportMath={
 B1:String.raw`AD\perp BC`,B2:String.raw`AC=BD`,B3:String.raw`S_{ADE}=\frac14 S_{ABC}`,B4:String.raw`AD=BC`,B5:String.raw`AD^2=BD\cdot DC`,B6:String.raw`PM\perp AB`,
 C1:String.raw`AC=BD=\sqrt{4^2+3^2}=5`,C2:String.raw`AB=6,\ CD=2`,C3:String.raw`OM=0`,C4:String.raw`r=\sqrt{4+t^2}`,C5:String.raw`AB^2=13,\ AC^2=25`,
 M1:String.raw`DE=6,\ S_{ADE}=12`,M2:String.raw`PH=PK=\sqrt{5^2-4^2}=3`,M3:String.raw`\begin{gathered}\angle A=\angle B=60^\circ\\\angle C=\angle D=120^\circ\end{gathered}`,M4:String.raw`AB=8,\ CD=6`,M5:String.raw`\angle APO=35^\circ,\quad\angle AOB=110^\circ`,M6:String.raw`\begin{gathered}AD=6,\quad AB=2\sqrt{13}\\AC=3\sqrt{13},\quad S=39\end{gathered}`,M7:String.raw`k=\frac32,\quad R_2=3.75,\ r_2=1.5`,M8:String.raw`\begin{gathered}\angle ACB=\angle CAD\\\angle ABC+\angle ADC=180^\circ\end{gathered}`
};
const M=s=>{const H=root.GEO_ANGLE_TEXT;return H.prosePieces(s).some(p=>p.prose)?H.proseHtml(s):escape(s);};
const MO=s=>{const H=root.GEO_ANGLE_TEXT;return H.prosePieces(s).some(p=>p.prose)?escape(H.proseOption(s)):escape(s);};
const e=escape, opts=(arr,sel)=>arr.map(x=>'<option value="'+e(x.id)+'"'+(sel===x.id?' selected':'')+'>'+e(x.id+' · '+x.title)+'</option>').join('');
const links=refs=>'<div class="v24-links">'+refs.map(n=>'<a href="#theorem-'+n+'">משפט '+n+'</a>').join('')+'</div>';
const math=s=>s?'<div class="math-box" dir="ltr">\\['+e(s)+'\\]</div>':'';
const heading=(title,sub)=>'<div class="section-title"><div><span class="kicker">מעבדת גאומטריה · V25</span><h1>'+e(title)+'</h1><p class="muted">'+e(sub)+'</p></div></div>';
let serial=0, loadPromise;
function loadJXG(){
 if(root.JXG)return Promise.resolve(root.JXG);
 if(loadPromise)return loadPromise;
 loadPromise=new Promise((resolve,reject)=>{
  if(!document.querySelector('link[href="assets/vendor/jsxgraph.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='assets/vendor/jsxgraph.css';document.head.append(css);}
  const js=document.createElement('script');js.src='assets/vendor/jsxgraphcore.js';js.onload=()=>root.JXG?resolve(root.JXG):reject(Error('JSXGraph missing'));js.onerror=reject;document.head.append(js);
 });
 return loadPromise;
}
function v25model(m){return {points:m.pts,segments:m.segs.map(q=>({a:q.a,b:q.b,aux:q.dash})),circles:m.circs.map(c=>({center:c.o,r:c.r})),hiddenLabels:['T','U','V','W']};}
function fallback(box,m){
 root.GEO_V25_VISUAL.svgFallback(box,v25model(m));box.dataset.engine='svg-fallback';
 const note=document.createElement('p');note.className='geo-v25-fallback';note.textContent='JSXGraph אינו זמין · תצוגת SVG חלופית';box.prepend(note);
}
function board(box,family,param=0){
 let stopped=false,b;const m=MODEL.model(family,param),model=v25model(m),visual=root.GEO_V25_VISUAL;
 box.id='v24board'+(++serial);box.dataset.engine='pending';box.classList.add('v24-board');box.setAttribute('role','group');
 loadJXG().then(J=>{
  if(stopped||!box.isConnected)return;
  visual.guardPrint(J);
  b=J.JSXGraph.initBoard(box.id,{boundingbox:visual.normalizedBounds(model,box.clientWidth,box.clientHeight),axis:false,grid:false,showNavigation:false,showCopyright:false,showInfobox:false,keepaspectratio:true,pan:{enabled:false},zoom:{enabled:false},renderer:'svg',title:'שרטוט מדגים',description:'שרטוט סכמטי של הדוגמה, צבעי הדגשה להבחנה בלבד, לא הוכחה כללית'});
  visual.draw(b,box,model,{modelAnchors:true});box.dataset.engine='jsxgraph';b.update();
 }).catch(()=>{if(!stopped&&box.isConnected){if(b&&root.JXG)try{root.JXG.JSXGraph.freeBoard(b);}catch{}fallback(box,m);}});
 return ()=>{stopped=true;if(b&&root.JXG)try{root.JXG.JSXGraph.freeBoard(b);}catch{};};
}
const reasonDistractors=['כך נראה בשרטוט','הנתון לבדו מוכיח כל מסקנה','לפי משפט פיתגורס ללא זווית ישרה'];
function validateStep(task,id,reason,done){
 const s=task.steps.find(x=>x[0]===id);
 if(!s)return {ok:false,message:'בחרו טענה.'};
 if(done.includes(id))return {ok:false,message:'הטענה הזאת כבר מופיעה בטבלה.'};
 if(s[2]!==reason)return {ok:false,message:'הנימוק אינו מתאים לטענה שנבחרה.'};
 if(!s[3].every(x=>done.includes(x)))return {ok:false,message:'חסרות טענות קודמות כדי להצדיק את הצעד.'};
 return {ok:true,complete:task.ends.includes(id),message:'צעד תקף במסלול המוגדר.'};
}
function proofPath(task,path){let done=[];for(let id of path){let s=task.steps.find(x=>x[0]===id),r=validateStep(task,id,s?.[2],done);if(!r.ok)return false;done.push(id);}return task.ends.includes(done.at(-1));}
function mount(host,route,initialId){
 let disposers=[],alive=true;const cleanup=()=>{disposers.forEach(x=>x());disposers=[];};const put=s=>{cleanup();host.innerHTML=s;};const q=s=>host.querySelector(s);
 function typeset(){if(root.MathJax?.typesetPromise)root.MathJax.typesetPromise([host]).catch(()=>{});}
 function geom(f,selector='.v24-board-slot',param=0){const box=q(selector);if(box)disposers.push(board(box,f,param));}
 function regeom(f,param=0){cleanup();const old=q('.v24-board-slot');if(old){const fresh=document.createElement('div');fresh.className='v24-board-slot';old.replaceWith(fresh);geom(f,'.v24-board-slot',param);}}
 function diagram(exact=false){return '<figure class="v24-figure"><div class="v24-board-slot"></div><figcaption>'+(exact?'השרטוט נבנה לפי נתוני התרגיל; צבעים להבחנה בלבד. אין למדוד ממנו.':'שרטוט סכמטי; צבעים להבחנה בלבד. הנתונים בשאלה הם הקובעים.')+'</figcaption></figure>';}
 function annex(id=ANNEX[0].id){
  const x=ANNEX.find(v=>v.id===id)||ANNEX[0];
  put(heading('השלמה לפי נספח 3','18 מזהים רשמיים שנבדקו מחדש · 16 יחידות עצמאיות ו־2 מסקנות הנגזרות מכרטיסים קיימים; מספרי GEO נשארו היסטוריים.')+
  '<div class="card"><label for="v24-select">מזהה בנספח</label> <select id="v24-select">'+opts(ANNEX,x.id)+'</select></div><article class="card v24-content"><span class="tag">'+e('נספח '+x.id+(x.kind==='derived'?' · מסקנה נגזרת':' · יחידת השלמה'))+'</span><h2>'+e(x.title)+'</h2><p><strong>נתון: </strong>'+M(x.hyp)+'</p><p><strong>מסקנה: </strong>'+M(x.claim)+'</p>'+math(x.formula)+diagram()+( ['bisector','perp','incircle','circumcircle','chords','unequalchords','tangents','similar','similarCircum','rightalt'].includes(x.family)?'<div class="v24-slider no-print"><label for="v24-param">שינוי הדוגמה תוך שמירה על תנאי המשפט</label><input id="v24-param" type="range" min="0" max="100" value="0"/><output id="v24-param-label">0%</output></div>':'')+'<details><summary>מדוע המשפט נכון?</summary><p>'+M(x.reason)+'</p></details>'+links(x.refs)+'<p class="muted">'+e(x.sourceNote)+' · <a href="'+e(x.sourceUrl)+'" target="_blank" rel="noopener">נספח רשמי, עמוד PDF '+e(x.sourcePage)+'</a></p></article>');
  q('#v24-select').onchange=ev=>annex(ev.target.value);geom(x.family);if(q('#v24-param'))q('#v24-param').oninput=ev=>{q('#v24-param-label').textContent=ev.target.value+'%';regeom(x.family,+ev.target.value/100);};typeset();
 }
 function proof(id=PROOFS[0].id){
  const task=PROOFS.find(v=>v.id===id)||PROOFS[0];let done=[];
  put(heading('בונה הוכחות רב־מסלולי','בוחרים טענה והצדקה. המערכת בודקת תלות בצעדים קודמים במסלולים המתועדים, לא מאשרת הוכחה חופשית.')+'<div class="card"><label for="v24-proof">משימה</label> <select id="v24-proof">'+opts(PROOFS,task.id)+'</select> <span class="tag">רמה '+task.difficulty+'</span></div><article class="card v24-content"><h2>'+e(task.title)+'</h2><p><strong>נתון:</strong> '+M(task.given)+'</p><p><strong>להוכיח:</strong> '+M(task.goal)+'</p>'+math(reportMath[task.id])+diagram()+'<div class="v24-builder no-print"><label for="v24-statement">טענה</label><select id="v24-statement"><option value="">בחרו טענה</option>'+task.steps.map(s=>'<option value="'+s[0]+'">'+MO(s[1])+' ('+e(s[0])+')</option>').join('')+'</select><label for="v24-reason">נימוק</label><select id="v24-reason"><option value="">בחרו נימוק</option>'+[...new Set([...task.steps.map(s=>s[2]),...reasonDistractors])].sort((a,b)=>a.localeCompare(b,'he')).map(r=>'<option value="'+e(r)+'">'+MO(r)+'</option>').join('')+'</select><button class="button" id="v24-add">הוסף צעד</button><button class="button secondary" id="v24-undo">בטל צעד</button><button class="button secondary" id="v24-reset">התחל מחדש</button></div><p id="v24-error" role="status" aria-live="polite">טרם נוספו צעדים.</p><table class="v24-table" role="table" hidden><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">טענה</th><th role="columnheader" scope="col">נימוק</th></tr></thead><tbody role="rowgroup" id="v24-proof-list"></tbody></table><details class="v24-solutions"><summary>שתי דרכים מתועדות לפתרון</summary>'+task.paths.map((p,i)=>'<h3>דרך '+(i+1)+'</h3><ol>'+p.map(s=>{const r=task.steps.find(x=>x[0]===s);return '<li>'+M(r[1])+' · '+M(r[2])+'</li>';}).join('')+'</ol>').join('')+'</details>'+links(task.refs)+'</article>');
  function refresh(msg=''){q('#v24-proof-list').innerHTML=done.map(i=>task.steps.find(s=>s[0]===i)).map(s=>'<tr role="row"><td role="cell">'+M(s[1])+'</td><td role="cell">'+M(s[2])+'</td></tr>').join('');q('#v24-proof-list').closest('table').hidden=done.length===0;q('#v24-error').textContent=msg||(!done.length?'טרם נוספו צעדים.':'');}
  q('#v24-proof').onchange=ev=>proof(ev.target.value);
  q('#v24-add').onclick=()=>{const id=q('#v24-statement').value, reason=q('#v24-reason').value;
   if(done.some(x=>task.ends.includes(x)))return refresh('כבר הגעתם למסקנה במסלול תקף; אפשר לבטל או להתחיל דרך אחרת.');
   const r=validateStep(task,id,reason,done);if(r.ok){done.push(id);refresh(r.complete?'הושלמה הוכחה במסלול מוכר. אפשר להתנסות בדרך אחרת.':r.message);}else refresh(r.message);
  };
  q('#v24-undo').onclick=()=>{done.pop();refresh();};q('#v24-reset').onclick=()=>{done=[];refresh();};geom(task.family);typeset();
 }
 function counter(id=COUNTERS[0].id){
  const x=COUNTERS.find(v=>v.id===id)||COUNTERS[0];
  put(heading('תנאי המשפט ודוגמאות נגדיות','לא מספיק שהשרטוט נראה נכון. מזהים מה חסר בנתון; מקרה תחום שאינו מוגדר מסומן במפורש.')+'<div class="card"><label for="v24-counter">מקרה</label> <select id="v24-counter">'+opts(COUNTERS,x.id)+'</select></div><article class="card v24-content"><h2>'+e(x.title)+'</h2><p><strong>מה נתון:</strong> '+M(x.hyp)+'</p><div class="no-print"><label for="v24-compare">מצב ההמחשה</label> <select id="v24-compare"><option value="counter">מקרה שבו חסר תנאי</option><option value="valid">דוגמה שבה התנאי מתקיים</option></select></div>'+diagram()+'<details><summary>איזה תנאי חסר?</summary><p>'+M(x.missing)+'</p></details><details><summary>פתיחת ההסבר והבדיקה</summary><p><strong>'+M(x.claim)+'</strong></p><p>'+M(x.calc)+'</p>'+math(reportMath[x.id])+'</details>'+links(x.refs)+'</article>');
  q('#v24-counter').onchange=ev=>counter(ev.target.value);geom(x.family);q('#v24-compare').onchange=ev=>{const pair={C1:'rectangle',C2:'rectangle',C3:'unequalchords',C4:'circumcircle',C5:'isosceles',C6:'trapezoid'};regeom(ev.target.value==='valid'?pair[x.id]:x.family);};typeset();
 }
 function mixed(id=MIXED[0].id){
  const x=MIXED.find(v=>v.id===id)||MIXED[0];put(heading('תרגול משולב','8 תרגילים מקוריים ברמות 1–5. הפתרון וההפניות מוסתרים עד לבחירה.')+'<div class="card"><label for="v24-mixed">תרגיל</label> <select id="v24-mixed">'+opts(MIXED,x.id)+'</select><span class="tag">רמה '+x.difficulty+'</span></div><article class="card v24-content"><h2>'+e(x.title)+'</h2><p>'+M(x.question)+'</p>'+diagram(!!x.diagramFamily)+'<details><summary>רמז</summary><p>'+M(x.hint)+'</p></details><details><summary>בדיקת פתרון</summary><p>'+M(x.solution)+'</p>'+math(reportMath[x.id])+links(x.refs)+(x.annexRefs?.length?'<div class="v24-links">'+x.annexRefs.map(n=>'<a href="#annex24-'+e(n)+'">נספח '+e(n)+'</a>').join('')+'</div>':'')+'</details></article>');
  q('#v24-mixed').onchange=ev=>mixed(ev.target.value);geom(x.diagramFamily||x.family);typeset();
 }
 function map(){
  const nodes=[...ANNEX.map(x=>({title:'נספח '+x.id+' · '+x.title,refs:x.refs,kind:x.kind})),...PROOFS.map(x=>({title:x.id+' · '+x.title,refs:x.refs,kind:'proof'}))];
  put(heading('מפת קשרים בין משפטים','הקשרים מייצגים משפטים הקשורים לנימוק או לתרגול, לא טענה של שקילות לוגית. לכל משפט קישור לכרטיס המקורי.')+'<div class="card"><label for="v24-map-filter">סינון לפי משפט היסטורי</label> <select id="v24-map-filter"><option value="">הכול</option>'+[...new Set(nodes.flatMap(n=>n.refs))].sort((a,b)=>a-b).map(i=>'<option value="'+i+'">'+i+'</option>').join('')+'</select></div><div id="v24-map-list" class="v24-map-list"></div>');
  const render=()=>{const key=q('#v24-map-filter').value;q('#v24-map-list').innerHTML=nodes.filter(x=>!key||x.refs.includes(+key)).map(x=>'<article class="card v24-map-node"><h3>'+e(x.title)+'</h3><span aria-hidden="true" class="v24-arrow">⇓</span><div>'+links(x.refs)+'</div></article>').join('');};q('#v24-map-filter').onchange=render;render();
 }
 function teacher(){
  const catalog=[...ANNEX.map(x=>({id:'A'+x.id,title:x.title,question:x.hyp+' הוכיחו: '+x.claim,questionHtml:M(x.hyp)+' הוכיחו: '+M(x.claim),answer:x.claim+' · '+x.reason,answerHtml:M(x.claim)+' · '+M(x.reason),formula:x.formula,family:x.family,kind:'משפט'})),...MIXED.map(x=>({...x,answer:x.solution,formula:reportMath[x.id],kind:'תרגיל'})),...PROOFS.map(x=>({...x,question:x.given+' '+x.goal,questionHtml:M(x.given)+' '+M(x.goal),formula:reportMath[x.id],answer:x.paths[0].map(s=>{const t=x.steps.find(r=>r[0]===s);return t[1]+' · '+t[2];}).join('; '),answerHtml:x.paths[0].map(s=>{const t=x.steps.find(r=>r[0]===s);return M(t[1])+' · '+M(t[2]);}).join('; '),kind:'הוכחה'}))];
  put(heading('מצב מורה: בונים דף או מצגת','בחרו פריטים; התצוגה המקדימה מותאמת להדפסת A4 או להקרנת שקופיות. כל המידע נשאר בדפדפן.')+'<div class="card no-print v24-teacher-choices"><label for="v24-mode">תוצר</label> <select id="v24-mode"><option value="student">דף עבודה לתלמיד</option><option value="teacher">דף פתרונות למורה</option><option value="exam">מבחן / הערכה ללא פתרונות</option><option value="slides">מצגת להקרנה</option></select><div id="v24-catalog">'+catalog.map(x=>'<label><input type="checkbox" value="'+e(x.id)+'" /> '+e(x.id+' · '+x.kind+' · '+x.title)+'</label>').join('')+'</div><button class="button" id="v24-preview">יצירת תצוגה</button> <button class="button secondary" id="v24-print">הדפסה / שמירה כ־PDF</button><p id="v24-teacher-status" role="status"></p></div><div id="v24-output"></div>');
  let selected=[],slide=0,mode='student';const out=q('#v24-output'), status=q('#v24-teacher-status'), printButton=q('#v24-print');
  // A changed audience or selection must never leave a stale solution sheet printable.
  const invalidate=()=>{cleanup();selected=[];slide=0;out.replaceChildren();out.className='';printButton.disabled=true;status.textContent='הבחירה השתנתה. צרו תצוגה חדשה לפני הדפסה.';};
  printButton.disabled=true;q('#v24-mode').addEventListener('change',invalidate);q('#v24-catalog').addEventListener('change',invalidate);
  const render=()=>{cleanup();out.className='v24-output '+(mode==='slides'?'v24-slides':'');let show=mode==='slides'?[selected[slide]]:selected;out.innerHTML=show.filter(Boolean).map((x,i)=>'<section class="card v24-print-card"><small>'+e((mode==='slides'?'שקופית '+(slide+1)+'/'+selected.length:'פריט '+(i+1))+' · '+x.id)+'</small><h2>'+e(x.title)+'</h2><p>'+(x.questionHtml??M(x.question))+'</p><div class="v24-print-board"></div><p class="muted">שרטוט סכמטי; צבעים להבחנה בלבד. הנתונים בשאלה הם הקובעים.</p>'+(mode==='teacher'?'<h3>פתרון</h3><p>'+(x.answerHtml??M(x.answer))+'</p>'+math(x.formula):mode==='slides'?'<details><summary>חשיפת פתרון</summary><p>'+(x.answerHtml??M(x.answer))+'</p>'+math(x.formula)+'</details>':'<div class="v24-writing">מקום לפתרון: <hr/><hr/><hr/></div>')+'</section>').join('')+(mode==='slides'&&selected.length?'<div class="no-print"><button id="v24-prev" class="button secondary">הקודמת</button> <button id="v24-next" class="button">הבאה</button></div>':'');
   [...out.querySelectorAll('.v24-print-board')].forEach((b,i)=>disposers.push(board(b,show[i].diagramFamily||show[i].family)));
   if(q('#v24-prev'))q('#v24-prev').onclick=()=>{slide=Math.max(0,slide-1);render();};
   if(q('#v24-next'))q('#v24-next').onclick=()=>{slide=Math.min(selected.length-1,slide+1);render();};typeset();
  };
  q('#v24-preview').onclick=()=>{const ids=[...host.querySelectorAll('#v24-catalog input:checked')].map(c=>c.value);selected=catalog.filter(x=>ids.includes(x.id));mode=q('#v24-mode').value;slide=0;printButton.disabled=!selected.length;status.textContent=selected.length?'נבחרו '+selected.length+' פריטים.':'סמנו לפחות פריט אחד.';render();};
  q('#v24-print').onclick=()=>{const visibleIds=[...host.querySelectorAll('#v24-catalog input:checked')].map(c=>c.value);if(!selected.length||q('#v24-mode').value!==mode||visibleIds.join('|')!==selected.map(x=>x.id).join('|')){invalidate();return;}if(mode==='slides'){status.textContent='בחרו דף עבודה או דף פתרונות להדפסה; המצגת מיועדת להקרנה.';return;}if([...out.querySelectorAll('.v24-print-board')].some(b=>b.dataset.engine==='pending')){status.textContent='ממתינים לטעינת השרטוטים; לחצו שוב לאחר טעינה.';return;}root.print();};
 }
 ({annex24:annex,proof24:proof,counter24:counter,mixed24:mixed,map24:map,teacher24:teacher}[route]||annex)(initialId);
 return ()=>{alive=false;cleanup();};
}
root.GEO_V24={mount,validateStep,proofPath};
})(typeof window==='undefined'?globalThis:window);
