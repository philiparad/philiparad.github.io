
function inspectQuiz(html,path,sha256,utf8){
 const m=html.match(/<script[^>]*id="quiz-data"[^>]*>([\s\S]*?)<\/script>/),b=JSON.parse(m[1]);
 const variants=b.variants?Object.entries(b.variants):[["single",b]];
 const issues=[],rows=[],snippets=[],allOptions=[],assets=[...new Set([...html.matchAll(/data-icon="([^"]+)"/g)].map(x=>"https://philiparad.github.io/icons/"+x[1]))];
 for(const x of html.matchAll(/<(?:link|script|img)\b[^>]*?(?:href|src)=["'](https?:\/\/[^"']+)["']/g))assets.push(x[1]);
 for(const [language,v] of variants){const qs=v.questions,ids=new Set(),total=qs.reduce((s,q)=>s+q.points,0);let nopts=0,ncode=0,ntree=0,candidates=0;
 const permitted=v.source?.itemIds||v.source?.pages;
 if(total!==100)issues.push({language,issue:"total points",value:total});
 if(!/^[0-9a-f]{64}$/i.test(v.source?.sha256||""))issues.push({language,issue:"source SHA absent or invalid"});
 for(const q of qs){const id=language+"/"+q.id;if(ids.has(q.id))issues.push({id,issue:"duplicate id"});ids.add(q.id);
 const opts=q.options,oids=new Set(opts.map(o=>o.id)),truth=q.correctAnswers;
 if(opts.length<4||opts.length>6||oids.size!==opts.length||!Array.isArray(truth)||new Set(truth).size!==truth.length||truth.length<1||truth.length>=opts.length||truth.some(t=>!oids.has(t)))issues.push({id,issue:"option or key schema"});
 if(!q.question?.trim()||!q.hint?.trim()||!Number.isInteger(q.points)||q.points<=0||![1,2,3].includes(q.difficulty))issues.push({id,issue:"question metadata"});
 const loc=q.sourceItems||q.sourcePages;
 if(!Array.isArray(loc)||!loc.length||!Array.isArray(permitted)||loc.some(x=>!permitted.includes(x)))issues.push({id,issue:"source location mapping"});
 if(q.code){ncode++;snippets.push({id,language:q.code.language||language,kind:"displayed panel",text:q.code.text,sha256:sha256(utf8(q.code.text)),review:"PENDING_REVIEW",runtime:"BLOCKED"});}
 if(q.tree){ntree++;const nodes=q.tree.nodes,by=new Map(nodes.map(n=>[n.id,n])),seen=new Set(),visiting=new Set();let valid=by.size===nodes.length;
 function walk(id){if(id===null)return;if(!by.has(id)||seen.has(id)||visiting.has(id)){valid=false;return}visiting.add(id);const n=by.get(id);walk(n.left);walk(n.right);visiting.delete(id);seen.add(id)}walk(q.tree.root);if(!valid||seen.size!==nodes.length)issues.push({id,issue:"tree topology"});}
 for(const o of opts){nopts++;if(!o.text?.trim()||!o.explanation?.trim())issues.push({id,option:o.id,issue:"empty option/explanation"});
 const codeLike=/\b(?:int|bool|boolean|double|char|String|string|void|return|while|for|new|static|Console|System|Node|BinNode|Queue)\b|[A-Za-z_][\w.]*\s*\(|\[[^\]]*\]|[;{}]|(?:\+\+|--|==|!=|<=|>=|&&|\|\|)/.test(o.text);if(codeLike)candidates++;
 allOptions.push({id:id+"/"+o.id,sha256:sha256(utf8(o.text)),codeLike,review:"PENDING_REVIEW"});
 }
 }
 rows.push({language,questions:qs.length,options:nopts,displayedCode:ncode,trees:ntree,codeLikeOptions:candidates,totalPoints:total,source:v.source,sourceMapping:"structural only"});
 }
 if(b.variants?.csharp&&b.variants?.java){const a=b.variants.csharp.questions,c=b.variants.java.questions;if(a.length!==c.length)issues.push({issue:"edition count mismatch"});else for(let i=0;i<a.length;i++){if(a[i].id!==c[i].id||a[i].points!==c[i].points||a[i].difficulty!==c[i].difficulty||a[i].correctAnswers.slice().sort().join()!=c[i].correctAnswers.slice().sort().join())issues.push({id:a[i].id,issue:"edition metadata/key differs; requires review"});}}
 return {path,htmlSha256:sha256(utf8(html)),rows,issues,snippets,allOptions,assets:[...new Set(assets)],limitations:"Code-like option heuristic is not exhaustive. All options inventoried; independent semantic/compilation review remains required. Source metadata is not proof of source agreement."};
}
