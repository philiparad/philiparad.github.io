import {learningProgress} from './he-learning.js';

let study = {}, quizRecords = {}, dialog = null, lastOpener = null;
const storageKey = 'algolab:quiz:v1';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Keep formulas, index ranges and variable assignments LTR inside Hebrew prose.
const rich = value => String(value).split(/([\u0590-\u05ff]+)/).map(part => {
    if (!/[A-Za-z0-9ΘΩθ()\[\]{}]/.test(part)) return esc(part);
    const leading=part.match(/^\s*/)[0], trailing=part.match(/\s*$/)[0];
    return esc(leading)+'<bdi dir="ltr">'+esc(part.trim())+'</bdi>'+esc(trailing);
}).join('');
try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) quizRecords = saved;
} catch {}
export async function loadStudy() {
    const groups = await Promise.all(['study-foundations-arrays.json','study-lists-stacks-queues.json'].map(async name => {
        const response = await fetch(new URL(name, import.meta.url));
        if (!response.ok) throw new Error('לא ניתן לטעון את התרגול');
        return (await response.json()).lessons;
    }));
    study = {};
    for (const group of groups) for (const [id,lesson] of Object.entries(group)) {
        if (study[id]) throw new Error('מזהה שיעור כפול בתרגול');
        study[id] = lesson;
    }
}
function saveQuiz() { try { localStorage.setItem(storageKey, JSON.stringify(quizRecords)); return true; } catch { return false; } }
function answerRecord(id, question) {
    const value = quizRecords[question.id];
    if (!value || value.revision !== study[id].revision) return {solved:false};
    const selected = Number.isInteger(value.selected) && value.selected >= 0 && value.selected < question.options.length ? value.selected : null;
    return {solved:value.solved === true, selected, checked:value.checked === true && selected !== null};
}
function quizCount(id) { return study[id]?.questions.filter(q => answerRecord(id,q).solved).length || 0; }
function needsReview(id, question) {
    const record=answerRecord(id,question);
    return record.checked === true && record.selected !== question.answer;
}
function reviewQuestions(id) { return study[id]?.questions.filter(q=>needsReview(id,q)) || []; }
function pendingReview() { return Object.entries(study).flatMap(([id,lesson])=>lesson.questions.filter(q=>needsReview(id,q)).map(question=>({id,question}))); }
const questionCount = total => total === 1 ? 'שאלה אחת' : `${total} שאלות`;
const fullSnippet = (question, language) => {
    const helper = question.code[language === 'java' ? 'helpersJava' : 'helpersCsharp'];
    return (helper ? helper + '\n\n// קוד ההפעלה\n' : '') + question.code[language];
};

