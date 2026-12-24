/* V26 relationship/focus module. Topic associations never imply logical dependency.
   Official focus source: MOE 2027 35571 p.6; local exact PDF SHA256
   7f24c32783d53525e12b469a0767cd5042e665bf4e66b6c896196e0ecf749faf.
   Full curriculum: Annex 3, physical pages 41–44, printed 40–43,
   SHA256 b1883565b5c090e0551638aeab441e3e100664ebfa4804a0e719b7b21fb68df2. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MOE='https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/yod5.pdf';
const MIKUD='https://meyda.education.gov.il/files/portal_talmidim/mikud/2027/math.pdf#page=6';
const KINDS={theorem:'משפט היסטורי',annex:'יחידת נספח',proof:'בניית הוכחה',counter:'דוגמה נגדית',mixed:'תרגיל משולב'};
const FOCUS={
 review:'טרם אומת במיקוד',
 candidate:'לא הוחרג במפורש במיקוד',
 excluded:'מחוץ למיקוד 35571 תשפ״ז',
 outside:'מחוץ לתוכנית לפי הנספח'
};
const BASE={direct:'התאמה ישירה במיפוי הקודם',partial:'התאמה חלקית במיפוי הקודם',derived:'מסקנה נגזרת במיפוי הקודם',not_listed:'לא נמצא כסעיף עצמאי במיפוי',excluded:'מסומן מחוץ לתוכנית בנספח',annex:'יחידת נספח מזוהה',exercise:'תרגול, לא סעיף רשמי'};
const FOCUS_REASON={
 tangential:'מרובע חוסם מעגל, בניגוד למרובע החסום במעגל.',
 similar:'יחסי היקפים, תיכונים, חוצי זוויות ורדיוסי מעגלים במשולשים דומים.',
 general:'המיקוד אינו רשימת כל המשפטים המותרים לציטוט. לא נקבע אישור ציטוט.',
 unknown:'לא בוצע אימות עצמאי של מלוא דרישות המיקוד לפריט זה; אין להסתמך עליו כמוכן לבחינה.',
 outside:'הנספח מציין שהנושא אינו בתוכנית; נשמר כחומר העשרה.'
};
const H=id=>'GEO-'+String(id).padStart(3,'0');
const A=id=>'A'+id;
const excludedHistorical=new Set([119,120,136,137,139]);
const excludedAnnex=new Set(['100.5','100.6']);
const annexGroup={47:'דלתון ונקודות מיוחדות',48:'דלתון ונקודות מיוחדות',50:'מעגל: מיתרים, זוויות ומשיקים',51:'דלתון ונקודות מיוחדות',52:'דלתון ונקודות מיוחדות',53:'מעגל: מיתרים, זוויות ומשיקים',57:'מעגלים ומרובעים',61:'מעגל: מיתרים, זוויות ומשיקים',62:'מעגל: מיתרים, זוויות ומשיקים',64:'מעגל: מיתרים, זוויות ומשיקים',67:'מעגל: מיתרים, זוויות ומשיקים',69:'מעגל: מיתרים, זוויות ומשיקים',72:'מעגל: מיתרים, זוויות ומשיקים',83:'מעגל: מיתרים, זוויות ומשיקים','100.5':'דמיון ויחסי קטעים','100.6':'דמיון ויחסי קטעים',104:'משולש ישר זווית',105:'משולש ישר זווית'};
function focusFor(kind,id,cv={}){
 if(kind==='theorem'){
  id=Number(id);
  if(excludedHistorical.has(id))return {focus:'excluded',focusReason:id<121?FOCUS_REASON.tangential:FOCUS_REASON.similar};
  if(cv.mikudStatus==='outside_base_curriculum'||cv.status==='excluded')return {focus:'outside',focusReason:FOCUS_REASON.outside};
  if(cv.mikudStatus==='excluded_35571_2027')return {focus:'excluded',focusReason:'החרגה מפורשת במיפוי הקודם; ראו מיקוד עמ׳ 6.'};
  if(cv.mikudStatus==='not_explicitly_excluded')return {focus:'candidate',focusReason:FOCUS_REASON.general};
  return {focus:'review',focusReason:FOCUS_REASON.unknown};
 }
 if(kind==='annex')return excludedAnnex.has(String(id))?{focus:'excluded',focusReason:FOCUS_REASON.similar}:{focus:'candidate',focusReason:FOCUS_REASON.general};
 if(kind==='mixed'&&id==='M7')return {focus:'excluded',focusReason:FOCUS_REASON.similar+' התרגיל דורש חישוב הרדיוסים; חלק השטחים לבדו אינו מוחרג.'};
 return {focus:'review',focusReason:FOCUS_REASON.unknown};
}
function catalogue(){
 const originals=(root.GEO_DATA?.theorems||[]).map(x=>{
  const t=root.GEO_V23_THEOREMS?.[x.id]||x,cv=root.GEO_V23_CURRICULUM?.[x.id]||{};
  return {id:H(x.id),sourceId:x.id,kind:'theorem',title:t.title??x.title,category:x.category,statement:t.statement||x.statement,premise:t.premise||x.premise,conclusion:t.conclusion||x.conclusion,formula:t.formula??x.formula??'',base:cv.status||'not_listed',baseNote:cv.note||'',official:(cv.refs||[]).join(', '),sourceUrl:cv.url||MOE,sourcePage:(cv.physicalPages||[]).join(', '),url:'#theorem-'+x.id,links:[],...focusFor('theorem',x.id,cv)};
 });
 const annex=(root.GEO_V24_ANNEX||[]).map(x=>({id:A(x.id),sourceId:x.id,kind:'annex',title:x.title,category:annexGroup[x.id]||'נספח 3',statement:x.claim,premise:x.hyp,conclusion:x.claim,formula:x.formula||'',base:'annex',baseNote:x.sourceNote||'',official:x.id,sourceUrl:x.sourceUrl||MOE,sourcePage:String(x.sourcePage),url:'#annex24',links:(x.refs||[]).map(H),...focusFor('annex',x.id)}));
 const exercises=[];
 for(const [kind,collection,route] of [['proof',root.GEO_V24_PROOFS,'proof24'],['counter',root.GEO_V24_COUNTERS,'counter24'],['mixed',root.GEO_V24_MIXED,'mixed24']]){
  for(const x of collection||[]){
   const refs=(x.refs||[]).map(H), primary=originals.find(n=>n.id===refs[0]);
   exercises.push({id:x.id,sourceId:x.id,kind,title:x.title,category:primary?.category||'תרגול משולב',statement:x.question||x.given||x.hyp||'',premise:'',conclusion:'',formula:'',base:'exercise',baseNote:'זיקת תרגול בלבד; אינו משפט נספח.',official:'',sourceUrl:'',sourcePage:'',url:'#'+route,links:refs,...focusFor(kind,x.id)});
  }
 }
 return [...originals,...annex,...exercises];
}
/* Each direction below is a single sufficiency route with ALL prerequisites and
   the extra construction/assumptions in its explanation. No claim that these are
   necessary axioms, nor that the reverse follows, nor that unrelated refs prove it.
   Explanations mathematically checked independently; expert certification absent. */
