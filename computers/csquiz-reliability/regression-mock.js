
// JavaScript-level regression using a deliberately minimal DOM, storage, locks and email transport.
// Not a browser, compiler, accessibility, print or live EmailJS test.
async function verifyQuiz(html){
  const bankMatch=html.match(/<script\b([^>]*\bid="quiz-data"[^>]*)>([\s\S]*?)<\/script>/i);
  if(!bankMatch)throw Error("missing quiz-data");
  const bank=JSON.parse(bankMatch[2]), hash=bankMatch[1].match(/data-hash="([^"]+)"/)?.[1];
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!m[1].includes('id="quiz-data"')&&!m[1].includes('src=')&&!m[1].includes('application/json'));
  for(const s of scripts)new Function(s[2]);
  const js=scripts.find(s=>s[2].includes("const Delivery=(()=>"))?.[2];
  if(!js)throw Error("missing engine");
  const scoringSource=js.match(/\(function\(root\)\{'use strict';[\s\S]*?\}\)\(globalThis\);/)?.[0];
  const scoringRoot={};new Function("globalThis","module",scoringSource)(scoringRoot,undefined);
  const Scoring=scoringRoot.Scoring;
  let checks=0,scoringChecks=0;
  function assert(ok,msg){if(!ok)throw Error(msg);checks++;}
  const variants=bank.variants?Object.entries(bank.variants):[["single",bank]];
  for(const [language,variant] of variants){
    const total=variant.questions.reduce((s,q)=>s+q.points,0);
    for(const q of variant.questions){
      const ids=q.options.map(x=>x.id);
      for(let mask=0;mask<(1<<ids.length);mask++){
        const selected=ids.filter((_,i)=>mask&(1<<i));
        const exact=selected.length===q.correctAnswers.length&&q.correctAnswers.every(x=>selected.includes(x));
        const result=Scoring.grade(q,selected,"assessment");
        if(result.exact!==exact||result.cents!==(exact?q.points*100:0))throw Error("scoring "+language+"/"+q.id+"/"+mask);
        scoringChecks++;
      }
    }
    function makeEnv(existing){
      let doc,modalFail=false,storeFail=false,lockFail=false,lockBusy=false,code=400,calls=0,lastPayload=null,stalled=false;
      const map=existing||new Map(),timers=new Map();let timerID=0;
      class E{
        constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={};this.dataset={};this.events={};this.value="";this.checked=false;this.hidden=false;this.disabled=false;this.open=false;this.inert=false;this.classList={add(){},remove(){},toggle(){}};this._text="";}
        get isConnected(){return true}
        get childNodes(){return this.children}
        get textContent(){return this._text+this.children.map(x=>x.textContent??String(x)).join("")}
        set textContent(v){this._text=String(v??"");this.children=[]}
        append(...nodes){this.children.push(...nodes.map(x=>typeof x==="string"?{textContent:x}:x))}
        appendChild(n){this.append(n);return n}
        replaceChildren(...nodes){this.children=[];this._text="";this.append(...nodes)}
        setAttribute(k,v){this.attrs[k]=String(v)}
        getAttribute(k){return this.attrs[k]??null}
        addEventListener(t,fn,opts){(this.events[t]??=[]).push({fn,once:opts?.once})}
        removeEventListener(t,fn){this.events[t]=(this.events[t]||[]).filter(x=>x.fn!==fn)}
        dispatch(t,extra={}){const e={target:this,preventDefault(){},...extra};for(const x of [...(this.events[t]||[])]){if(x.once)this.removeEventListener(t,x.fn);x.fn(e)}}
        focus(){doc.activeElement=this}
        select(){}
        click(){return this.onclick?.()}
        remove(){}
        showModal(){if(modalFail)throw Error("simulated dialog failure");this.open=true}
        close(v){this.open=false;this.returnValue=v;this.dispatch("close")}
        querySelectorAll(s){let all=[];for(const x of this.children){if(x.tagName===s.toUpperCase())all.push(x);if(x.querySelectorAll)all.push(...x.querySelectorAll(s))}return all}
        querySelector(s){return this.querySelectorAll(s)[0]||null}
      }
      const elements=new Map([...html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*\bid="([^"]+)"/gi)].map(m=>[m[2],new E(m[1])]));
      const body=new E("body"),radio=Object.keys(bank.variants||{}).map(v=>{const e=new E("input");e.value=v;return e});
      doc={body,activeElement:null,getElementById:id=>elements.get(id)||null,createElement:t=>{const e=new E(t);if(t==='template')e.content={firstElementChild:new E('svg')};return e},createElementNS:(_,t)=>new E(t),createTextNode:t=>({textContent:String(t)}),querySelectorAll:s=>s==='input[name=language]'?radio:[],addEventListener(){}};
      const bankEl=elements.get("quiz-data");bankEl.textContent=bankMatch[2];bankEl.dataset.hash=hash;
      const storage={getItem(k){if(storeFail)throw Error("storage unavailable");return map.get(k)??null},setItem(k,v){if(storeFail)throw Error("storage unavailable");map.set(k,String(v))}};
      const nav={get locks(){return lockFail?undefined:{request:async(k,opts,fn)=>fn(lockBusy?null:{name:k})}},clipboard:{writeText:async()=>{}}};
      const fakeFetch=async(url,options)=>{calls++;lastPayload=JSON.parse(options.body);if(stalled)return new Promise(()=>{});return {ok:code>=200&&code<300,status:code}};
      const fakeTimer=(fn,ms)=>{const id=++timerID;timers.set(id,{fn,ms});return id};
      const fakeClear=id=>timers.delete(id);
      const root={crypto:{randomUUID:()=>"synthetic-"+language+"-"+Math.random()}};
      const window={addEventListener(){},print(){}};
      const app=new Function("document","window","localStorage","navigator","fetch","setTimeout","clearTimeout","AbortController","globalThis","Scoring","module","location","URL","Blob",js+"\nreturn {get state(){return state},get Q(){return Q},report,render,navigate,deliver,sendPayload,valid,done,manualReport};")(doc,window,storage,nav,fakeFetch,fakeTimer,fakeClear,class{constructor(){this.signal={}}abort(){this.signal.aborted=true}},root,Scoring,undefined,{href:""},{createObjectURL:()=>"blob:mock",revokeObjectURL(){}},class{});
      const $=id=>elements.get(id);
      function chooseLang(){if(bank.variants){const r=radio.find(x=>x.value===language);r.checked=true;r.dispatch("change")}}
      function start(){chooseLang();$("start-assessment").onclick()}
      async function flush(){for(let i=0;i<40;i++)await Promise.resolve()}
      return {app,$,radio,map,body,start,chooseLang,flush,setStoreFail:v=>storeFail=v,setLockFail:v=>lockFail=v,setLockBusy:v=>lockBusy=v,setModalFail:v=>modalFail=v,setCode:v=>code=v,setStalled:v=>stalled=v,fireTimeout:()=>{for(const [id,t] of [...timers])if(t.ms===15000){timers.delete(id);t.fn()}},get calls(){return calls},get payload(){return lastPayload}};
    }
    const e=makeEnv();
    if(bank.variants)assert(e.$("start-assessment").disabled,"language gate");
    e.$("auto-consent").checked=true;
    e.setStoreFail(true);
    e.start();assert(e.app.state&&!e.app.state.finished,"start despite invalid optional auto-email and blocked storage");
    assert(!e.$("finish").hidden,"finish visible initially");
    await e.$("finish").onclick();assert(e.app.state.index===0&&!e.app.state.finished,"unfinished navigation");
    for(let i=0;i<variant.questions.length;i++){
      e.app.navigate(i);
      e.$("abstain").checked=true;e.$("abstain").onchange();
      assert(e.app.done(e.app.state.items[i]),"explicit abstention "+i);
      if(i===0){const box=e.$("options").querySelectorAll("input")[0];box.checked=true;box.onchange();assert(!e.app.state.items[i].abstained&&!e.$("abstain").checked,"selection clears abstention");e.$("abstain").checked=true;e.$("abstain").onchange();assert(e.app.state.items[i].selected.length===0,"abstention clears selection");}
    }
    let p=e.$("finish").onclick();e.$("confirm-dialog").close("cancel");await p;assert(!e.app.state.finished,"cancel leaves quiz open");
    p=e.$("finish").onclick();e.$("confirm-dialog").close("accept");await p;assert(e.app.state.finished&&!e.$("result").hidden&&e.app.report().cents===0,"zero score despite storage failure");
    assert(e.app.report().rows.every(r=>r.abstained)&&e.app.manualReport().includes("0 / "+total),"abstentions and manual report");
    await e.$("send").onclick();assert(e.calls===0,"consent required");
    e.$("student").value="QA synthetic";e.$("consent").checked=true;
    await e.$("send").onclick();await e.flush();assert(e.app.state.delivery==="unavailable"&&e.calls===0&&!e.$("result").hidden,"storage unavailable fails closed");
    e.setStoreFail(false);e.setLockFail(true);
    await e.$("send").onclick();await e.flush();assert(e.app.state.delivery==="unavailable"&&e.calls===0,"lock unavailable fails closed");
    e.setLockFail(false);e.setLockBusy(true);
    await e.$("send").onclick();await e.flush();assert(e.app.state.delivery==="busy"&&e.calls===0,"lock busy remains retryable");
    e.setLockBusy(false);e.setCode(400);
    await e.$("send").onclick();await e.flush();assert(e.app.state.delivery==="failed"&&e.calls===1&&!e.$("result").hidden,"rejected request retryable");
    e.setCode(503);await e.$("send").onclick();await e.flush();assert(e.app.state.delivery==="unknown"&&e.calls===2,"server error unknown");
    p=e.$("send").onclick();e.$("confirm-dialog").close("cancel");await p;await e.flush();assert(e.calls===2,"uncertain retry cancel");
    e.setCode(200);p=e.$("send").onclick();e.$("confirm-dialog").close("accept");await p;await e.flush();assert(e.app.state.delivery==="sent"&&e.calls===3&&e.$("delivery-state").textContent==="המבחן נשלח","acceptance");
    assert(e.payload.template_params.grade==="0.00"&&e.payload.template_params.student_name==="QA synthetic","payload grade and identity");
    await e.$("send").onclick();await e.flush();assert(e.calls===3,"duplicate prevention");
    const resumed=makeEnv(e.map);assert(resumed.app.state?.finished&&resumed.app.report().cents===0&&resumed.app.state.delivery==="sent","finished session resumes");
    const perfect=makeEnv();perfect.$("start-student").value="QA automatic";perfect.$("auto-consent").checked=true;perfect.setCode(400);perfect.start();
    for(let i=0;i<variant.questions.length;i++){perfect.app.navigate(i);for(const box of perfect.$("options").querySelectorAll("input"))if(variant.questions[i].correctAnswers.includes(box.value)){box.checked=true;box.onchange()}}
    perfect.setModalFail(true);p=perfect.$("finish").onclick();let overlay=perfect.body.children.at(-1);let buttons=overlay.querySelectorAll("button");buttons[1].onclick();await p;assert(!perfect.app.state.finished,"fallback cancel");
    p=perfect.$("finish").onclick();overlay=perfect.body.children.at(-1);buttons=overlay.querySelectorAll("button");buttons[0].onclick();await p;await perfect.flush();assert(perfect.app.report().cents===total*100&&!perfect.$("result").hidden,"fallback confirms perfect score");
    assert(perfect.calls===1&&perfect.app.state.delivery==="failed"&&perfect.$("student").value==="QA automatic"&&perfect.$("consent").checked,"auto failure retains retry identity");
    perfect.setStalled(true);await perfect.$("send").onclick();await perfect.flush();perfect.fireTimeout();await perfect.flush();assert(perfect.app.state.delivery==="unknown"&&!perfect.$("result").hidden,"timeout returns control");
  }
  return {variants:variants.length,questions:variants.reduce((s,[,b])=>s+b.questions.length,0),scoringChecks,flowChecks:checks,syntaxScripts:scripts.length};
}
