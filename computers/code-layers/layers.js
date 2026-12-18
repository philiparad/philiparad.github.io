/* Code Layers 1.0.0 • Runs locally. All student text stays in memory. */
(()=>{'use strict';
if(window.CodeLayers) return;
const DATA=window.CodeLayersData;
if(!DATA)return;
const cfg=document.currentScript, bank=cfg.dataset.bank, demo=bank==='demo';
const icon='<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round"><path d="M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17"/></svg>';
const make=(tag,cls='',text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const put=(el,child)=>{el.append(child);return child;};
const button=(s,fn,cls='edge')=>{const b=make('button',cls,s);b.type='button';b.addEventListener('click',fn);return b;};
const stamp=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h;};
const trim=s=>String(s??'').replace(/\r\n?/g,'\n').trim();
const plainMath=s=>s.replace(/\x60([^\x60\n]+)\x60/g,'\u2066$1\u2069').replace(/\\\(([\s\S]*?)\\\)/g,(all,x)=>'\u2066'+x.replace(/\\(?:left|right)\b/g,'').replace(/\\(?:mathtt|texttt|mathrm)\{([^{}]*)\}/g,'$1').replace(/\\,/g,' ').replace(/\\(rightarrow|Leftarrow|le|ge|gt|lt|ldots)\b/g,(_,v)=>({rightarrow:'→',Leftarrow:'⇐',le:'≤',ge:'≥',gt:'>',lt:'<',ldots:'…'})[v]).replace(/\\([#{}_])/g,'$1')+'\u2069');
const textOf=node=>{if(!node)return '';const copy=node.cloneNode(true);copy.querySelectorAll('summary,script,style,figure,svg,pre,textarea,button,.sr-only,.visually-hidden,.screen-only,details,.source-line').forEach(e=>e.remove());copy.querySelectorAll('p,br,div,li,h3,h4').forEach(e=>e.after('\n'));copy.querySelectorAll('bdi[dir=ltr]').forEach(x=>{x.before('\u2066');x.after('\u2069');});return plainMath(trim(copy.textContent).replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n'));};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const codePaint=s=>s.split(/(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:private|public|protected|static|class|this|void|int|double|string|bool|char|new|if|else|return|while|for|foreach|in|break|continue|true|false|null)\b|\b\d+\b|\b[A-Z]\w*(?=\s*\())/g).map((v,i)=>{
 if(i%2===0)return esc(v);
 const c=v.startsWith('//')?'comment':/^['"\d]/.test(v)?'s':/^[A-Z]/.test(v)?'f':'k';
 return '<span class="'+c+'">'+esc(v)+'</span>';
}).join('');
const list=(()=>{const el=document.querySelector('script#questionData,script#bankData');if(!el||demo)return new Map();
 try{const j=JSON.parse(el.textContent);return new Map((Array.isArray(j)?j:j.questions||[]).map(q=>[q.id,q]));}catch{return new Map();}})();
const skin=make('style');
skin.textContent='button[data-code-layers]{display:inline-flex!important;position:static!important;width:fit-content!important;max-width:100%!important;background:#e7f2ff!important;color:#134b8f!important;border:2px solid #b5d1f4!important;box-shadow:none!important;border-radius:11px!important;align-items:center!important;gap:8px!important;margin:9px 0!important;padding:8px 14px!important;min-height:43px;cursor:pointer;font:bold 17px/1.3 "Noto Sans Hebrew",Arial,sans-serif!important}button[data-code-layers] svg{width:22px!important;height:22px!important;flex:none}button[data-code-layers]:hover{background:#d3e7ff!important}button[data-code-layers]:focus-visible{outline:3px solid #cf632d;outline-offset:3px}@media screen{details[data-layer-busy]>:not(summary){display:none!important}}@media print{button[data-code-layers],#code-layers-surface{display:none!important}}';
document.head.append(skin);
const mount=make('div');mount.id='code-layers-surface';document.body.append(mount);
const root=mount.attachShadow({mode:'open'});
const sheet=make('style');sheet.textContent=DATA.css;root.append(sheet);
const dialog=put(root,make('dialog'));dialog.setAttribute('aria-labelledby','title');dialog.lang='he';dialog.dir='rtl';
dialog.innerHTML='<div class="top"><div class="logo">'+icon+'קוד בשכבות</div><bdi class="id" dir="ltr"></bdi><button type="button" aria-label="סגירה" title="סגירה">×</button></div><div class="wrap"><div class="head"><div class="intro"><h2 id="title"></h2><div id="prompt"></div></div><nav class="ribbon" aria-label="מצבי למידה"></nav></div><nav class="stages" aria-label="רמת פירוט"></nav><div id="grid"><div id="display"></div><section class="pane" aria-label="הסבר ותרגול"></section></div><div class="index"></div></div>';
const $=s=>dialog.querySelector(s);
let current=null;
const cards=new WeakMap();
function identify(c){
 if(bank==='5'||bank==='8')return c.querySelector(':scope > p.small')?.textContent.split('·').pop().trim();
 if(bank==='2')return c.dataset.questionId;
 if(['1','6','7'].includes(bank))return c.dataset.id;
 return c.id;
}
function sourceBlocks(c,d,id){
 const q=list.get(id);
 if(['0','3','7'].includes(bank)){
  let blocks=[...d.querySelectorAll('pre')];
  if(!blocks.length)blocks=[...c.querySelectorAll('pre')].filter(p=>!d.contains(p));
  return blocks.map(x=>x.textContent);
 }
 if(bank==='2')return [q?.solutionCode||q?.code];
 if(bank==='4')return [q?.solution];
 return [q?.solution?.code||q?.given_code];
}
function read(c,d){
 const id=identify(c),key=bank+'/'+id,q=list.get(id),p=DATA.plans[key];
 const src=sourceBlocks(c,d,id).map(trim).filter(s=>s.includes(';')||s.includes('{')&&s.includes('}')).join('\n\n');
 const plan=p&&stamp(src)===p.hash&&p.mask.length===src.split('\n').length?p:null;
 const guide=plan&&DATA.guides[key]?.code===src?DATA.guides[key]:null;
 let prompt=guide?.prompt||q?.statement||q?.body||textOf(c.querySelector('.prompt,.qbody article.question,.statement,.qbody'));
 let title=guide?.title||q?.title||trim(c.querySelector('h3')?.textContent)||id;
 const hints=[...c.querySelectorAll(':scope > details')].filter(x=>x!==d&&x.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING).map(textOf).filter(Boolean);
 const explanation=textOf(d);
 return {id,key,c,d,src:plan?src:'',plan,guide,prompt:plainMath(prompt||''),title,hints,explanation,changed:!!p&&!plan};
}
// Keep the host's question and answer media separate. Only materialize a copy on request.
function originalMedia(parent,s,answer){
 if(!s.c)return;
 const host=answer?s.d:s.c;
 const eligible=x=>answer?!x.closest('details:not(.solution):not(.solution-detail)'):
  !x.closest('details,.solution,.hint,[data-placement="solution"],[data-placement="hint"],.screen-only')&&!!(x.compareDocumentPosition(s.d)&Node.DOCUMENT_POSITION_FOLLOWING);
 const media=[...host.querySelectorAll('figure')].filter(x=>eligible(x)&&x.querySelector('svg[viewBox],table'));
 const extra=answer&&s.plan||!answer&&s.plan?.given?[]:[...host.querySelectorAll('pre')].filter(x=>eligible(x)&&!x.closest('figure'));
 if(!media.length&&!extra.length)return;
 const label=(media.length?(extra.length?'תרשימים ונתונים':'תרשימים'):'נתונים')+(answer?' מהפתרון המקורי':' מהשאלה המקורית');
 const fold=put(parent,make('details','originalMedia'));fold.dataset.side=answer?'answer':'question';
 fold.append(make('summary','',label));
 fold.addEventListener('toggle',()=>{
  if(!fold.open||fold.children.length>1)return;
  for(const pre of extra){const block=put(fold,make('pre','',pre.textContent));block.dir='ltr';}
  for(const f of media){
   const fig=put(fold,make('figure'));fig.dataset.eduDiagramException='Preserved figure from the original question bank';
   const cap=f.querySelector('figcaption')?.textContent.trim();
   if(cap)fig.append(make('figcaption','',cap));
   const raw=f.querySelector('svg[viewBox]');
   if(raw){
    const clone=raw.cloneNode(true);
    clone.removeAttribute('hidden');clone.removeAttribute('aria-hidden');clone.style.removeProperty('display');
    // Isolated SVG images cannot inherit typography or paint rules from their parent bank.
    const props=['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','fill-opacity','stroke-opacity','opacity','font-family','font-size','font-style','font-weight','text-anchor','direction','unicode-bidi','dominant-baseline','letter-spacing'];
    const graphics='rect,path,polyline,polygon,circle,ellipse,line,text,tspan,g';
    const targets=clone.querySelectorAll(graphics);
    raw.querySelectorAll(graphics).forEach((from,n)=>{
     const style=getComputedStyle(from);
     for(const prop of props){
      if(!/^(text|tspan)$/.test(from.localName)&&props.indexOf(prop)>8)continue;
      const value=style.getPropertyValue(prop);
      if(value&&!value.includes('url('))targets[n].style.setProperty(prop,value);
     }
    });
    const img=put(fig,make('img'));img.alt=raw.getAttribute('aria-label')||cap||label;
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
    img.title='לחצו לשינוי הגודל';
    const zoom=put(fig,button('הגדלה',()=>{const big=img.classList.toggle('big');zoom.textContent=big?'התאמה לרוחב':'הגדלה';zoom.setAttribute('aria-pressed',String(big));},'secondary'));
    img.onclick=()=>zoom.click();
   }else{
    const source=f.querySelector('table'),table=put(fig,make('table'));table.dir=source.dir||'ltr';
    for(const row of source.rows){const tr=table.insertRow();for(const x of row.cells){const td=put(tr,make(x.localName,'',x.textContent));td.colSpan=x.colSpan;td.rowSpan=x.rowSpan;if(x.scope)td.scope=x.scope;}}
   }
  }
 });
}
function practiceAllowed(d){
 if(!d.isConnected||d.closest('#printHost,.printPage,.print-only,[inert],[aria-hidden=true]')||d.hidden)return false;
 if((bank==='5'||bank==='8')&&typeof examLocked==='function'&&examLocked())return false;
 return !!d.querySelector('summary')&&getComputedStyle(d).display!=='none'&&getComputedStyle(d).visibility!=='hidden';
}
function bind(d){
 const c=d.parentElement;
 if(!c||cards.has(d)||c.closest('#printHost,.printPage,.print-only')||!c.matches('article,.question-card'))return;
 const id=identify(c);if(!id)return;
 const key=bank+'/'+id;
 const b=button('',()=>{if(practiceAllowed(d))openLesson(read(c,d),b);},'');
 b.innerHTML=icon;
 b.append(document.createTextNode(DATA.plans[key]?'קוד בשכבות':'הסבר בשכבות'));
 b.dataset.codeLayers=key;
 b.setAttribute('aria-haspopup','dialog');
 b.setAttribute('aria-label',(DATA.plans[key]?'קוד בשכבות':'הסבר בשכבות')+' · '+id);
 if(DATA.guides[key]){b.dataset.guided='true';b.title='כולל המחשה ומעקב';}
 cards.set(d,b);d.before(b);
}
const selector='details.solution, details.solution-detail';
function scan(n){
 if(n.nodeType!==1)return;
 if(n.matches(selector))bind(n);
 n.querySelectorAll(selector).forEach(bind);
}
if(!demo){
 scan(document.body);
 new MutationObserver(changes=>{
   if(current?.d&&(!current.d.isConnected||!practiceAllowed(current.d)))finish();
   for(const ch of changes)for(const n of ch.addedNodes)scan(n);
 }).observe(document.body,{subtree:true,childList:true});
}
function openLesson(data,opener){
 if(current)return;
 const {plan,guide:g,d}=data;
 const chapters=[...data.hints.map((v,i)=>['רמז '+(i+1),v]),['בדיקה מול המקור',data.explanation||'פתחו את הפתרון המקורי כדי לראות את התרשים ואת דרך הפתרון.']];
 const state={...data,chapters,opener,original:d?.open,stage:0,frame:0,mode:'build',responses:{},notes:{},drafts:{},max:plan?Math.max(...Array.from(plan.mask,Number)):chapters.length};
 current=state;
 $('#title').textContent=data.title;$('.id').textContent=data.id;
 const prompt=$('#prompt');prompt.replaceChildren();
 if(data.prompt){
  if(data.prompt.length>190){const det=put(prompt,make('details'));det.append(make('summary','','נוסח השאלה'),make('p','',data.prompt));}
  else prompt.append(make('p','',data.prompt));
 }
 originalMedia(prompt,state,false);
 const ribbon=$('.ribbon');ribbon.replaceChildren();
 for(const [mode,label] of [['build',plan?'בנייה':'הסבר'],['reverse','שחזור'],['trace','מעקב']]){
  if(mode==='trace'&&!g)continue;
  const b=button(label,()=>{if(mode===state.mode)return;state.mode=mode;state.stage=mode==='reverse'?state.max:0;state.frame=0;render();},'mode');
  b.dataset.mode=mode;ribbon.append(b);
 }
 if(d){d.dataset.layerBusy='1';d.open=true;}
 render();dialog.showModal();dialog.scrollTop=0;
}
function finish(native=false){
 const s=current;if(!s)return;
 current=null;
 if(s.d){delete s.d.dataset.layerBusy;s.d.open=native||s.original;}
 dialog.close();
 if(native&&s.d){s.d.scrollIntoView({block:'start'});s.d.querySelector('summary')?.focus({preventScroll:true});}
 else if(s.opener?.isConnected)s.opener.focus({preventScroll:true});
 $('#prompt').replaceChildren();$('.ribbon').replaceChildren();$('.stages').replaceChildren();
 $('#display').replaceChildren();$('.pane').replaceChildren();$('.index').replaceChildren();
}
dialog.addEventListener('cancel',e=>{e.preventDefault();finish();});
$('.top button').onclick=()=>finish();
window.addEventListener('beforeprint',()=>finish());
window.addEventListener('hashchange',()=>finish());
function groupName(s,start,end){
 if(s.guide?.tasks[start+1])return s.guide.tasks[start+1];
 const rows=s.src.split('\n').slice(start,end);
 const x=rows.map(t=>t.trim()).find(t=>t&&!/^[{}]/.test(t))||'';
 const loop=/\b(while|for|foreach)\s*\(/.test(x);
 if(loop)return 'נבחר גבולות ונגדיר את גוף הלולאה';
 if(/^((else\s+)?if|switch)\s*\(/.test(x))return 'נבדוק באיזה מקרה לטפל';
 if(/^return\b/.test(x))return 'נחשב את הערך שיוחזר';
 if(/\.Insert\(/.test(x))return 'נכניס איבר למבנה הנתונים';
 if(/\.Remove\(/.test(x))return 'נוציא איבר מהמבנה';
 if(/Console\.Write/.test(x))return 'נציג את הפלט';
 if(/^(private|protected)\b/.test(x))return 'נגדיר את רכיבי המחלקה';
 if(/\b(int|bool|string|double|char|Node|Queue|BinNode|var)\b/.test(x)&&!x.includes('return'))return rows.some(y=>/\b(while|for)\s*\(/.test(y))?'נאתחל את הנתונים ונגדיר את הסריקה':'נכין את הנתונים להמשך';
 if(/(\+\+|--|[+\-*/]?=)/.test(x))return 'נעדכן את הנתונים';
 return 'נשלים את ההוראות בשלב הזה';
}
function layerNames(s){
 if(!s.plan)return ['השאלה',...s.chapters.map((q,i)=>i===s.chapters.length-1?'הפתרון':q[0])];
 if(s.guide)return [['שלד','אתחול','סריקה','בחירה'],['מחלקה','תכונות','בנאי','השמות'],['שלד','גבולות','התקדמות','סדר'],['שלד','שורות','עמודות','צבירה'],['שלד','אתחול','סריקה','טווח'],['שלד','שורש','בנים','החזרה'],['חיצונית','פנימית','הדפסה'],['שלד','הכנה','העברה','שחזור התור'],['שלד','בסיס','קריאה']][Number(s.key[0])];
 return [[''],['מטרה','קוד מלא'],['מסגרת','פירוט','קוד מלא'],['מסגרת','מבנה','פרטים','קוד מלא']][s.max];
}
function showSource(s,display){
 const run=s.mode==='trace',back=s.mode==='reverse';
 const editor=put(display,make('div','editor'));
 const bar=put(editor,make('div','bar'));
 bar.append(make('span','',s.plan.given?'קטע הקוד מהשאלה':'קוד הפתרון מהמאגר'),make('bdi','',run?'C# · TRACE':s.stage===s.max?'C#':'C# · שלד חלקי'));
 const area=put(editor,make('div','sourceText'));area.dir='ltr';
 const rows=s.src.split('\n'),mask=s.plan.mask;
 const marks=run?s.guide.frames[s.frame][0]:[];
 for(let i=0;i<rows.length;){
  const n=Number(mask[i]),visible=run||n<=s.stage;
  const line=put(area,make('div','codeLine'+((run?marks.includes(i+1):visible&&n===s.stage&&!back)?' new':'')));
  const no=put(line,make('span','gutter',String(i+1)));no.setAttribute('aria-hidden','true');
  if(visible){
   const txt=put(line,make('span','src'));txt.innerHTML=codePaint(rows[i])||'&#8203;';i++;
  }else{
   let j=i+1;while(j<rows.length&&Number(mask[j])>s.stage)j++;
   const name=back?'שחזור '+(j-i===1?'שורה '+(i+1):'שורות '+(i+1)+'–'+j):groupName(s,i,j);
   const b=button(name,()=>{if(back)$('textarea')?.focus();else change(s.stage+1);},'hole');
   b.style.marginLeft=Math.min(26,Math.floor((rows[i].match(/^\s*/)[0].length)*1.4))+'%';
   b.append(make('span','',back?'✎':'+'));line.append(b);i=j;
  }
 }
 const legend=put(editor,make('div','sub'));
 legend.append(make('span','',run?'הדגשה לפי הצעד הנוכחי':back?'מספרי השורות לפי הקוד המלא':'בכחול מסומנות השורות שנחשפו'));
 if(!run&&!back)legend.append(button(s.stage===s.max?'בחזרה להתחלה':'הצגת כל הקוד',()=>change(s.stage===s.max?0:s.max),''));
}

function chapters(s,el){
 const list=put(el,make('div','chapters'));const add=(name,txt,cls)=>{const c=put(list,make('div',cls));c.append(make('b','',name),make('p','',txt));};
 add('מה צריך למצוא?',s.prompt||s.title,s.stage===0?'active':'');
 s.chapters.forEach(([name,text],i)=>add(name,i<s.stage?text:'עדיין מוסתר',i<s.stage?i===s.stage-1?'active':'':'closed'));
}
function note(el,label,key,placeholder,code=false){
 const form=put(el,make('label','form',label)),box=put(form,make('textarea'));
 box.dir=code?'ltr':'rtl';box.spellcheck=false;box.placeholder=placeholder;
 box.value=current.drafts[key]||'';
 box.oninput=()=>{current.drafts[key]=box.value;form.parentElement.querySelector('.comparison')?.remove();};
 return box;
}
function explain(s,pane){
 const g=s.guide,i=s.stage,last=i===s.max;
 const names=layerNames(s);let title,desc,ask;
 if(g){[title,desc]=g.steps[i];ask=last?g.transfer:'נסו לתאר במילים מה יופיע בשכבת '+names[i+1]+'.';}
 else if(!s.plan){
  title=i===0?'מנסחים את המטרה':last?'השוו את הנימוק':'מה הרמז מאפשר להסיק?';
  desc=i===0?'זהו את הנתונים ואת התוצאה המבוקשת. כאן עובדים עם ההסברים שקיימים בשאלה.':last?'בדקו אילו צעדים נכללו בתשובה שכתבתם. תרשימים, נוסחאות ועיצוב מלא זמינים בפתרון המקורי.':'נסו להשלים את הפתרון לפני קבלת רמז נוסף.';
  ask=last?'מה הייתם משנים בתשובה שלכם?':'מה הצעד הבא שניתן להסיק מהנתונים?';
 }else if(s.plan.mode!=='syntax'){
  title=last?'בדיקת הקטע בשלמותו':'מה תפקידו של הקטע?';desc='הקטע קצר או חלקי, ולכן הוא מוצג כיחידה אחת. בדקו מול נוסח השאלה אם צריך להשלים קוד או למצוא טעות.';ask=last?'הסבירו מה הקטע עושה.':'מה אתם מצפים לראות בקוד?';
 }else{
  const lines=s.src.split('\n'),fresh=lines.filter((t,k)=>+s.plan.mask[k]===i).join('\n');
  const steps=[[/\b(while|for|foreach)\s*\(/,'מתי הסריקה מסתיימת?','אתרו את האתחול, את תנאי ההמשך ואת ההתקדמות. בדקו מה קורה כשהתנאי נכשל כבר בבדיקה הראשונה.'],[/\bif\s*\(/,'איזה מקרה נבדק כאן?','בחרו שתי דוגמאות. באחת התנאי מתקיים ובאחרת הוא נכשל. עקבו אחר ההוראות שיבוצעו בכל אחת מהן.'],[/\breturn\b/,'באיזה רגע מתקבלת התוצאה?','בדקו אילו נתונים משפיעים על הערך המוחזר. זכרו שהוראת החזרה מסיימת את הקריאה הנוכחית.'],[/\.GetNext\(|\.GetLeft\(|\.GetRight\(/,'לאיזו חוליה או לאיזה צומת עוברים?','בחרו מבנה קטן והצביעו על היעד לפני ואחרי כל מעבר. בדקו גם מה קורה כשאין המשך.'],[/\.Insert\(|\.Remove\(/,'מה נשאר במבנה הנתונים?','כתבו את תוכן המבנה לפני כל שינוי ואחריו. עקבו בנפרד אחר הערך שעובר בין המבנים.'],[/\bclass\b|\bprivate\b/,'מה נשמר בכל עצם?','הבחינו בין המידע שנשמר בעצם לבין פרמטרים של פעולות. בחרו דוגמה אחת ועקבו אחר ערכי התכונות.'],[/\bConsole.Write/,'איזה ערך יוצג?','בדקו מה הערך של כל ביטוי ברגע ההדפסה והאם מתבצע מעבר לשורה חדשה.'],[/\b(int|bool|char|double|string)\b/,'למה משמש כל משתנה?','ציינו מה כל שם מייצג. הסבירו מה ידוע על הנתונים לפני המשך הביצוע.']];
  const picked=steps.find(r=>r[0].test(fresh));
  title=picked?.[1]||(last?'בדיקת התוצאה':'איזה חלק נוסף לפתרון?');
  desc=picked?.[2]||'קראו את השורות המודגשות. תארו במילים מה השתנה ומדוע השינוי נחוץ כדי לפתור את השאלה.';
  ask=last?'בחרו מקרה קצה. מה צפוי לקרות בו, ומדוע?':'מה צריך להשלים כדי להתקדם לפתרון?';
 }
 pane.append(make('h3','',title),make('p','leading',desc));
 if(s.changed)pane.append(make('p','tip','הקוד השתנה מאז הכנת השכבות. הרמזים והפתרון המקורי עדיין זמינים.'));
 if(g&&last)quiz(s,pane);
 else{
  const box=put(pane,make('div','panel'));
  box.append(make('b','',last?'בדקו את ההבנה':'לפני שמתקדמים'),make('p','',ask));
  if(!g){
   const fold=put(pane,make('details','tip'));fold.append(make('summary','','כתיבה עצמית'));
   note(fold,'הסבר במילים שלכם','idea'+i,'הטיוטה זמינה עד לסגירת החלון');
  }
 }
 if(!last&&s.plan&&s.hints.length){const fold=put(pane,make('details','tip'));fold.append(make('summary','','רמז מהמאגר'),make('p','leading',s.hints[Math.min(i,s.hints.length-1)]));}
 if(g&&last)pane.append(make('p','tip','להמשך • '+g.transfer));
}
function quiz(s,pane){
 const [q,answers,correct,why]=s.guide.quiz;
 const box=put(pane,make('div','panel'));box.append(make('b','','שאלת ניבוי'),make('p','',q));
 const msg=make('p','feedback');msg.setAttribute('role','status');
 const select=n=>{
  s.responses.quiz=n;
  [...box.querySelectorAll('button')].forEach((b,i)=>{
   const mine=n===i;
   b.className='option'+(mine?i===correct?' correct':' wrong':'');
   b.setAttribute('aria-pressed',String(mine));
   b.textContent=(mine?i===correct?'✓  ':'×  ':'')+answers[i];
  });
  msg.className='feedback'+(n===correct?'':' wrong');
  msg.textContent=n===correct?'נכון. '+why:'נסו שוב. בדקו את הדוגמה במעקב וחזרו לשאלה.';
 };
 answers.forEach((t,i)=>box.append(button(t,()=>select(i),'option')));
 box.append(msg);if(s.responses.quiz!==undefined)select(s.responses.quiz);
}
function reverse(s,pane){
 const i=s.stage,code=!!s.plan;
 if(i===s.max){
  pane.append(make('h3','','מתחילים מהפתרון המלא'),make('p','leading','קראו את הפתרון ותנו שם לכל חלק. הסתירו שכבה, הסבירו מה תפקידה, ואז נסו לשחזר אותה מהזיכרון.'));
  const box=put(pane,make('div','panel'));box.append(make('b','','שאלת הכנה'),make('p','','איזו החלטה לדעתכם הייתה הקשה ביותר בפתרון הזה?'));
  return;
 }
 const target=i+1;
 const needed=code?s.src.split('\n').filter((v,k)=>+s.plan.mask[k]===target).join('\n'):s.chapters[i][1];
 const nums=code?Array.from(s.plan.mask).flatMap((v,k)=>+v===target?[k+1]:[]):[];
 pane.append(make('h3','','שחזור השכבה הבאה'),make('p','leading',code?'שחזרו רק את השורות הבאות לפי סדרן בקוד המלא.':'נסחו את החלק המוסתר במילים שלכם.'));
 if(code){const line=put(pane,make('div','expr',nums.join(', ')));line.setAttribute('aria-label','מספרי השורות לשחזור '+nums.join(', '));}
 if(code)note(pane,'מה תפקיד השורות?','why'+i,'הסבירו במשפט אחד');
 const value=note(pane,code?'כתבו את הקוד החסר':'כתבו את ההסבר','answer'+i,code?'C#':'הסבר במילים שלכם',code);
 pane.append(button('השוואה למקור',()=>{
  pane.querySelector('.comparison')?.remove();
  const area=put(pane,make('div','comparison'));area.setAttribute('role','status');
  const norm=t=>trim(t).split('\n').map(r=>r.trim()).join('\n');
  const label=code&&norm(needed)===norm(value.value)?'השורות תואמות למקור בהתעלם מהזחות.':'בדקו את הנימוק ואת התוצאה מול המקור. גם פתרון שונה עשוי להיות נכון.';
  area.append(make('p','feedback',label),make(code?'pre':'p',code?'':'leading',needed));
  if(s.guide)area.append(make('p','leading',s.guide.steps[target][1]));
  area.append(button('שילוב השכבה בקוד המקורי'.replace('בקוד המקורי',code?'בקוד המקורי':'בהסבר המקורי'),()=>change(i+1),'secondary'));
 },'secondary'));
 pane.append(make('p','tip','ההשוואה היא לטקסט המקורי. אין הרצת קוד או ציון אוטומטי. הטיוטות נמחקות בסגירה.'));
}
function drawTrace(s,pane){
 const g=s.guide,[rows,spot,val,desc]=g.frames[s.frame];
 const fig=put(pane,make('figure'));
 fig.dataset.eduDiagramRequired='';fig.dataset.eddVersion='1.3.0';fig.dataset.model=g.data;
 const art=put(fig,make('div','art'));
 art.innerHTML=g.svg;
 const svg=art.querySelector('svg');
 if(spot!==null){
  const cells=svg.querySelectorAll(g.type==='tree'?':scope > circle':':scope > rect[rx]');
  if(cells[spot])cells[spot].setAttribute('data-spot','1');
 }
 const [x,y,w,h]=svg.getAttribute('viewBox').split(' ').map(Number);
 const mag={tree:1.8,recursion:1,uml:1,linked:1.48,queue:1.55,array:1.6,matrix:1.45}[g.type]||1;
 if(g.type==='recursion')svg.setAttribute('viewBox','234 16 292 '+(h-20));
 if(g.type==='tree')svg.setAttribute('viewBox','170 0 660 260');
 if(g.type==='uml')svg.setAttribute('viewBox','58 24 644 '+(h-48));
 for(const t of svg.querySelectorAll('text')){
  let k=mag;if(g.type==='linked'&&t.textContent.includes('next'))k=1.35;
  if(g.type==='array'&&t.getAttribute('y')==='62')t.setAttribute('y','57');
  if(k!==1)t.setAttribute('font-size',Math.round(Number(t.getAttribute('font-size'))*k));
 }
 if(g.type==='uml')svg.style.minWidth='480px';
 if(g.type==='recursion'){svg.style.width='min(100%,245px)';svg.style.margin='auto';}
 fig.append(make('figcaption','',g.example));
 pane.append(make('div','expr',val),make('p','leading',desc));
 if(s.frame===g.frames.length-1)pane.append(make('p','tip','נסו עכשיו • '+g.transfer));
}
function change(i){
 if(!current)return;
 if(current.mode==='trace')current.frame=Math.min(Math.max(i,0),current.guide.frames.length-1);
 else current.stage=Math.min(current.max,Math.max(0,i));
 render(true);
}
function render(scroll=false){
 const s=current,reverseMode=s.mode==='reverse',trace=s.mode==='trace';
 const now=trace?s.frame:s.stage,max=trace?s.guide.frames.length-1:s.max;
 for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(s.mode===b.dataset.mode));
 const steps=$('.stages');steps.replaceChildren();steps.hidden=trace;
 if(!trace){
  steps.style.setProperty('--n',String(max+1));
  layerNames(s).forEach((name,i)=>{const b=button(name,()=>change(i),'stage');b.prepend(make('span','',String(i+1)));if(i===now)b.setAttribute('aria-current','step');steps.append(b);});
 }
 const display=$('#display'),pane=$('.pane');
 display.replaceChildren();pane.replaceChildren();
 if(s.plan)showSource(s,display);else chapters(s,display);
 const chip=put(pane,make('div','chip',(trace?'צעד ':reverseMode?'שכבות גלויות • ':'שכבה ')+(now+1)+' מתוך '+(max+1)));chip.setAttribute('aria-live','polite');
 if(trace)drawTrace(s,pane);else if(reverseMode)reverse(s,pane);else explain(s,pane);
 if(!trace&&now===max)originalMedia(pane,s,true);
 const toolbar=put(pane,make('div','toolbar'));
 const prev=button(reverseMode?'גילוי שכבה':trace?'צעד קודם':'הקודמת',()=>change(now+(reverseMode?1:-1)));
 prev.disabled=reverseMode?now===max:now===0;toolbar.append(prev);
 if(reverseMode&&now===0)toolbar.append(button('לשחזור מהתחלה',()=>change(max),'cta'));
 else if(!reverseMode&&now===max){
  const target=s.guide&&!trace?'trace':'reverse';
  toolbar.append(button(target==='trace'?'למעקב הריצה':'לתרגול שחזור',()=>$('[data-mode="'+target+'"]').click(),'cta'));
 }else toolbar.append(button(reverseMode?'הסתרת שכבה':trace?'לצעד הבא':'לשכבה הבאה',()=>change(now+(reverseMode?-1:1)),'cta'));
 const idx=$('.index');idx.replaceChildren();
 idx.append(make('span','',trace?'מעקב מודרך בדוגמה קבועה • ללא הרצת קוד':s.guide?'דוגמה מודרכת • נסו להשלים כל שלב לפני הגילוי':s.plan?'חלוקה אוטומטית לפי מבנה הקוד • בדקו גם את נימוקי הפתרון':'שימוש ברמזים ובהסברים המקוריים'));
 if(s.d)idx.append(button('לפתרון המקורי במאגר',()=>finish(true),'secondary'));
 else idx.append(button('חזרה לבחירת נושא',()=>finish(),'secondary'));
 if(scroll){
  const dest=trace&&innerWidth<761?pane:steps.hidden?display:steps;
  dialog.scrollTop=Math.max(0,dialog.scrollTop+dest.getBoundingClientRect().top-dialog.getBoundingClientRect().top-$('.top').offsetHeight-8);
  const active=trace?$('.toolbar .cta'):$('.stage[aria-current]');
  active?.focus({preventScroll:true});
 }else dialog.scrollTop=0;
}
dialog.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();e.stopPropagation();
 const n=current.mode==='trace'?current.frame:current.stage;
 change(n+(e.key==='ArrowLeft'?1:-1));
});
const launch=(id,b)=>{const g=DATA.guides[id];if(!demo||!g)return;openLesson({id:g.id,title:g.title,src:g.code,plan:g.plan,guide:g,prompt:g.prompt,key:id,hints:[]},b);};
if(demo){
 for(const b of document.querySelectorAll('[data-guide]'))b.onclick=()=>launch(b.dataset.guide,b);
 if(DATA.guides[location.hash.slice(1)])launch(location.hash.slice(1),document.querySelector('[data-guide="'+location.hash.slice(1)+'"]'));
}
window.CodeLayers=Object.freeze({version:'1.0.0',scan,close:()=>finish()});
})();