export function createStudyCards(context, titleFor) {
    const id = context.lesson.id, lesson = study[id];
    if (!lesson) return [];
    const guide = document.createElement('section'); guide.className = 'card he-study-guide';
    guide.innerHTML = `<h2 class="card__title">לפני שמתחילים <span class="he-level">${esc(lesson.level)}</span></h2><p><strong>ידע מקדים:</strong> ${rich(lesson.basics)}</p>${lesson.prerequisites.length ? `<p>שיעורי הכנה: ${lesson.prerequisites.map(p=>`<a href="#/${esc(p)}/1">${esc(titleFor(p))}</a>`).join(' · ')}</p>` : '<p>אפשר להתחיל כאן לאחר היכרות עם הידע המקדים.</p>'}${lesson.note ? `<p class="he-study-note">${rich(lesson.note)}</p>` : ''}`;
    const el = document.createElement('section'); el.className = 'card he-quiz'; el.dataset.lessonQuiz = id;
    el.innerHTML = `<details class="he-quiz-details"><summary>בדיקת הבנה <span data-quiz-count></span></summary><p>שלוש שאלות לתרגול עצמי. אפשר להיעזר ברמז ולנסות שוב. הספירה כוללת שאלות שנענו נכון לפחות פעם אחת. הצלחה בתרגול אינה מסמנת את השיעור כהושלם.</p><p data-lesson-review-count></p><button type="button" class="he-study-button" data-progress data-open-review aria-haspopup="dialog">חזרה על טעויות</button><div class="he-language-tabs" role="group" aria-label="שפת הקוד בשאלות"><button type="button" data-quiz-language="java" dir="ltr">Java</button><button type="button" data-quiz-language="csharp" dir="ltr">C#</button></div><div data-questions></div><button type="button" class="he-study-button" data-reset-quiz>איפוס התרגול בשיעור</button><p class="he-reset-note">האיפוס מוחק את תשובות השיעור גם מרשימת החזרה.</p><p role="status" data-quiz-status></p></details>`;
    let language = 'java';
    try { if (localStorage.getItem('algolab:code-language') === 'csharp') language = 'csharp'; } catch {}
    const forms = new Map();
    function count() {
        el.querySelector('[data-quiz-count]').textContent = `${quizCount(id)} מתוך ${lesson.questions.length} נפתרו`;
        const total=reviewQuestions(id).length;
        el.querySelector('[data-lesson-review-count]').textContent = total ? `${questionCount(total)} בשיעור זה לחזרה: ${total===1?'התשובה האחרונה שנבדקה בה שגויה.':'התשובה האחרונה שנבדקה בהן שגויה.'}` : 'אין כרגע תשובות שגויות שממתינות לתיקון בשיעור זה.';
    }
    function feedback(form, question, selected) {
        const correct = selected === question.answer, box = form.querySelector('[data-feedback]');
        box.className = 'he-feedback ' + (correct ? 'is-correct' : 'is-incorrect');
        box.innerHTML = rich((correct ? 'נכון. ' : `עדיין לא. בחרת: ${question.options[selected]}. `) + question.explanation + (correct ? '' : ' אפשר לבחור תשובה אחרת ולבדוק שוב.'));
    }
    for (const [index, question] of lesson.questions.entries()) {
        const form = document.createElement('form'); form.dataset.question = question.id;
        form.innerHTML = `<fieldset><legend><span class="he-question-kind">שאלה ${index + 1} · ${esc(question.kind)}</span>${rich(question.prompt)}</legend>${question.code ? `<pre id="${esc(question.id)}-code" class="he-question-code" dir="ltr" tabindex="0" aria-label="קוד השאלה"><code></code></pre><button type="button" class="he-study-button" data-expand-question-code aria-expanded="false" aria-controls="${esc(question.id)}-code">הצגת כל שורות הקוד</button>` : ''}<div class="he-options">${question.options.map((option,i)=>`<label><input type="radio" name="${esc(question.id)}" value="${i}"><span dir="auto">${rich(option)}</span></label>`).join('')}</div><details class="he-hint"><summary>רמז</summary><p>${rich(question.hint)}</p></details><button class="he-study-button" type="submit">בדיקת תשובה</button><p data-feedback role="status" aria-live="polite"></p></fieldset>`;
        const saved = answerRecord(id, question);
        if (saved.selected !== undefined && saved.selected !== null) form.querySelector(`input[value="${saved.selected}"]`).checked = true;
        if (saved.checked) feedback(form, question, saved.selected);
        form.addEventListener('change', () => { form.querySelector('[data-feedback]').textContent = ''; });
        form.addEventListener('submit', event => {
            event.preventDefault();
            const selected = form.querySelector('input:checked');
            if (!selected) { form.querySelector('[data-feedback]').textContent = 'יש לבחור תשובה לפני הבדיקה.'; form.querySelector('input').focus(); return; }
            const value = Number(selected.value), previous = answerRecord(id,question), wasPending = needsReview(id,question);
            quizRecords[question.id] = {revision:lesson.revision, selected:value, checked:true, solved:previous.solved || value === question.answer};
            feedback(form, question, value); count();
            const message = value === question.answer && wasPending ? 'נכון! השאלה הוסרה מרשימת החזרה.' : value !== question.answer ? 'השאלה נוספה לרשימת החזרה על טעויות.' : 'התשובה נבדקה.';
            el.querySelector('[data-quiz-status]').textContent = message + (saveQuiz() ? ' התשובה נשמרה בדפדפן זה.' : ' הדפדפן אינו מאפשר לשמור אותה בין ביקורים.');
        });
        forms.set(question.id,form); el.querySelector('[data-questions]').append(form);
    }
    function renderLanguage() {
        for (const button of el.querySelectorAll('[data-quiz-language]')) button.setAttribute('aria-pressed',String(button.dataset.quizLanguage === language));
        for (const q of lesson.questions) if (q.code) forms.get(q.id).querySelector('code').textContent = fullSnippet(q,language);
    }
    el.addEventListener('click', event => {
        const button = event.target.closest('button'); if (!button) return;
        if (button.dataset.quizLanguage) { language = button.dataset.quizLanguage; renderLanguage(); }
        if (button.hasAttribute('data-expand-question-code')) { const pre=button.closest('form').querySelector('.he-question-code'); const expanded=pre.classList.toggle('is-expanded'); button.setAttribute('aria-expanded',String(expanded)); button.textContent=expanded?'צמצום תצוגת הקוד':'הצגת כל שורות הקוד'; }
        if (button.hasAttribute('data-reset-quiz')) {
            for (const q of lesson.questions) { delete quizRecords[q.id]; const form=forms.get(q.id); form.reset(); form.querySelector('[data-feedback]').textContent=''; form.querySelector('.he-hint').open=false; }
            count(); el.querySelector('[data-quiz-status]').textContent = saveQuiz() ? 'התרגול ורשימת החזרה של השיעור אופסו. סימון השלמת השיעור נשאר כפי שהיה.' : 'התרגול ורשימת החזרה אופסו לביקור זה; האיפוס לא נשמר בדפדפן.';
        }
    });
    renderLanguage(); count();
    return [{el:guide,update(){}},{el,update(){}}];
}

