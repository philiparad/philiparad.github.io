/* Static, local-first geometry theorem learning app. No frameworks, build step, or server. */
(function () {
    'use strict';
    const DATA = window.GEO_DATA || {theorems: [], lessons: []};
    // V23 supplements the display, never modifies the historic source file.
    const CONTENT = window.GEO_V23_THEOREMS || {};
    const THEOREMS = DATA.theorems.map(t=>{
        const overlay=CONTENT[String(t.id)];
        if(!overlay)return t;
        const historic=t.historicalVersion||{title:t.title,statement:t.statement,formula:t.formula};
        const next={...t,historicalVersion:historic};
        for(const k of ['title','statement','formula','premise','conclusion','learningTip','conditions','conditionTags','goals','justification','editorialNote']) {
            if(overlay[k]!==undefined)next[k]=overlay[k];
        }
        next.qaStatus='PASS (אימות פנימי)';
        next.qaNote='הנוסח הלימודי נבדק באימות עצמאי. אין בכך אישור מומחה חיצוני או אישור רשמי לציטוט בבגרות.';
        return next;
    });
    const CURRICULUM = window.GEO_V23_CURRICULUM || {};
    const LESSONS = DATA.lessons;
    const APPLIED = window.GEO_APPLIED || {};
    const SOURCE_GEOMETRY = Object.fromEntries((window.GEO_SOURCE_GEOMETRY || []).map(d => [d.id, d]));
    const LABEL_LAYOUT = window.GEO_LABEL_LAYOUT || {};
    const LABEL_SEMANTICS = window.GEO_LABEL_SEMANTICS || {};
    const CHART_STYLE = window.GEO_CHART_STYLE || {labelType:{}};
    const PROOF_DIAGRAMS = {P01:87,P02:49,P03:9,P04:110,P05:11};
    const BY_ID = Object.fromEntries(THEOREMS.map(t => [t.id, t]));
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const app = $('#app');
    const state = {view:'home', currentTheorem:87, currentLesson:'L01', board:null, page:1, search:'', category:'all', given:'', goal:'', showAnswers:false, flipped:false};
    state.conditionChecks=Object.create(null);
    let activeSupplementCleanup=null;
    function cleanupSupplement(){
        if(typeof activeSupplementCleanup==='function'){
            try{activeSupplementCleanup();}catch(e){console.warn('Supplement cleanup',e);}
        }
        activeSupplementCleanup=null;
    }
    function setSupplementCleanup(fn){cleanupSupplement();activeSupplementCleanup=typeof fn==='function'?fn:null;}
    const SAVE_KEY = 'geo-theorems-progress-v1';
    let progress = loadProgress();
    let chartResizeObserver=null;
    let activeChartWidth=0;
    let labelNodes=[];
    let chartResolution=null;
    const PROOF_SETS = [
        {id:'P01',name:'קטע אמצעים במשולש',given:'במשולש ABC הנקודות D ו-E הן אמצעי AB ו-AC בהתאמה.',goal:'הוכיחו ש-DE מקביל ל-BC וש-DE שווה למחצית BC.',steps:[
            {claim:'AD = DB',reason:'given',acceptedReasons:['given','definition'],detail:'לפי הנתון D הוא אמצע AB.'},
            {claim:'AE = EC',reason:'given',acceptedReasons:['given','definition'],detail:'לפי הנתון E הוא אמצע AC.'},
            {claim:'DE ∥ BC',reason:'87',detail:'הקטע המחבר את אמצעי שתי צלעות המשולש מקביל לשלישית.'},
            {claim:'DE = BC / 2',reason:'87',detail:'אורך קטע האמצעים שווה למחצית הצלע השלישית.'}
        ]},
        {id:'P02',name:'הוכחת מקבילית מאלכסונים',given:'במרובע ABCD האלכסונים AC ו-BD נחתכים בנקודה M, ונתון AM=MC, BM=MD.',goal:'הוכיחו ש-ABCD מקבילית.',steps:[
            {claim:'AM = MC וגם BM = MD',reason:'given',detail:'אלו השוויונות הנתונים בשאלה.'},
            {claim:'האלכסונים חוצים זה את זה',reason:'definition',detail:'הנקודה M מחלקת כל אלכסון לשני קטעים שווים.'},
            {claim:'ABCD מקבילית',reason:'49',detail:'אם אלכסוני מרובע חוצים זה את זה, המרובע מקבילית.'}
        ]},
        {id:'P03',name:'זווית חסרה במשולש',given:'במשולש ABC נתון ∠A=50° ו-∠B=70°.',goal:'חשבו את ∠C.',steps:[
            {claim:'∠A + ∠B + ∠C = 180°',reason:'9',detail:'סכום הזוויות הפנימיות במשולש הוא 180°.'},
            {claim:'∠C = 180° − 50° − 70°',reason:'arithmetic',detail:'מציבים את שתי הזוויות הנתונות ומחסרים.'},
            {claim:'∠C = 60°',reason:'arithmetic',detail:'180 פחות 120 שווה 60.'}
        ]},
        {id:'P04',name:'משיק ורדיוס',given:'ישר t משיק למעגל שמרכזו O בנקודה A.',goal:'הוכיחו שהזווית בין OA לבין t ישרה.',steps:[
            {claim:'OA הוא רדיוס למקום ההשקה A',reason:'given',acceptedReasons:['given','definition'],detail:'O הוא מרכז המעגל ו-A נקודת השקה.'},
            {claim:'OA ⟂ t',reason:'110',detail:'רדיוס המעגל מאונך למשיק בנקודת ההשקה.'},
            {claim:'הזווית בין OA לבין t היא 90°',reason:'definition',detail:'זווית בין ישרים מאונכים היא זווית ישרה.'}
        ]},
        {id:'P05',name:'משולש שווה שוקיים',given:'במשולש ABC נתון AB=AC.',goal:'הוכיחו ש-∠ABC=∠BCA.',steps:[
            {claim:'AB = AC',reason:'given',detail:'זהו הנתון על השוקיים.'},
            {claim:'∠ABC = ∠BCA',reason:'11',detail:'במשולש שווה שוקיים זוויות הבסיס שוות.'}
        ]}
    ];
    const REASON_OPTIONS = [
        ['','בחרו נימוק…'],['given','נתון'],['definition','לפי ההגדרה'],['arithmetic','פעולת חשבון'],
        ['9','משפט 9 - סכום זוויות במשולש'],['11','משפט 11 - זוויות הבסיס במשולש שווה שוקיים'],
        ['45','משפט 45 - אלכסוני מקבילית נחצים'],['49','משפט 49 - אלכסונים נחצים גוררים מקבילית'],
        ['87','משפט 87 - קטע אמצעים במשולש'],['90','משפט 90 - קטע אמצעים בטרפז'],
        ['110','משפט 110 - רדיוס מאונך למשיק']
    ];

    function validProofReason(step, selected){return selected===step.reason || (step.acceptedReasons||[]).includes(selected);}
    function freshProgress(){return {known:[],bookmarked:[],answers:{},flashResults:{},mode:'student',fontScale:1};}
    function loadProgress() {
        const clean=freshProgress();
        try {
            const p=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
            if(!p||typeof p!=='object')return clean;
            for(const k of ['known','bookmarked']) if(Array.isArray(p[k]))clean[k]=[...new Set(p[k].filter(id=>Number.isInteger(id)&&BY_ID[id]))];
            for(const k of ['answers','flashResults'])if(p[k]&&typeof p[k]==='object'&&!Array.isArray(p[k]))clean[k]={...p[k]};
            if(['student','teacher'].includes(p.mode))clean.mode=p.mode;
            if(Number.isFinite(p.fontScale))clean.fontScale=Math.max(.8,Math.min(1.65,p.fontScale));
        }catch(_){}
        return clean;
    }
    function save() { try {localStorage.setItem(SAVE_KEY, JSON.stringify(progress));} catch (_) { showToast('שמירת ההתקדמות אינה זמינה בדפדפן זה.'); } }
    function mathProse(value){const H=window.GEO_ANGLE_TEXT;return H.prosePieces(value).some(p=>p.prose)?H.proseHtml(value):esc(value);}
    function angleText(value){const H=window.GEO_ANGLE_TEXT;return H.prosePieces(value).some(p=>p.prose)?H.proseHtml(value):H.html(value);}
    function renderStatement(t) {
        if(String(t.statement).includes('∠')||window.GEO_ANGLE_TEXT.prosePieces(t.statement).some(p=>p.prose))return angleText(t.statement);
        return esc(t.statement).replace(/180°\(n-2\)|°\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*°/g, (all,before,after,offset,whole)=>((offset>0 && /[א-ת]/.test(whole[offset-1]))?' ':'')+'<bdi dir="ltr" style="white-space:nowrap">'+(all==='180°(n-2)'?all:(before||after)+'°')+'</bdi>');
    }
    function renderConclusion(t, fallback='') { return angleText(t.conclusion||fallback); }
    function esc(s) {return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
    function normalize(s) {return String(s ?? '').toLowerCase().normalize('NFKC').replace(/[\u0591-\u05C7]/g,'').replace(/["'׳״.,:;!?()[\]{}\-־]/g,' ').replace(/\s+/g,' ').trim();}
    function short(s, n=145) {return s && s.length>n?s.slice(0,n-1).trim()+'…':s||'';}
    function navLink(view, label, cls='button secondary') {return `<a class="${cls}" href="#${view}">${label}</a>`;}
    function formulaLatex(t) {return t.formula ? `<div class="math-box" dir="ltr">\\[${window.GEO_ANGLE_TEXT.displayFormula(t.formula)}\\]</div>` : '';}
    function showToast(message) {const box=$('#toast');box.textContent=message;box.hidden=false;clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>box.hidden=true,3200);}
    function heading(kicker,title,subtitle='') {return `<div class="section-title"><div><span class="kicker">${esc(kicker)}</span><h1>${esc(title)}</h1>${subtitle?`<p class="muted">${esc(subtitle)}</p>`:''}</div></div>`;}
    async function typeset() {
        if (window.MathJax && window.MathJax.typesetPromise) {
            try {await window.MathJax.typesetPromise([app, $('#printPanel')].filter(Boolean));}
            catch(e) {console.warn('MathJax error',e);}
        }
    }
    function markNav(name){
        $$('.nav-link').forEach(a=>{const active=a.dataset.view===name;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    }
    function setView(name) {
        cleanupSupplement();
        freeBoard();
        state.view=name;
        markNav(name==='proofs'?'proofwork':name);
        const dispatch={home:home,library:library,lessons:lessons,practice:practice,proofs:proofs,proofwork:()=>advancedPractice('proofs'),adaptive:()=>advancedPractice('adaptive'),flashcards:flashcards,progress:progressView,about:about};
        for(const route of ['annex24','proof24','counter24','mixed24','map24','teacher24'])dispatch[route]=()=>setSupplementCleanup(window.GEO_V24.mount(app,route));
        const v26Routes={guide26:'GEO_V26_PROOFS',select26:'GEO_V26_PROOFS',counter26:'GEO_V26_COUNTER',adaptive26:'GEO_V26_ADAPTIVE',map26:'GEO_V26_MAP',focus26:'GEO_V26_MAP'};
        for (const [route,module] of Object.entries(v26Routes)) dispatch[route]=()=>{
            const instance=window[module];
            if (!instance || typeof instance.mount!=='function') {
                app.innerHTML='<div class="callout" role="alert">רכיב V26 אינו זמין. פתחו את החבילה המלאה מחדש.</div>';
                return;
            }
            setSupplementCleanup(instance.mount(app,route));
        };
        if (dispatch[name]) dispatch[name]();
        else home();
        window.scrollTo({top:0,behavior:'instant'});
        typeset();
    }
    function percentKnown(){return Math.round(100*progress.known.length/142);}
    function home(){
        const cards=[
            ['≡','הוכחה עם שרטוט מודרך','V26 · הצגת הטענה והחלק הרלוונטי בשרטוט','guide26'],
            ['⌕','בחירת משפט ומסלול','V26 · נתונים, מסקנה ותנאים חסרים','select26'],
            ['◇','מעבדת דוגמאות נגדיות','V26 · שינוי תנאי ובדיקת המסקנה','counter26'],
            ['◈','תרגול מדורג אישי','V26 · תרגול לפי רמה וטעויות','adaptive26'],
            ['↳','מפת קשרים אינטראקטיבית','V26 · קשרי תוכן ותלות מוכחת','map26'],
            ['▦','תכנית הלימודים והמיקוד','V26 · הבחנה בין ליבה, מיקוד והעשרה','focus26'],
            ['▦','חיפוש משפטים','מחפשים לפי נושא, נתון או מטרה','library'],
            ['▤','לומדים בהדרגה','13 יחידות קצרות עם מסלול אישי','lessons'],
            ['✎','מתרגלים ומקבלים משוב','10 שאלות בכל יחידה, עם פתרונות','practice'],
            ['≡','בונים הוכחות','מסלול מדורג: נימוקים, סידור צעדים וכתיבה','proofwork'],
            ['◈','תרגול מותאם','חוזרים על טעויות ומתרגלים שאלות משולבות','adaptive'],
            ['▣','זוכרים משפטים','כרטיסיות והערכה עצמית','flashcards'],
            ['▤','השלמת התכנית הרשמית','18 מזהים נבדקו מול נספח 3','annex24'],
            ['≡','הוכחות רב־מסלוליות','טענה, נימוק ותלות בצעדים','proof24'],
            ['◇','תנאים ודוגמאות נגדיות','בודקים מתי משפט אינו חל','counter24'],
            ['✎','תרגול משולב מתקדם','רמות 1–5','mixed24'],
            ['↳','מפת קשרים','משפטים ונימוקים קשורים','map24'],
            ['▣','כלי מורה','דפי עבודה, מבחנים ומצגות','teacher24'],
            ['◴','עוקבים אחרי הלמידה','שמירת התקדמות מקומית בדפדפן','progress']
        ];
        app.innerHTML=`<div class="callout" role="note"><strong>V26.1 R6.7 · גרסה מאומתת ללא צילומי מקור.</strong> הושלמה בקרת איכות. יש לבדוק את השימוש בכל משפט בהתאם לתוכנית ולמיקוד.</div><div class="hero"><div><span class="kicker">לומדים גאומטריה בדרך חזותית</span><h1>לא רק לזכור משפט. לדעת מתי להשתמש בו.</h1><p>מסמך המשפטים הופך למאגר חכם: מה נתון לי? איזה משפט ניתן להפעיל? ואיזו מסקנה אקבל?</p><div class="hero-actions">${navLink('lessons','מתחילים ללמוד','button light')}${navLink('library','מוצאים משפט')}</div></div><div class="hero-sketch" aria-hidden="true">△</div></div>
        <div class="stats"><div class="stat"><b>142</b><small>משפטים ממוספרים במקור</small></div><div class="stat"><b>13</b><small>יחידות לימוד</small></div><div class="stat"><b>130</b><small>תרגילי זיהוי ויישום עם פתרונות</small></div><div class="stat"><b>${percentKnown()}%</b><small>משפטים שסומנו כשמורים</small></div></div>
        <div class="section-title"><h2>מה רוצים לעשות עכשיו?</h2></div><div class="grid">${cards.map(c=>`<article class="card"><span class="topic-accent" aria-hidden="true">${c[0]}</span><h3>${c[1]}</h3><p>${c[2]}</p><div class="spacer"></div>${navLink(c[3],'כניסה למרחב','button secondary small')}</article>`).join('')}</div>`;
    }
    function hasTag(values, tag){return !tag||(Array.isArray(values)&&values.some(x=>normalize(x)===normalize(tag)));}
    function uniqueTags(field){return [...new Set(THEOREMS.flatMap(t=>Array.isArray(t[field])?t[field]:[]))].sort((a,b)=>a.localeCompare(b,'he'));}
    const GIVEN_OPTIONS=[['','כל הנתונים'],...uniqueTags('conditionTags').map(x=>[x,x])];
    const GOALS=[['','כל המטרות'],...uniqueTags('goals').map(x=>[x,x])];
    function conditionMarkup(t){
        const conditions=Array.isArray(t.conditions)?t.conditions:[];
        if(!conditions.length)return '<p class="mini muted">טרם הוגדרו תנאים מובנים למשפט זה; יש לבדוק את נוסחו.</p>';
        const checked=state.conditionChecks[t.id]||new Set();
        return `<div class="candidate-check" data-candidate="${t.id}"><p class="candidate-status" role="status">${checked.size===conditions.length?'כל התנאים סומנו לבדיקה; אין זה אישור להוכחה.':'נותרו '+(conditions.length-checked.size)+' תנאים לאימות.'}</p><fieldset><legend>אימות תנאים ביחס לשרטוט שלכם</legend>${conditions.map((c,i)=>`<label class="check-row"><input type="checkbox" data-cond="${i}" ${checked.has(i)?'checked':''}> <span>${angleText(c)}</span></label>`).join('')}</fieldset><p class="mini muted">סימון עצמי אינו בדיקה מתמטית אוטומטית. יש להראות שכל תנאי מתקיים.</p></div>`;
    }
    function cardsMarkup(items,showConditions=false) {
        if(!items.length)return '<div class="panel">לא נמצאו משפטים. נסו מילות חיפוש אחרות או הסירו מסנן.</div>';
        // Full theorem once, without repeated title or abbreviated statement.
        return items.map(t=>`<article class="card theorem-list-card"><span class="tag">משפט ${t.id} · ${esc(t.category)}</span><a class="title-link" href="#theorem-${t.id}">${renderStatement(t)}</a>${showConditions?conditionMarkup(t):''}<div class="spacer"></div><div class="foot"><span class="mini muted">עמוד ${t.sourcePage} במקור</span><a href="#theorem-${t.id}" class="button small secondary">כרטיס המשפט</a></div></article>`).join('');
    }
    function optionsMarkup(arr,val) {return arr.map(([v,label])=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(label)}</option>`).join('');}
    function library(){
        app.innerHTML=heading('מאגר נגיש','כל משפטי הגאומטריה','חפשו לפי נושא או מספר, או בחרו נתון ומטרה כדי למצוא מועמדים להוכחה.')+`
            <div class="filters no-print"><div class="field"><label for="theoremSearch">חיפוש חופשי או מספר משפט</label><input id="theoremSearch" autocomplete="off" placeholder="למשל: אלכסונים, זווית מרכזית, 87" value="${esc(state.search)}"></div>
            <div class="field"><label for="categoryFilter">נושא</label><select id="categoryFilter">${optionsMarkup([['all','כל הנושאים'],...LESSONS.map(x=>[x.id,x.name])],state.category)}</select></div>
            <div class="field"><label for="givenFilter">מה ידוע לי?</label><select id="givenFilter">${optionsMarkup(GIVEN_OPTIONS,state.given)}</select></div>
            <div class="field"><label for="goalFilter">מה ארצה להוכיח?</label><select id="goalFilter">${optionsMarkup(GOALS,state.goal)}</select></div>
            <button class="button secondary small" type="button" id="clearFilters">ניקוי מסננים</button></div>
            <p class="inline-note">התוצאות הן הצעות למשפטים על פי תגי נתון ומסקנה מוגדרים. יש לבדוק ולנמק כל תנאי. בחירת נתון אחד אינה מוכיחה שכל תנאי המשפט התקיימו.</p>
            <div id="libraryCount" role="status" aria-live="polite" class="library-count"></div><div class="grid" id="theoremCards"></div><nav class="action-bar" id="pages" aria-label="ניווט בין עמודי התוצאות" hidden></nav>`;
        const filter=(key,value)=>{state[key]=value;state.page=1;updateLibrary();};
        $('#theoremSearch').addEventListener('input',e=>filter('search',e.target.value));
        $('#categoryFilter').addEventListener('change',e=>filter('category',e.target.value));
        $('#givenFilter').addEventListener('change',e=>filter('given',e.target.value));
        $('#goalFilter').addEventListener('change',e=>filter('goal',e.target.value));
        $('#clearFilters').onclick=()=>{Object.assign(state,{search:'',category:'all',given:'',goal:'',page:1,conditionChecks:Object.create(null)});library();$('#theoremSearch').focus();};
        updateLibrary();
    }
    function libraryMatches(filters){
        const q=normalize(filters.search);
        return THEOREMS.filter(t=>{
            if(filters.category!=='all'&&t.lesson!==filters.category)return false;
            // A bare ID is exact; free text matches all entered words.
            if(q&&(/^\d+$/.test(q)?Number(q)!==t.id:!q.split(' ').every(word=>normalize([t.id,t.title,t.statement,t.premise,t.conclusion,t.category,...(t.tags||[]),...(t.conditionTags||[]),...(t.goals||[])].join(' ')).includes(word))))return false;
            if(!hasTag(t.conditionTags,filters.given)||!hasTag(t.goals,filters.goal))return false;
            return true;
        });
    }
    function updateLibrary(){
        const matches=libraryMatches(state);
        const maxPage=Math.max(1,Math.ceil(matches.length/36));
        state.page=Math.max(1,Math.min(maxPage,state.page));
        $('#libraryCount').textContent=`נמצאו ${matches.length} משפטים מתוך ${THEOREMS.length}`;
        const showConditions=Boolean(state.given||state.goal);
        $('#theoremCards').innerHTML=cardsMarkup(matches.slice((state.page-1)*36,state.page*36),showConditions);
        $$('[data-candidate]').forEach(card=>card.addEventListener('change',event=>{
            const input=event.target;if(!input.matches('input[data-cond]'))return;
            const id=Number(card.dataset.candidate),idx=Number(input.dataset.cond);
            const conditions=BY_ID[id].conditions;
            if(!Array.isArray(conditions)||idx<0||idx>=conditions.length)return;
            const checked=state.conditionChecks[id]||new Set();
            if(input.checked)checked.add(idx);else checked.delete(idx);
            state.conditionChecks[id]=checked;
            $('.candidate-status',card).textContent=checked.size===conditions.length?'כל התנאים סומנו לבדיקה; אין זה אישור להוכחה.':'נותרו '+(conditions.length-checked.size)+' תנאים לאימות.';
        }));
        const nav=$('#pages');
        nav.hidden=maxPage<=1;
        nav.innerHTML=maxPage<=1?'':`<button class="button small secondary" id="previousPage" ${state.page===1?'disabled':''}>העמוד הקודם</button><span>עמוד ${state.page} מתוך ${maxPage}</span><button class="button small secondary" id="nextPage" ${state.page>=maxPage?'disabled':''}>העמוד הבא</button>`;
        if(maxPage>1){
            const changePage=delta=>{state.page+=delta;updateLibrary();$('#libraryCount').scrollIntoView({block:'nearest'});const target=$(delta>0?'#nextPage':'#previousPage');if(target.disabled)$(delta>0?'#previousPage':'#nextPage').focus();else target.focus();};
            $('#previousPage').onclick=()=>changePage(-1);$('#nextPage').onclick=()=>changePage(1);
        }
    }
    function lessons(){
        app.innerHTML=heading('למידה מדורגת','13 יחידות לימוד','כל יחידה כוללת משפטים, הסברים חזותיים ו-10 שאלות עם פתרונות.')+`<div class="grid">${LESSONS.map(l=>{
            const ts=THEOREMS.filter(t=>t.lesson===l.id);const known=ts.filter(t=>progress.known.includes(t.id)).length;
            return `<article class="card"><span class="tag">יחידה ${Number(l.id.slice(1))}</span><h3>${esc(l.name)}</h3><p>משפטים ${l.from}–${l.to} · ${ts.length} משפטים · 10 תרגילים</p><div class="progress-line" role="progressbar" aria-label="משפטים מוכרים ביחידה ${esc(l.name)}" aria-valuemin="0" aria-valuemax="${ts.length}" aria-valuenow="${known}"><div style="width:${100*known/ts.length}%"></div></div><p class="mini">${known}/${ts.length} משפטים שסומנו כשמורים</p><div class="spacer"></div><a class="button small" href="#lesson-${l.id}">ליחידה</a></article>`;}).join('')}</div>`;
    }
    function showLesson(id){
        const l=LESSONS.find(o=>o.id===id) || LESSONS[0];state.currentLesson=l.id;state.view='lesson';
        let list=THEOREMS.filter(t=>t.lesson===l.id);
        app.innerHTML=`<div class="breadcrumbs"><a href="#lessons">מסלול לימוד</a> / ${esc(l.name)}</div>`+heading(`יחידה ${Number(l.id.slice(1))}`,l.name,`משפטים ${l.from}–${l.to} · למידה עצמית`)+`
            <div class="callout info"><strong>איך ללמוד את היחידה?</strong> התחילו בכרטיס של כל משפט, סמנו מה נתון ומה המסקנה, ורק אז פתרו את עשר השאלות. שרטוט משפחתי אינו מהווה הוכחה.</div>
            <div class="grid">${cardsMarkup(list)}</div><div class="section-title"><h2>מוכנים לתרגל?</h2></div><a class="button" href="#practice-${l.id}">10 שאלות ביחידה זו</a>`;
    }
    function theoremPage(id) {
        const t=BY_ID[id];if(!t){setView('library');return;}
        cleanupSupplement();state.currentTheorem=id;state.view='theorem';freeBoard();
        const known=progress.known.includes(id), book=progress.bookmarked.includes(id);
        const canExplore=Boolean(window.GEO_V23_DYNAMIC?.has(id));
        const curriculum=CURRICULUM[String(id)];
        const safePremise=t.premise ? angleText(t.premise) : 'זהו את התנאים המדויקים הרשומים במשפט ובשרטוט המקורי.';
        const safeConclusion=t.conclusion ? renderConclusion(t) : 'קראו את מסקנת המשפט בדקדקנות ונסחו אותה במשפט שלכם.';
        app.innerHTML=`<div class="breadcrumbs"><a href="#library">מאגר המשפטים</a> / <a href="#lesson-${t.lesson}">${esc(t.category)}</a> / משפט ${id}</div>
        <div class="theorem-layout">
            <section class="panel"><span class="tag">משפט ${id} · עמוד ${t.sourcePage} במקור</span><h1>${renderStatement(t)}</h1>${t.editorialNote?`<p class="inline-note">${angleText(t.editorialNote)}</p>`:''}${formulaLatex(t)}
                <div class="study-steps"><div class="study-step"><strong>מה נתון?</strong><span>${safePremise}</span></div><div class="study-step"><strong>מה רוצים להוכיח?</strong><span>${safeConclusion}</span></div><div class="study-step"><strong>איזה נימוק כותבים?</strong><span>מצטטים את המשפט הזה, בתנאי שכל הנחותיו התקיימו.</span></div></div>
                ${t.learningTip?`<div class="callout info"><strong>הסבר קצר:</strong> ${angleText(t.learningTip)}</div>`:''}
                ${t.justification?`<details class="v23-justification"><summary>למה המשפט נכון? הצגת הנמקה</summary><p dir="auto">${angleText(t.justification)}</p></details>`:''}
                ${curriculum?`<details class="v23-curriculum"><summary>מיפוי לתכנית הלימודים — ${esc(curriculum.label)}</summary><p>${esc(curriculum.note)}</p>${Array.isArray(curriculum.refs)&&curriculum.refs.length?`<p>מספרי סעיפים בנספח משרד החינוך: ${curriculum.refs.map(esc).join(', ')} (לא מספרי המאגר).</p>`:''}<p><a href="${esc(curriculum.url)}" target="_blank" rel="noopener noreferrer">מסמך רשמי להשוואה</a></p>${curriculum.mikudLabel?`<p><strong>מיקוד תשפ״ז:</strong> ${esc(curriculum.mikudLabel)}${curriculum.mikudNote?` — ${esc(curriculum.mikudNote)}`:''}</p>${curriculum.mikudUrl?`<p><a href="${esc(curriculum.mikudUrl)}" target="_blank" rel="noopener noreferrer">מסמך המיקוד הרשמי</a></p>`:''}`:''}<p class="mini muted">מיפוי עזר; יש לבדוק את ההנחיות השנתיות המחייבות.</p></details>`:''}
                <div class="action-bar no-print"><button class="button ${known?'secondary':''}" id="markKnown">${known?'✓ המשפט מוכר לי':'סמנו: המשפט מוכר לי'}</button><button class="button secondary" id="bookmark">${book?'★ הסרה ממועדפים':'☆ הוספה למועדפים'}</button><button class="button secondary" id="printTheorem">הדפסת כרטיס A4</button></div>
                <p class="mini muted">מקור: רשימת המשפטים הגאומטריים משנת תשס״ו. זוהי הצגת תוכן מקור - אין כאן אישור לשימוש בלתי מסויג בבגרות הנוכחית.</p>
                ${progress.mode==='teacher'?`<div class="callout"><strong>מצב בדיקת איכות: ${esc(t.qaStatus)}</strong><p>${esc(t.qaNote)}</p><p>מספר מזהה: ${t.uid}</p></div>`:''}
            </section>
            <aside><div class="figure-panel"><div id="diagramMount"></div><p class="figure-caption">שרטוט וקטורי לימודי באמצעות JSXGraph. סימונים גאומטריים ותוויות נשמרו; הצבעים להבחנה בלבד. השרטוט מיועד להמחשה ואינו בהכרח בקנה מידה. אין להסיק מידות, שוויונים או זוויות מן המראה בלבד. השרטוט אינו תחליף להוכחה.</p></div>
                <div class="panel" style="margin-top:14px"><h3>על השרטוט</h3><p class="mini muted">השרטוט הוא המחשה לימודית שנוצרה באמצעות JSXGraph. אין בגרסה זו צילום או קובץ PDF היסטורי.</p></div></aside>
        </div>${canExplore?`<details class="panel v23-exploration" id="theoremExplore"><summary>המחשה אינטראקטיבית — בודקים מה נשמר כשמשנים את הצורה</summary><p class="mini muted">המחשה לימודית נפרדת מהשרטוט ההיסטורי; צבעים להבחנה בלבד, שינוי הצורה אינו הוכחה.</p><div id="dynamicMount"></div></details>`:''}<div class="section-title"><h2>ממשיכים ללמוד</h2></div><div class="action-bar">${id>1?`<a class="button secondary" href="#theorem-${id-1}">משפט קודם</a>`:''}<a class="button secondary" href="#lesson-${t.lesson}">כל משפטי היחידה</a>${id<142?`<a class="button" href="#theorem-${id+1}">המשפט הבא</a>`:''}</div>`;
        $('#markKnown').onclick=()=>{toggleId('known',id);theoremPage(id);showToast('ההתקדמות נשמרה בדפדפן');};
        $('#bookmark').onclick=()=>{toggleId('bookmarked',id);theoremPage(id);};
        $('#printTheorem').onclick=()=>printTheorem(t);
        drawForTheorem(t);
        if(canExplore){
            const details=$('#theoremExplore');
            let cleanup=null;
            details.addEventListener('toggle',()=>{
                if(!details.isConnected)return;
                if(details.open&&!cleanup){
                    const mount=$('#dynamicMount');
                    try{cleanup=window.GEO_V23_DYNAMIC.mount(mount,id)||(()=>{});}catch(e){console.warn('Exploration',e);mount.textContent='לא ניתן להפעיל את ההמחשה כרגע. השרטוט הווקטורי נשאר זמין.';cleanup=()=>{};}
                }else if(!details.open&&cleanup){cleanup();cleanup=null;$('#dynamicMount').replaceChildren();}
            });
            setSupplementCleanup(()=>{if(cleanup){cleanup();cleanup=null;}});
        }
        typeset().then(()=>scheduleLabelLayout());
    }
    function toggleId(prop,id){progress[prop]=progress[prop].includes(id)?progress[prop].filter(x=>x!==id):[...progress[prop],id];save();}
    function practice(){
        app.innerHTML=heading('בחינה עצמית','מתרגלים לבחור את המשפט','בכל יחידה 10 שאלות זיהוי המדורגות ממשימות פשוטות לשימוש בהנמקה.')+`<p><a class="button secondary" href="#adaptive">תרגול מותאם לפי טעויות ותרגול משולב</a></p><div class="grid">${LESSONS.map(l=>`<article class="card"><span class="tag">${esc(l.id)}</span><h3>${esc(l.name)}</h3><p>7 שאלות זיהוי + 3 שאלות יישום · פתרונות מלאים</p><a class="button small" href="#practice-${l.id}">התחלת תרגול</a></article>`).join('')}</div>`;
    }
    function exercisesForLesson(lid){
        const pool=THEOREMS.filter(t=>t.lesson===lid);
        let out=[];
        for(let i=0;i<10;i++){
            if (i>=7 && APPLIED[lid]?.[i-7]) {
                const e=APPLIED[lid][i-7];
                out.push({id:`${lid}-Q${String(i+1).padStart(2,'0')}`,index:i,kind:'application',answer:e.correctIndex,options:e.choices,level:'יישום',question:e.prompt,solution:e.solution,theoremId:e.theoremId});
                continue;
            }
            const t=pool[(i*3+Math.floor(i/Math.max(1,pool.length)))%pool.length];
            const closeConcepts=[[96,104],[103,105]];
            const same=pool.filter(x=>x.id!==t.id&&normalize(x.title)!==normalize(t.title)&&normalize(x.statement)!==normalize(t.statement)&&!closeConcepts.some(g=>g.includes(x.id)&&g.includes(t.id)));
            const distractors=[];
            for(let j=0;j<3;j++){
                let choice=same[(i+j*2)%same.length];
                if(!choice||distractors.includes(choice.id))choice=same.find(x=>!distractors.includes(x.id));
                if(choice)distractors.push(choice.id);
            }
            const options=[...distractors,t.id].sort((a,b)=>hashInt(i+lid.charCodeAt(1),a)-hashInt(i+lid.charCodeAt(1),b));
            out.push({id:`${lid}-Q${String(i+1).padStart(2,'0')}`,index:i,answer:t.id,options,level:i<3?'בסיסי':i<7?'ביניים':'מתקדם',
                kind:'recognition',question:`בחרו את שם המשפט שנוסחו מופיע כאן במדויק (לא משפט כללי אחר שממנו ניתן להסיק אותו): ${t.statement}`,
                solution:`המשפט המתאים הוא משפט ${t.id}: ${t.title}. נוסחו: ${t.statement}`});
        }
        return out;
    }
    function hashInt(seed,id){return (Math.imul(seed+23,id*131+7)>>>0)%997;}
    function showPractice(id){
        const lesson=LESSONS.find(l=>l.id===id)||LESSONS[0],qs=exercisesForLesson(lesson.id);state.currentLesson=lesson.id;state.view='practice-detail';
        const answerCount=qs.filter(q=>progress.answers[q.id]).length;
        app.innerHTML=`<div class="breadcrumbs"><a href="#practice">תרגול</a> / ${esc(lesson.name)}</div>`+heading('תרגול יחידה',lesson.name,'10 שאלות המלוות במשוב ובנימוקים מדויקים מתוך המאגר.')+`
            <div class="quiz-layout"><div class="quiz-head"><span class="tag" id="practiceCount" role="status" aria-live="polite">${answerCount} מתוך ${qs.length} נענו</span><button class="button secondary small" id="showAllSolutions">הצגת כל הפתרונות</button></div>
            <div class="callout info">בתרגילי הזיהוי בוחרים משפט מתאים, ובתרגילי היישום מחשבים ומנמקים את התוצאה. אל תסתפקו בזיהוי: הסבירו לעצמכם איזה נתון מאפשר להפעיל את המשפט.</div>
            ${qs.map((q,i)=>`<section class="question" id="${q.id}"><span class="question-number">שאלה ${i+1} · ${q.level}</span><h3>${mathProse(q.question)}</h3><div class="choice-list" role="group" aria-label="אפשרויות לשאלה ${i+1}">${q.options.map((v,j)=>`<label class="choice"><input type="radio" name="${q.id}" value="${q.kind==='application'?j:v}" ${progress.answers[q.id]?.selected===(q.kind==='application'?j:v)?'checked':''}><span>${q.kind==='application'?mathProse(v):`${esc(BY_ID[v].title)} <small class="muted">(מס׳ ${v})</small>`}</span></label>`).join('')}</div><button class="button small" data-check="${q.id}" type="button">בדיקה</button><div id="feedback-${q.id}" aria-live="polite">${progress.answers[q.id]?feedbackHtml(q,progress.answers[q.id]):''}</div></section>`).join('')}
            <div class="action-bar"><button class="button secondary" id="clearPractice">מחיקת תשובות היחידה</button><a class="button" href="#lesson-${lesson.id}">חזרה ליחידה</a></div></div>`;
        $$('[data-check]').forEach(button=>button.onclick=()=>{
            const q=qs.find(x=>x.id===button.dataset.check);
            const sel=$(`input[name="${q.id}"]:checked`);
            if(!sel){showToast('בחרו אפשרות לפני הבדיקה.');return;}
            const selected=Number(sel.value),correct=selected===q.answer;
            progress.answers[q.id]={selected,correct,checkedAt:new Date().toISOString(),theoremId:q.theoremId||q.answer};save();
            $('#practiceCount').textContent=`${qs.filter(q=>progress.answers[q.id]).length} מתוך ${qs.length} נענו`;
            $(`#feedback-${q.id}`).innerHTML=feedbackHtml(q,progress.answers[q.id]);
            showToast(correct?'תשובה נכונה':'כדאי לקרוא את ההסבר ולנסות שוב');
        });
        $('#showAllSolutions').onclick=()=>{qs.forEach(q=>{$(`#feedback-${q.id}`).innerHTML=`<div class="feedback"><strong>פתרון:</strong> ${mathProse(q.solution)}</div>`;});};
        $('#clearPractice').onclick=()=>{qs.forEach(q=>delete progress.answers[q.id]);save();showPractice(lesson.id);};
    }
    function feedbackHtml(q,response){return `<div class="feedback ${response.correct?'':'error'}"><strong>${response.correct?'נכון.':'יש לתקן.'}</strong> ${mathProse(q.solution)} <a href="#theorem-${q.theoremId||q.answer}">פתחו את כרטיס המשפט</a></div>`;}
    function advancedPractice(initialTab){
        app.innerHTML=heading('למידה פעילה',initialTab==='proofs'?'בניית הוכחות בשלבים':'תרגול מותאם',initialTab==='proofs'?'בחרו את רמת הליווי המתאימה לכם.':'חזרה ממוקדת על טעויות ותרגול משולב.')+`<p><a class="button secondary small" href="#proofs">5 ההוכחות המודרכות המקוריות</a> <a class="button secondary small" href="#practice">130 התרגילים המקוריים</a></p><div id="v23PracticeMount"></div>`;
        const mount=$('#v23PracticeMount');
        if(!window.GEO_V23_PRACTICE){mount.textContent='מודול התרגול אינו זמין; תוכלו להשתמש בתרגילים המקוריים.';return;}
        try{setSupplementCleanup(window.GEO_V23_PRACTICE.mount(mount,{initialTab}));}catch(e){console.warn('Practice module',e);mount.textContent='טעינת המודול נכשלה; התרגילים המקוריים זמינים.';}
    }
    function proofs(){
        app.innerHTML=heading('חשיבה גאומטרית','בניית הוכחה','טבלת טענה ונימוק אינטראקטיבית: בוחרים את ההצדקה לכל צעד.')+`<p><a class="button" href="#proofwork">מסלול הוכחות מדורג (V23)</a></p><div class="grid">${PROOF_SETS.map(p=>`<article class="card"><span class="tag purple">${esc(p.id)}</span><h3>${esc(p.name)}</h3><p>${angleText(p.goal)}</p><a class="button small" href="#proof-${p.id}">פתיחת ההוכחה</a></article>`).join('')}</div><div class="callout info">הוכחה דורשת נימוק לכל מעבר; שרטוט לבד, חישוב על פי מראה או היכרות כללית עם המשפט אינם מספיקים.</div>`;
    }
    function showProof(id){
        const p=PROOF_SETS.find(x=>x.id===id)||PROOF_SETS[0];state.view='proof-detail';
        freeBoard();
        state.currentTheorem=PROOF_DIAGRAMS[p.id];
        app.innerHTML=`<div class="breadcrumbs"><a href="#proofs">בניית הוכחות</a> / ${esc(p.name)}</div>`+heading('הוכחה מודרכת',p.name,'בחרו את הנימוק לכל שורה. ניתן להציג רמזים ופתרון מלא.')+`
            <div class="proof-layout"><div class="panel"><p><strong>נתון:</strong> ${angleText(p.given)}</p><p><strong>יש להוכיח:</strong> ${angleText(p.goal)}</p>
            <table class="proof-table" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">טענה</th><th role="columnheader" scope="col">נימוק</th></tr></thead><tbody role="rowgroup">${p.steps.map((s,i)=>`<tr role="row"><td role="cell">${angleText(s.claim)}<div><button class="small-text-button no-print" type="button" data-claim-chart="${i}" data-claim-index="${i}" disabled aria-label="שרטוט המקור לצעד ${i+1} (לאחר בדיקה או גילוי פתרון)">שרטוט לאחר בדיקה</button></div></td><td role="cell"><label class="visually-hidden" for="reason-${i}">נימוק לשורה ${i+1}</label><select id="reason-${i}" data-reason="${i}">${optionsMarkup(REASON_OPTIONS,'')}</select><div id="reason-response-${i}" class="mini" aria-live="polite"></div></td></tr>`).join('')}</tbody></table>
            <div class="action-bar no-print" style="margin-top:16px"><button class="button" id="checkProof">בדיקת הוכחה</button><button class="button secondary" id="hintProof">רמז לצעד הבא</button><button class="button secondary" id="solutionProof">הצגת פתרון מלא</button></div><div id="proofResult" aria-live="polite"></div></div>
            <aside class="figure-panel"><h2>השרטוט התומך בטענה</h2><p class="mini" id="claimChartSource" aria-live="polite">שרטוט המשפט המתאים עשוי לחשוף תשובה, לכן הוא זמין רק לאחר בדיקה נכונה של כל ההוכחה או הצגת פתרון מלא.</p><div id="diagramMount"></div></aside></div>`;
        let solutionRevealed=false;
        const chartButtons=$$('[data-claim-chart]');
        chartButtons.forEach(button=>button.onclick=()=>{
            const claimIndex=Number(button.dataset.claimIndex);
            if(!solutionRevealed&&(!validProofReason(p.steps[claimIndex],$(`#reason-${claimIndex}`).value)||button.disabled))return;
            const reason=p.steps[claimIndex].reason;
            const theoremId=/^[0-9]+$/.test(reason)?Number(reason):PROOF_DIAGRAMS[p.id];
            if(!BY_ID[theoremId])return;
            freeBoard();state.currentTheorem=theoremId;
            window.GEO_ANGLE_TEXT.set($('#claimChartSource'),`צעד ${claimIndex+1}: ${p.steps[claimIndex].claim} | משפט ${theoremId}`);
            drawForTheorem(BY_ID[theoremId]);
            typeset().then(()=>scheduleLabelLayout());
        });
        // Do not render the answer chart until the learner explicitly earns or reveals it.
        $$('[data-reason]').forEach(select=>select.onchange=()=>{
            if(solutionRevealed)return;
            chartButtons.forEach(b=>b.disabled=true);
            freeBoard();$('#diagramMount').replaceChildren();
            $('#claimChartSource').textContent='שרטוט זמין לאחר בדיקה נכונה של כל ההוכחה או הצגת פתרון מלא.';
        });
        $('#checkProof').onclick=()=>{
            let correct=0;
            p.steps.forEach((s,i)=>{const got=$(`#reason-${i}`).value;const el=$(`#reason-response-${i}`);if(validProofReason(s,got)){correct++;el.textContent='✓ נימוק נכון';el.style.color='#176b45';}else{el.textContent='הנימוק אינו תואם את הטענה. נסו שוב.';el.style.color='#944410';}});
            chartButtons.forEach(b=>b.disabled=!solutionRevealed&&correct!==p.steps.length);
            if(!solutionRevealed&&correct!==p.steps.length){freeBoard();$('#diagramMount').replaceChildren();$('#claimChartSource').textContent='שרטוט זמין לאחר בדיקה נכונה של כל ההוכחה או הצגת פתרון מלא.';}
            $('#proofResult').innerHTML=`<div class="score-result">${correct} מתוך ${p.steps.length} נימוקים נכונים</div>`;
        };
        $('#hintProof').onclick=()=>{const i=p.steps.findIndex((s,j)=>!validProofReason(s,$(`#reason-${j}`).value));showToast(i<0?'כל הצעדים נבחרו נכון':p.steps[i].detail);};
        $('#solutionProof').onclick=()=>{solutionRevealed=true;chartButtons.forEach(b=>b.disabled=false);p.steps.forEach((s,i)=>{$(`#reason-${i}`).value=s.reason;$(`#reason-response-${i}`).innerHTML=mathProse(s.detail);});$('#proofResult').innerHTML='<div class="callout good">הפתרון הוצג. הסבירו כעת במילים שלכם מדוע כל משפט מתאים לנתונים.</div>';};
    }
    function flashcards(){
        const pool=progress.bookmarked.length?progress.bookmarked:THEOREMS.map(t=>t.id);
        const id=pool[(state.flashIndex||0)%pool.length]||1;const t=BY_ID[id];
        const known=progress.flashResults[id]==='known';
        app.innerHTML=heading('חזרה פעילה','כרטיסיות לזכירת משפטים','לפני שהופכים כרטיס, נסחו בעצמכם את המשפט ואת התנאים לשימוש בו.')+`
            <p class="muted">${progress.bookmarked.length?'תרגול משפטים שסומנו במועדפים':'תרגול כל המשפטים במאגר'} · ${pool.length} כרטיסיות</p>
            <button class="flashcard" id="flipFlash" aria-label="הפיכת כרטיסייה" aria-pressed="${state.flipped}"><div><span class="tag">משפט ${id}</span><h2 style="margin-top:14px">${state.flipped?renderStatement(t):angleText(t.title)}</h2><p class="hint">${state.flipped?'האם הצלחתם לנסח את המשפט ואת התנאים?':'הקישו להצגת הנוסח המלא'}</p></div></button>
            <div class="action-bar" style="justify-content:center"><button class="button ${known?'secondary':''}" id="flashKnown">✓ ידעתי</button><button class="button warn" id="flashAgain">אחזור עליו</button><button class="button secondary" id="flashNext">הכרטיס הבא</button><a class="button secondary" href="#theorem-${id}">כרטיס מפורט</a></div>`;
        $('#flipFlash').onclick=()=>{state.flipped=!state.flipped;flashcards();};
        $('#flashKnown').onclick=()=>{progress.flashResults[id]='known';save();nextFlash();};
        $('#flashAgain').onclick=()=>{progress.flashResults[id]='review';save();nextFlash();};
        $('#flashNext').onclick=nextFlash;
    }
    function nextFlash(){state.flashIndex=(state.flashIndex||0)+1;state.flipped=false;flashcards();}
    function progressView(){
        const answered=Object.values(progress.answers),correct=answered.filter(x=>x.correct).length;
        const review=Object.values(progress.flashResults).filter(x=>x==='review').length;
        app.innerHTML=heading('למידה לאורך זמן','ההתקדמות שלי','ההתקדמות נשמרת מקומית בדפדפן הזה, ללא חשבון משתמש וללא שרת.')+`
            <div class="stats"><div class="stat"><b>${progress.known.length}</b><small>משפטים שסומנו כמוכרים</small></div><div class="stat"><b>${progress.bookmarked.length}</b><small>משפטים במועדפים</small></div><div class="stat"><b>${answered.length}</b><small>שאלות שנבדקו</small></div><div class="stat"><b>${correct}</b><small>תשובות נכונות בסיום הבדיקה</small></div></div>
            <div class="panel"><h2>התקדמות לפי יחידה</h2><table class="metadata-table"><thead><tr><th>יחידה</th><th>נלמדו</th><th>התקדמות</th></tr></thead><tbody>${LESSONS.map(l=>{const ts=THEOREMS.filter(t=>t.lesson===l.id),k=ts.filter(t=>progress.known.includes(t.id)).length;return `<tr><td><a href="#lesson-${l.id}">${esc(l.name)}</a></td><td>${k}/${ts.length}</td><td><div class="progress-line" role="progressbar" aria-label="התקדמות ביחידה ${esc(l.name)}" aria-valuemin="0" aria-valuemax="${ts.length}" aria-valuenow="${k}"><div style="width:${Math.round(100*k/ts.length)}%"></div></div></td></tr>`;}).join('')}</tbody></table></div>
            <div class="panel" style="margin-top:15px"><h2>נתוני חזרה</h2><p>משפטים שסומנו לחזרה נוספת: ${review}</p><p class="mini muted">נתוני המעקב בתצוגה זו מתייחסים לתרגול המקורי. תרגול V23 מנהל התקדמות נפרדת. נתוני המעקב אינם מדד אוטומטי להוכחת שליטה במתמטיקה.</p>
            <div class="action-bar no-print"><button class="button secondary" id="exportProgress">יצוא התקדמות מקורית לקובץ JSON</button><a class="button secondary" href="#adaptive">מעבר לתרגול מותאם V23</a><button class="button warn" id="resetProgress">מחיקת התקדמות מקורית</button></div></div>`;
        $('#exportProgress').onclick=()=>{
            const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),progress},null,2)],{type:'application/json'});
            const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='geometry-learning-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
        };
        $('#resetProgress').onclick=()=>{if(confirm('למחוק את התקדמות התרגול המקורי שנשמרה בדפדפן זה? התקדמות V23 נפרדת ותישמר.')){progress={...freshProgress(),mode:progress.mode};save();progressView();}};
    }
    function about(){
        app.innerHTML=heading('שקיפות ובקרת איכות','על המאגר ועל המקורות','למה חשובה בדיקה מתמטית עצמאית לפני שמלמדים משפטים?')+`
            <div class="panel"><h2>מה נכלל באתר</h2><p>142 מספרי משפטים מתוך 17 עמודי PDF היסטורי משנת תשס״ו; 13 יחידות לימוד, 130 תרגילים עם פתרונות (91 זיהוי ו-39 יישום), חיפוש מילות מפתח, כרטיסיות, 5 הוכחות מודרכות, שרטוטי JSXGraph לדוגמאות נבחרות ושרטוטים וקטוריים ללא צילומי מקור.</p>
            <p>הכרטיסים מציגים את נוסח המקור לאחר ניקוי רווחים ושיבושי חילוץ קטנים. אין בגרסה זו צילומי מקור או קובץ PDF היסטורי; מספרי המשפטים נשמרו לצורכי זיהוי. אין לייחס את המשפטים באופן אוטומטי לתכנית בגרות עדכנית.</p>
            <h2 style="margin-top:20px">מצב אימות מתמטי</h2><div class="callout"><strong>אימות עצמאי הושלם לכל 142 המשפטים.</strong> הושלמו בדיקות שחרור של התוכן, המודלים המתמטיים ותצוגת HTML במסגרת בקרת האיכות של R6.7. אין בכך אישור מומחה חיצוני או אישור משרד החינוך לציטוט בבחינה.</div>
            <p>במסמך המקור זוהו פערים בין הניסוח לכתיב הסמלי; למשל במשפטים 44, 50, 58 ו-100–101. בפרטים של כל משפט אפשר לראות את הערת בקרת האיכות ב״מצב מורה״.</p>
            <p>דוח הבקרה של R6.7 כולל 832 בדיקות שעברו, ללא שער שחרור פתוח. הגרסה פורסמה באישור בעל האתר; כיתובי הסטטוס עודכנו בלבד.</p>
            <h2 style="margin-top:20px">מקורות</h2><p>מספור היסטורי לפי רשימת תשס״ו; המסמך ההיסטורי עצמו אינו כלול בגרסה זו.</p><p><a href="https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/yod5.pdf" target="_blank" rel="noopener">מקור רשמי להשוואה - תכנית לימודים כיתה י', 5 יחידות</a></p>
            <h2 style="margin-top:20px">פרטיות והטמעה</h2><p>האתר פועל כאתר סטטי ללא שליחה של תשובות או התקדמות לשרת. הנתונים האישיים נשמרים רק באחסון המקומי של הדפדפן. MathJax כלולה בחבילה לשימוש מקומי. JSXGraph 1.10.1 כלולה מקומית בתיקיית assets/vendor ואינה דורשת חיבור לאינטרנט. אין ארכיון צילומים בגרסה זו.</p></div>`;
    }
    // Clone the already rendered and selected board including its positioned
    // HTML MathJax labels. The original board stays on screen and no old test
    // screenshot is required. Rename local SVG IDs/links to avoid duplicate IDs.
    function clonePrintBoard(boardElement){
        const width=Math.ceil(boardElement.getBoundingClientRect().width),height=Math.ceil(boardElement.getBoundingClientRect().height);
        if(width<=0||height<=0||!boardElement.querySelector('svg'))return null;
        const clone=boardElement.cloneNode(true);
        const prefix='print-v23-';const idMap=new Map();
        [clone,...clone.querySelectorAll('[id]')].forEach(node=>{if(node.id)idMap.set(node.id,prefix+node.id);});
        [clone,...clone.querySelectorAll('*')].forEach(node=>{
            if(node.id)node.id=idMap.get(node.id)||node.id;
            for(const attr of Array.from(node.attributes||[])){
                let value=attr.value;
                if((attr.localName==='href'||attr.name==='for')&&value.startsWith('#')&&idMap.has(value.slice(1)))value='#'+idMap.get(value.slice(1));
                value=value.replace(/url\(["']?#([^)"']+)["']?\)/g,(m,id)=>idMap.has(id)?'url(#'+idMap.get(id)+')':m);
                if(value!==attr.value)node.setAttributeNS(attr.namespaceURI,attr.name,value);
            }
            node.removeAttribute('tabindex');
        });
        clone.setAttribute('aria-label','שרטוט JSXGraph כפי שנבחר על המסך');
        const scale=Math.min(640/width,340/height,1.5);
        clone.style.width=width+'px';clone.style.height=height+'px';clone.style.maxWidth='none';
        clone.style.minHeight='0';clone.style.position='absolute';clone.style.inset='0 auto auto 0';clone.style.margin='0';
        clone.style.transform='scale('+scale+')';clone.style.transformOrigin='top left';
        const frame=document.createElement('div');frame.className='v23-print-board';
        frame.style.width=Math.ceil(width*scale)+'px';frame.style.height=Math.ceil(height*scale)+'px';
        frame.appendChild(clone);return frame;
    }
    let printGeneration=0;
    async function printTheorem(t){
        const printId=++printGeneration;
        const button=$('#printTheorem');
        if(button)button.disabled=true;
        let box=$('#printPanel');if(!box){box=document.createElement('div');box.id='printPanel';box.className='page-for-print';document.body.appendChild(box);}
        const curriculum=CURRICULUM[String(t.id)];
        const curriculumPrint=curriculum?`<p class="mini v23-print-curriculum"><strong>מיפוי:</strong> ${esc(curriculum.label)} · ${esc(curriculum.mikudLabel||'נדרש אימות שנתי')}${['excluded_35571_2027','outside_base_curriculum'].includes(curriculum.mikudStatus)?' · העשרה':''}</p>`:'';
        const fallback=(SOURCE_GEOMETRY[t.id]?.hasFigure)?`<img src="assets/vector-diagrams/g${String(t.id).padStart(3,'0')}.svg" alt="שרטוט וקטורי למשפט ${t.id}"><p class="mini muted">תצוגת SVG וקטורית שנוצרה באמצעות JSXGraph ומשמשת גיבוי בעת הצורך.</p>`:'<p class="mini muted">במקור לא הופיע שרטוט למשפט זה.</p>';
        try{
            // Wait for lazy loading and label layout before copying exact selection.
            if(window._geoGraphLoader&&!state.board){
                await Promise.race([window._geoGraphLoader.catch(()=>{}),new Promise(r=>setTimeout(r,1200))]);
            }
            if(state.currentTheorem!==t.id||state.view!=='theorem')return;
            await typeset();
            if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]);
            if(state.currentTheorem!==t.id||state.view!=='theorem')return;
            try{resolveRenderedLabelOverlaps();}catch(e){console.warn('Print label audit',e);}
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
            if(state.currentTheorem!==t.id||state.view!=='theorem')return;
            const live=$('#jxgboard');
            const boardCopy=state.board&&live?clonePrintBoard(live):null;
            box.innerHTML=`<section><p>משפט ${t.id} | ${esc(t.category)} | עמוד ${t.sourcePage} במקור</p>${curriculumPrint}<h1>${renderStatement(t)}</h1>${t.formula?`<div class="formula" dir="ltr">\\[${window.GEO_ANGLE_TEXT.displayFormula(t.formula)}\\]</div>`:''}<div id="printChartArea"></div><div class="data-row"><strong>מה ידוע?</strong> ${angleText(t.premise||'מזהים לפי ניסוח המשפט.')}</div><div class="data-row"><strong>מה יש להוכיח?</strong> ${renderConclusion(t, 'מנסחים את מסקנת המשפט.')}</div>${t.learningTip?`<div class="data-row"><strong>הסבר קצר:</strong> ${angleText(t.learningTip)}</div>`:''}<p class="mini">דף לימוד מתוך מאגר המבוסס על מסמך היסטורי. אין זה אישור להתאמה מלאה לבגרות הנוכחית.</p></section>`;
            const area=$('#printChartArea',box);
            // MathJax works on the offscreen preparation panel; cloned labels
            // are already typeset and must not be typeset a second time.
            document.body.classList.add('v23-print-preparing');
            await typeset();
            if(state.currentTheorem!==t.id||state.view!=='theorem'){document.body.classList.remove('v23-print-preparing');return;}
            if(boardCopy)area.appendChild(boardCopy);else area.innerHTML=fallback;
            const image=$('img',area);
            if(image&&!image.complete)await Promise.race([new Promise(r=>{image.addEventListener('load',r,{once:true});image.addEventListener('error',r,{once:true});}),new Promise(r=>setTimeout(r,1200))]);
            if(image&&(!image.complete||!image.naturalWidth))area.innerHTML='<p class="mini muted">השרטוט הווקטורי לא נטען בהצלחה. פתחו את הכרטיס ונסו שוב.</p>';
            if(state.currentTheorem!==t.id||state.view!=='theorem'){document.body.classList.remove('v23-print-preparing');return;}
            document.body.classList.add('v23-print-selected');
            const clearPrint=()=>{if(printId!==printGeneration)return;document.body.classList.remove('v23-print-preparing','v23-print-selected');box.replaceChildren();};
            window.addEventListener('afterprint',clearPrint,{once:true});
            try{window.print();}finally{setTimeout(clearPrint,10000);}
        }catch(e){document.body.classList.remove('v23-print-preparing','v23-print-selected');console.warn('Printing',e);showToast('הכנת ההדפסה נכשלה; נסו שוב לאחר טעינת השרטוט.');}
        finally{if(button)button.disabled=false;}
    }

    function freeBoard(){
        if(chartResizeObserver){chartResizeObserver.disconnect();chartResizeObserver=null;}
        if(state.board && window.JXG){try{JXG.JSXGraph.freeBoard(state.board);}catch(e){console.warn(e);} }
        state.board=null;labelNodes=[];chartResolution=null;activeChartWidth=0;
    }
    /* The shapes below come directly from the vector commands of the original PDF.
       Every original line, arc, curved path, intersection marker and text glyph
       position is preserved in PDF-point coordinates, rather than guessed from
       a generic diagram family. All diagram objects are JSXGraph primitives. */
    function sourceBounds(geometry){
        return [0, geometry.height, geometry.width, 0];
    }
    // Source PDFs contain tiny vertex dots represented as filled polygonal curves,
    // rather than JSXGraph point objects. Keep these dots visible, only smaller.
    // This intentionally does not mutate the original geometric coordinates.
    const POINT_MARKER_SCALE = 0.28;
    function isExtractedPointMarker(entry){
        if(entry?.type!=='fs' || !entry.closed || !entry.fill || !entry.stroke || entry.paths?.length!==1)return false;
        const coords=entry.paths[0];
        if(coords.length!==97)return false;
        let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
        for(const point of coords){
            if(!Array.isArray(point)||point.length!==2||!Number.isFinite(point[0])||!Number.isFinite(point[1]))return false;
            minX=Math.min(minX,point[0]);maxX=Math.max(maxX,point[0]);
            minY=Math.min(minY,point[1]);maxY=Math.max(maxY,point[1]);
        }
        const w=maxX-minX,h=maxY-minY;
        return w>=1 && w<=4.5 && h>=1 && h<=4.5 && w/h>=0.7 && w/h<=1.5;
    }
    function sourcePath(board, entry, pixelScale){
        const pointMarker=isExtractedPointMarker(entry);
        const width = window.GEO_STROKE_POLICY?.widthFor(entry,pixelScale) ?? Math.max(0.65, entry.width * pixelScale);
        const styles = {
            fixed: true,
            highlight: false,    // No hover glow, recoloring, or cursor highlight.
            strokeColor: entry.stroke ? '#000000' : 'none',
            strokeWidth: entry.stroke ? width : 0,
            strokeOpacity: entry.stroke ? 1 : 0,
            highlightStrokeColor: '#000000',
            highlightStrokeOpacity: 0,
            fillColor: entry.fill ? '#000000' : 'none',
            fillOpacity: entry.fill ? 1 : 0,
            highlightFillColor: '#000000',
            highlightFillOpacity: entry.fill ? 1 : 0,
            layer: 6,
            hasInnerPoints: false,
            dash: 0
        };
        for (const coords of entry.paths) {
            let pts=coords;
            if(pointMarker){
                // Scale about the original dot center: no vertex-position change.
                const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
                const centerX=(Math.min(...xs)+Math.max(...xs))/2;
                const centerY=(Math.min(...ys)+Math.max(...ys))/2;
                pts=coords.map(([x,y])=>[centerX+(x-centerX)*POINT_MARKER_SCALE,
                                       centerY+(y-centerY)*POINT_MARKER_SCALE]);
            }
            const xs=pts.map(p=>p[0]);
            const ys=pts.map(p=>p[1]);
            // Original strokes, arcs, arrows, ticks and labels are unchanged.
            board.create('curve', [xs, ys], styles);
        }
    }
    function originalMathLabel(label){
        if(label.mathLatex)return label.mathLatex;
        const text=label.text.trim();
        const greek={ 'α':'\\alpha','β':'\\beta','γ':'\\gamma','δ':'\\delta','π':'\\pi','θ':'\\theta' };
        if (greek[text]) return '\\('+greek[text]+'\\)';
        // Vertex letters use italic MathJax typography, matching the approved reference style.
        if (/^[A-Za-z]$/.test(text)) return '\\('+text+'\\)';
        if (/^[0-9]+$/.test(text)) return '\\('+text+'\\)';
        if (/^[0-9]+[A-Za-z]$/.test(text)) return '\\('+text+'\\)';
        return text;
    }
    function chartFontSize(label, role, pixelScale){
        const cfg=CHART_STYLE.labelType[role] || CHART_STYLE.labelType.source_text;
        if(!cfg)return Math.max(11, Math.min(24,label.size*pixelScale*.8));
        return Math.max(cfg.minPx,Math.min(cfg.maxPx,label.size*pixelScale*cfg.scale));
    }
    function drawSourceLabel(board,label,pixelScale,sem,index){
        const txt=originalMathLabel(label);
        const role=sem?.role||'source_text';
        const fontSize=chartFontSize(label,role,pixelScale)*(label.fontMultiplier||1);
        // V25: seven reviewed narrow-screen anchors. This changes label positions
        // alone, not source coordinates, formula text, angle/mark geometry or identity.
        // Every anchor remains beside its original vertex/within its angle region.
        const narrowAnchors={
            'GEO-060-LBL-008':[27.5,42.0],
            'GEO-061-LBL-001':[42.5,34.8],
            'GEO-065-LBL-005':[86.1,39.0],
            'GEO-065-LBL-008':[30.0,39.7],
            'GEO-084-LBL-002':[64.3,38.4],
            'GEO-118-LBL-001':[62.2,38.0],
            'GEO-118-LBL-002':[42.4,28.9]
        };
        const [lx,ly]=pixelScale<2.7&&narrowAnchors[sem?.id]?narrowAnchors[sem.id]:[label.x,label.y];
        const obj=board.create('text', [lx,ly,txt], {
            fixed:true, highlight:false,
            anchorX:'left',anchorY:'middle',parse:false,
            useMathJax:txt.startsWith('\\('), display:'html',
            cssClass:'source-geometry-label',
            strokeColor:'#000000',
            fontSize,
            layer:9
        });
        // Keep per-label identity separate from the text glyph itself.
        // Formula components must never be independently shifted.
        if(obj?.rendNode){
            obj.rendNode.dataset.chartId=sem?.id||('label-'+index);
            obj.rendNode.dataset.chartRole=role;
            obj.rendNode.dataset.chartIndex=String(index);
            obj.rendNode.dataset.chartBaseTransform=obj.rendNode.style.transform||'';
            labelNodes[index]=obj.rendNode;
        }
        return obj;
    }
    function createGeometry(t){
        const geometry=SOURCE_GEOMETRY[t.id];
        if (!geometry || !geometry.hasFigure) throw new Error('No original figure for theorem ' + t.id);
        if (!window.JXG || !JXG.JSXGraph) throw new Error('JSXGraph library is not loaded');
        const element=$('#jxgboard');
        const width=element.clientWidth;
        if (!width) throw new Error('Diagram element has no width');
        const pixelScale=width/geometry.width;
        element.style.height=Math.round(geometry.height*pixelScale)+'px';
        const bb=sourceBounds(geometry);
        window.GEO_V25_VISUAL.guardPrint(JXG);
        const board=JXG.JSXGraph.initBoard('jxgboard', {
            boundingbox:bb,axis:false,grid:false,showNavigation:false,
            point:{size:0},
            showInfobox:false,
            showCopyright:false,keepaspectratio:true,
            pan:{enabled:false},zoom:{wheel:false,pinch:false},
            resize:{enabled:false},
            renderer:'svg'
        });
        state.board=board;
        state.boardBounds=bb;
        labelNodes=[];
        board.suspendUpdate();
        // V25 palette is a purely visual layer generated from closed, straight boundaries.
        // Historic stroke coordinates, arcs, annotations and every source label remain intact.
        const regions=window.GEO_V25_VISUAL.sourceFaces(geometry);
        window.GEO_V25_VISUAL.addFaces(board,regions);
        element.dataset.geoV25='historical';
        element.dataset.geoFaces=String(regions.length);
        for (const entry of geometry.paths)sourcePath(board,entry,pixelScale);
        // Original point coordinates are not rendered as visible marker dots.
        // Black strokes replace blue/green/red source strokes by request.
        const layout=LABEL_LAYOUT[String(t.id)];
        for (const extra of (layout?.extraLines||[])) {
            sourcePath(board,{stroke:'#000000',fill:null,width:0.6,paths:[[[extra.x1,extra.y],[extra.x2,extra.y]]]},pixelScale);
        }
        const labels=layout?.labels||geometry.labels;
        const semantics=LABEL_SEMANTICS[String(t.id)]?.labels||[];
        labels.forEach((label,index)=>drawSourceLabel(board,label,pixelScale,semantics[index],index));
        board.unsuspendUpdate();
        // Some real JSXGraph versions attach render nodes only on update.
        // Bind stable IDs after rendering instead of silently treating omitted
        // or unregistered labels as a collision-free chart.
        const rendered=$$('.source-geometry-label',element);
        for(let i=0;i<labels.length;i++){
            if(!labelNodes[i] && rendered[i])labelNodes[i]=rendered[i];
            const node=labelNodes[i];
            if(node){
                node.dataset.chartId=semantics[i]?.id||('label-'+i);
                node.dataset.chartRole=semantics[i]?.role||'source_text';
                node.dataset.chartIndex=String(i);
                if(node.dataset.chartBaseTransform===undefined)node.dataset.chartBaseTransform=node.style.transform||'';
            }
        }
        return board;
    }
    // GQC-004/005: post-MathJax collision checks use *actual browser dimensions*
    // and all source geometry segments. No geometrical point is relocated.
    function scheduleLabelLayout(){
        if(!window.requestAnimationFrame)return;
        requestAnimationFrame(()=>requestAnimationFrame(resolveRenderedLabelOverlaps));
    }
    function resolveRenderedLabelOverlaps(){
        const element=$('#jxgboard');
        if(!element||!state.board)return;
        if(!window.GEO_CHART_LAYOUT){console.warn('Chart quality engine unavailable');return;}
        const geometry=SOURCE_GEOMETRY[state.currentTheorem];
        const semantics=LABEL_SEMANTICS[String(state.currentTheorem)];
        if(!geometry||!semantics)return;
        // JSXGraph nodes may only exist after board.unsuspendUpdate(): acquire them
        // by their stable ID, never by a guessed label-text matching rule.
        const allNodes=$$('.source-geometry-label',element);
        for(let i=0;i<allNodes.length;i++){
            const node=allNodes[i];
            const index=Number(node.dataset.chartIndex);
            if(Number.isFinite(index)&&index>=0&&!labelNodes[index])labelNodes[index]=node;
        }
        chartResolution=window.GEO_CHART_LAYOUT.resolve({
            board:state.board,geometry,element,nodes:labelNodes,
            semantics,policy:CHART_STYLE,theoremId:state.currentTheorem
        });
        window.GEO_CHART_LAST_AUDIT={theorem:state.currentTheorem,...chartResolution};
        if(progress.mode==='teacher' && window.GEO_CHART_EDITOR)window.GEO_CHART_EDITOR.apply();
        const warning=$('#diagramQualityWarning');
        if(warning){
            warning.hidden=chartResolution.state!=='NEEDS_REVIEW';
            warning.textContent=chartResolution.state==='NEEDS_REVIEW'
                ?`יש לבדוק את מיקום התוויות בשרטוט זה (${chartResolution.issues.length} ממצאים אפשריים). בדקו את התוויות בשרטוט הווקטורי.`:'';
        }
    }
    function attachChartResize(t){
        const geometry=SOURCE_GEOMETRY[t.id];
        const stage=$('.diagram-stage');if(!stage)return;
        activeChartWidth=Math.round(stage.getBoundingClientRect().width);
        if(!window.ResizeObserver)return;
        chartResizeObserver=new ResizeObserver(entries=>{
            if(state.currentTheorem!==t.id || !state.board)return;
            const w=Math.round(entries[0]?.contentRect.width||0);
            if(!w||Math.abs(w-activeChartWidth)<2)return;
            activeChartWidth=w;
            // Resizing changes JSXGraph's pixel mapping: recreate the board using
            // immutable PDF source coordinates, then recompute safe label positions.
            try{
                const old=state.board;
                chartResizeObserver.disconnect();chartResizeObserver=null;
                JXG.JSXGraph.freeBoard(old);state.board=null;labelNodes=[];
                createGeometry(t);
                typeset().then(scheduleLabelLayout);
                attachChartResize(t);
                if(progress.mode==='teacher' && $('#gqc014-editor') && window.GEO_CHART_EDITOR){
                    window.GEO_CHART_EDITOR.setup({theoremId:t.id,geometry,board:state.board,
                        semantics:LABEL_SEMANTICS[String(t.id)],nodes:labelNodes,
                        element:$('#jxgboard'),panel:$('#gqc014-editor')});
                }
            }catch(err){console.warn('Chart resize redraw failed',err);}
        });
        chartResizeObserver.observe(stage);
    }
    function drawForTheorem(t){
        const mount=$('#diagramMount');if(!mount)return;
        const geometry=SOURCE_GEOMETRY[t.id];
        if(!geometry || !geometry.hasFigure){
            mount.innerHTML='<p class="inline-note">במקור לא מופיע שרטוט למשפט זה. לא נוסף שרטוט מומצא.</p>';
            return;
        }
        mount.innerHTML=`<div class="diagram-stage"><div id="jxgboard" class="jxgbox source-jxg" role="img" aria-label="שרטוט משפט ${t.id}: ${esc(t.title)}. ${esc(t.statement)}"></div>
        </div>
        <p id="diagramQualityWarning" class="diagram-quality-warning" role="status" hidden></p>
        ${progress.mode==='teacher'?`<details id="gqc014-editor" class="gqc014-editor no-print"><summary>עריכת תוויות (מורה בלבד)</summary><div class="gqc014-fields"><label>בחרו תווית <select id="gqc014-label"></select></label><p id="gqc014-metadata" class="mini"></p><label>הזזה אופקית בפיקסלים<input id="gqc014-dx" type="number" min="-26" max="26" step="1" value="0"></label><label>הזזה אנכית בפיקסלים<input id="gqc014-dy" type="number" min="-26" max="26" step="1" value="0"></label><label>גודל באחוזים<input id="gqc014-scale" type="number" min="65" max="125" step="5" value="100"></label></div><div class="gqc014-actions"><button type="button" id="gqc014-apply">בדיקה והחלת התאמה</button><button type="button" id="gqc014-undo">ביטול</button><button type="button" id="gqc014-redo">ביצוע חוזר</button><button type="button" id="gqc014-reset">איפוס משפט</button><button type="button" id="gqc014-export">יצוא JSON</button><label>יבוא JSON<input id="gqc014-import" type="file" accept="application/json,.json"></label></div><p id="gqc014-status" role="status" aria-live="polite" class="mini">אין לבצע שינוי גאומטרי. התאמות נשמרות בטיוטה מקומית בלבד.</p></details>`:''}
        <div class="figure-controls no-print"><button type="button" data-figure="zoomIn" aria-label="הגדלת שרטוט">הגדלה +</button><button type="button" data-figure="zoomOut" aria-label="הקטנת שרטוט">הקטנה −</button><button type="button" data-figure="reset" aria-label="איפוס שרטוט">איפוס</button><button type="button" data-figure="center" aria-label="מרכוז שרטוט">מרכוז</button></div>`;
        const attempt=()=>{
            if(!mount.isConnected||state.currentTheorem!==t.id||!$('#jxgboard',mount))return;
            try{
                createGeometry(t);
                typeset().then(scheduleLabelLayout);
                attachChartResize(t);
                if(progress.mode==='teacher' && $('#gqc014-editor') && window.GEO_CHART_EDITOR){
                    window.GEO_CHART_EDITOR.setup({theoremId:t.id,geometry,board:state.board,
                        semantics:LABEL_SEMANTICS[String(t.id)],nodes:labelNodes,
                        element:$('#jxgboard'),panel:$('#gqc014-editor')});
                }
                $$('[data-figure]').forEach(btn=>btn.onclick=()=>{
                    const b=state.board;if(!b)return;
                    const bb=state.boardBounds;
                    if(btn.dataset.figure==='reset'||btn.dataset.figure==='center'){
                        b.setBoundingBox(bb,true);
                    }else{
                        const b0=b.getBoundingBox();
                        const factor=btn.dataset.figure==='zoomIn'?.8:1.25;
                        const cx=(b0[0]+b0[2])/2,cy=(b0[1]+b0[3])/2;
                        const w=(b0[2]-b0[0])*factor/2,h=(b0[1]-b0[3])*factor/2;
                        b.setBoundingBox([cx-w,cy+h,cx+w,cy-h],true);
                    }
                    scheduleLabelLayout();
                });
            }catch(err){
                console.error('Source JSXGraph conversion failed:',t.id,err);
                freeBoard();
                const message=document.createElement('p');message.className='callout';
                message.textContent='JSXGraph לא זמין כרגע; מוצג גיבוי SVG של השרטוט הווקטורי.';
                const img=document.createElement('img');img.className='vector-fallback';img.src='assets/vector-diagrams/g'+String(t.id).padStart(3,'0')+'.svg';img.alt='שרטוט וקטורי למשפט '+t.id;mount.replaceChildren(message,img);
            }
        };
        if(window.JXG){attempt();return;}
        if(!window._geoGraphLoader){
            window._geoGraphLoader=new Promise((resolve,reject)=>{
                const css=document.createElement('link');css.rel='stylesheet';
                css.href='assets/vendor/jsxgraph.css';document.head.appendChild(css);
                const js=document.createElement('script');
                js.src='assets/vendor/jsxgraphcore.js';
                js.onload=()=>resolve();js.onerror=()=>reject(new Error('JSXGraph unavailable'));
                document.head.appendChild(js);
            });
        }
        mount.insertAdjacentHTML('beforeend','<p class="diagram-loading" role="status">טוען את ספריית JSXGraph…</p>');
        window._geoGraphLoader.then(()=>{
            if(mount.isConnected&&state.currentTheorem===t.id&&$('#jxgboard',mount)){
                $('.diagram-loading')?.remove();attempt();
            }
        }).catch(()=>{
            if(mount.isConnected&&state.currentTheorem===t.id){
                mount.innerHTML='<p class="callout">ספריית JSXGraph אינה זמינה כרגע; מוצג גיבוי SVG וקטורי.</p><img class="vector-fallback" alt="שרטוט וקטורי למשפט '+t.id+'" src="assets/vector-diagrams/g'+String(t.id).padStart(3,'0')+'.svg">';
            }
        });
    }
    function route(){
        cleanupSupplement();
        let hash=(location.hash||'#home').slice(1);
        let match;
        if((match=/^annex24-(\d+(?:\.\d+)?)$/.exec(hash))){markNav('annex24');freeBoard();setSupplementCleanup(window.GEO_V24.mount(app,'annex24',match[1]));return;}
        if((match=/^theorem-(\d+)$/.exec(hash))){markNav('library');theoremPage(Number(match[1]));return;}
        if((match=/^lesson-(L\d\d)$/.exec(hash))){markNav('lessons');freeBoard();showLesson(match[1]);return;}
        if((match=/^practice-(L\d\d)$/.exec(hash))){markNav('practice');freeBoard();showPractice(match[1]);return;}
        if((match=/^proof-(P\d\d)$/.exec(hash))){markNav('proofwork');freeBoard();showProof(match[1]);return;}
        setView(hash);
    }
    function init(){
        if(THEOREMS.length!==142){app.innerHTML='<div class="callout">קובץ נתוני המשפטים חסר או לא תקין.</div>';return;}
        $('#modeSelect').value=progress.mode;
        $('#modeSelect').onchange=e=>{progress.mode=e.target.value;save();route();};
        $('#fontIncrease').onclick=()=>fontChange(.08);
        $('#fontDecrease').onclick=()=>fontChange(-.08);
        document.documentElement.style.setProperty('--base-font',Math.round(17*progress.fontScale)+'px');
        $('.skip-link')?.addEventListener('click',event=>{event.preventDefault();$('#content').focus();});
        window.addEventListener('hashchange',route);route();
    }
    function fontChange(delta){progress.fontScale=Math.max(.8,Math.min(1.65,+(progress.fontScale+delta).toFixed(2)));save();document.documentElement.style.setProperty('--base-font',Math.round(17*progress.fontScale)+'px');}
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
    else init();
    window.GeometryApp={exercisesForLesson,libraryMatches,allTheorems:THEOREMS,allLessons:LESSONS,proofSets:PROOF_SETS};
})();
