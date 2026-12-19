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
    if (!hero || !heading || !search || !field || !controls || !filter) return;

    const id = name => document.getElementById(name);
    const prefix = new URL('../../',location.href);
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
      img.src=new URL(name,prefix).href;
      img.width=img.height=32;
      img.alt='';
      img.setAttribute('aria-hidden','true');
      return img;
    };
    root.classList.add('upb-active');
    hero.classList.add('upb-hero');
    heading.classList.add('upb-heading');
    heading.prepend(icon(bankIcons[file] || 'icons/computer.png','upb-heading-icon'));
    // Only decorate existing section headings that do not already have an icon.
    for (const h of main.querySelectorAll(':scope > section > h2, :scope > section > .unit-banner > h2, #practice > section > h2')) {
      if(!h.querySelector('img,svg,.library-icon'))h.prepend(icon(bankIcons[file] || 'icons/computer.png','upb-section-icon'));
    }
    const bar=make('nav','upb-nav');
    bar.setAttribute('aria-label','ניווט במאגרי השאלות');
    const portal=make('a','upb-back','חזרה לכל המאגרים');
    portal.href=new URL('computers/',prefix).href;
    bar.append(portal);
    hero.before(bar);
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
    toolbar.append(filters[0],prints[0],filters[1],prints[1]);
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
    window.addEventListener('beforeprint',enablePrintLayout);
    window.addEventListener('afterprint',restoreScreen);
    media.addEventListener?.('change',event=>event.matches?enablePrintLayout():restoreScreen());
    if(media.matches)enablePrintLayout();
  };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
