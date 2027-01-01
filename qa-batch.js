'use strict';
const banks={"Arrays": "computers/Arrays/Arrays_Questions_Bank.html", "Classes_and_Objects": "computers/Classes_and_Objects/Classes_And_Objects_Questions_Bank.html", "DFA": "computers/DFA/DFA_Questions_Bank.html", "Formal_Languages": "computers/Formal_Languages/Formal_Languages_Questions_Bank.html", "LinkedList": "computers/LinkedList/Linked_List_Questions_Bank.html", "Matrices": "computers/Matrices/Matrices_Questions_Bank.html", "Numbers_and_Digits": "computers/Numbers_and_Digits/Numbers_and_Digits_Questions_Bank.html", "Pushdown_Automata": "computers/Pushdown_Automata/Pushdown_Automata_Questions_Bank.html", "Regular_Languages": "computers/Regular_Languages/Regular_Languages_Questions_Bank.html", "Strings": "computers/Strings/String_Questions_Bank.html", "Turing_Machines": "computers/Turing_Machines/Turing_Machines_Questions_Bank.html", "binaryTrees": "computers/binaryTrees/Binary_Tree_Bank.html", "complexity": "computers/complexity/Complexity_Questions_Bank.html", "queue": "computers/queue/Queue_Questions_Bank.html", "recursion": "computers/recursion/Recursion_Bank.html"};
const $=id=>document.getElementById(id);
const f=$('view'),bank=$('bank'),status=$('status'),tbody=document.querySelector('#results tbody');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const allowed=[320,390,768,1366,1920];
let stopped=false, running=false, evidence=[];
for(const k of ['All banks',...Object.keys(banks)]){const o=document.createElement('option');o.textContent=k;o.value=k;bank.append(o);}
bank.value='Regular_Languages';
const bounded=async(fn,limit=15000)=>{const end=performance.now()+limit;let last;while(performance.now()<end){try{const x=fn();if(x)return x;}catch(e){last=e;}await delay(80);}throw Error(last?.message||'control/render timeout');};
function active(){const d=f.contentDocument,h=d?.getElementById('practice11'),s=h?.shadowRoot;return {d,h,s};}
function visible(e){return !!e&&e.getClientRects().length>0&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});}
const visibleIn=(root,sel)=>[...root.querySelectorAll(sel)].filter(visible);
const mathSelector='.upb-formula,.upb-core-math,.upb-math,.upb-math-inline';
const mathStatus=e=>e.dataset.upbReady==='true'||e.dataset.mathStatus==='rendered'||e.dataset.mathRender==='svg';
const mathError=e=>e.dataset.upbError||e.dataset.mathError||e.dataset.mathStatus==='error'||e.dataset.mathRender==='error';
const mathSource=e=>e.dataset.upbSource??e.dataset.mathRaw??e.dataset.mathSource;
const mathTex=e=>e.dataset.upbTex??e.dataset.mathTex??e.dataset.tex;
const assistiveState=(w,m)=>{const c=w.getComputedStyle(m);return {position:c.position,clip:c.clip,clipPath:c.clipPath,display:c.display};};
const clipped=c=>c.position==='absolute'&&(c.clip.startsWith('rect(')||c.clipPath!=='none')&&c.display!=='none';
function currentId(){return active().s?.querySelector('.meta bdi')?.textContent?.trim();}
async function ready(id){await bounded(()=>{const {d,h,s}=active();return h&&s&&currentId()===id&&d.defaultView.MathJax?.version==='3.2.2';},45000);await delay(180);try{await bounded(()=>{const {h,s}=active();return [...visibleIn(h,mathSelector),...visibleIn(s,mathSelector)].every(el=>mathStatus(el)||mathError(el));},2500);}catch(_){/* Preserve pending/fallback DOM evidence in getRecord, not a control failure. */}await delay(100);}
function getRecord(b,id,width,state){
 const {d,h,s}=active(),w=d.defaultView;
 const finding=[],review=[],formulae=[],nativeMath=[];
 if(currentId()!==id)finding.push('Wrong focus question');
 if(w.innerWidth!==width||!w.matchMedia('(width: '+width+'px)').matches)finding.push('Viewport mismatch');
 if(w.MathJax?.version!=='3.2.2')finding.push('Wrong MathJax version');
 const collect=sel=>[...visibleIn(h,sel),...visibleIn(s,sel)];
 for(const e of collect(mathSelector)){
  const containers=[...e.querySelectorAll('mjx-container')].filter(visible),svg=[...e.querySelectorAll('mjx-container > svg')].filter(visible),nestedSvgCount=[...e.querySelectorAll('mjx-container svg svg')].filter(visible).length;
  const mathml=[...e.querySelectorAll('mjx-assistive-mml')];
  const a=e.getAttribute('aria-label'),source=mathSource(e);
  const grouped=e.parentElement?.closest('.upb-mixed-label,.upb-math-equation,[role=math]');
  const rect=e.getBoundingClientRect();
  const clipping=mathml.map(m=>assistiveState(w,m));
  const errors=[];
  if(!mathStatus(e)||mathError(e)||containers.length!==1||svg.length!==1||e.querySelector('mjx-merror,[data-mml-node="merror"]'))errors.push('render count/error');
  const hidden=e.getAttribute('aria-hidden')==='true';const groupName=grouped?.getAttribute('aria-label')||null;
  if(!source||!mathTex(e)||(!hidden&&(!a||a!==source))||(hidden&&(!groupName||!groupName.includes(source))))errors.push('accessible label mismatch');
  if(clipping.some(c=>!clipped(c)))errors.push('assistive MathML clipping');
  if(rect.width>width)errors.push('formula wider than viewport');
  if(errors.length)finding.push(source+': '+errors.join(', '));
  formulae.push({source,tex:mathTex(e),wrapper:[...e.classList].find(x=>x.startsWith('upb-')),renderStatus:e.dataset.upbReady??e.dataset.mathStatus??e.dataset.mathRender,svgCount:svg.length,containerCount:containers.length,nestedSvgCount,ariaLabel:a,groupLabel:groupName,assistive:clipping,rect:[rect.x,rect.y,rect.width,rect.height],errors});
 }
 for(const e of collect('mjx-container').filter(x=>!x.closest(mathSelector))){
  const svg=[...e.querySelectorAll(':scope > svg')].filter(visible),nestedSvgCount=[...e.querySelectorAll('svg svg')].filter(visible).length,clipping=[...e.querySelectorAll('mjx-assistive-mml')].map(m=>assistiveState(w,m)),rect=e.getBoundingClientRect();
  const errors=[];if(svg.length!==1||e.querySelector('mjx-merror,[data-mml-node="merror"]'))errors.push('native MathJax render count/error');if(clipping.some(c=>!clipped(c)))errors.push('native assistive clipping');if(rect.width>width)errors.push('native formula wider than viewport');if(errors.length)finding.push(errors.join(', '));
  nativeMath.push({svgCount:svg.length,nestedSvgCount,assistive:clipping,rect:[rect.x,rect.y,rect.width,rect.height],errors});
 }
 for(const e of collect('[data-upb-error]'))finding.push('Renderer error: '+e.dataset.upbError);
 const visibleSolution=collect('details.solution,details.solution-detail').filter(x=>x.open).length;
 if(state==='question'&&visibleSolution!==0)finding.push('Solution leaked before reveal');
 if(state.startsWith('revealed')&&visibleSolution===0)finding.push('Solution did not open');
 if(d.documentElement.scrollWidth>d.documentElement.clientWidth+4)review.push('Document horizontal scroll '+d.documentElement.scrollWidth+'/'+d.documentElement.clientWidth);
 const raw=collect('.pv-card,.pv-panel').map(x=>x.innerText||'').join('\n');
 if(/[⟦⟧]/.test(raw))review.push('Visible source marker requires inspection');
 const langButtons=[...s.querySelectorAll('button[data-lang]')];
 const activeLang=langButtons.find(x=>x.getAttribute('aria-pressed')==='true')?.dataset.lang||null;
 if(state.endsWith('Java')&&activeLang!=='java')finding.push('Java toggle not active');
 if(state.endsWith('C#')&&activeLang!=='csharp')finding.push('C# toggle not active');
 const code=collect('pre,code[data-code-lang]').map(e=>({lang:e.closest('[data-code-lang]')?.dataset.codeLang??null,text:e.textContent})).map(x=>({lang:x.lang,length:x.text.length})); 
 const r={bank:b,id,width,state,innerWidth:w.innerWidth,clientWidth:d.documentElement.clientWidth,mathJax:w.MathJax?.version,activeLang,visibleSolution,formulae,nativeMath,formulaCoverage:formulae.length||nativeMath.length?'observed-rendering-only':'no visible formula detected; not formula-certified',code,diagramCount:collect('svg:not(mjx-container svg),canvas').length,findings:finding,review,result:finding.length?'FAIL':review.length?'REVIEW':'PASS'};
 return r;
}
function add(r){
 evidence.push(r);const tr=document.createElement('tr');tr.dataset.status=r.result;
 for(const val of [r.bank,r.id,r.width,r.state,(r.formulae?.length??0)+(r.nativeMath?.length??0),r.result,[...(r.findings||[]),...(r.review||[])].slice(0,4).join('; ')]){const td=document.createElement('td');td.textContent=val;tr.append(td);}tbody.append(tr);
 $('download').disabled=false;
}
async function inspect(b,row,width){
 const id=row[0],{s}=active();await ready(id);
 add(getRecord(b,id,width,'question'));
 const controls=[...active().s.querySelectorAll('button[aria-expanded][aria-controls]')];
 for(const x of controls){if(x.getAttribute('aria-expanded')==='false'){x.click();await delay(60);}}
 await ready(id);add(getRecord(b,id,width,'revealed'));
 const lang=[...active().s.querySelectorAll('button[data-lang]')];
 for(const [key,label] of [['java','Java'],['csharp','C#']]){
  const button=lang.find(x=>x.dataset.lang===key);
  if(button){button.click();await ready(id);add(getRecord(b,id,width,'revealed '+label));}
 }
}
async function runBank(b,width,start,count){
 f.style.width=width+'px';let loaded=false;f.addEventListener('load',()=>{loaded=true;},{once:true});f.src='/'+banks[b]+'?practice=1';
 await bounded(()=>loaded,45000);
 await bounded(()=>active().d?.location.pathname==='/'+banks[b]&&active().s?.querySelector('select[aria-label="מעבר לשאלה"]'),45000);
 const rows=JSON.parse(active().d.getElementById('focus-data').textContent).rows;
 for(let i=start-1;i<Math.min(rows.length,start-1+count)&&!stopped;i++){
  const row=rows[i];status.textContent='Checking '+b+' '+row[0]+' ('+(i+1)+'/'+rows.length+') at '+width+' CSS px';
  try{
   if(currentId()!==row[0]){const q=active().s.querySelector('select[aria-label="מעבר לשאלה"]');q.selectedIndex=i;q.dispatchEvent(new Event('change',{bubbles:true}));}
   await inspect(b,row,width);
  }catch(e){add({bank:b,id:row[0],width,state:'control',result:'FAIL',findings:[String(e.message||e)]});}
  await delay(120);
 }
}
$('settings').addEventListener('submit',async e=>{
 e.preventDefault();if(running)return;running=true;stopped=false;evidence=[];tbody.replaceChildren();$('evidence').textContent='Checks running…';$('run').disabled=true;$('stop').disabled=false;$('download').disabled=true;
 const width=Number($('width').value),start=Number($('start').value),count=Number($('count').value);
 try{
  if(!allowed.includes(width)||!Number.isInteger(start)||start<1||!Number.isInteger(count)||count<1||count>25)throw Error('Invalid range');
  const keys=bank.value==='All banks'?Object.keys(banks):[bank.value];if(keys.length>1&&count>1)throw Error('Choose one bank for more than one question per run');
  for(const b of keys){if(stopped)break;try{await runBank(b,width,start,count);}catch(e){add({bank:b,id:'load',width,state:'load',result:'FAIL',findings:[String(e.message||e)]});}}
 }catch(e){status.textContent=String(e.message||e);}
 finally{$('evidence').textContent=JSON.stringify(evidence,null,2);running=false;$('run').disabled=false;$('stop').disabled=true;const counts={PASS:0,FAIL:0,REVIEW:0};for(const r of evidence)counts[r.result]++;status.textContent=(stopped?'Stopped. ':'Finished. ')+evidence.length+' actual state records: '+JSON.stringify(counts)+'; manual visual, native device and print QA not certified.';}
});
$('stop').onclick=()=>{stopped=true;status.textContent='Stopping after current question…';};
$('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({created:new Date().toISOString(),scope:'embedded CSS viewport only; all four renderer wrappers plus native MathJax; source occurrence coverage not certified',diagnosticRevision:6,evidence},null,2)],{type:'application/json'}));a.download='V17_preview_QA_evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
