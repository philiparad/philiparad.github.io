(()=>{
'use strict';
const params=new URLSearchParams(location.search);
if(!params.has('practice'))return;
const {name,rows,path,index,icon}=JSON.parse(document.getElementById('focus-data').textContent);
const el=(type,text,cls)=>{const n=document.createElement(type);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn,cls)=>{const n=el('button',label,cls);n.type='button';n.onclick=fn;return n};
const link=(label,url)=>{const a=el('a',label);a.href=url;return a};
const read=(key,d=null)=>{try{return JSON.parse(localStorage.getItem(key))??d}catch{return d}};
let warning=false;
function write(k,v){try{localStorage.setItem(k,v)}catch{warning=true}}
let restore=()=>{},serial=0;
const getCard=([code,id])=>{
 if(index===5)return document.getElementById(code);
 if([4,9].includes(index))return document.querySelector('article[data-id="'+CSS.escape(code)+'"]');
 if(index===7||index===8)return document.querySelector('article.card');
 return document.getElementById(id);
};
function shell(){
 const serialHere=++serial;document.documentElement.classList.remove('pv-transition');
 restore();
 const ref=decodeURIComponent(location.hash.slice(1)),i=ref?rows.findIndex(x=>x[1]===ref||x[0]===ref):0;
 if(i<0)return;
 const q=rows[i], [code,id,title,unit,level]=q,card=getCard(q);
 if(!card||!card.querySelector('details.solution,details.solution-detail'))return;
 const token=path+'#'+id,k='practice11.'+token,original=card.parentNode,place=document.createComment('practice');
 const host=el('div');host.id='practice11';host.dir='rtl';
 const shadow=host.attachShadow({mode:'open'});
 const style=el('style',document.querySelector('#focus-style').textContent);
 shadow.append(style);
 const box=el('main'),nav=el('nav'),head=el('header'),row=el('div',null,'row'),area=el('section'),help=el('div',null,'tools'),meter=el('progress'),note=el('p',null,'notice');
 const titleNode=el('h1');titleNode.tabIndex=-1;
 const go=j=>{if(j!==i&&rows[j])location.hash=rows[j][1]};
 function message(t){note.textContent=warning?'השמירה המקומית אינה זמינה. '+t:t}
 note.setAttribute('role','status');
 write('cs.practice.v1.last',token);
 const home=link('חזרה למרכז','../index.html'),full=link('המאגר המלא והדפסה',location.pathname.split('/').pop()+'#'+id);
 const lang=document.querySelector('#practice-bank-code-language');
 const modelBank=index>=10;
 const modelTitleOverrides={"DFA-044":[["בצורה ",false],["aᵐbⁿcᵏ",true],[", כאשר ",false],["m,n≥0",true],[" ו-",false],["k≥1",true]],"DFA-056":[["בצורה ",false],["aᵐbⁿcˣ",true],[", ",false],["m≥0, n≥2, x≥1",true]],"DFA-057":[["בצורה ",false],["(02)ⁱ1ʲ",true],[", ",false],["i≥0, j≥2",true]],"DFA-104":[["בלוקי ",false],["a/b",true],[" באורך לפחות ",false],["2",true],[", מתחילים ומסתיימים באותו תו, כל בלוק מסתיים ב-",false],["c",true]],"DFA-115":[["בצורה ",false],["(ac)²ⁿbʲcᵏ",true],[", מעריכים אי-שליליים וגם מספר התווים מתוך ",false],["{b, c}",true],[" בחלוקה ל-",false],["2",true],[" נותן שארית ",false],["0",true]],"RL-105":[["האם ",false],["comp(L2)",true],[" היא שפת כל המילים המכילות ",false],["11",true],["?",false]],"RL-115":[["האם ",false],["R(L1)≠L1",true],["?",false]],"TM-023":[["מימוש ",false],["Transform / transform",true]],"TM-019":[["מימוש ",false],["IsValid / isValid",true]]};
 const modelTitleParts=r=>modelTitleOverrides[r[0]]||[...document.getElementById(r[1]).querySelector(':scope>.qtitle').childNodes].filter(n=>n.textContent).map(n=>[n.textContent,n.nodeName==='BDI']);
 const showLang=!modelBank||(!!lang&&!!card.querySelector('[data-code-lang]'));
 const langBox=el('div',null,'row');langBox.setAttribute('role','group');langBox.setAttribute('aria-label','שפת קוד');
 function syncLang(){for(let b of langBox.children)b.setAttribute('aria-pressed',String(document.documentElement.dataset.codeLanguage===b.dataset.lang))}
 if(showLang)for(let [n,l] of [['C#','csharp'],['Java','java']]){
  const b=button(n,()=>{const source=[...lang.querySelectorAll('button')].find(x=>x.textContent.trim()===n);source?.click();syncLang()});b.dir='ltr';b.dataset.lang=l;langBox.append(b)
 }
 syncLang();nav.append(home,full);if(showLang)nav.append(langBox);
 let badge=el('div',null,'badge'),img=el('img');img.src='../../'+icon;img.alt='';badge.append(img,el('strong',name));
 const count=el('span','שאלה '+(i+1)+' מתוך '+rows.length);row.append(badge,count);
 meter.value=i+1;meter.max=rows.length;meter.setAttribute('aria-label','מיקום במאגר');
 const meta=el('div',null,'meta'),cid=el('bdi',code);cid.dir='ltr';meta.append(el('span',unit),el('span','רמה '+level),cid);
 
 const renderedMathTitle=typeof window.upbRenderMathTitle==='function'&&window.upbRenderMathTitle(titleNode,code,title,modelBank?modelTitleParts(q):null)===true;
 if(!renderedMathTitle){
 if(modelBank){for(const [part,ltr] of modelTitleParts(q)){if(ltr){const token=el('bdi',part.replace(/[⟦⟧]/g,''));token.dir='ltr';titleNode.append(token)}else titleNode.append(part.replace(/[⟦⟧]/g,''))}}else for(let part of title.split(/([A-Za-z_][A-Za-z_0-9]*(?:\.[A-Za-z_]\w*)*(?:\(\)|\[\w*\])?)/g)){
  if(/^[A-Za-z_]/.test(part)){const t=el('bdi',part);t.dir='ltr';titleNode.append(t)}else titleNode.append(part)
 }
 }
 head.append(row,meter,meta,titleNode);
 const before=button('→ הקודמת',()=>go(i-1)),next=button('הבאה ←',()=>go(i+1),'primary');
 before.disabled=!i;next.disabled=i===rows.length-1;
 const pager=el('div',null,'row');
 const rnd=button('שאלה רנדומלית',()=>go((i+1+Math.floor(Math.random()*(rows.length-1)))%rows.length));
 const jump=el('select');jump.setAttribute('aria-label','מעבר לשאלה');rows.forEach((r,j)=>{let label=r[2];if(typeof window.upbPlainMathTitle==='function')label=window.upbPlainMathTitle(r[0],r[2])??label;else if(modelBank)label=modelTitleParts(r).map(([part,ltr])=>ltr?'\u2066'+part.replace(/[⟦⟧]/g,'')+'\u2069':part.replace(/[⟦⟧]/g,'')).join('');jump.add(new Option((j+1)+' · '+label,j))});jump.value=i;jump.onchange=()=>go(+jump.value);
 pager.append(before,jump,rnd,next);
 const origHidden=card.hidden;
 const details=[...card.children].filter(n=>n.tagName==='DETAILS'&&!n.matches('.source,.scratch'));
 const sol=details.find(n=>n.matches('.solution,.solution-detail'));
 if(!sol)return;
 const slots=[],marked=[];
 const hide=n=>{if(n){n.classList.add('pv-skip');marked.push(n)}};
 const clean=[
 ':scope>.meta,:scope>h3,:scope>.scratch,:scope>.actions',
 ':scope>.qhead,:scope>.student-tools,:scope>.prompt>h4:first-child',
 ':scope>.paper-head,:scope>h3,:scope>.idline,:scope>textarea,:scope>.actions',
 ':scope>.qhead,:scope>.student-tools,:scope>.prompt>h4:first-child',
 ':scope>.question>h3:first-child,:scope>.row,:scope>textarea',
 ':scope>.qheading,:scope>.question-controls,:scope>.scratch',
 ':scope>.qhead,:scope>.qactions,:scope>.scratch',
 ':scope>.questionhead,:scope>.questionhead+p.small,:scope>.buttons,:scope>.line',
 ':scope>.questionhead,:scope>.questionhead+p.small,:scope>.buttons,:scope>.line',
 ':scope>.question>h3:first-child,:scope>.row,:scope>textarea'
 ];
 card.querySelectorAll(modelBank?':scope>.qtitle,:scope>.actions':clean[index]).forEach(hide);card.querySelectorAll('a[href^="#sol-"],a[href^="#exercise-"]').forEach(hide);
 const savedOpen=details.map(n=>n.open);
 const drafts=el('details'),draft=el('textarea');draft.dir='auto';draft.placeholder='כתבו דרך פתרון או קוד…';draft.setAttribute('aria-label','טיוטה אישית');draft.value=read(k+'.draft','');draft.oninput=()=>{write(k+'.draft',JSON.stringify(draft.value));if(warning)message('')};drafts.append(el('summary','טיוטה אישית במכשיר זה'),draft);
 const slot=el('slot');area.append(slot);
 const hints=el('div',null,'hints');
 for(let [j,d] of details.entries()){
  const marker=document.createComment('reveal');d.before(marker);d.open=false;
  const isSolution=d===sol,slotname='panel'+j;
  d.slot=slotname;d.classList.add('pv-panel');
  const holder=el('div'),target=el('slot');target.name=slotname;holder.hidden=true;holder.id=slotname;holder.append(target);
  const b=button(isSolution?'פתרון והסבר':'רמז '+(j+1),()=>{
   if(index===3)d.querySelector('summary').click();else d.open=!d.open;holder.hidden=!d.open;b.setAttribute('aria-expanded',String(d.open))
  },isSolution?'answer':'hint');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',slotname);
  const line=el('div');line.append(b,holder);hints.append(line);slots.push([d,marker]);host.append(d)
 }
 const status=el('section',null,'status');status.append(el('strong','בדיקה עצמית'));
 const done=card.querySelector('.done-q'),sel=card.querySelector('select.status,select.progress');
 const recordKey=['','','','','classes-objects-progress-v1','','','binary-tree-bank-v1','recursion-bank-v1','csbank:complexity-csharp:1'][index];
 function current(){
  if(done)return done.checked?'done':read(k+'.review')?'review':'new';
  if(sel)return index===0?(['new','started','help','review','done'][+sel.value]||'new'):sel.value;
  const data=read(recordKey,{});let value=data.records?.[code]?.status;
  if([7,8].includes(index))value=data.events?.filter(x=>x.id===code).at(-1)?.outcome;
  return ['self','correct'].includes(value)?'done':value?'review':'new'
 }
 const result=el('span');const buttons=el('div',null,'tools');
 function refresh(){const val=current();result.textContent=({done:'סומן כפתור',review:'לחזרה',new:'טרם סומן',help:'פתרתי בעזרה',started:'בתהליך'})[val]||val;for(let b of buttons.children)b.setAttribute('aria-pressed',String(b.dataset.value===val))}
 function mark(val){
  if(done){write(k+'.review',JSON.stringify(val==='review'));done.checked=val==='done';done.dispatchEvent(new Event('change',{bubbles:true}))}
  else if(sel){sel.value=index===0?(val==='done'?'4':'3'):val;sel.dispatchEvent(new Event('change',{bubbles:true}))}
  else {const re=val==='done'?/הבנתי|פתרתי לפי בדיקה עצמית/:/צריך לחזור|צריך עוד תרגול/;const b=[...card.querySelectorAll(':scope>.toolbar button,:scope>.buttons button')].find(x=>re.test(x.textContent));if(!b)return message('לסימון התקדמות פתחו את המאגר המלא.');b.click()}
  if(modelBank)card.hidden=false;refresh();message(result.textContent)
 }
 for(let [label,val] of [['פתרתי','done'],['צריך לחזור','review']]){let b=button(label,()=>mark(val));b.dataset.value=val;buttons.append(b)}
 status.append(result,buttons);refresh();const onCheck=()=>queueMicrotask(refresh);card.addEventListener('click',onCheck);
 const copy=button('העתקת קישור',async()=>{try{await navigator.clipboard.writeText(location.href);message('הקישור הועתק')}catch{window.prompt('קישור לשאלה',location.href)}});
 const fav=button('שמירה לתרגול',()=>{write(k+'.star',JSON.stringify(!read(k+'.star')));updateStar()});
 function updateStar(){fav.setAttribute('aria-pressed',String(!!read(k+'.star')));fav.textContent=read(k+'.star')?'נשמר לתרגול':'שמירה לתרגול'}updateStar();
 help.append(copy,fav);box.append(nav,head,area,drafts,hints,status,note,pager,help);shadow.append(box);
 card.before(place);card.hidden=false;card.classList.add('pv-card');host.prepend(card);document.body.append(host);document.documentElement.classList.add('pv-active');
 restore=()=>{card.removeEventListener('click',onCheck);for(let [j,[d,m]] of slots.entries()){d.removeAttribute('slot');d.classList.remove('pv-panel');d.open=savedOpen[j];m.replaceWith(d)}marked.forEach(n=>n.classList.remove('pv-skip'));card.classList.remove('pv-card');card.hidden=origHidden;place.replaceWith(card);host.remove();document.documentElement.classList.remove('pv-active');restore=()=>{}};
 if(warning)message('');
 requestAnimationFrame(()=>{if(serialHere===serial){titleNode.focus({preventScroll:true});window.scrollTo(0,0)}});
}
window.addEventListener('hashchange',()=>{document.documentElement.classList.add('pv-transition');restore()},true);
window.addEventListener('hashchange',()=>requestAnimationFrame(shell));
window.addEventListener('load',()=>requestAnimationFrame(shell),{once:true});
})();
