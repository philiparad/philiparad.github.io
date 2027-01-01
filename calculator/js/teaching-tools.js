/* REA-019 — keylog formatting and LCD export options.
 * Educational visualization; no replay, no calculation editing outside LCD.
 * Uses fresh, independently rendered canvas rather than CASIO bitmap assets.
 */
(function(global){'use strict';
const LABELS=Object.freeze({
 SHIFT:'SHIFT',ALPHA:'ALPHA',MODE:'MODE',ON:'ON',
 EQUAL:'=',DEL:'DEL',AC:'AC',LEFT:'◀',RIGHT:'▶',UP:'▲',DOWN:'▼',
 ADD:'+',SUB:'−',MUL:'×',DIV:'÷',POWER:'x^□',SQUARE:'x²',FRAC:'a/b',
 SQRT:'√',LP:'(',RP:')',DOT:'.',COMMA:',',EXP:'×10ˣ',ANS:'Ans',
 SIN:'sin',COS:'cos',TAN:'tan',LOG:'log',LN:'ln',NEG:'(−)',
 RCL:'RCL',MPLUS:'M+',SD:'S⇔D',DMS:'°′″',INTEGRAL:'∫',
 CALC:'CALC',HYP:'hyp',ENG:'ENG',RECIP:'x⁻¹',LOGBASE:'log□'
});
const isInteger=i=>Number.isInteger(i)&&i>=0;
function labelFor(key){
 const k=String(key||'');
 if(/^TEXT:/.test(k))return k.slice(5);
 return LABELS[k]||k;
}
function formattedEntries(entries){
 return (entries||[]).map((entry,index)=>{
  const before=entry.before||{},key=entry.key||'';
  const keyName=labelFor(key);
  // The emulator key log shows key presses in order, including modifiers.
  // Keep SHIFT/ALPHA as their own recorded events instead of changing order.
  const text=keyName;
  return {index,id:index,key,display:text,mode:before.mode||'',shift:!!before.shift,
   alpha:!!before.alpha,screen:entry.after?.screen||'',result:entry.after?.result||''};
 });
}
function selectionIndices(entries,selected){
 const values=new Set((selected||[]).filter(isInteger));
 return [...values].filter(i=>i<entries.length).sort((a,b)=>a-b);
}
function trace(entries,indices){
 const rows=formattedEntries(entries);
 const chosen=indices===undefined?rows:selectionIndices(entries,indices).map(i=>rows[i]);
 return chosen.map(row=>row.display).join(' ');
}
function createImage(canvas,options={}){
 if(!canvas||typeof document==='undefined')throw Error('Missing source LCD canvas');
 const zoom=Math.max(1,Math.min(6,Math.trunc(Number(options.zoom)||1)));
 const frame=options.frame!==false;
 // Canvas contains the web project's 768×248 LCD raster. Work from that
 // original bitmap and scale with nearest-neighbor to preserve pixel edges.
 const border=frame?Math.max(6,6*zoom):0;
 const output=document.createElement('canvas');
 output.width=canvas.width*zoom+2*border;
 output.height=canvas.height*zoom+2*border;
 const ctx=output.getContext('2d');
 if(!ctx)throw Error('Canvas export unsupported');
 if(frame){
  ctx.fillStyle='#151719';ctx.fillRect(0,0,output.width,output.height);
  const lip=Math.max(1,Math.round(zoom));
  ctx.fillStyle='#696d67';ctx.fillRect(border-lip,border-lip,
   canvas.width*zoom+2*lip,canvas.height*zoom+2*lip);
 }
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(canvas,border,border,canvas.width*zoom,canvas.height*zoom);
 return output;
}
function captureConfig(options){
 const zoom=Number(options?.zoom);
 return {zoom:Number.isInteger(zoom)&&zoom>=1&&zoom<=6?zoom:1,
  frame:options?.frame!==false};
}
// Teaching view is a projection of the current LCD, independent of KeyLog.
const sequenceLimit=100;
function mountView(state){
 const get=id=>document.getElementById('teach-'+id);
 const open=get('open'),panel=get('panel');
 if(!open||!panel||global.self!==global.top)return null;
 const params=new URLSearchParams(global.location.search);
 if(params.get('key')==='calculator')return null;
 const face=document.getElementById('face'),keys=document.getElementById('keys');
 const source=document.getElementById('lcd'),canvas=get('lcd'),scroll=get('scroll');
 const buttons=new Map(Array.from(keys.querySelectorAll('button[data-key]'),b=>[b.dataset.key,b]));
 const trace=get('trace');
 let previous=null,zoom=100,lastScreen='';
 function clear(){
  previous?.classList.remove('teach-pressed');previous=null;
  trace.replaceChildren();get('hint').hidden=false;
  get('last').textContent='—';get('count').textContent='';
  get('clear').disabled=true;
 }
 function record(key){
  if(panel.hidden)return;
  previous?.classList.remove('teach-pressed');
  previous=buttons.get(key);
  previous?.classList.add('teach-pressed');
  const item=document.createElement('li');
  item.dataset.keyName=key;item.textContent=labelFor(key);
  trace.append(item);
  if(trace.childElementCount>sequenceLimit)trace.firstElementChild.remove();
  get('last').textContent=item.textContent;
  get('hint').hidden=true;get('clear').disabled=false;
  get('count').textContent=trace.childElementCount===sequenceLimit?'Last '+sequenceLimit:String(trace.childElementCount);
  trace.scrollTop=trace.scrollHeight;
 }
 function align(result=state.screen==='result'){
  scroll.scrollLeft=result?scroll.scrollWidth:0;
  scroll.scrollTop=result?scroll.scrollHeight:0;
 }
 function scale(value){
  zoom=Math.min(250,Math.max(100,value));
  canvas.style.width=zoom+'%';get('scale').textContent=zoom+'%';
  get('minus').disabled=get('fit').disabled=zoom===100;
  get('plus').disabled=zoom===250;
  get('pan').hidden=zoom===100;
  align();
 }
 function refresh(){
  if(panel.hidden)return;
  if(canvas.width!==source.width||canvas.height!==source.height){
   canvas.width=source.width;canvas.height=source.height;
  }
  canvas.getContext('2d').drawImage(source,0,0);
  canvas.setAttribute('aria-label',source.getAttribute('aria-label')||'Calculator LCD');
  const f=global.FreshIndicators.derive(state);
  const modifier=f.shift?'SHIFT':f.alpha?'ALPHA':'';
  get('angle').textContent=state.power?state.angle:'';
  get('mode').textContent=state.power?state.mode:'OFF';
  get('flags').textContent=[f.memory,f.pending,f.format,f.math,f.replay,f.disp].filter(Boolean).join('  ');
  get('modifier').textContent=modifier;
  keys.dataset.modifier=get('modifier').dataset.active=modifier;
  if(zoom>100&&state.screen!==lastScreen)align();
  lastScreen=state.screen;
 }
 function show(active){
  document.documentElement.classList.toggle('teaching',active);
  open.hidden=active;panel.hidden=!active;
  clear();scale(100);
  if(active){
   refresh();face.focus({preventScroll:true});
   if(global.matchMedia('(max-width:760px)').matches)panel.scrollIntoView({block:'start'});
  }else{
   delete keys.dataset.modifier;
   open.focus();
  }
 }
 open.hidden=false;
 open.addEventListener('click',()=>show(true));
 get('close').addEventListener('click',()=>show(false));
 get('clear').addEventListener('click',clear);
 get('plus').addEventListener('click',()=>scale(zoom+25));
 get('minus').addEventListener('click',()=>scale(zoom-25));
 get('fit').addEventListener('click',()=>scale(100));
 get('start').addEventListener('click',()=>align(false));
 get('end').addEventListener('click',()=>align(true));
 if(params.get('view')==='teaching')show(true);
 return {refresh,record};
}
const api=Object.freeze({mountView,labels:LABELS,labelFor,formattedEntries,selectionIndices,
 trace,createImage,captureConfig});
global.FreshTeachingTools=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
