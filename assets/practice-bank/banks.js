(() => {
  'use strict';
  const init = () => {
    const root = document.documentElement;
    const main = document.querySelector('main');
    const hero = main?.querySelector(':scope > header') || document.querySelector('body > header');
    const heading = hero?.querySelector('h1');
    const search = document.getElementById('search');
    const filter = search?.closest('.filters,.toolbar-grid,.toolbar');
    const field = search?.closest('.field,label');
    const controls = filter?.closest('#controls,#tools,.panel,.tools');
    if (root.dataset.upbMounted || !hero || !heading || !search || !field || !controls || !filter) return;

    const id = name => document.getElementById(name);
    const file = location.pathname.split('/').at(-1);
    const bankIcons = {
      'Arrays_Questions_Bank.html':'icons/data_tables.png',
      'String_Questions_Bank.html':'icons/explanation.png',
      'Matrices_Questions_Bank.html':'icons/matrices.png',
      'Classes_And_Objects_Questions_Bank.html':'assets/practice-bank/classes.svg',
      'Queue_Questions_Bank.html':'assets/practice-bank/queue.svg',
      'Linked_List_Questions_Bank.html':'icons/sequences.png',
      'Binary_Tree_Bank.html':'icons/transformations.png',
      'Recursion_Bank.html':'icons/reset.png',
      'Complexity_Questions_Bank.html':'icons/function_graphs.png'
    };
    const printMode = id('print-mode');
    const printNodes = printMode ? [printMode.closest('.toolbar')] : [
      'print-questions','print-solutions','print-selected','printQ','printS','printBoth','print','printSolutions'
    ].map(id).filter(Boolean);
    if (!printNodes.length || printNodes.some(n => !n || !controls.contains(n))) return;
    const make = (tag,cls,label) => {
      const n = document.createElement(tag);
      n.className = cls;
      if(label) n.textContent = label;
      return n;
    };
    const icon = (name,cls) => {
      const img=make('img',cls);
      img.setAttribute('src','../../'+name);
      img.width=img.height=32;
      img.alt='';
      img.setAttribute('aria-hidden','true');
      return img;
    };
    root.dataset.upbMounted='true';
    const addSectionIcons=()=>{
      for (const h of main.querySelectorAll(':scope > section > h2, :scope > section > .unit-banner > h2, #practice > section > h2')) {
        if(!h.querySelector('img,svg,.library-icon'))h.prepend(icon(bankIcons[file] || 'icons/computer.png','upb-section-icon'));
      }
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addSectionIcons,{once:true});
    else addSectionIcons();
    controls.classList.add('upb-controls');
    filter.classList.add('upb-filter-grid');
    field.classList.add('upb-search-field');
    const searchLabel=field.matches('label')?field:field.querySelector('label');
    if(searchLabel) {
      const labelText=[...searchLabel.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
      if(labelText)labelText.textContent='חיפוש במאגר';
    }
    const toolbar=make('div','upb-toolbar');
    const toggle=(kind,label)=> {
      const button=make('button','upb-toggle',label);
      button.type='button';
      button.setAttribute('aria-controls','upb-'+kind);
      const panel=make('div','upb-panel upb-'+kind);
      panel.id='upb-'+kind;
      return [button,panel];
    };
    const filters=toggle('filter','סינון');
    const prints=toggle('print','הדפסה');
    const panelState=([button,panel],open)=> {
      button.setAttribute('aria-expanded',String(open));
      panel.hidden=!open;
    };
    const togglePairs=[filters,prints];
    const reset=id('reset')||id('clear')||id('clear-filters');
    const originals=[];
    const move=(node,target)=>{
      const place=document.createComment('practice bank native control');
      node.before(place);
      target.append(node);
      originals.push([node,place,target]);
    };
    controls.prepend(toolbar);
    move(field,toolbar);
    toolbar.append(filters[0],prints[0]);
    // Only the banks' adapters determine eligibility and navigate. No DOM
    // search/reveal handler (including filter-clearing deep links) is reused.
    const random=make('button','upb-toggle','שאלה רנדומלית');
    random.type='button';
    random.id='upb-random';
    random.disabled=true;
    const randomStatus=make('div','upb-random-status');
    randomStatus.id='upb-random-status';
    randomStatus.setAttribute('role','status');
    randomStatus.setAttribute('aria-live','polite');
    randomStatus.setAttribute('aria-atomic','true');
    random.setAttribute('aria-describedby',randomStatus.id);
    toolbar.append(random,randomStatus);
    const noRandom='אין שאלות לבחירה בסינון הנוכחי.';
    const sayRandom=text=>{
      if(randomStatus.textContent!==text)randomStatus.textContent=text;
    };
    const cardKey=node=>node?.dataset.questionId||node?.dataset.id||node?.id;
    let adapter, lastRandom, priorFocus;
    const keyFor=item=>item instanceof Element?cardKey(item):item.id;
    const findKey=(items,key)=>items.findIndex(item=>keyFor(item)===key);
    const readHash=()=>{
      try{
        const hash=decodeURIComponent(location.hash.slice(1));
        const node=document.getElementById(hash);
        return cardKey(node?.closest('article,.question-card'))||hash;
      }catch{return '';}
    };
    const refreshRandom=()=>{
      if(!adapter)return;
      const items=adapter.eligible();
      random.disabled=items.length===0;
      if(random.disabled)sayRandom(noRandom);
      else if(randomStatus.textContent===noRandom||(lastRandom&&findKey(items,lastRandom)<0))sayRandom('');
    };
    window.PracticeBankRandom={
      register(config){
        if(adapter)return;
        adapter=config;
        // Observe only the native count, not the entire bank. Input/change
        // keeps the availability fresh while a bank's filter is debounced.
        if(config.watch)new MutationObserver(refreshRandom).observe(config.watch,{childList:true,subtree:true,characterData:true});
        controls.addEventListener('input',()=>queueMicrotask(refreshRandom));
        controls.addEventListener('change',()=>queueMicrotask(refreshRandom));
        priorFocus=readHash();
        document.addEventListener('focusin',e=>{
          const card=e.target.closest('article,.question-card');
          const id=cardKey(card);
          if(id)priorFocus=id;
        });
        window.addEventListener('hashchange',()=>{priorFocus=readHash();lastRandom=null;});
        refreshRandom();
      }
    };
    random.addEventListener('click',()=>{
      if(!adapter)return;
      const items=adapter.eligible();
      if(items.length===0){refreshRandom();return;}
      const current=adapter.current?.()||priorFocus||lastRandom;
      const omit=items.length>1?findKey(items,current):-1;
      // Uniform index into the pool, skipping one existing index. No
      // sampling loop, duplicate bias, or retries for a two-question pool.
      let i=Math.floor(Math.random()*(items.length-(omit>=0?1:0)));
      if(omit>=0&&i>=omit)i++;
      const item=items[i], key=keyFor(item), node=adapter.show(item);
      if(!node||node.hidden||node.classList.contains('hidden')){refreshRandom();return;}
      lastRandom=priorFocus=key;
      node.querySelectorAll('details.solution[open],details.solution-detail[open]').forEach(d=>{d.open=false;});
      const focus=node.querySelector('h3,h2')||node;
      if(!focus.hasAttribute('tabindex'))focus.tabIndex=-1;
      focus.classList.add('upb-random-focus');
      focus.focus({preventScroll:true});
      try{focus.scrollIntoView({behavior:'instant',block:'start',inline:'nearest'});}
      catch{focus.scrollIntoView({block:'start',inline:'nearest'});}
      sayRandom('נבחרה שאלה רנדומלית: '+(focus.textContent.trim()||key));
    });
    toolbar.append(filters[1],prints[1]);
    move(filter,filters[1]);
    if(reset&&controls.contains(reset))move(reset,filters[1]);
    printNodes.forEach(node=>move(node,prints[1]));
    for (const extra of ['print-scope','printHelp','clearPicks']) {
      const node=id(extra);
      if (node&&controls.contains(node)&&!prints[1].contains(node)) move(node,prints[1]);
    }
    for (const pair of togglePairs) {
      const [button,panel]=pair;
      panelState(pair,false);
      button.addEventListener('click',()=>{
        const open=panel.hidden;
        togglePairs.forEach(other=>panelState(other,other===pair&&open));
      });
      const onEscape=e=> {if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();panelState(pair,false);button.focus();}};
      panel.addEventListener('keydown',onEscape);
      button.addEventListener('keydown',onEscape);
    }
    // Restore precisely the native ancestry and sibling order for browser print.
    // App-specific listeners and their selected/filter state stay on the original nodes.
    let printLayout=false;
    const media=window.matchMedia('print');
    const enablePrintLayout=()=>{
      if(printLayout)return;
      printLayout=true;
      for(const [node,place] of originals)place.after(node);
    };
    const restoreScreen=()=>{
      if(!printLayout)return;
      printLayout=false;
      for(const [node,,target] of originals)target.append(node);
      toolbar.prepend(field);
    };
    const bindPrint=()=>{
      window.addEventListener('beforeprint',enablePrintLayout);
      window.addEventListener('afterprint',restoreScreen);
      media.addEventListener?.('change',event=>event.matches?enablePrintLayout():restoreScreen());
      if(media.matches)enablePrintLayout();
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindPrint,{once:true});
    else bindPrint();
  };
  init();
})();
