"use strict";
(() => {
  const root = document.querySelector("#resources");
  if (!root) return;
  const subjectNames = {math:"מתמטיקה",cs:"מדעי המחשב",tools:"כלים"};
  const types = {lesson:"שיעור",exercise:"תרגול",exam:"מבחן ובגרות",lab:"מעבדה וסימולציה",guide:"מדריך",tool:"כלי אינטראקטיבי"};
  const icons = {math:"sigma",cs:"code",tools:"flask"};
  const limit = 18;
  const $ = id => document.getElementById(id);
  const search = $("search"), type = $("type"), topic = $("topic"), sort = $("sort");
  const params = new URLSearchParams(location.search);
  const allowedSubjects = ["all","math","cs","tools"];
  const allowedTypes = ["all",...Object.keys(types)];
  const state = {
    subject: allowedSubjects.includes(params.get("subject")) ? params.get("subject") : "all",
    type: allowedTypes.includes(params.get("type")) ? params.get("type") : "all",
    q: params.get("q") || "", topic: params.get("topic") || "all",
    sort: ["recommended","alphabetical","topic"].includes(params.get("sort")) ? params.get("sort") : "recommended",
    visible:limit
  };
  let resources = [];
  const icon = name => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.classList.add("icon");
    svg.setAttribute("aria-hidden","true");
    const use = document.createElementNS("http://www.w3.org/2000/svg","use");
    use.setAttribute("href","#i-"+name); svg.append(use);return svg;
  };
  const normalize = s => String(s || "").normalize("NFKD").replace(/[\u0591-\u05C7]/g,"").toLocaleLowerCase().replace(/[\u05DA\u05DD\u05DF\u05E3\u05E5]/g,c=>({ "ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ" }[c])).replace(/[\u200E\u200F]/g,"").trim();
  const valueFor = item => normalize([item.title,item.topic,item.type,types[item.type],subjectNames[item.subject],decodeURIComponent(item.url),item.searchAliases].join(" "));
  const el = (tag,cls,text) => {const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
  const defaults={theme:"auto",size:"100%",space:false,still:false};
  const key="arad.student.v1";
  let user={saved:[],recent:[],queries:[],...defaults};
  try {Object.assign(user,JSON.parse(localStorage.getItem(key)));} catch {}
  function persist(){
    try {localStorage.setItem(key,JSON.stringify(user));}
    catch {$("notice").textContent="השמירה בדפדפן חסומה. השינויים זמינים עד לרענון הדף.";}
  }
  const systemDark=matchMedia("(prefers-color-scheme: dark)");
  function apply(){
    const page=document.documentElement;
    page.dataset.theme=user.theme==="auto"?(systemDark.matches?"dark":"light"):user.theme;
    page.style.fontSize=user.size;
    for(const k of Object.keys(defaults)){
      const toggle=typeof defaults[k]==="boolean";
      $(k)[toggle?"checked":"value"]=user[k];
      if(toggle)page.classList.toggle(k,user[k]);
    }
  }
  systemDark.addEventListener("change",apply);
  for(const k of Object.keys(defaults))$(k).onchange=()=>{
    user[k]=$(k).type==="checkbox"?$(k).checked:$(k).value;
    apply();persist();
  };
  $("defaults").onclick=()=>{Object.assign(user,defaults);apply();persist();};
  apply();
  const groups=["תור תורים queue queues","רקורסיה רקורסייה recursion recursive","גיאומטריה גאומטריה geometry","נגזרת נגזרות derivative derivatives","סדרה סדרות sequence sequences","הנדסית הנדסיות geometric","מתכנסת מתכנסות convergent","טריגו טריגונומטריה trigonometry","פולינום פולינומים polynomial polynomials","לולאה לולאות loop loops","עץ עצים tree trees","מטריצה מטריצות matrix matrices","אינטגרל אינטגרלים integral integrals","פונקציה פונקציות function functions","רשימה רשימות list lists","מקושרת מקושרות מקושר מקושרים linked","סיבוכיות complexity","מערך מערכים array arrays"].map(s=>s.split(" ").map(normalize));
  const latin="qwertyuiop[]asdfghjkl;'zxcvbnm,./", heb="/'קראטוןםפ][שדגכעיחלךף,זסבהנמצתץ.";
  function variants(word){
    const keys=/[א-ת]/.test(word)?heb:latin;
    const swap=keys===heb?latin:heb;
    const other=Array.from(word,c=>keys.includes(c)?swap[keys.indexOf(c)]:c).join("");
    const original=normalize(word),alt=normalize(other);
    return groups.find(g=>g.includes(original))||groups.find(g=>g.includes(alt))||[original,...(alt.length>2?[alt]:[])];
  }
  function suggestions(){
    const terms=new Set([...user.queries,...resources.map(i=>i.topic),...resources.map(i=>i.title)]);
    $("suggestions").replaceChildren(...Array.from(terms,t=>new Option(t,t)));
  }
  function remember(list,value,max){
    user[list]=[value,...user[list].filter(v=>v!==value)].slice(0,max);persist();
  }
  function resume(){
    const item=resources.find(i=>i.url===user.recent[0]);
    $("resume").hidden=!item;
    if(item){$("resume").href=item.url;$("resume").textContent="המשך למידה • "+item.title;}
  }
  $("finder").onsubmit=e=>{
    e.preventDefault();const q=$("query").value.trim();
    if(q){remember("queries",q,6);suggestions();}
    change({q,subject:"all",type:"all",topic:"all"});
    location.hash="explore";$("explore").scrollIntoView();search.focus({preventScroll:true});
  };
  document.addEventListener("click",e=>{
    const link=e.target.closest("a");
    if(!link)return;
    const item=resources.find(i=>new URL(i.url,location.href).href===link.href);
    if(item){
      remember("recent",item.url,18);
      if(root.contains(link)&&state.q.trim())remember("queries",state.q.trim(),6);
      resume();suggestions();
    }
  });
  const panel=$("panel");
  function show(view){
    panel.dataset.view=view;
    $("panelTitle").textContent={saved:"המועדפים שלי",recent:"צפיתי לאחרונה",settings:"תצוגה ונגישות"}[view];
    $("settings").hidden=view!=="settings";
    const list=$("collection");
    list.replaceChildren();
    if(view!=="settings"){
      const items=user[view].map(url=>resources.find(i=>i.url===url)).filter(Boolean);
      list.append(...items.map(makeCard));
      if(!items.length)list.textContent=view==="saved"?"לחצו על שמירה בכרטיס של שיעור או תרגיל כדי להוסיף אותו לכאן.":"כאן יופיעו תכנים שפתחתם מהספרייה.";
    }
    if(!panel.open)panel.showModal();
  }
  document.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>show(b.dataset.panel));
  $("erase").onclick=()=>{
    if(!confirm("למחוק את היסטוריית הצפייה והחיפוש בדפדפן זה?"))return;
    user.queries=[];user.recent=[];persist();resume();suggestions();show(panel.dataset.view);
  };
  function bookmark(item){
    const b=el("button","save");
    b.dataset.url=item.url;
    function update(){
      const on=user.saved.includes(item.url);
      b.setAttribute("aria-pressed",String(on));
      b.textContent=on?"★ במועדפים":"☆ שמירה";
      b.setAttribute("aria-label",b.textContent+" — "+item.title);
    }
    update();
    b.addEventListener("refresh",update);
    b.onclick=()=>{
      user.saved=user.saved.includes(item.url)?user.saved.filter(u=>u!==item.url):[item.url,...user.saved];
      persist();
      document.querySelectorAll(".save").forEach(btn=>btn.dispatchEvent(new Event("refresh")));
      if(panel.open&&panel.dataset.view==="saved"){
        const pos=[...panel.querySelectorAll(".save")].indexOf(b);
        show("saved");const buttons=panel.querySelectorAll(".save");
        (buttons[pos]||buttons[pos-1]||panel.querySelector("button")).focus();
      }
    };
    return b;
  }
  function makeCard(item){
    const article=el("article","resource-card");
    const link=el("a");link.href=item.url;link.setAttribute("aria-label",item.title+" — "+(types[item.type]||"תוכן"));
    const top=el("div","resource-card-top");
    const badge=el("span","resource-card-icon "+item.subject);badge.append(icon(icons[item.subject]||"book"));
    top.append(badge,el("span","resource-type",types[item.type]||"תוכן"));
    const title=el("h3","",item.title);
    const term=state.q.trim();
    const pos=item.title.toLowerCase().indexOf(term.toLowerCase());
    if(term&&pos>=0)title.replaceChildren(item.title.slice(0,pos),el("mark","",item.title.slice(pos,pos+term.length)),item.title.slice(pos+term.length));
    title.dir="auto";
    const bottom=el("div","resource-bottom");
    bottom.append(el("span","resource-topic",item.topic),icon("arrow"));
    link.append(top,title,bottom);article.append(link,bookmark(item));return article;
  }
  function makeTopicOptions(){
    const topics=[...new Set(resources.filter(r=>state.subject==="all"||r.subject===state.subject).map(r=>r.topic))].sort((a,b)=>a.localeCompare(b,"he"));
    topic.replaceChildren(new Option("כל הנושאים","all"),...topics.map(t=>new Option(t,t)));
    if(!topics.includes(state.topic))state.topic="all";
    topic.value=state.topic;
  }
  function syncControls(){
    if(search.value!==state.q)search.value=state.q;
    if(document.activeElement!==$("query"))$("query").value=state.q;
    type.value=state.type;sort.value=state.sort;makeTopicOptions();
    document.querySelectorAll("[data-subject]").forEach(b=>{
      const active=b.dataset.subject===state.subject;
      b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));
    });
    $("clear-search").hidden=!state.q;
    $("reset-filters").hidden=state.subject==="all"&&state.type==="all"&&state.topic==="all"&&!state.q&&state.sort==="recommended";
  }
  function syncUrl(){
    const next=new URLSearchParams();
    if(state.q.trim())next.set("q",state.q.trim());
    if(state.subject!=="all")next.set("subject",state.subject);
    if(state.type!=="all")next.set("type",state.type);
    if(state.topic!=="all")next.set("topic",state.topic);
    if(state.sort!=="recommended")next.set("sort",state.sort);
    history.replaceState(null,"",location.pathname+(next.size?"?"+next:"")+location.hash);
  }
  function render(){
    syncControls();
    const words=state.q.toLowerCase().split(/\s+/).filter(Boolean).map(variants);
    let matched=resources.filter(r=>
      (state.subject==="all"||r.subject===state.subject)&&
      (state.type==="all"||r.type===state.type)&&
      (state.topic==="all"||r.topic===state.topic)&&
      words.every(group=>group.some(w=>valueFor(r).includes(w)))
    );
    if(state.sort==="alphabetical")matched.sort((a,b)=>a.title.localeCompare(b.title,"he"));
    if(state.sort==="topic")matched.sort((a,b)=>a.topic.localeCompare(b.topic,"he")||a.title.localeCompare(b.title,"he"));
    root.replaceChildren(...matched.slice(0,state.visible).map(makeCard));
    root.setAttribute("aria-busy","false");
    $("result-count").textContent=matched.length.toLocaleString("he-IL")+" תכנים נמצאו";
    $("empty-state").hidden=matched.length!==0;
    const more=$("load-more");more.hidden=matched.length<=state.visible;
    if(!more.hidden)more.textContent="הצגת עוד "+Math.min(limit,matched.length-state.visible)+" תכנים ↓";
    syncUrl();
  }
  function change(next){
    Object.assign(state,next);state.visible=limit;render();
  }
  function reset(){change({subject:"all",type:"all",topic:"all",q:"",sort:"recommended"});}
  search.addEventListener("input",()=>change({q:search.value}));
  $("clear-search").addEventListener("click",()=>{change({q:""});search.focus();});
  type.addEventListener("change",()=>change({type:type.value}));
  topic.addEventListener("change",()=>change({topic:topic.value}));
  sort.addEventListener("change",()=>change({sort:sort.value}));
  document.querySelectorAll("[data-subject]").forEach(b=>b.addEventListener("click",()=>change({subject:b.dataset.subject,topic:"all"})));
  document.querySelectorAll("[data-go-subject]").forEach(a=>a.addEventListener("click",()=>change({q:"",subject:a.dataset.goSubject,topic:"all",type:"all"})));
  document.querySelectorAll("[data-go-type]").forEach(a=>a.addEventListener("click",()=>change({q:"",type:a.dataset.goType,subject:"all",topic:"all"})));
  $("reset-filters").addEventListener("click",()=>{reset();search.focus();});
  $("empty-reset").addEventListener("click",()=>{reset();search.focus();});
  $("load-more").addEventListener("click",()=>{const first=state.visible;state.visible+=limit;render();root.children[first]?.querySelector("a").focus();});
  const menu=document.querySelector(".menu-toggle"),nav=$("main-nav");
  if(menu&&nav){
    menu.addEventListener("click",()=>{const opened=nav.classList.toggle("is-open");menu.setAttribute("aria-expanded",String(opened));menu.setAttribute("aria-label",opened?"סגירת תפריט":"פתיחת תפריט");});
    nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("is-open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","פתיחת תפריט");}));
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("is-open")){nav.classList.remove("is-open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","פתיחת תפריט");menu.focus();}});
  }
  async function init(){
    try{
      const response=await fetch("assets/resources.json",{cache:"no-cache"});
      if(!response.ok)throw Error("Catalog HTTP "+response.status);
      const data=await response.json();
      if(!Array.isArray(data.items))throw Error("Invalid resource catalog");
      resources=data.items.filter(r=>r&&r.title&&r.url&&allowedSubjects.includes(r.subject)&&allowedTypes.includes(r.type));
      $("hero-count").textContent=resources.length.toLocaleString("he-IL");
      for(const subject of ["math","cs","tools"])$(subject+"-count").textContent=resources.filter(r=>r.subject===subject).length.toLocaleString("he-IL");
      suggestions();resume();render();
    }catch(error){
      root.setAttribute("aria-busy","false");
      $("result-count").textContent="לא ניתן לטעון כרגע את ספריית התכנים.";
      root.replaceChildren(el("p","no-script","בדקו את החיבור ונסו לטעון את הדף מחדש. ניתן להשתמש בקישורי המסלולים ובקישורים המהירים."));
      console.error("Could not load resource catalog:",error);
    }
  }
  init();
})();
