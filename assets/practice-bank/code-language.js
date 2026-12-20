/* One selection per bank page; the same selection applies to prompts and solutions. */
(() => {
  'use strict';
  const root = document.documentElement;
  const storageKey = 'practice-bank-code-language-v1';
  const isLanguage = value => value === 'csharp' || value === 'java';
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  root.dataset.codeLanguage = isLanguage(saved) ? saved : 'csharp';

  const mount = () => {
    if (!document.querySelector('[data-code-lang="java"]') &&
        !root.hasAttribute('data-dynamic-dual-code')) return;
    const controls = document.querySelector('[data-code-language-controls],.upb-toolbar') ||
      document.querySelector('main > header,body > header,h1');
    if (!controls || document.getElementById('practice-bank-code-language')) return;
    const toggle = document.createElement('div');
    toggle.id = 'practice-bank-code-language';
    toggle.className = 'bank-code-language';
    toggle.setAttribute('role','group');
    toggle.setAttribute('aria-label','שפת קוד');
    const label = document.createElement('span');
    label.textContent = 'שפת קוד';
    label.setAttribute('aria-hidden','true');
    toggle.append(label);
    const choices = new Map();
    const render = () => choices.forEach((button, value) =>
      button.setAttribute('aria-pressed', String(root.dataset.codeLanguage === value)));
    for (const [value,title] of [['csharp','C#'],['java','Java']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dir = 'ltr';
      button.textContent = title;
      button.addEventListener('click', () => {
        root.dataset.codeLanguage = value;
        try { localStorage.setItem(storageKey,value); } catch {}
        render();
        document.dispatchEvent(new CustomEvent('bank-code-language-change',{detail:{language:value}}));
      });
      choices.set(value,button);
      toggle.append(button);
    }
    render();
    if (controls.matches('h1')) controls.after(toggle);
    else controls.append(toggle);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