export async function revealPractice(openLesson) {
    if (!document.querySelector('.he-quiz')) await openLesson('big-o',0);
    const quiz=document.querySelector('.he-quiz'); if(!quiz)return;
    quiz.querySelector('.he-quiz-details').open=true;
    const summary=quiz.querySelector('.he-quiz-details>summary');
    summary.focus({preventScroll:true});summary.scrollIntoView({block:'start',behavior:'instant'});
}

export async function openProgress(course, translate, getLessons, openLesson, {reviewOnly=false}={}) {
    if (dialog?.open) return;
    lastOpener = document.activeElement;
    if (!dialog) {
        dialog = document.createElement('dialog'); dialog.className='he-dashboard'; dialog.dir='rtl'; dialog.setAttribute('aria-labelledby','he-dashboard-title'); document.body.append(dialog);
        dialog.addEventListener('close',()=>{document.body.classList.remove('he-dashboard-open');if(lastOpener?.isConnected)lastOpener.focus();});
        dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
    }
    dialog.innerHTML='<header class="he-dashboard-head"><h1 id="he-dashboard-title">ההתקדמות שלי</h1><button type="button" class="he-study-button" data-close-progress autofocus aria-label="סגירת מסך ההתקדמות">סגירה ✕</button></header><div data-dashboard-body><p role="status">טוען את השיעורים…</p></div>';
    dialog.querySelector('[data-close-progress]').onclick=()=>dialog.close();
    document.body.classList.add('he-dashboard-open');dialog.showModal();
    let loaded;
    try { loaded=await getLessons(); }
    catch { dialog.querySelector('[data-dashboard-body]').innerHTML='<p role="alert">לא ניתן לטעון את רשימת השיעורים. סגרו את המסך ונסו שוב לאחר בדיקת החיבור.</p>';return; }
    if (!dialog.open) return;
    const entries = course.chapters.flatMap((chapter,c)=>chapter.lessons.map(lesson=>{
        const progress=learningProgress(lesson.id), steps=loaded[lesson.id].steps.length;
        return {...lesson,chapter:c,chapterTitle:translate(chapter.title),title:translate(lesson.title),steps,...progress,visited:[...new Set(progress.visited.filter(n=>n<steps))],lastStep:Math.min(progress.lastStep,steps-1)};
    }));
    // Previous releases stored only the five most recently visited lessons.
    let recent=[];try { const value=JSON.parse(localStorage.getItem('algolab:recent'));if(Array.isArray(value))recent=value; } catch {}
    for(const row of entries)if(!row.lastVisited){const index=recent.findIndex(r=>r?.id===row.id);if(index>=0){row.lastVisited=recent.length-index;const step=recent[index].step;if(Number.isInteger(step)&&step>=0)row.lastStep=Math.min(step,row.steps-1);}}
    const completed=entries.filter(e=>e.completed), started=entries.filter(e=>!e.completed&&e.visited.length), fresh=entries.filter(e=>!e.completed&&!e.visited.length);
    const resume=[...entries].filter(e=>!e.completed&&(e.visited.length||e.lastVisited)).sort((a,b)=>b.lastVisited-a.lastVisited)[0] || fresh[0];
    const totalSolved=Object.keys(study).reduce((sum,id)=>sum+quizCount(id),0);
    const totalQuestions=Object.values(study).reduce((sum,lesson)=>sum+lesson.questions.length,0);
    const body=dialog.querySelector('[data-dashboard-body]');
    body.innerHTML=`<p>הנתונים נשמרים בדפדפן ובמכשיר הזה בלבד. השלמת שיעור היא סימון אישי; תוצאות התרגול מוצגות בנפרד.</p><div class="he-progress-stats"><p><strong>${completed.length}</strong> מתוך ${entries.length} שיעורים הושלמו</p><p><strong>${started.length}</strong> שיעורים בתהליך</p><p><strong>${totalSolved}</strong> מתוך ${totalQuestions} שאלות נפתרו נכון לפחות פעם אחת</p></div><progress value="${completed.length}" max="${entries.length}" aria-label="שיעורים שהושלמו"></progress>${resume ? `<a class="he-resume" href="#/${esc(resume.id)}/${resume.lastStep+1}">${resume.visited.length || resume.lastVisited ? 'המשך מהמקום האחרון' : 'התחלת הלמידה'}: ${esc(resume.title)} · שלב ${resume.lastStep+1}</a>` : '<p>כל השיעורים סומנו כהושלמו. אפשר לחזור לכל שיעור מהרשימה.</p>'}<p class="he-dashboard-scope">תרגול וידע מקדים זמינים כעת ב־${Object.keys(study).length} שיעורי היסודות, המערכים והמחרוזות, הרשימות המקושרות, המחסניות והתורים. מעקב ההשלמה זמין בכל האתר.</p><section class="he-review-section" aria-label="חזרה על טעויות"><details data-review-panel><summary>חזרה על טעויות <span data-review-total></span></summary><p>כאן מופיעות שאלות שהתשובה האחרונה שנבדקה בהן שגויה. גם שאלה שנפתרה בעבר יכולה לחזור לרשימה לאחר טעות חדשה. תשובה נכונה מסירה אותה מהרשימה; בחירת אפשרות ללא בדיקה אינה משנה אותה.</p><label>פרק לחזרה<select data-review-chapter><option value="all">כל הפרקים עם תרגול</option>${course.chapters.map((ch,c)=>ch.lessons.some(l=>study[l.id])?`<option value="${c}">${esc(translate(ch.title))}</option>`:'').join('')}</select></label><p data-review-results role="status"></p><div data-review-list></div></details></section><div class="he-dashboard-filters"><label>מצב הלמידה<select data-progress-filter><option value="all">כל השיעורים</option><option value="started">בתהליך</option><option value="completed">הושלמו</option><option value="new">טרם התחילו</option></select></label><label>פרק<select data-chapter-filter><option value="all">כל הפרקים</option>${course.chapters.map((ch,c)=>`<option value="${c}">${esc(translate(ch.title))}</option>`).join('')}</select></label></div><p role="status" data-result-count></p><div data-progress-list></div>`;
    function renderReview() {
        const all=pendingReview(), chapter=body.querySelector('[data-review-chapter]').value;
        const rows=all.map(row=>({...row,lesson:entries.find(e=>e.id===row.id)})).filter(row=>chapter==='all'||row.lesson.chapter===Number(chapter));
        body.querySelector('[data-review-total]').textContent=`· ${questionCount(all.length)}`;
        body.querySelector('[data-review-results]').textContent=`${questionCount(rows.length)} לחזרה במסנן הנוכחי`;
        body.querySelector('[data-review-list]').innerHTML=rows.length ? rows.map(({id,question,lesson})=>`<article class="he-review-row" data-review-question="${esc(question.id)}"><h3>${esc(lesson.title)} · שאלה ${study[id].questions.indexOf(question)+1}</h3><p>${rich(question.prompt)}</p><button class="he-study-button" type="button" data-retry-lesson="${esc(id)}" data-retry-question="${esc(question.id)}">ניסיון נוסף</button></article>`).join('') : `<p class="he-review-empty">${all.length?'אין שאלות לחזרה בפרק שנבחר.':'אין כרגע שאלות שממתינות לתיקון. שאלות שטרם נענו אינן נכללות ברשימה.'}</p>`;
    }
    body.querySelector('[data-review-chapter]').addEventListener('change',renderReview);
    body.querySelector('[data-review-panel]').open=reviewOnly || pendingReview().length>0;
    renderReview();
    function renderList() {
        const filter=body.querySelector('[data-progress-filter]').value, chapter=body.querySelector('[data-chapter-filter]').value;
        const filtered=entries.filter(e=>(chapter==='all'||e.chapter===Number(chapter))&&(filter==='all'||filter==='completed'&&e.completed||filter==='started'&&!e.completed&&e.visited.length||filter==='new'&&!e.completed&&!e.visited.length));
        body.querySelector('[data-result-count]').textContent=`${filtered.length} שיעורים ברשימה`;
        body.querySelector('[data-progress-list]').innerHTML=filtered.length ? filtered.map(e=>`<article class="he-progress-row" data-progress-lesson="${esc(e.id)}"><div><a href="#/${esc(e.id)}/${e.lastStep+1}">${esc(e.title)}</a><p>${esc(e.chapterTitle)} · ${e.completed?'הושלם':e.visited.length?'בתהליך':'טרם התחיל'} · ${e.visited.length} מתוך ${e.steps} שלבים נצפו</p></div><span>${study[e.id]?`תרגול: ${quizCount(e.id)} מתוך ${study[e.id].questions.length} נפתרו · ${reviewQuestions(e.id).length} לחזרה`:'תרגול טרם נוסף'}</span></article>`).join('') : '<p class="he-empty-progress">אין שיעורים התואמים למסננים האלה.</p>';
    }
    body.querySelectorAll('[data-progress-filter],[data-chapter-filter]').forEach(select=>select.addEventListener('change',renderList));
    body.addEventListener('click',async event=>{
        if(event.target.closest('a[href^="#/"]'))dialog.close();
        const retry=event.target.closest('[data-retry-question]');
        if (!retry) return;
        const id=retry.dataset.retryLesson, question=retry.dataset.retryQuestion;
        dialog.close();
        await openLesson(id,learningProgress(id).lastStep);
        const quiz=document.querySelector('.he-quiz');
        if (!quiz || quiz.dataset.lessonQuiz!==id) return;
        quiz.querySelector('.he-quiz-details').open=true;
        const form=[...quiz.querySelectorAll('form')].find(f=>f.dataset.question===question);
        if(!form)return;
        form.querySelectorAll('input').forEach(input=>input.checked=false);
        form.querySelector('[data-feedback]').textContent='';
        form.querySelector('.he-hint').open=false;
        form.classList.add('he-review-target');
        const legend=form.querySelector('legend');legend.tabIndex=-1;
        legend.focus({preventScroll:true});legend.scrollIntoView({block:'start',behavior:'instant'});
        quiz.querySelector('[data-quiz-status]').textContent='בחרו תשובה ובדקו אותה. השאלה נשארת ברשימת החזרה עד לתשובה נכונה.';
    });
    renderList();
    if(reviewOnly){const summary=body.querySelector('[data-review-panel]>summary');summary.tabIndex=-1;summary.focus({preventScroll:true});summary.scrollIntoView({block:'start'});}
}
