/* EDD native V2 bank migration candidate. Original SVG is always retained.
   The immutable alpha.14 renderer supplies the screen SVG; existing mobile and
   native A4 layouts remain unchanged pending separate release QA. */
(() => {
  'use strict';
  const R=window.EducationalVisualRenderer;
  const bank=document.documentElement.dataset.eddV2Bank;
  const models=window.EDDBankV2Models?.[bank];
  if (!R || !Array.isArray(models)) return;
  const css=document.createElement('style');
  css.textContent=`
    [data-edd-v2-native]{display:none!important}
    @media screen and (min-width:700px){
      svg[data-edd-v2-legacy]:has(+[data-edd-v2-native][data-edd-ready="true"]){display:none!important}
      [data-edd-v2-native][data-edd-ready="true"]{display:block!important;min-width:0;max-width:100%;margin:.4rem auto;direction:ltr}
    }
  `;
  document.head.append(css);
  function find(m) {
    if (bank==='binary-tree'||bank==='recursion')
      return Array.from(document.querySelectorAll('figure[data-diagram-id]')).filter(f=>f.dataset.diagramId===m.key).map(f=>f.querySelector(':scope > svg')).filter(Boolean);
    if (bank==='linked-list')
      return Array.from(document.querySelectorAll('figure[data-edd-v2-key]')).filter(f=>f.dataset.eddV2Key===m.key).map(f=>f.querySelector(':scope > svg')).filter(Boolean);
    if (bank==='strings') return Array.from(document.querySelectorAll('svg[data-edu-diagram-required]')).filter(s=>s.querySelector('title[id="idx-title"]'));
    const cards=bank==='queue'?Array.from(document.querySelectorAll('.question-card[data-id]')).filter(c=>c.dataset.id===m.question):Array.from(document.querySelectorAll('article.question[id]')).filter(c=>c.id===m.question);
    const ordinal=Number(m.key.split(':').at(-1));
    return cards.map(c=>Array.from(c.querySelectorAll(bank==='queue'?'figure svg':'svg[data-edd-style]'))[ordinal-1]).filter(Boolean);
  }
  function convert(old,m){
    if (old.nextElementSibling?.hasAttribute('data-edd-v2-native')) {
      if(old.nextElementSibling.shadowRoot) return;
      old.nextElementSibling.remove();
    }
    try {
      const str=R.render(m.type,m.data,{title:m.title});
      const doc=new DOMParser().parseFromString(str,'image/svg+xml');
      if(doc.querySelector('parsererror')||doc.documentElement.localName!=='svg')throw Error('Invalid SVG output');
      const svg=document.importNode(doc.documentElement,true);
      if(m.options.head) svg.querySelectorAll('[data-semantic-reference="Head"]').forEach(t=>t.textContent=m.options.head);
      if(m.options.tail) svg.querySelectorAll('[data-semantic-reference="Tail"]').forEach(t=>t.textContent=m.options.tail);
      const w=svg.viewBox.baseVal.width;
      const h=svg.viewBox.baseVal.height;
      if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Invalid SVG geometry');
      const wrap=document.createElement('div'); wrap.dataset.eddV2Native=m.key;
      wrap.dataset.eddReady='true'; wrap.dataset.eddV2Version='2.0.0-alpha.14';
      const shadow=wrap.attachShadow({mode:'open'}); const style=document.createElement('style');
      style.textContent=':host{contain:layout;direction:ltr} .viewport{max-width:100%;overflow-x:auto;padding:2px;box-sizing:border-box;overscroll-behavior-inline:contain} svg{display:block;height:auto;margin:0 auto;max-width:none;} .viewport:focus-visible{outline:2px solid #244d87;outline-offset:-2px}';
      const viewport=document.createElement('div');viewport.className='viewport';
      viewport.setAttribute('role','group');viewport.setAttribute('aria-label',m.title);
      svg.setAttribute('width',String(w));svg.setAttribute('height',String(h));svg.style.width=w+'px';
      viewport.append(svg);shadow.append(style,viewport);
      old.setAttribute('data-edd-v2-legacy','true');old.after(wrap);
      const update=()=>viewport.tabIndex=viewport.scrollWidth>viewport.clientWidth+1?0:-1;
      const ro=new ResizeObserver(update);ro.observe(viewport);update();
      wrap.addEventListener('edd-detached',()=>ro.disconnect(),{once:true});
    } catch(e) {
      old.dataset.eddV2Error=String(e.message||e);
      // Never hide the original if rendering fails.
    }
  }
  function upgrade(){
    for(const m of models)for(const old of find(m))convert(old,m);
  }
  // Hash navigation, filtering and print builds may reconstruct the bank DOM.
  // Observe additions only; the renderer's own insertion is idempotent.
  let queued=false;
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;upgrade()})}};
  const observer=new MutationObserver(changes=>{
    for(const c of changes){for(const n of c.removedNodes){if(n.nodeType!==1)continue;if(n.hasAttribute('data-edd-v2-native'))n.dispatchEvent(new Event('edd-detached'));for(const el of n.querySelectorAll('[data-edd-v2-native]'))el.dispatchEvent(new Event('edd-detached'))}}
    if(changes.some(c=>c.addedNodes.length))schedule();
  });
  observer.observe(document.body,{childList:true,subtree:true});upgrade();
})();
