/* GQC-014 — reversible, teacher-only label correction interface.
 * Modifies only DOM display transforms / font scale; immutable source vectors.
 * All approved user adjustments are exported explicitly; localStorage is a draft.
 */
(function(root){
    'use strict';
    const KEY='gqc014:label-overrides:v1';
    const VERSION=1;
    let memory={schemaVersion:VERSION,overrides:{}};
    let selected='';
    let current=null,undo=[],redo=[];
    try{
        const v=JSON.parse(localStorage.getItem(KEY)||'null');
        if(v?.schemaVersion===VERSION && typeof v.overrides==='object') memory=v;
    }catch(e){ /* localStorage may be disabled */ }
    const clone=x=>JSON.parse(JSON.stringify(x));
    const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
    const safeN=n=>Number.isFinite(+n)?+n:0;
    function sourceFingerprint(geometry){
        let s=JSON.stringify({id:geometry.id,paths:geometry.paths}),h=2166136261;
        for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619);}
        return (h>>>0).toString(16).padStart(8,'0');
    }
    function currentSet(){
        return memory.overrides[String(current?.theoremId)]||{};
    }
    function snapshot(){return clone(currentSet());}
    function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(memory));}catch(e){} }
    function geometryIsIntact(){
        return current && sourceFingerprint(current.geometry)===current.fingerprint;
    }
    function findNode(id){
        const index=current?.semantics.labels.findIndex(s=>s.id===id);
        return index<0?null:current.nodes[index];
    }
    function offsetBase(node){
        const t=node.dataset.chartEditorBase;
        return t===undefined?(node.style.transform||''):t;
    }
    function clearVisual(){
        if(!current)return;
        for(const node of current.nodes){
            if(!node)continue;
            if(node.dataset.chartEditorBase!==undefined){node.style.transform=node.dataset.chartEditorBase;delete node.dataset.chartEditorBase;}
            if(node.dataset.chartEditorFont!==undefined){node.style.fontSize=node.dataset.chartEditorFont;delete node.dataset.chartEditorFont;}
        }
    }
    function testPlacement(id,override){
        const sem=current?.semantics.labels.find(l=>l.id===id),node=findNode(id);
        if(!sem||!node)return {ok:false,reason:'תווית לא נמצאה'};
        const dx=safeN(override.dx),dy=safeN(override.dy),scale=safeN(override.scale||100);
        const previous=currentSet()[id]||{dx:0,dy:0,scale:100};
        const stepX=dx-safeN(previous.dx), stepY=dy-safeN(previous.dy);
        const ratio=scale/(safeN(previous.scale)||100);
        const max=sem.role==='angle'||sem.role==='angle_index'?12:sem.role==='vertex'?26:16;
        if(Math.abs(dx)>max||Math.abs(dy)>max||scale<65||scale>125)return {ok:false,reason:'הערכים חורגים מהטווח המותר'};
        if((sem.role==='angle'||sem.role==='angle_index') && (dx||dy)){
            if(!root.GEO_ANGLE_SECTOR_CHECK?.permitted(current.theoremId,sem,current.board,null,null,dx,dy))
                return {ok:false,reason:'אי אפשר להזיז זווית מחוץ למגזר שלה או בלי מיפוי סמנטי'};
        }
        if(!geometryIsIntact())return {ok:false,reason:'חתימת הגאומטריה השתנתה, העריכה נחסמה'};
        const el=current.element;
        const nRect=node.getBoundingClientRect(), r=el.getBoundingClientRect();
        const baseX=nRect.left-r.left+stepX,baseY=nRect.top-r.top+stepY;
        const w=nRect.width*ratio,h=nRect.height*ratio;
        const shifted={x1:baseX,y1:baseY,x2:baseX+w,y2:baseY+h};
        if(shifted.x1<0||shifted.y1<0||shifted.x2>el.clientWidth||shifted.y2>el.clientHeight)
            return {ok:false,reason:'התווית תצא מתחומי השרטוט'};
        const other=current.nodes.filter(n=>n&&n!==node);
        for(const otherNode of other){
            const rr=otherNode.getBoundingClientRect();
            const tr={x1:rr.left-r.left,y1:rr.top-r.top,x2:rr.right-r.left,y2:rr.bottom-r.top};
            if(root.GEO_CHART_LAYOUT?.rectOverlap(shifted,tr,0)>8)
                return {ok:false,reason:'התווית תחפוף לתווית אחרת'};
        }
        // Guard against newly intersecting the geometry. Existing source-level
        // label/line proximity is permitted only if this edit does not worsen it.
        const lines=root.GEO_CHART_LAYOUT?.pathSegments(current.geometry,current.board)||[];
        const hits=box=>lines.reduce((n,seg)=>n+(root.GEO_CHART_LAYOUT.segmentRectHit(seg,box)?1:0),0);
        const baseline={x1:nRect.left-r.left,y1:nRect.top-r.top,x2:nRect.right-r.left,y2:nRect.bottom-r.top};
        if(hits(shifted)>hits(baseline))return {ok:false,reason:'ההזזה תגביר חפיפה לקו גאומטרי'};
        return {ok:true};
    }
    function apply(){
        if(!current)return;
        clearVisual();
        for(const [id,delta] of Object.entries(currentSet())){
            const node=findNode(id);if(!node)continue;
            const {dx=0,dy=0,scale=100}=delta;
            node.dataset.chartEditorBase=node.style.transform||'';
            node.dataset.chartEditorFont=node.style.fontSize||'';
            node.style.transform=`${offsetBase(node)} translate(${Number(dx)}px, ${Number(dy)}px)`;
            if(scale!==100){
                const original=parseFloat(node.dataset.chartEditorFont)||parseFloat(getComputedStyle(node).fontSize)||16;
                node.style.fontSize=`${(original*Number(scale)/100).toFixed(2)}px`;
            }
        }
    }
    function setOverride(id,delta){
        if(!current)return {ok:false,reason:'אין שרטוט פעיל'};
        const existing=currentSet()[id]||{dx:0,dy:0,scale:100};
        const proposed={dx:safeN(delta.dx??existing.dx),dy:safeN(delta.dy??existing.dy),scale:safeN(delta.scale??existing.scale)};
        const t=testPlacement(id,proposed);
        if(!t.ok)return t;
        undo.push(snapshot());redo=[];
        memory.overrides[String(current.theoremId)]={...currentSet(),[id]:proposed};
        saveLocal();apply();return {ok:true};
    }
    function restore(arrFrom,arrTo){
        if(!arrFrom.length)return;
        arrTo.push(snapshot());memory.overrides[String(current.theoremId)]=arrFrom.pop();
        saveLocal();apply();sync();
    }
    function textStatus(message){const x=current?.panel.querySelector('#gqc014-status');if(x)x.textContent=message;}
    function sync(){
        if(!current)return;
        const label=current.semantics.labels.find(l=>l.id===selected)||current.semantics.labels[0];
        if(!label)return;
        selected=label.id;
        const select=current.panel.querySelector('#gqc014-label');
        if(select && select.value!==selected)select.value=selected;
        const data=currentSet()[selected]||{dx:0,dy:0,scale:100};
        for(const k of ['dx','dy','scale']){const n=current.panel.querySelector('#gqc014-'+k);if(n)n.value=String(data[k]);}
        const meta=current.panel.querySelector('#gqc014-metadata');
        if(meta)meta.textContent=`${label.role} · ${label.id} · ${root.GEO_ANGLE_SECTOR_CHECK?.constraints(current.theoremId,label)?.status||'source-anchored'}`;
    }
    function download(){
        const file={...clone(memory),exportedAt:new Date().toISOString(),
            sourceGeometryFingerprints:current?{[current.theoremId]:current.fingerprint}:{}};
        const blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'});
        const url=URL.createObjectURL(blob);const a=document.createElement('a');
        a.href=url;a.download='gqc014_label_overrides.json';a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    function importJson(input){
        const reader=new FileReader();reader.onload=()=>{
            try{
                const parsed=JSON.parse(reader.result);
                if(parsed.schemaVersion!==VERSION||!parsed.overrides||typeof parsed.overrides!=='object')throw Error('Invalid schema');
                for(const [theorem,items] of Object.entries(parsed.overrides)){
                    if(!/^\d+$/.test(theorem)||+theorem<1||+theorem>142)throw Error('Invalid theorem');
                    for(const [label,delta] of Object.entries(items)){
                        if(!/^GEO-\d+-LBL-\d+$/.test(label))throw Error('Invalid label');
                        const sem=(root.GEO_LABEL_SEMANTICS?.[theorem]?.labels||[]).find(l=>l.id===label);
                        if(!sem)throw Error('Unknown label for theorem '+theorem);
                        if((sem.role==='angle'||sem.role==='angle_index') && (safeN(delta.dx)||safeN(delta.dy))){
                            const sector=root.GEO_ANGLE_SECTOR_CHECK?.constraints(theorem,sem);
                            if(!sector||sector.status!=='SOURCE_INFERRED'||!root.GEO_ANGLE_SECTOR_CHECK.contains(sector,[sem.origin.x,sem.origin.y]))
                                throw Error('Unsafe angle move: '+label);
                        }
                        const bound=sem.role==='vertex'?26:(sem.role==='angle'||sem.role==='angle_index'?12:16);
                        if(Math.abs(safeN(delta.dx))>bound||Math.abs(safeN(delta.dy))>bound)throw Error('Label exceeds role bounds');
                        if(Math.abs(safeN(delta.dx))>26||Math.abs(safeN(delta.dy))>26||safeN(delta.scale)<65||safeN(delta.scale)>125)throw Error('Out of range');
                    }
                }
                undo.push(snapshot());redo=[];memory={schemaVersion:VERSION,overrides:parsed.overrides};saveLocal();apply();sync();textStatus('קובץ ההתאמות נטען לבדיקת המורה. אין בכך אישור מתמטי.');
            }catch(e){textStatus('ייבוא נכשל: '+e.message);}
        };
        reader.readAsText(input,'utf-8');
    }
    function setup(args){
        clearVisual();
        current=args;undo=[];redo=[];selected='';
        current.fingerprint=sourceFingerprint(args.geometry);
        const panel=args.panel;
        const labels=args.semantics.labels||[];
        const select=panel.querySelector('#gqc014-label');
        select.replaceChildren();
        for(const l of labels){const o=document.createElement('option');o.value=l.id;o.textContent=`${l.text} · ${l.role} · ${l.id}`;select.appendChild(o);}
        if(!labels.length){panel.hidden=true;return;}
        selected=labels[0].id;
        select.onchange=()=>{selected=select.value;sync();};
        panel.querySelector('#gqc014-apply').onclick=()=>{
            const delta=Object.fromEntries(['dx','dy','scale'].map(k=>[k,+panel.querySelector('#gqc014-'+k).value]));
            const r=setOverride(selected,delta);textStatus(r.ok?'התאמה נשמרה כטיוטה מקומית. בדקו שוב את השרטוט.':r.reason);
        };
        panel.querySelector('#gqc014-undo').onclick=()=>restore(undo,redo);
        panel.querySelector('#gqc014-redo').onclick=()=>restore(redo,undo);
        panel.querySelector('#gqc014-export').onclick=download;
        panel.querySelector('#gqc014-import').onchange=e=>{if(e.target.files?.[0])importJson(e.target.files[0]);};
        panel.querySelector('#gqc014-reset').onclick=()=>{
            undo.push(snapshot());redo=[];delete memory.overrides[String(args.theoremId)];
            saveLocal();apply();sync();textStatus('התאמות התוויות של המשפט אופסו.');
        };
        sync();apply();
    }
    root.GEO_CHART_EDITOR={setup,apply,clearVisual,sourceFingerprint,validate:(id,delta)=>testPlacement(id,delta),
        currentOverrides:()=>clone(memory.overrides),status:()=>({selected,theorem:current?.theoremId,undo:undo.length,redo:redo.length})};
})(typeof window==='undefined'?globalThis:window);