const DEPENDENCIES=[
 {from:[H(1)],to:H(2),proof:'בשני ישרים שונים הנחתכים, כל אחת משתי הזוויות הקודקודיות משלימה אותה זווית שלישית ל־180°. מחסרים את הזווית המשותפת מן השוויונות ומקבלים שוויון.'},
 {from:[H(1),H(9)],to:H(10),proof:'במשולש לא מנוון, סכום שתי הזוויות שאינן צמודות לחיצונית שווה ל־180° פחות הזווית הפנימית הצמודה. גם הזווית החיצונית שווה ל־180° פחות אותה זווית פנימית צמודה, לפי GEO-001. לכן הזווית החיצונית שווה לסכום שתי הזוויות הפנימיות שאינן צמודות לה.'},
 {from:[H(18),H(1)],to:H(21),proof:'במשולש ABC שווה שוקיים (AB=AC), לוקחים D אמצע BC. המשולשים ABD, ACD חופפים בשל שלוש צלעות שוות, ולכן AD חוצה את זווית A. הזוויות ADB, ADC שוות וצמודות, לכן כל אחת 90°; AD הוא גם גובה.'},
 {from:[H(94)],to:A('50'),proof:'במשולש לא מנוון, שלושת חוצי הזוויות הפנימיים נפגשים במרכז המעגל החסום, לפי המשפט. מכאן קיום מעגל המשיק מבפנים לכל שלוש הצלעות.'},
 {from:[H(93)],to:A('53'),proof:'במשולש לא מנוון, מרכז המעגל החוסם הוא נקודת מפגש האנכים האמצעיים. לכן קיים מעגל העובר בשלושת קודקודיו.'},
 {from:[H(95),H(96),A('62')],to:A('64'),proof:'מיתרים שווים באותו מעגל ↔ זוויות מרכזיות שוות ↔ קשתות מתאימות שוות. משווים קשתות מאותו סוג; הקשת הגדולה משלימה את הקטנה ל־360°. קוטר נותן שתי קשתות של 180°; אם קשת היא חצי מעגל גם המיתר שלה קוטר.'},
 {from:[H(97),H(123)],to:A('67'),proof:'למיתר שאינו קוטר, 0<d<r, הניצבים הם המרחק d וחצי המיתר; פיתגורס נותן אורך 2√(r²−d²), פונקציה יורדת ממש כאשר d גדל. עבור d=0 המיתר קוטר באורך 2r; הוא ארוך מכל מיתר שמרחקו מן המרכז חיובי.'},
 {from:[H(102)],to:H(103),proof:'כל אחת מהזוויות ההיקפיות הנשענות על אותה קשת שווה למחצית מידת הזווית המרכזית המתאימה לאותה קשת (כולל הזווית המרכזית המתאימה לקשת הגדולה). לכן הן שוות.'},
 {from:[A('62'),H(102)],to:A('72'),proof:'לקשתות שוות מתאימות זוויות מרכזיות שוות לפי A62. כל זווית היקפית הנשענת על קשת נתונה היא מחצית הזווית המרכזית המתאימה, ולכן הזוויות ההיקפיות שוות.'},
 {from:[H(102)],to:H(107),proof:'קוטר מחלק את המעגל לשתי קשתות חצי מעגל, שכל אחת מתאימה לזווית מרכזית 180°. זווית היקפית הנשענת על חצי מעגל היא 90°.'},
 {from:[H(102)],to:H(106),proof:'זווית היקפית של 90° נשענת על קשת שמידת הזווית המרכזית המתאימה לה 180°. קצות הקשת אנטיפודיים, והמיתר ביניהם קוטר.'},
 {from:[H(41),H(134)],to:A('105'),proof:'במשולש ABC ישר זווית ב־A, D היטל A על היתר BC. שני המשולשים ADB ו־CDA דומים לפי שתי זוויות מתאימות (∠ADB=∠CDA=90°, ∠ABD=∠CAD). ההתאמה נותנת AD/DC=BD/AD, ולכן AD²=BD·DC.'}
];
function relations(id,items=catalogue()){
 const cur=items.find(x=>x.id===id);
 if(!cur)return {topic:[],incoming:[],outgoing:[]};
 const related=new Set(cur.links);
 for(const x of items)if(x.links.includes(id)||x.category===cur.category)related.add(x.id);
 related.delete(id);
 return {
  topic:items.filter(x=>related.has(x.id)),
  incoming:DEPENDENCIES.filter(x=>x.to===id),
  outgoing:DEPENDENCIES.filter(x=>x.from.includes(id))
 };
}
function filterCatalogue(items,options={}){
 const search=String(options.search||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 return items.filter(x=>{
  if(options.category&&x.category!==options.category)return false;
  if(options.kind&&x.kind!==options.kind)return false;
  if(options.focus&&x.focus!==options.focus)return false;
  const hay=[x.id,x.sourceId,x.title,x.statement,x.category,x.official].join(' ').toLowerCase();
  return search.every(word=>hay.includes(word));
 });
}
const label=n=>n.id+' · '+n.title;
const badges=n=>'<span class="v26-map-pill v26-map-'+esc(n.focus)+'">'+esc(FOCUS[n.focus])+'</span> <span class="v26-map-pill">'+esc(BASE[n.base])+'</span>';
const heading=(title,sub)=>'<div class="section-title"><div><span class="kicker">מעבדת גאומטריה · V26</span><h1>'+esc(title)+'</h1><p class="muted">'+esc(sub)+'</p></div></div>';
const scopeNote=()=>'<aside class="card v26-map-notice"><strong>מקורות הסמכות: תוכנית מלאה ≠ מיקוד שנתי</strong><p>המיקוד לשאלון 35571 תשפ״ז, עמ׳ 6, מחריג מרובע חוסם מעגל וכן יחסי היקפים, תיכונים, חוצי זוויות ורדיוסי מעגלים חוסמים וחסומים בדמיון משולשים. אין להסיק מהיעדר החרגה שכל תיאור במאגר מותר לציטוט. מרובע חסום במעגל (ולא חוסם מעגל), יחס שטחים ויחס גבהים בדמיון אינם מוזכרים באותה החרגה.</p><p>התוכנית המלאה נשמרת, כולל חומר מוחרג, בחומר העשרה. התאמות היסטוריות חלקיות ורשומות שאין להן אישור אינן הופכות למאומתות על ידי הסינון.</p><ul><li><a href="'+esc(MOE+'#page=41')+'" target="_blank" rel="noopener">תוכנית 5 יח״ל, נספח 3 · עמ׳ PDF 41–44 (מודפסים 40–43)</a></li><li><a href="'+esc(MIKUD)+'" target="_blank" rel="noopener">מיקוד משרד החינוך 35571, תשפ״ז · עמ׳ 6</a></li></ul></aside>';
function mapProse(s){const H=root.GEO_ANGLE_TEXT;return H.prosePieces(s).some(p=>p.prose)?H.proseHtml(s):H.html(s);}
function detail(n){
 let provenance=n.official?'<p>סעיף רשמי במיפוי: <bdi>'+esc(n.official)+'</bdi> · <a href="'+esc(n.sourceUrl)+'" target="_blank" rel="noopener">מקור'+(n.sourcePage?' (עמ׳ PDF '+esc(n.sourcePage)+')':'')+'</a></p>':'';
 return '<div class="v26-map-detail-text">'+badges(n)+'<h2 dir="auto" tabindex="-1">'+esc(label(n))+'</h2><p>'+mapProse(n.statement)+'</p>'+(n.premise?'<p><strong>נתון:</strong> '+mapProse(n.premise)+'</p>':'')+(n.conclusion&&n.conclusion!==n.statement?'<p><strong>מסקנה:</strong> '+mapProse(n.conclusion)+'</p>':'')+(n.formula?'<div dir="ltr" class="v26-map-math">\\('+esc(root.GEO_ANGLE_TEXT.displayFormula(n.formula))+'\\)</div>':'')+'<p class="muted">'+esc(n.focusReason)+'</p>'+provenance+(n.baseNote?'<p class="muted">'+mapProse(n.baseNote)+'</p>':'')+'<a href="'+esc(n.url)+'">פתיחת '+esc(KINDS[n.kind])+(n.kind==='theorem'?'':' (בחרו '+esc(n.id)+')')+'</a></div>';
}
function mount(host,route){
 let alive=true;
 const items=catalogue(),index=new Map(items.map(x=>[x.id,x])),focusMode=route==='focus26',cats=[...new Set(items.map(x=>x.category))];
 const S=(id)=>host.querySelector('#'+id);
 const option=(value,caption)=>'<option value="'+esc(value)+'">'+esc(caption)+'</option>';
 const controls='<div class="card v26-map-controls no-print"><label for="v26map-search">חיפוש לפי שם, נושא או מזהה</label><input id="v26map-search" type="search" placeholder="לדוגמה: GEO-087, A100.5, חוצה זווית"><label for="v26map-category">קבוצת לימוד</label><select id="v26map-category">'+option('','כל הקבוצות')+cats.map(c=>option(c,c)).join('')+'</select><label for="v26map-kind">סוג</label><select id="v26map-kind">'+option('','כל הסוגים')+Object.entries(KINDS).map(([k,n])=>option(k,n)).join('')+'</select><label for="v26map-focus">מעמד במיקוד</label><select id="v26map-focus">'+option('','תוכנית מלאה ותרגול')+Object.entries(FOCUS).map(([k,n])=>option(k,n)).join('')+'</select><button id="v26map-reset" type="button" class="button secondary">נקה מסננים</button></div><p id="v26map-count" role="status" aria-live="polite"></p>';
 host.innerHTML='<section class="v26-map-root">'+heading(focusMode?'תוכנית הלימודים והמיקוד':'מפת קשרים בין משפטים',focusMode?'סינון אמיתי: תוכנית מלאה, מיקוד 35571 תשפ״ז, חומר העשרה ופריטים שאינם מאומתים.':'בחרו משפט: ראו זיקות נושא בנפרד ממסלולי נימוק מתועדים. כל המקורות נשארים נגישים.')+scopeNote()+controls+(focusMode?'<div id="v26map-focus-list"></div>':'<div class="card v26-map-choice"><label for="v26map-choice">בחרו צומת במפה</label> <select id="v26map-choice"></select></div><div id="v26map-view"></div>')+'</section>';
 let selected=items[0]?.id, filtered=items;
 function clearMath(node){try{if(node)root.MathJax?.typesetClear?.([node]);}catch{}}
 function typeset(node){if(root.MathJax?.typesetPromise&&node)root.MathJax.typesetPromise([node]).catch(()=>{});}
 function optState(){return {search:S('v26map-search').value,category:S('v26map-category').value,kind:S('v26map-kind').value,focus:S('v26map-focus').value};}
 function jump(id){
  if(!index.has(id))return;
  for(const s of ['search','category','kind','focus'])S('v26map-'+s).value='';
  selected=id;refresh();host.querySelector('.v26-map-selected h2')?.focus();
 }
 function node(n){return '<button type="button" class="v26-map-node" data-v26map-id="'+esc(n.id)+'">'+esc(label(n))+'</button>';}
 function pathCard(p){
  return '<article class="v26-map-path"><div class="v26-map-chain"><div><b>כל משפטי העזר:</b>'+p.from.map(i=>node(index.get(i))).join('')+'</div><span class="v26-map-arrow" aria-hidden="true">←</span><div><b>מסקנה:</b>'+node(index.get(p.to))+'</div></div><p><strong>נימוק ותנאים:</strong> '+mapProse(p.proof)+'</p></article>';
 }
 function redraw(){
  if(!alive)return;
  const out=S('v26map-view'); if(!out)return;clearMath(out);
  const n=index.get(selected);
  if(!n||!filtered.some(x=>x.id===n.id)){out.innerHTML='<div class="card">לא נמצאו רשומות; נסו לנקות מסננים.</div>';return;}
  const x=relations(n.id,items), topic=x.topic;
  out.innerHTML='<article class="card v26-map-selected">'+detail(n)+'</article><article class="card"><h2>מסלולי נימוק מתועדים</h2><p>חץ מציין כיוון מסקנה במסלול המסוים בלבד, עם כל משפטי העזר והתנאים הנוספים המפורטים. אין חץ הפוך אוטומטי. זו הוכחה אנליטית מתועדת, לא אישור מומחה או רשימת אקסיומות.</p>'+
   (x.incoming.length?'<h3>איך מגיעים למשפט הזה?</h3>'+x.incoming.map(pathCard).join(''):'<p class="muted">לא נרשם מסלול מסקנה עצמאי לצומת זה.</p>')+
   (x.outgoing.length?'<h3>באילו מסלולים הוא משמש?</h3>'+x.outgoing.map(pathCard).join(''):'<p class="muted">לא נרשם שימוש תלותי נוסף לצומת זה.</p>')+'</article><article class="card"><h2>זיקות נושא ותרגול <span class="v26-map-pill">'+topic.length+'</span></h2><p>אותה קבוצת לימוד או הפניה בתרגול בלבד. אין כאן טענת תלות, היסק או שקילות.</p><div class="v26-map-topics">'+(topic.length?topic.map(node).join(''):'<p>אין זיקות מזוהות לצומת זה.</p>')+'</div></article>';
  out.querySelectorAll('[data-v26map-id]').forEach(b=>b.addEventListener('click',()=>jump(b.dataset.v26mapId)));
  typeset(out);
 }
 function refresh(){
  if(!alive)return;
  filtered=filterCatalogue(items,optState());
  S('v26map-count').textContent='מוצגים '+filtered.length+' מתוך '+items.length+' פריטים; '+filtered.filter(x=>x.kind==='theorem'||x.kind==='annex').length+' משפטים ויחידות נספח.';
  if(focusMode){
   const list=S('v26map-focus-list');clearMath(list);
   // Every row retains stable ID; no generated proof or solution is exposed.
   list.innerHTML=filtered.map(x=>'<article class="card v26-map-focus-row">'+detail(x)+'</article>').join('')||'<div class="card">לא נמצאו רשומות.</div>';
   typeset(list);
  }else{
   const choose=S('v26map-choice');if(!filtered.some(x=>x.id===selected))selected=filtered[0]?.id;
   choose.innerHTML=filtered.map(x=>option(x.id,label(x))).join('');
   if(selected)choose.value=selected;choose.disabled=!filtered.length;redraw();
  }
 }
 S('v26map-search').addEventListener('input',refresh);
 for(const id of ['category','kind','focus'])S('v26map-'+id).addEventListener('change',refresh);
 S('v26map-reset').addEventListener('click',()=>{for(const s of ['search','category','kind','focus'])S('v26map-'+s).value='';refresh();});
 if(S('v26map-choice'))S('v26map-choice').addEventListener('change',e=>{selected=e.target.value;redraw();});
 if(focusMode)S('v26map-focus').value='candidate';
 refresh();
 return ()=>{alive=false;try{root.MathJax?.typesetClear?.([host]);}catch{}};
}
root.GEO_V26_MAP={mount,catalogue,focusFor,relations,filterCatalogue,DEPENDENCIES,MOE,MIKUD,FOCUS};
})(typeof window==='undefined'?globalThis:window);
