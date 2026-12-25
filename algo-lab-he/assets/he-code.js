// Browser-only Java/C# examples. No transpiler, compiler or server is required.
let examples = {};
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
        <div class="he-code-actions"><button type="button" data-copy>העתקה</button><button type="button" data-download>הורדת הקוד</button><button type="button" data-expand aria-expanded="false">הרחבה</button></div>
        <pre class="code" dir="ltr" tabindex="0" aria-label="דוגמת קוד עם מספרי שורות"><code></code></pre>
        <p class="he-code-note"></p><span class="he-code-status" role="status" aria-live="polite"></span>`;
    const pre = el.querySelector('pre'), code = el.querySelector('code'), status = el.querySelector('[role=status]');
    let currentStep = 0;
    function update(step) {
        currentStep = step;
        const focus = data[language + 'Lines']?.[step] || [];
        pre.classList.toggle('has-focus', focus.length > 0);
        for (const line of code.children) line.classList.toggle('is-focus', focus.includes(Number(line.dataset.line)));
        const first = code.querySelector('.is-focus');
        if (first && !el.classList.contains('is-expanded')) pre.scrollTop = Math.max(0, first.offsetTop - pre.offsetTop - 40);
    }
    function render() {
        code.innerHTML = data[language].split('\n').map((line,i) => `<span class="code__line" data-line="${i+1}"><i aria-hidden="true">${i+1}</i><span style="--indent:0">${highlight(line) || ' '}</span></span>`).join('');
        el.querySelector('.he-code-note').textContent = data.note;
        for (const button of el.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === language));
        pre.setAttribute('aria-label', 'דוגמת קוד ב־' + (language === 'java' ? 'Java' : 'C#'));
        update(currentStep);
    }
    el.addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.dataset.language) {
            language = button.dataset.language;
            try { localStorage.setItem('algolab:code-language', language); } catch {}
            render();
        } else if (button.hasAttribute('data-copy')) {
            try { await navigator.clipboard.writeText(data[language]); status.textContent = 'הקוד הועתק'; }
            catch { const range = document.createRange(); range.selectNodeContents(code); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); status.textContent = 'הקוד סומן. לחצו Ctrl+C להעתקה.'; }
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
