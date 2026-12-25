// Browser-only Java/C# examples. No transpiler, compiler or server is required.
let examples = {}, guides = {};
let language = 'java';
try { if (localStorage.getItem('algolab:code-language') === 'csharp') language = 'csharp'; } catch {}
export async function loadCodeExamples() {
    const files = ['code-foundations.json', 'code-structures.json', 'code-techniques.json'];
    const groups = await Promise.all(files.map(async name => {
        const response = await fetch(new URL(name, import.meta.url));
        if (!response.ok) throw new Error('לא ניתן לטעון את דוגמאות הקוד');
        return response.json();
    }));
    examples = Object.assign({}, ...groups);
    const response = await fetch(new URL('example-guide.json', import.meta.url));
    if (!response.ok) throw new Error('לא ניתן לטעון את הפלט הצפוי');
    guides = await response.json();
}
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function highlight(line) {
    const tokens = line.match(/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:public|private|protected|static|class|interface|extends|implements|new|return|if|else|for|while|do|break|continue|switch|case|default|try|catch|throw|throws|using|import|void|int|long|double|float|char|boolean|bool|string|String|true|false|null|final|readonly|this|out|ref|var)\b|\b\d+\b|[^\w\s]|\s+|\w+/g) || [];
    return tokens.map(t => t.startsWith('//') ? `<span class="he-comment">${escape(t)}</span>` : /^("|')/.test(t) ? `<span class="he-string">${escape(t)}</span>` : /^(public|private|protected|static|class|interface|extends|implements|new|return|if|else|for|while|do|break|continue|switch|case|default|try|catch|throw|throws|using|import|void|int|long|double|float|char|boolean|bool|string|String|true|false|null|final|readonly|this|out|ref|var)$/.test(t) ? `<span class="he-keyword">${escape(t)}</span>` : escape(t)).join('');
}
export function createCodeCard(context) {
    const data = examples[context.lesson.id];
    if (!data) throw new Error('חסרה דוגמת קוד לשיעור ' + context.lesson.id);
    const el = document.createElement('section');
    el.className = 'card code-panel he-code-panel';
    el.innerHTML = `<header class="code-panel__head he-code-head"><h2 class="card__title">דוגמת קוד</h2>
        <div class="he-language-tabs" role="group" aria-label="שפת התכנות"><button type="button" data-language="java" dir="ltr">Java</button><button type="button" data-language="csharp" dir="ltr">C#</button></div></header>
        <div class="he-code-actions"><button type="button" data-view aria-pressed="false">הצגת התוכנית המלאה</button><button type="button" data-copy>העתקת התוכנית</button><button type="button" data-download>הורדת הקוד</button><button type="button" data-expand aria-expanded="false">הרחבה</button></div>
        <pre class="code" dir="ltr" tabindex="0" aria-label="דוגמת קוד עם מספרי שורות"><code></code></pre>
        <p class="he-view-note"></p><details class="he-example"><summary>דוגמה ופלט צפוי</summary><p>הפלט הוא של התוכנית המלאה, עם הנתונים המוגדרים בקוד ההפעלה. הוא אינו הפלט של שלב ההמחשה הנוכחי.</p><h3>קוד ההפעלה</h3><pre dir="ltr" tabindex="0" data-main></pre><h3>פלט צפוי</h3><pre dir="ltr" tabindex="0" data-output></pre></details><p class="he-code-note"></p><span class="he-code-status" role="status" aria-live="polite"></span>`;
    const pre = el.querySelector('pre'), code = el.querySelector('code'), status = el.querySelector('[role=status]');
    let currentStep = 0, full = false;
    function update(step) { currentStep = step; render(); }
    function render() {
        const meta = guides[context.lesson.id][language], lines = data[language].split('\n');
        const focus = data[language + 'Lines']?.[currentStep] || [];
        let ranges = meta.methods.filter(m => focus.some(n => n >= m.start && n <= m.end));
        if (!ranges.length) ranges = [meta.defaultMethod];
        let previous = 0;
        code.innerHTML = lines.map((line, i) => {
            const n = i + 1;
            if (!full && !focus.includes(n) && !ranges.some(m => n >= m.start && n <= m.end)) return '';
            const gap = previous && n > previous + 1 ? '<span class="he-code-gap" aria-label="שורות נוספות בתוכנית המלאה">…</span>' : '';
            previous = n;
            return gap + `<span class="code__line${focus.includes(n) ? ' is-focus' : ''}" data-line="${n}"><i aria-hidden="true">${n}</i><span style="--indent:0">${highlight(line) || ' '}</span></span>`;
        }).join('');
        pre.classList.toggle('has-focus', focus.length > 0);
        el.querySelector('.he-code-note').textContent = data.note;
        el.querySelector('.he-view-note').textContent = full ? 'התוכנית המלאה, מוכנה להעתקה ולהרצה.' : 'קטע ממוקד מהאלגוריתם. ההעתקה וההורדה כוללות את התוכנית המלאה. מספרי השורות מתייחסים לתוכנית המלאה.';
        el.querySelector('[data-main]').textContent = lines.slice(meta.main.start - 1, meta.main.end).join('\n');
        el.querySelector('[data-output]').textContent = meta.output || '(ללא פלט)';
        const view = el.querySelector('[data-view]');
        view.textContent = full ? 'תצוגה ממוקדת' : 'הצגת התוכנית המלאה'; view.setAttribute('aria-pressed', String(full));
        for (const button of el.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === language));
        pre.setAttribute('aria-label', 'דוגמת קוד ב־' + (language === 'java' ? 'Java' : 'C#'));
        const first = code.querySelector('.is-focus');
        pre.scrollTop = first && !el.classList.contains('is-expanded') ? Math.max(0, first.offsetTop - pre.offsetTop - 40) : 0;
    }
    el.addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.dataset.language) {
            language = button.dataset.language;
            try { localStorage.setItem('algolab:code-language', language); } catch {}
            render();
        } else if (button.hasAttribute('data-view')) { full = !full; render();
        } else if (button.hasAttribute('data-copy')) {
            try { await navigator.clipboard.writeText(data[language]); status.textContent = 'הקוד הועתק'; }
            catch { let fallback = el.querySelector('textarea'); if (!fallback) { fallback = document.createElement('textarea'); fallback.className = 'he-copy-fallback'; fallback.setAttribute('aria-label', 'התוכנית המלאה להעתקה'); fallback.dir = 'ltr'; el.append(fallback); } fallback.value = data[language]; fallback.focus(); fallback.select(); status.textContent = 'התוכנית המלאה סומנה. לחצו Ctrl+C להעתקה.'; }
        } else if (button.hasAttribute('data-download')) {
            const url = URL.createObjectURL(new Blob([data[language]], {type:'text/plain;charset=utf-8'}));
            const a = document.createElement('a'); a.href = url; a.download = language === 'java' ? 'Example.java' : 'Example.cs'; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
        } else if (button.hasAttribute('data-expand')) {
            const expanded = el.classList.toggle('is-expanded');
            button.setAttribute('aria-expanded', String(expanded)); button.textContent = expanded ? 'צמצום' : 'הרחבה';
        }
    });
    render();
    return { el, update };
}
