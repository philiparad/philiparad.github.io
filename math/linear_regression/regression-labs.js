/* Original Hebrew interactive mathematics labs for regression — no third-party application code. */
(()=>{'use strict';
const id=Number(document.body.dataset.lab||1);
const $=s=>document.querySelector(s);
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const fmt=(v,d=3)=>Number.isFinite(v)?(Math.abs(v)<1e-12?'0':v.toFixed(d).replace(/\.?0+$/,'')):'לא מוגדר';
// Formatting a display value must never round a value that is written back as data.
const fmtLab6=v=>Number.isFinite(v)?String(Number(v.toPrecision(8))):'לא מוגדר';
const original=[[1,2],[2,3.5],[3,3.1],[4,5.3],[5,5.6],[6,7.3],[7,6.8]];
let data=original.map(p=>p.slice()),board,points=[],overlays=[],bbox=[-1,10,10,-1],showFit=true,allowDrag=true,manual=[0.9,1.0],guessTarget=0,score=0,round=0;
const sample=()=>data.map(p=>p.slice());
function axisStats(values){
 const first=values[0],deltas=values.map(v=>v-first);
 let origin=first,scale=Math.max(...deltas.map(Math.abs)),normalized;
 if(!Number.isFinite(scale)){
  origin=0;scale=Math.max(...values.map(Math.abs));normalized=values.map(v=>v/scale);
 }else normalized=scale===0?deltas:deltas.map(v=>v/scale);
 const mean=normalized.reduce((a,b)=>a+b,0)/values.length;
 return {mean:origin+scale*mean,origin,scale,meanScaled:mean,centered:normalized.map(v=>v-mean)};
}
function stats(d){
 const n=d.length;if(n<2)return {n,valid:false};
 // Normalize each axis before squaring; a tiny nonzero spread is not a constant axis.
 const x=axisStats(d.map(p=>p[0])),y=axisStats(d.map(p=>p[1]));
 let ux=0,uy=0,uv=0;for(let i=0;i<n;i++){
  const dx=x.centered[i],dy=y.centered[i];ux+=dx*dx;uy+=dy*dy;uv+=dx*dy;
 }
 const mx=x.mean,my=y.mean,sx=x.scale*Math.sqrt(ux/n),sy=y.scale*Math.sqrt(uy/n);
 const valid=ux>0&&uy>0,r=valid?Math.max(-1,Math.min(1,uv/Math.sqrt(ux*uy))):NaN;
 const unitSlope=ux>0?uv/ux:NaN;
 let m=unitSlope===0?0:unitSlope*(y.scale/x.scale);
 if(unitSlope!==0&&(!Number.isFinite(m)||m===0)){
  const alternative=(unitSlope*y.scale)/x.scale;
  if(Number.isFinite(alternative)&&alternative!==0)m=alternative;
 }
 const b=Number.isFinite(m)?my-m*mx:NaN;
 const sse=Number.isFinite(m)?y.centered.reduce((s,dy,i)=>s+((dy-unitSlope*x.centered[i])*y.scale)**2,0):NaN;
 return {n,mx,my,sx,sy,r,m,b,valid,xAxis:x,yAxis:y,unitSlope,xConstant:ux===0,xx:ux*x.scale*x.scale,yy:uy*y.scale*y.scale,xy:uv*x.scale*y.scale,sse,minX:Math.min(...d.map(p=>p[0])),maxX:Math.max(...d.map(p=>p[0]))};
}
function fittedY(s,value){
 if(s.m===0)return s.my;
 const a=s.xAxis,b=s.yAxis;
 const centered=(value-a.origin)/a.scale-a.meanScaled;
 const y=b.origin+b.scale*(b.meanScaled+s.unitSlope*centered);
 return Number.isFinite(y)?y:s.my+s.m*(value-s.mx);
}
function calculateLineSSE(d,m,b){return d.reduce((s,[x,y])=>s+(y-m*x-b)**2,0)}
function metric(k,v){return `<div class="metric"><small>${k}</small><strong>${v}</strong></div>`}
function showMetrics(d,extra=''){const st=stats(d),f=id===6?fmtLab6:fmt;$('#metrics').innerHTML=metric('תצפיות',st.n)+metric('ממוצע X',f(st.mx))+metric('ממוצע Y',f(st.my))+metric('סטיית תקן X',f(st.sx))+metric('סטיית תקן Y',f(st.sy))+metric('מקדם המתאם r',f(st.r))+metric('שיפוע m',f(st.m))+extra}
const boxFor=d=>{let xs=d.map(p=>p[0]),ys=d.map(p=>p[1]);if(!xs.length)return [-1,10,10,-1];let minx=Math.min(0,...xs),maxx=Math.max(1,...xs),miny=Math.min(0,...ys),maxy=Math.max(1,...ys);const padx=Math.max(1,(maxx-minx)*.2),pady=Math.max(1,(maxy-miny)*.23);return [minx-padx,maxy+pady,maxx+padx,miny-pady]};
function graphInit(d,{drag=true,fit=true,mean=false,residual=false,manualLine=false,prediction=null,forceBox=null}={}){
 if(!window.JXG){$('#graph').innerHTML='<div class="chart-fallback">לא ניתן לטעון את JSXGraph. נדרש חיבור לרשת; החישובים והטבלאות עדיין זמינים.</div>';return;}
 try{if(board)JXG.JSXGraph.freeBoard(board)}catch(e){}board=undefined;overlays=[];points=[];
 try{bbox=forceBox||boxFor(d);board=JXG.JSXGraph.initBoard('graph',{boundingbox:bbox,axis:true,showNavigation:false,showCopyright:false,keepAspectRatio:false,pan:{enabled:true},zoom:{wheel:true,pinch:true}});board.suspendUpdate();
 d.forEach((p,i)=>{const pt=board.create('point',p,{name:'',size:2,face:'o',fixed:!drag,showInfobox:true,strokeColor:'#255fa8',fillColor:'#255fa8'});points.push(pt);if(drag){pt.on('drag',()=>{data[i]=[pt.X(),pt.Y()];if(id===6){$('#csv').value=rowsToText(data);showLab6Line(stats(data))}if(id===1) $('#info').textContent=`תצפית ${i+1}: (${fmt(pt.X(),2)}, ${fmt(pt.Y(),2)})`;refresh()});pt.on('up',()=>refresh())}});board.unsuspendUpdate();
 board._features={fit,mean,residual,manualLine,prediction};refresh();}catch(e){$('#graph').textContent='שגיאה באתחול הגרף: '+e.message;board=undefined;}
}
function lineCoords(m,b){if(!Number.isFinite(m)||!Number.isFinite(b))return null;const bb=board.getBoundingBox(),x1=bb[0],x2=bb[2];return [[x1,m*x1+b],[x2,m*x2+b]]}
function overlayRemove(){if(!board)return;board.suspendUpdate();for(const o of overlays)try{board.removeObject(o)}catch(e){}overlays=[];board.unsuspendUpdate()}
function segment(a,b,attrs={}){if(!board)return;const o=board.create('segment',[a,b],{strokeColor:'#2670b9',strokeWidth:2.5,fixed:true,highlight:false,point1:{visible:false},point2:{visible:false},...attrs});overlays.push(o);return o}
function marker(x,y,name,color){if(!board)return;const o=board.create('point',[x,y],{name,strokeColor:color,fillColor:color,size:3,fixed:true,highlight:false,showInfobox:false});overlays.push(o)}
function refresh(){if(!board)return;const f=board._features||{};const st=stats(data);overlayRemove();board.suspendUpdate();if(f.fit&&Number.isFinite(st.m)){const bb=board.getBoundingBox(),p=[bb[0],bb[2]].map(x=>[x,fittedY(st,x)]);if(p.every(a=>Number.isFinite(a[1])))segment(...p,{strokeColor:'#215daa',strokeWidth:2.6})}if(f.mean&&Number.isFinite(st.mx))marker(st.mx,st.my,'(x̄,ȳ)','#16876a');if(f.residual&&Number.isFinite(st.m)){data.forEach(([x,y])=>{const fy=fittedY(st,x);if(Number.isFinite(fy))segment([x,y],[x,fy],{strokeColor:'#d37b30',strokeWidth:1.4,dash:2})})}if(f.manualLine){const [m,b]=manual;const p=lineCoords(m,b);segment(...p,{strokeColor:'#bb6223',strokeWidth:2.4,dash:2})}if(Number.isFinite(f.prediction)&&Number.isFinite(st.m)){const x=f.prediction,y=fittedY(st,x);if(Number.isFinite(y)){marker(x,y,'ניבוי','#a250b7');segment([x,0],[x,y],{strokeColor:'#a250b7',dash:2})}}board.unsuspendUpdate();
 if([1,2,3,5,6,8].includes(id)){
   const xtra=id===5?metric('שגיאה של הישר שלכם',fmt(calculateLineSSE(data,...manual)))+metric('שגיאה מינימלית',fmt(st.sse)):id===6||id===8?metric('סכום ריבועי השאריות',id===6?fmtLab6(st.sse):fmt(st.sse)):'';
   showMetrics(data,xtra);
 }
 if(id===1){document.querySelectorAll('#rows input[data-idx]').forEach(inp=>{const p=data[+inp.dataset.idx];if(p)inp.value=fmt(p[+inp.dataset.col],2)})}
 if(id===6)showLab6Prediction(st);
 if(id===8){const cmp=$('#comparison');if(cmp){const x=Number($('#x8')?.value||5);cmp.textContent=Number.isFinite(st.m)?`ישר: y = ${fmt(st.m)}x ${st.b<0?'−':'+'} ${fmt(Math.abs(st.b))}. עבור X=${fmt(x)} הניבוי Y=${fmt(st.m*x+st.b)}.`:'שיפוע ישר הרגרסיה אינו מוגדר.'}}
}
function reset(){data=original.map(p=>p.slice());manual=[.9,1];initMode()}
function btnActions(){document.querySelectorAll('[data-graph-action]').forEach(b=>b.addEventListener('click',()=>{const op=b.dataset.graphAction;if(op==='reset'){initMode();return}if(!board)return;const current=board.getBoundingBox(),cx=(current[0]+current[2])/2,cy=(current[1]+current[3])/2,w=current[2]-current[0],h=current[1]-current[3];if(op==='center')board.setBoundingBox(bbox,false);else{const k=op==='in'?.8:1.25;board.setBoundingBox([cx-w*k/2,cy+h*k/2,cx+w*k/2,cy-h*k/2],false)}refresh()}))}
function status(t,cls='status'){$('#info').className=cls;$('#info').textContent=String(t).replace(mutedEmojiPattern,'').replace(/\s+/g,' ').trim()}
const mutedIconMap={"🎯":"goal","📖":"explanation","💡":"idea","📝":"practice","✅":"check","🧪":"lab","🔍":"explore","🔎":"explore","⚙️":"interactive","📊":"scatter","📈":"positive","📉":"negative","📐":"regression","🔗":"correlation","📍":"means","📏":"standard-deviation","🔮":"prediction","🔄":"transformations","⚠️":"warning","📌":"remember","🧩":"challenge","🏆":"success","🔁":"reset","▶️":"start","🪜":"worked-example","🧠":"challenge","🎲":"lab","🧮":"regression","💭":"idea","➕":"start","❌":"warning","👁️":"explore","🙈":"explore","🏠":"explanation","⏭️":"start","⏮️":"reset","🟦":"scatter","🟩":"means","🟧":"regression","🟪":"transformations","🌀":"explore","📋":"practice","🎚️":"interactive","💬":"idea","🖨️":"practice"};
const mutedEmojiPattern=new RegExp(Object.keys(mutedIconMap).sort((a,b)=>b.length-a.length).map(s=>Array.from(s).map(ch=>'\\^$.*+?()[]{}|'.includes(ch)?'\\'+ch:ch).join('')).join('|'),'gu');
function addControls(html){$('#controls').innerHTML=html.replace(mutedEmojiPattern,e=>'<img class="lesson-icon" alt="" aria-hidden="true" src="/icons/'+mutedIconMap[e]+'.png">')}
function setModeLine(title,body){$('#task-title').textContent=title;$('#task-body').textContent=body}
function preset(name){const d={positive:[[1,1],[2,2.1],[3,2.7],[4,4.3],[5,4.7],[6,6.1]],negative:[[1,6],[2,4.9],[3,4.1],[4,3],[5,1.6],[6,1]],none:[[1,5],[2,2],[3,6],[4,1],[5,4],[6,3]],u:[[1,9],[2,4],[3,1],[4,0],[5,1],[6,4],[7,9]],perfect:[[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]]};return (d[name]||d.positive).map(x=>x.slice())}
function mode1(){setModeLine('מעבדת נקודות ותצפיות','גררו נקודה, הוסיפו תצפית ושנו את ערכי X או Y. בדקו שהטבלה והגרף מתעדכנים יחד.');addControls(`<button id="add">➕ הוספת נקודה</button><button id="remove">❌ מחיקת נקודה אחרונה</button><button id="fresh">🔁 נתוני התחלה</button><div class="table-wrap"><table><thead><tr><th>תצפית</th><th>X</th><th>Y</th></tr></thead><tbody id="rows"></tbody></table></div>`);
 const redraw=()=>{graphInit(data,{drag:true,fit:false});const rows=$('#rows');rows.innerHTML='';data.forEach((p,i)=>{const tr=el('tr');tr.innerHTML=`<td>${i+1}</td><td><input class="cell" type="number" step="0.1" data-idx="${i}" data-col="0" value="${fmt(p[0],2)}"></td><td><input class="cell" type="number" step="0.1" data-idx="${i}" data-col="1" value="${fmt(p[1],2)}"></td>`;rows.appendChild(tr)});rows.querySelectorAll('input').forEach(x=>x.addEventListener('change',()=>{let v=Number(x.value);if(!Number.isFinite(v))return;data[+x.dataset.idx][+x.dataset.col]=v;redraw()}));showMetrics(data)};
 $('#add').onclick=()=>{if(data.length>=25)return status('אפשר להציג עד 25 תצפיות.','error');data.push([data.length+1,Math.round(data.length*1.3+1)]);redraw()};$('#remove').onclick=()=>{if(data.length<=2)return status('נדרשות לפחות שתי נקודות.','error');data.pop();redraw()};$('#fresh').onclick=()=>{data=original.map(x=>x.slice());redraw()};redraw();}
function mode2(){setModeLine('כיוון ועוצמה של קשר','נסו תחילה לנבא את סימן r. בחרו דפוס, גררו נקודות והגיעו לקשר הקרוב ככל האפשר ל־0.');addControls(`<div class="bar">${[['positive','📈 חיובי'],['negative','📉 שלילי'],['none','🎲 ללא מגמה'],['u','🌀 קשר בצורת U'],['perfect','🎯 מושלם']].map(([v,n])=>`<button data-pattern="${v}">${n}</button>`).join('')}</div><button id="challenge">🎯 בדיקת אתגר: r קרוב ל־0</button><p class="subtle">הבדילו בין כיוון הקשר לבין חוזקו. בקשר בצורת U ייתכן r=0 אף שקיים קשר.</p>`);const draw=()=>{graphInit(data,{drag:true,fit:true});update()};const update=()=>{const s=stats(data);showMetrics(data);status(Number.isFinite(s.r)?`הקשר ${s.r>0?'📈 חיובי':s.r<0?'📉 שלילי':'ללא מגמה לינארית'}; |r|=${fmt(Math.abs(s.r))}`:'מקדם המתאם אינו מוגדר כשכל ערכי X או Y זהים.')};$('#challenge').onclick=()=>{const r=stats(data).r;status(Number.isFinite(r)&&Math.abs(r)<.1?'הצלחתם! המתאם הלינארי כמעט 0.':'נסו להזיז נקודות כך ש־|r| יהיה קטן מ־0.1.',Number.isFinite(r)&&Math.abs(r)<.1?'status':'error')};document.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{data=preset(b.dataset.pattern);draw()});data=preset('positive');draw();board&&points.forEach(p=>p.on('up',update));}
function mode3(){setModeLine('המרכז של ענן הנקודות','הזיזו תצפית אחת והבחינו בהבדל בין שינוי בממוצע X לבין שינוי בממוצע Y.');addControls(`<p>הנקודה הירוקה מייצגת את נקודת הממוצעים \\(\\bar{x},\\bar{y}\\). הישר הכחול, אם קיים, עובר דרכה.</p><button id="shift-y">הגדלת Y של הנקודה הראשונה ב־2</button><button id="shift-x">הגדלת X של הנקודה הראשונה ב־2</button><button id="restore">🔁 שחזור נתונים</button>`);const draw=()=>{graphInit(data,{drag:true,fit:true,mean:true});showMetrics(data)};$('#shift-y').onclick=()=>{data[0][1]+=2;draw()};$('#shift-x').onclick=()=>{data[0][0]+=2;draw()};$('#restore').onclick=()=>{data=original.map(p=>p.slice());draw()};draw();}
let seed=15937;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function generateCorrelation(target){let x=[-4,-3,-2,-1,0,1,2,3,4],z=x.map(()=>rand()*2-1);const mean=v=>v.reduce((a,b)=>a+b,0)/v.length;let zx=x.map(a=>a-mean(x));const proj=z.reduce((s,a,i)=>s+a*zx[i],0)/zx.reduce((s,a)=>s+a*a,0);z=z.map((a,i)=>a-mean(z)-proj*zx[i]);const norm=v=>Math.sqrt(v.reduce((s,a)=>s+a*a,0));const k=norm(zx)/norm(z);z=z.map(v=>v*k);const rho=Math.max(-.999,Math.min(.999,target));return x.map((v,i)=>[v+5,5+rho*zx[i]+Math.sqrt(1-rho*rho)*z[i]])}
function mode4(){setModeLine('משחק: נחשו את המתאם','הסתכלו על הנקודות והעריכו את r לפני שהמחשב מציג אותו. בניגוד למשחק המקורי, כאן יש גם קשרים שליליים.');addControls(`<div class="control"><label for="guess">הניחוש שלי: <output id="guess-out">0</output></label><input id="guess" type="range" min="-1" max="1" step="0.01" value="0"></div><div class="bar"><button id="check">✅ בדקו ניחוש</button><button id="next">🎲 ענן חדש</button></div><p class="subtle" id="game-progress">0 סבבים · 0 נקודות</p>`);const next=()=>{guessTarget=(rand()*1.9-.95);data=generateCorrelation(guessTarget);graphInit(data,{drag:false,fit:false,forceBox:[-.5,11,10.5,-1]});$('#guess').value=0;$('#guess-out').textContent='0';status('בחרו ערך בין ‎−1 ל־1 ואז לחצו בדקו ניחוש.');showMetrics(data,metric('ניחוש', 'טרם נבדק'));};$('#guess').oninput=e=>$('#guess-out').textContent=e.target.value;$('#check').onclick=()=>{const s=stats(data),g=Number($('#guess').value),diff=Math.abs(g-s.r);const pts=diff<=.1?10:diff<=.2?6:diff<=.35?3:0;score+=pts;round++;$('#game-progress').textContent=`${round} סבבים · ${score} נקודות`;showMetrics(data,metric('הפרש מהניחוש',fmt(diff)));status(`r בפועל = ${fmt(s.r)}. הניחוש שלך: ${fmt(g)}. זכית ב־${pts} נקודות.`);$('#check').disabled=true};$('#next').onclick=()=>{$('#check').disabled=false;next()};next()}
function mode5(){setModeLine('חקר ישר הרגרסיה ושאריות','נסו לכוון את הישר הכתום כך שיעבור קרוב לנקודות. בדקו את סכום ריבועי ההפרשים לעומת הישר המיטבי בכחול.');addControls(`<div class="control"><label>שיפוע של הישר הכתום: <output id="mout">0.9</output></label><input id="slope" type="range" min="-2" max="3" value="0.9" step="0.05"></div><div class="control"><label>חיתוך עם ציר Y: <output id="bout">1</output></label><input id="intercept" type="range" min="-5" max="10" value="1" step="0.1"></div><button id="optimal">🎯 התאימו לישר המיטבי</button><button id="start-over">🔁 אתחול</button><p class="subtle">הקווים האנכיים הכתומים הם שאריות: הפער בין ערך מדוד לערך מנובא. סכום ריבועי השאריות הוא מדד השוואה בלבד.</p>`);
 const update=()=>{const s=stats(data);manual=[Number($('#slope').value),Number($('#intercept').value)];$('#mout').textContent=fmt(manual[0],2);$('#bout').textContent=fmt(manual[1],2);refresh();showMetrics(data,metric('שגיאה של הישר שלכם',fmt(calculateLineSSE(data,...manual)))+metric('שגיאה מינימלית',fmt(s.sse)));status(`הפרש סכומי שגיאה: ${fmt(calculateLineSSE(data,...manual)-s.sse)} (לא יכול להיות שלילי מעבר לשגיאת עיגול).`)};
 const draw=()=>{graphInit(data,{drag:true,fit:true,mean:true,manualLine:true});update()};$('#slope').oninput=update;$('#intercept').oninput=update;$('#optimal').onclick=()=>{const s=stats(data);if(!Number.isFinite(s.m))return status('אין שיפוע מוגדר','error');$('#slope').value=Math.max(-2,Math.min(3,s.m));$('#intercept').value=Math.max(-5,Math.min(10,s.b));update()};$('#start-over').onclick=()=>{data=original.map(p=>p.slice());$('#slope').value=.9;$('#intercept').value=1;draw()};draw()}
function rowsToText(d){return d.map(([x,y])=>`${x},${y}`).join('\n')}
const decimal=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function parseRows(text){
 const out=[];
 for(const [i,line] of text.split(/\r?\n/).entries()){
  // Keep empty tab-separated fields at the start or end of a row.
  if(!line.trim())continue;
  const fields=(/[,;]/.test(line)?line.split(/[,;]/):line.includes('\t')?line.split('\t'):line.trim().split(/ +/)).map(s=>s.trim());
  const values=fields.map(Number);
  if(fields.length!==2||!fields.every(t=>decimal.test(t))||!values.every(Number.isFinite))throw Error(`שורה ${i+1} לא תקינה: יש להזין בדיוק שני מספרים, X ו־Y.`);
  out.push(values);
 }
 if(out.length<2||out.length>30)throw Error('הכניסו בין 2 ל־30 שורות');
 return out;
}
const lab6InputX=()=>$('#prediction-x')?.valueAsNumber;
function showLab6Line(s){
 if(s.xConstant)return status('אין ישר רגרסיה יחיד כאשר כל ערכי X זהים.');
 if(!Number.isFinite(s.m))return status('לא ניתן לחשב את ישר הרגרסיה בדיוק המספרי הזמין.','error');
 status(`ישר הרגרסיה: y − (${fmtLab6(s.my)}) = ${fmtLab6(s.m)}(x − (${fmtLab6(s.mx)}))`);
}
function showLab6Prediction(s){
 const x=lab6InputX(),answer=$('#pred-ans');
 if(!Number.isFinite(x)){answer.textContent='הכניסו ערך מספרי תקין של X לניבוי.';return;}
 if(!Number.isFinite(s.m)){answer.textContent='אין אפשרות לבצע ניבוי עבור הנתונים האלה.';return;}
 const y=fittedY(s,x);
 if(!Number.isFinite(y)){answer.textContent='ערך הניבוי נמצא מחוץ לטווח המספרי שניתן לחשב.';return;}
 answer.textContent=`כאשר X=${fmtLab6(x)}, הניבוי הוא Y≈${fmtLab6(y)}. ${x<s.minX||x>s.maxX?'זהו ניבוי מחוץ לטווח שנמדד.':'הערך נמצא בתוך טווח הנתונים.'}`;
}
function mode6(){setModeLine('מחשבון רגרסיה, נתונים וניבוי','הזינו זוגות מספרים, קבלו מקדם מתאם וישר רגרסיה, ובדקו ניבוי בתוך ומחוץ לטווח המדידות.');addControls(`<label for="csv">טבלת נתונים: X,Y בכל שורה</label><textarea id="csv"></textarea><div class="bar"><button id="update-data">🧮 חשבו מהטבלה</button><button id="reset-table">🎲 נתוני דוגמה</button></div><div class="control"><label for="prediction-x">X לניבוי</label><input type="number" id="prediction-x" step="any" value="4"></div><button id="predict">🔮 חשבו ניבוי</button><div id="pred-ans" class="panel result" aria-live="polite">הכניסו ערך X לניבוי.</div>`);
 const predict=()=>{
  if(board){board._features.prediction=lab6InputX();refresh();}
  else showLab6Prediction(stats(data));
 };
 const draw=(replaceInput=true)=>{
  if(replaceInput)$('#csv').value=rowsToText(data);
  const s=stats(data);
  graphInit(data,{drag:true,fit:true,residual:true,mean:true,prediction:lab6InputX()});
  showMetrics(data,metric('סכום ריבועי השאריות',fmtLab6(s.sse)));
  showLab6Line(s);showLab6Prediction(s);
 };
 $('#update-data').onclick=()=>{
  try{const next=parseRows($('#csv').value);data=next;draw(false);}
  catch(e){status(e.message,'error');}
 };
 $('#reset-table').onclick=()=>{data=original.map(p=>p.slice());draw()};
 $('#predict').onclick=predict;$('#prediction-x').oninput=predict;draw()
}
function transform(d,a,b,c,e){return d.map(([x,y])=>[a*x+b,c*y+e])}
function mode7(){setModeLine('מעבדת טרנספורמציות של X ושל Y','שנו את שני המשתנים ובדקו כיצד הממוצעים, סטיות התקן, מקדם המתאם והישר מגיבים.');addControls(`<div class="control-grid">${[['a','כפל של X',1],['b','הוספה ל־X',0],['c','כפל של Y',1],['d','הוספה ל־Y',0]].map(([n,t,v])=>`<div class="control"><label>${t}</label><input id="param-${n}" type="number" step="0.5" value="${v}"></div>`).join('')}</div><div class="bar"><button id="apply-transform">🔄 עדכון גרף</button><button id="flip-y">🔄 כפל Y ב־−1</button><button id="zero-y">🔄 כפל Y ב־0</button><button id="identity">🔁 חזרה לנתונים</button></div><div id="compare" class="panel result"></div>`);const input=n=>Number($('#param-'+n).value);const draw=()=>{let a=input('a'),b=input('b'),c=input('c'),e=input('d');if(![a,b,c,e].every(Number.isFinite))return status('הכניסו ערכים מספריים תקינים.','error');const tr=transform(original,a,b,c,e);data=tr;const s0=stats(original),s=stats(data);graphInit(data,{drag:false,fit:true,mean:true});showMetrics(data);$('#compare').innerHTML=`<strong>לפני ואחרי:</strong><p>r מקורי: ${fmt(s0.r)}; r חדש: ${fmt(s.r)}</p><p>סטיית תקן X מקורית: ${fmt(s0.sx)}; חדשה: ${fmt(s.sx)}. סטיית תקן Y מקורית: ${fmt(s0.sy)}; חדשה: ${fmt(s.sy)}.</p><p>${a===0||c===0?'לא ניתן לחשב r כאשר כל ערכי אחד המשתנים זהים.':a*c<0?'כפל שלילי באחד המשתנים הפך את סימן המתאם.':'ערכי הכפל בעלי סימן זהה, לכן סימן המתאם נשמר.'}</p>`;status(`X חדש = ${fmt(a)}X + ${fmt(b)}; Y חדש = ${fmt(c)}Y + ${fmt(e)}`)};$('#apply-transform').onclick=draw;$('#flip-y').onclick=()=>{$('#param-c').value=-1;draw()};$('#zero-y').onclick=()=>{$('#param-c').value=0;draw()};$('#identity').onclick=()=>{['a','b','c','d'].forEach((n,i)=>$('#param-'+n).value=[1,0,1,0][i]);draw()};draw()}
const base8=[[1,2],[2,2.9],[3,4.1],[4,5],[5,6],[6,6.9],[7,8.1]];
function mode8(){setModeLine('סדנה משולבת: השפעת תצפית חריגה','בדקו כיצד תצפית אחת יכולה לשנות את מקדם המתאם, שיפוע הישר והניבוי. זו המחשה ולא הוכחה לסיבתיות.');addControls(`<div class="bar"><button id="normal">📊 ללא נקודה חריגה</button><button id="outlier">⚠️ הוספת נקודה חריגה</button><button id="far">🔍 הרחקת החריגה</button><button id="u">🌀 דוגמה לא לינארית</button></div><div class="control"><label>ערך X לניבוי</label><input type="number" id="x8" value="5" step="1"></div><button id="pred8">🔮 בדיקת ניבוי</button><p id="comparison" class="panel result"></p><div class="questionbox"><b>🧠 בדיקת הבנה</b><p>האם נקודה חריגה יכולה לשנות את כיוון הקשר הלינארי?</p><details><summary>💡 הצגת תשובה מנומקת</summary>כן, לעיתים תצפית אחת בעלת השפעה חזקה עלולה לשנות את השיפוע ואת המתאם. התוצאה תלויה בנתונים.</details></div>`);const draw=()=>{graphInit(data,{drag:true,fit:true,mean:true,residual:true});const s=stats(data);showMetrics(data,metric('סכום ריבועי השאריות',fmt(s.sse)));const x=Number($('#x8').value);$('#comparison').textContent=Number.isFinite(s.m)?`ישר: y = ${fmt(s.m)}x ${s.b<0?'−':'+'} ${fmt(Math.abs(s.b))}. עבור X=${fmt(x)} הניבוי Y=${fmt(s.m*x+s.b)}.`:'אי אפשר לחשב ישר רגרסיה — כל ערכי X זהים.'};$('#normal').onclick=()=>{data=base8.map(x=>x.slice());draw()};$('#outlier').onclick=()=>{data=base8.map(x=>x.slice()).concat([[8,-5]]);draw()};$('#far').onclick=()=>{data=base8.map(x=>x.slice()).concat([[15,-12]]);draw()};$('#u').onclick=()=>{data=preset('u');draw()};$('#pred8').onclick=draw;data=base8.map(x=>x.slice());draw()}
function initMode(){({1:mode1,2:mode2,3:mode3,4:mode4,5:mode5,6:mode6,7:mode7,8:mode8}[id]||mode1)();}
function testStats(){let a=stats([[1,2],[2,4],[3,6]]),b=stats([[1,6],[2,4],[3,2]]),c=stats([[1,2],[1,4],[1,6]]);return Math.abs(a.r-1)<1e-9&&Math.abs(a.m-2)<1e-9&&Math.abs(b.r+1)<1e-9&&!Number.isFinite(c.r)&&!Number.isFinite(c.m)}
window.REGRESSION_TEST={stats,transform,parseRows,testStats};document.addEventListener('DOMContentLoaded',()=>{btnActions();initMode();if(!testStats())status('בדיקת עקביות בסיסית נכשלה.','error')});
})();
