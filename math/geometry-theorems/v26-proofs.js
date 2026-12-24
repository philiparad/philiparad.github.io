(function(root){
'use strict';
// V26 guided proof: audited reference routes, not a free-form proof checker.
// Each highlight names the existing segment(s) supporting the currently exposed fact.
// Color is an attention aid only; no equality, parallelism or right-angle marks inferred.
const cases=(root.GEO_V24_PROOFS||[]);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H={
 B1:{given:['AB','AC','BD','DC'],a:['BD','DC'],b:['AD'],c:['AB','AC','AD','BD','DC'],d:['AD','BD','DC'],e:['BD','DC','AD'],f:['AD','BD','DC'],g:['AB','AC'],h:['AD','BD','DC']},
 B2:{given:['AB','BC','CD','DA','AC','BD'],a:['AB','BC','CD','DA','AC','BD'],b:['AD','BC'],c:['AB'],d:['AB','AC','BC','BD','AD'],e:['AB','BC','AD'],f:['AB','BC','AD'],g:['AB','BC'],h:['AB','BC','CD','DA']},
 B3:{given:['AD','DB','AE','EC'],a:['AD','AB','AE','AC'],b:['AD','AE','DE','AB','AC','BC'],c:['AD','AE','DE','AB','AC','BC'],d:['DE','BC'],e:['AD','AE','DE','AB','AC','BC'],f:['DE','BC','AB','AC']},
 B4:{given:['AB','BC','CD','DA'],a:['AD','BC'],b:['AB','AD','BC','CD'],c:['AB','BC','CD'],d:['AB','AD','BC'],e:['AD','BC']},
 B5:{given:['AB','AC','BC','AD'],a:['AB','AD','BD','AC','DC'],b:['AD','CD','BD'],c:['AD','BD','DC'],d:['AB','AD','BD'],e:['AC','AD','DC'],f:['AB','AC','BC'],g:['AD','BD','DC'],h:['AD','BD','DC']},
 B6:{given:['PA','PB','AM','BM'],a:['PM','AM','BM'],b:['AM','BM'],c:['PM'],d:['PA','PB','AM','BM','PM'],e:['PM','AM','BM'],f:['PM','AM','BM']}
};
// Exact structured fact selectors: descriptive, not approximating a theorem from tags.
// Facts include the incidence hypotheses required by the referenced derivations.
const SPECS={
 B1:{fact:['AB=AC','D אמצע הקטע BC','ABC משולש לא מנוון'],goal:'AD מאונך ל־BC',routes:['חפיפה, זוויות צמודות','אנך אמצעי (מקום גאומטרי)'],wrong:['ידוע רק AD=5','AB מקביל ל־AC']},
 B2:{fact:['ABCD מקבילית לא מנוונת','AC=BD'],goal:'ABCD מלבן',routes:['משפט האלכסונים במקבילית','חפיפה וזווית ישרה'],wrong:['AB=BC בלבד','נתון זוג צלעות מקבילות בלבד']},
 B3:{fact:['ABC משולש לא מנוון','D אמצע AB','E אמצע AC'],goal:'שטח ADE רבע משטח ABC',routes:['דמיון ויחס שטחים','קטע אמצעים וגבהים'],wrong:['D על AB בלבד','DE=BC']},
 B4:{fact:['ABCD טרפז קמור (זוג אחד של צלעות מקבילות)','AB מקביל ל־CD','ארבעת הקודקודים על אותו מעגל'],goal:'AD=BC',routes:['משפט טרפז חסום','זוויות נגדיות וזוויות בסיס'],wrong:['AB=CD','האלכסונים נחתכים בלבד']},
 B5:{fact:['ABC משולש לא מנוון','זווית A ישרה','D היטל A על BC'],goal:'AD²=BD·DC',routes:['דמיון משולשים','פיתגורס וחיסור'],wrong:['D אמצע BC בלבד','AB=AC בלבד']},
 B6:{fact:['A,B נקודות שונות','PA=PB','M אמצע AB','P מחוץ לישר AB'],goal:'PM מאונך ל־AB',routes:['משפט המקום הגאומטרי','חפיפת משולשים'],wrong:['PA=3 בלבד','M נקודה על AB בלבד']}
};
function step(task,id){return task.steps.find(x=>x[0]===id);}
function available(task,pathIndex,selected,goal){
 const spec=SPECS[task.id], missing=spec.fact.filter(f=>!selected.includes(f));
 const goalMatches=goal===spec.goal, extra=selected.filter(f=>!spec.fact.includes(f));return {taskId:task.id,pathIndex,missing,extra,goalMatches,eligible:goalMatches&&missing.length===0&&extra.length===0,route:spec.routes[pathIndex],steps:task.paths[pathIndex].map(i=>step(task,i))};
}
function plan(taskId,selected,goal){const task=cases.find(t=>t.id===taskId);return task?task.paths.map((_,i)=>available(task,i,selected,goal)):[];}
function rawModel(task){let m=root.GEO_V24_MODEL.model(task.family);return {points:m.pts,segments:m.segs.map(s=>({a:s.a,b:s.b,aux:s.dash})),circles:m.circs.map(c=>({center:c.o,r:c.r})),hiddenLabels:['T','U','V','W']};}
const between=(p,a,b)=>{let vx=b[0]-a[0],vy=b[1]-a[1],wx=p[0]-a[0],wy=p[1]-a[1],d=vx*vx+vy*vy;return d>1e-12&&Math.abs(vx*wy-vy*wx)<1e-7*Math.sqrt(d)&&(wx*vx+wy*vy)>=-1e-7&&(wx*vx+wy*vy)<=d+1e-7;};
function lines(task,id){
 let model=rawModel(task);return (H[task.id]?.[id]||[]).map(k=>[...k]).filter(([a,b])=>{
 const p=model.points[a],q=model.points[b];if(!p||!q)return false;
 return model.segments.some(s=>{const u=model.points[s.a],v=model.points[s.b];return between(p,u,v)&&between(q,u,v);});
 });
}
let serial=0,promise;
function loadJXG(){
 if(root.JXG)return Promise.resolve(root.JXG);
 if(promise)return promise;
 promise=new Promise((resolve,reject)=>{
 if(!document.querySelector('link[href="assets/vendor/jsxgraph.css"]')){let c=document.createElement('link');c.rel='stylesheet';c.href='assets/vendor/jsxgraph.css';document.head.append(c);}
 // Reuse V25 loader in pages where another module is loading JSXGraph.
 let script=document.querySelector('script[src="assets/vendor/jsxgraphcore.js"]');
 const success=()=>root.JXG?resolve(root.JXG):reject(Error('JSXGraph missing'));
 if(script){if(root.JXG)success();else{script.addEventListener('load',success,{once:true});script.addEventListener('error',reject,{once:true});}}
 else {script=document.createElement('script');script.src='assets/vendor/jsxgraphcore.js';script.onload=success;script.onerror=reject;document.head.append(script);}
 });return promise;
}
function draw(box,task,id){
 let cancelled=false,b=null; const m=rawModel(task), visual=root.GEO_V25_VISUAL, highlights=lines(task,id);
 box.id='geo26proof'+(++serial);box.classList.add('v24-board');box.setAttribute('role','img');box.setAttribute('aria-label','שרטוט סכמטי; מוקד הצעד: '+(id==='given'?task.given:step(task,id)?.[1]||'')+'; אין להסיק מסקנות מהצבע.');box.dataset.engine='pending';box.dataset.highlightCount=String(highlights.length);box.dataset.step=id;
 loadJXG().then(J=>{
 if(cancelled||!box.isConnected)return;
 visual.guardPrint(J);
 b=J.JSXGraph.initBoard(box.id,{boundingbox:visual.normalizedBounds(m,box.clientWidth,box.clientHeight),axis:false,grid:false,keepaspectratio:true,showNavigation:false,showCopyright:false,showInfobox:false,pan:{enabled:false},zoom:{enabled:false},renderer:'svg',title:'שרטוט ההוכחה',description:'מוקד הצעד מודגש בכחול. ההדגשה אינה סימון מתמטי.'});
 visual.draw(b,box,m);
 for(const [a,z] of highlights){const hidden=n=>b.create('point',m.points[n],{visible:false,size:0,withLabel:false,fixed:true,highlight:false});b.create('segment',[hidden(a),hidden(z)],{fixed:true,highlight:false,strokeColor:'#8abeea',strokeOpacity:.85,strokeWidth:8,layer:5});}
 if(task.id==='B4'&&['given','b','a'].includes(id))for(const c of m.circles){let p=b.create('point',m.points[c.center],{visible:false,size:0,withLabel:false,fixed:true});b.create('circle',[p,c.r],{fixed:true,highlight:false,fillOpacity:0,strokeColor:'#8abeea',strokeOpacity:.85,strokeWidth:8,layer:5});}
 b.update();box.dataset.engine='jsxgraph';
 }).catch(()=>{if(!cancelled&&box.isConnected){if(b&&root.JXG)try{root.JXG.JSXGraph.freeBoard(b);}catch{}visual.svgFallback(box,m);box.dataset.engine='svg-fallback';const note=document.createElement('p');note.className='geo-v25-fallback';note.textContent='JSXGraph אינו זמין · תצוגה חלופית ללא הדגשה';box.prepend(note);}});
 return ()=>{cancelled=true;if(b&&root.JXG)try{root.JXG.JSXGraph.freeBoard(b);}catch{}};
}
function drawPrint(box,task,id){
 const m=rawModel(task),V=root.GEO_V25_VISUAL;V.svgFallback(box,m);const svg=box.querySelector('svg'),bounds=V.normalizedBounds(m,660,330),k=660/(bounds[2]-bounds[0]);
 const project=p=>[(p[0]-bounds[0])*k,(bounds[1]-p[1])*k],ns='http://www.w3.org/2000/svg';
 const insert=(tag,attrs)=>{const el=document.createElementNS(ns,tag);Object.entries({...attrs,stroke:'#8abeea','stroke-width':8,'stroke-opacity':'.85',fill:'none'}).forEach(([k,v])=>el.setAttribute(k,v));svg.insertBefore(el,svg.querySelector('line,circle,text'));};
 for(const [a,z] of lines(task,id)){const [x1,y1]=project(m.points[a]),[x2,y2]=project(m.points[z]);insert('line',{x1,y1,x2,y2});}
 if(task.id==='B4'&&['given','b','a'].includes(id))for(const c of m.circles){const [cx,cy]=project(m.points[c.center]);insert('circle',{cx,cy,r:c.r*k});}
}
const M=s=>{const H=root.GEO_ANGLE_TEXT;return H.prosePieces(s).some(p=>p.prose)?H.proseHtml(s):E(s);};
const MO=s=>{const H=root.GEO_ANGLE_TEXT;return H.prosePieces(s).some(p=>p.prose)?E(H.proseOption(s)):E(s);};
const heading=(title,sub)=>'<div class="section-title"><div><span class="kicker">מעבדת גאומטריה · V26</span><h1>'+E(title)+'</h1><p class="muted">'+E(sub)+'</p></div></div>';
const options=(list,current)=>list.map(t=>'<option value="'+E(t.id)+'"'+(t.id===current?' selected':'')+'>'+E(t.title)+'</option>').join('');
const links=refs=>'<div class="v24-links">'+refs.map(n=>'<a href="#theorem-'+n+'">משפט '+n+'</a>').join('')+'</div>';
function mount(host,route){
 let stop=()=>{},task=cases[0],path=0,pos=0,selection=new Set(),target='';let disposed=false;
 const q=s=>host.querySelector(s),typeset=()=>{if(root.MathJax?.typesetPromise)root.MathJax.typesetPromise([host]).catch(()=>{});};
 function replace(s){stop();host.innerHTML=s;}
 function diagram(){return '<figure class="v24-figure"><div class="v26-proof-board"></div><div class="v26-proof-print-board" aria-hidden="true"></div><figcaption>כחול: הקטעים שבהם מתמקדים כעת; הצבע אינו סימון שוויון או הוכחה.<span class="v26-proof-print-note"> בהדפסה: תצוגת SVG מאותו מודל.</span></figcaption></figure>';}
 function guide(){
 const spec=SPECS[task.id], p=task.paths[path],current=pos===0?null:step(task,p[pos-1]),seen=p.slice(0,pos);
 replace(heading('הוכחה מודרכת בשלבים','נסו לנמק לפני שתחשפו את הצעד הבא. העבירו בין דרכי ההוכחה, ובכל צעד יתעדכן מוקד השרטוט.')+
 '<div class="card v26-proof-controls no-print"><label>משימה <select id="v26-proof-task">'+options(cases,task.id)+'</select></label><label>מסלול <select id="v26-proof-path">'+spec.routes.map((r,i)=>'<option value="'+i+'"'+(path===i?' selected':'')+'>'+E(r)+'</option>').join('')+'</select></label></div>'+
 '<article class="card v26-proof-article"><h2>'+E(task.title)+'</h2><p><strong>נתון:</strong> '+M(task.given)+'</p><p><strong>להוכיח:</strong> '+M(task.goal)+'</p>'+
 diagram()+'<div class="v26-proof-step"><div class="v26-proof-status" role="status"><strong>'+E(pos===0?'מתחילים מן הנתונים':pos===p.length?'הושלם המסלול':'צעד '+pos+' מתוך '+p.length)+'</strong><progress max="'+p.length+'" value="'+pos+'" aria-label="התקדמות בהוכחה"></progress></div>'+
 (current?'<p><strong>טענה:</strong> '+M(current[1])+'</p><p><strong>נימוק:</strong> '+M(current[2])+'</p>':'<p>קראו את הנתונים וחשבו על טענה ראשונה. הצעד הבא יתגלה רק בלחיצה.</p>')+
 '<div class="v26-proof-actions no-print"><button id="v26-prev" type="button" class="button secondary" '+(!pos?'disabled':'')+'>הצעד הקודם</button><button id="v26-next" type="button" class="button" '+(pos===p.length?'disabled':'')+'>חשיפת הצעד הבא</button><button id="v26-reset" type="button" class="button secondary">איפוס</button></div></div>'+
 '<table class="v24-table v26-proof-table" role="table"'+(seen.length?'':' hidden')+'><caption>טבלת טענה ונימוק — צעדים שנחשפו בלבד</caption><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">טענה</th><th role="columnheader" scope="col">נימוק</th></tr></thead><tbody role="rowgroup">'+seen.map(id=>{let s=step(task,id);return '<tr role="row"><td role="cell">'+M(s[1])+'</td><td role="cell">'+M(s[2])+'</td></tr>';}).join('')+'</tbody></table>'+ (pos===p.length?links(task.refs):'')+'</article>');
 q('#v26-proof-task').onchange=e=>{task=cases.find(t=>t.id===e.target.value);path=0;pos=0;guide();q('#v26-proof-task').focus();};
 q('#v26-proof-path').onchange=e=>{path=+e.target.value;pos=0;guide();q('#v26-proof-path').focus();};
 const refresh=(p2,focus)=>{pos=p2;guide();if(!q(focus).disabled)q(focus).focus();else q('#v26-reset').focus();};
 q('#v26-prev').onclick=()=>refresh(Math.max(0,pos-1),'#v26-prev');q('#v26-next').onclick=()=>refresh(Math.min(p.length,pos+1),'#v26-next');q('#v26-reset').onclick=()=>refresh(0,'#v26-next');
 stop=draw(q('.v26-proof-board'),task,current?.[0]||'given');drawPrint(q('.v26-proof-print-board'),task,current?.[0]||'given');typeset();
 }
 function select(){
 const spec=SPECS[task.id],targets=[spec.goal,...cases.filter(t=>t!==task).map(t=>SPECS[t.id].goal)];
 replace(heading('מוצאים משפט ומסלול הוכחה','בוחרים תבנית שאלה, מסמנים רק את הנתונים שנאמרו, ובוחרים מטרה. הכלי מציע מסלולים מתועדים בלבד; הוא אינו פותר או בודק כל הוכחה אפשרית.')+'<p class="inline-note">לשאלה שאינה אחת משש התבניות, השתמשו ב־<a href="#library">חיפוש לפי נתון ומטרה בכל 142 המשפטים</a>; שם ניתן לבדוק את התנאים של כל משפט מועמד.</p>'+
 '<div class="card v26-proof-controls"><label>משפחת שאלה <select id="v26-route-task">'+options(cases,task.id)+'</select></label><label>מטרה <select id="v26-route-goal"><option value="">בחרו מטרה</option>'+[...new Set(targets)].map(t=>'<option value="'+E(t)+'"'+(t===target?' selected':'')+'>'+MO(t)+'</option>').join('')+'</select></label></div>'+
 '<div class="card"><fieldset class="v26-facts"><legend>מה נתון בשאלה? סמנו רק עובדות ידועות</legend>'+[...spec.fact,...spec.wrong].map((f,i)=>'<label><input type="checkbox" name="v26fact" value="'+i+'"'+(selection.has(f)?' checked':'')+'> '+M(f)+'</label>').join('')+'</fieldset><div class="v26-proof-actions"><button class="button" id="v26-find" type="button">מצא מסלולים</button><button class="button secondary" id="v26-clear" type="button">נקה בחירה</button></div></div><div id="v26-route-results" role="status" aria-live="polite"></div>');
 q('#v26-route-task').onchange=e=>{task=cases.find(t=>t.id===e.target.value);selection.clear();target='';select();q('#v26-route-task').focus();};
 q('#v26-route-goal').onchange=e=>{target=e.target.value;q('#v26-route-results').innerHTML='';};
 host.querySelectorAll('[name="v26fact"]').forEach(b=>b.onchange=()=>{let f=[...spec.fact,...spec.wrong][+b.value];if(b.checked)selection.add(f);else selection.delete(f);q('#v26-route-results').innerHTML='';});
 q('#v26-clear').onclick=()=>{selection.clear();target='';select();q('#v26-route-goal').focus();};
 q('#v26-find').onclick=()=>{
 let results=plan(task.id,[...selection],target);
 q('#v26-route-results').innerHTML=!target?'<p class="card">יש לבחור מטרה.</p>':!results[0].goalMatches?'<p class="card">אין מסלול מאומת למטרה זו בתבנית שנבחרה. ייתכן שיש מסלול אחר; נסו תבנית מתאימה.</p>':results.map(r=>'<article class="card"><h3>'+E(r.route)+'</h3><p class="tag">'+(r.eligible?'כל התנאים הנדרשים סומנו':r.extra.length?'נתונים לא מאומתים בתבנית':'חסרים נתונים')+'</p>'+(r.extra.length?'<p class="muted">הנתונים הנוספים אינם מאומתים בתבנית ועלולים לסתור אותה. בטלו את הסימון ובדקו את השאלה מחדש.</p>':'')+(r.eligible?'<ol>'+r.steps.map(s=>'<li><strong>'+M(s[1])+'</strong> — '+M(s[2])+'</li>').join('')+'</ol>'+links(task.refs):(r.missing.length?'<p>אין להתחיל בהסקת המסקנה לפני שמוודאים:</p><ul>'+r.missing.map(f=>'<li>'+M(f)+'</li>').join('')+'</ul>':'<p>לא מוצג מסלול עד בירור הנתונים הנוספים.</p>'))+'</article>').join('');
 typeset();
 };typeset();
 }
 if(!cases.length){host.textContent='נתוני ההוכחות אינם זמינים.';return ()=>{};}
 (route==='select26'?select:guide)();
 return ()=>{if(disposed)return;disposed=true;stop();};
}
root.GEO_V26_PROOFS={mount,plan,lines,SPECS,H};
})(typeof window==='undefined'?globalThis:window);
