/* R5: isolate Unicode angle notation as complete LTR expressions, without rewriting mathematical data.
   This helper is for human-visible text only, never route IDs, HTML attributes or persisted answer values. */
(function(root) {
  'use strict';
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const run=/[A-Za-z0-9∠△αβγδθπ°²³₁₂₃⁄·=<>≤≥≠−+\-*/():., \t]+/gu;
  function pieces(text){
    const s=String(text??'');
    if (!s.includes('∠')) return [{text:s,math:false}];
    const out=[]; let last=0;
    for(const m of s.matchAll(run)){
      if(!m[0].includes('∠')) continue;
      const lead=m[0].match(/^[\s.,:]+/u)?.[0]||'';
      const tail=m[0].match(/[\s.,:]+$/u)?.[0]||'';
      const from=m.index+lead.length, to=m.index+m[0].length-tail.length;
      if(from>last)out.push({text:s.slice(last,from),math:false});
      out.push({text:s.slice(from,to),math:true});last=to;
    }
    if(last<s.length)out.push({text:s.slice(last),math:false});
    return out;
  }
  function html(s){return pieces(s).map(p=>p.math?'<bdi dir="ltr" class="geometry-angle-ltr"'+(p.text.length>27?' style="overflow-wrap:anywhere;white-space:normal"':' style="white-space:nowrap"')+'>'+escape(p.text)+'</bdi>':escape(p.text)).join('');}
  // Native option text cannot contain a <bdi> element. LRI/PDI wraps display text only.
  function optionText(s){return pieces(s).map(p=>p.math?'\u2066'+p.text+'\u2069':p.text).join('');}
  // Plain-language source expressions must keep their exact characters, but
  // isolated LTR flow prevents digit/degree/equality runs from reversing in RTL.
  // Keep all arithmetic operands of a single identity together as one span.
  const proseRun=/[A-Za-z0-9∠△αβγδθπ√°²³₀₁₂₃₄₅⁄·×=<>≤≥≠−+\-*/():., \t′'’]+/gu;
  const arithmetic=/[=<>≤≥≠+·×−/√]|[0-9][²³]/u;
  function prosePieces(text){
    const s=String(text??'');if(/[\\{}]/u.test(s)||/^https?:/u.test(s))return pieces(s);let out=[],last=0;
    const pushText=t=>{if(t)out.push(...pieces(t));};
    const process=(value,base)=>{
      // References are not arithmetic operands; commas at depth zero divide
      // separate assertions, while commas inside coordinates remain integral.
      let depth=0,begin=0;
      const matched=new Set(),stack=[];
      for(let j=0;j<value.length;j++){
        if(value[j]==='(')stack.push(j);
        else if(value[j]===')'&&stack.length){matched.add(stack.pop());matched.add(j);}
      }
      const emit=(end)=>{
        const chunk=value.slice(begin,end);
        const lead=chunk.match(/^[\s.,:]+/u)?.[0]||'',tail=chunk.match(/[\s.,:]+$/u)?.[0]||'';
        const left=base+begin+lead.length,right=base+end-tail.length;
        const token=s.slice(left,right);
        if(right>left&&arithmetic.test(token)&&/[A-Za-z0-9αβγδθπ]/u.test(token)&&
           !/^[=+·×*/<>≤≥≠]|[=+·×*/<>≤≥≠]$/u.test(token)){
          if(left>last)pushText(s.slice(last,left));
          out.push({text:s.slice(left,right),math:true,prose:true});last=right;
        }
      };
      for(let i=0;i<value.length;i++){
        const c=value[i];
        const cite=depth===0&&c==='('?value.slice(i).match(/^\([1-9][0-9]{0,2}\)(?![²³*/+−·=])/u):null;
        if(cite&&i>0&&/\s/u.test(value[i-1])){emit(i);i+=cite[0].length-1;begin=i+1;continue;}
        if((c==='('||c===')')&&!matched.has(i)){emit(i);begin=i+1;continue;}
        if(c==='(')depth++;else if(c===')')depth=Math.max(0,depth-1);
        if(depth===0&&(c===','||((c==='.'||c===':')&&!( /\d/u.test(value[i-1]||'')&&/\d/u.test(value[i+1]||'') )))){
          emit(i);begin=i+1;
        }
      }
      emit(value.length);
    };
    for(const m of s.matchAll(proseRun))process(m[0],m.index);
    if(last<s.length)pushText(s.slice(last));
    return out.length?out:[{text:s,math:false}];
  }
  function proseHtml(s){return prosePieces(s).map(p=>p.prose?'<bdi dir="ltr" class="geometry-arithmetic-ltr"'+(p.text.length>10?' data-prose-wide="true"':'')+(p.text.length>30?' data-prose-long="true"':'')+' style="white-space:nowrap;overflow-wrap:normal'+(p.text.length>17?';font-size:min(1em,max(12px,calc('+Math.min(6.5,100/p.text.length).toFixed(3)+'vw)))':'')+'">'+escape(p.text)+'</bdi>':p.math?html(p.text):escape(p.text)).join('');}
  function proseOption(s){return prosePieces(s).map(p=>p.math?'\u2066'+p.text+'\u2069':p.text).join('');}
  function set(el,s){el.innerHTML=html(s);}
  // Keep source theorem TeX immutable. Break only independently stated relations in these long display formulas.
  const displayFormulas = Object.freeze({
  "AB=DE,\\quad BC=EF,\\quad \\angle ABC=\\angle DEF\\;\\Rightarrow\\;\\triangle ABC\\cong\\triangle DEF": "\\begin{gathered}AB=DE,\\quad BC=EF\\\\\\angle ABC=\\angle DEF\\\\\\Rightarrow\\triangle ABC\\cong\\triangle DEF\\end{gathered}",
  "AB=DE,\\quad \\angle BAC=\\angle EDF,\\quad \\angle ABC=\\angle DEF\\;\\Rightarrow\\;\\triangle ABC\\cong\\triangle DEF": "\\begin{gathered}AB=DE,\\quad\\angle BAC=\\angle EDF\\\\\\angle ABC=\\angle DEF\\\\\\Rightarrow\\triangle ABC\\cong\\triangle DEF\\end{gathered}",
  "AB=DE,\\quad BC=EF,\\quad AC=DF\\;\\Rightarrow\\;\\triangle ABC\\cong\\triangle DEF": "\\begin{gathered}AB=DE,\\quad BC=EF,\\quad AC=DF\\\\\\Rightarrow\\triangle ABC\\cong\\triangle DEF\\end{gathered}",
  "AB=DE,\\quad AC=DF,\\quad AC>AB,\\quad \\angle ABC=\\angle DEF\\;\\Longrightarrow\\;\\triangle ABC\\cong\\triangle DEF": "\\begin{gathered}AB=DE,\\quad AC=DF\\\\AC>AB,\\quad\\angle ABC=\\angle DEF\\\\\\Longrightarrow\\triangle ABC\\cong\\triangle DEF\\end{gathered}",
  "AB=AC,\\quad \\angle BAD=\\angle DAC\\;\\Rightarrow\\;BD=DC,\\quad AD\\perp BC": "\\begin{gathered}AB=AC,\\quad\\angle BAD=\\angle DAC\\\\\\Rightarrow BD=DC,\\quad AD\\perp BC\\end{gathered}",
  "\\angle BAD=\\angle DAC,\\quad AD\\perp BC\\;\\Rightarrow\\;AB=AC": "\\begin{gathered}\\angle BAD=\\angle DAC,\\quad AD\\perp BC\\\\\\Rightarrow AB=AC\\end{gathered}",
  "\\angle BAD=\\angle DAC,\\quad BD=DC\\;\\Rightarrow\\;AB=AC": "\\begin{gathered}\\angle BAD=\\angle DAC,\\quad BD=DC\\\\\\Rightarrow AB=AC\\end{gathered}",
  "AB=AD,\\quad BC=DC\\;\\Rightarrow\\;\\angle BAC=\\angle CAD,\\quad \\angle BCA=\\angle ACD": "\\begin{gathered}AB=AD,\\quad BC=DC\\\\\\Rightarrow\\begin{cases}\\angle BAC=\\angle CAD\\\\\\angle BCA=\\angle ACD\\end{cases}\\end{gathered}",
  "AM=2MD,\\quad BM=2ME,\\quad CM=2MF": "\\begin{gathered}AM=2MD,\\quad BM=2ME\\\\CM=2MF\\end{gathered}"
});
  function displayFormula(tex){ return Object.prototype.hasOwnProperty.call(displayFormulas,tex)?displayFormulas[tex]:tex; }
  root.GEO_ANGLE_TEXT=Object.freeze({pieces,html,optionText,set,displayFormula,prosePieces,proseHtml,proseOption});
})(window);
