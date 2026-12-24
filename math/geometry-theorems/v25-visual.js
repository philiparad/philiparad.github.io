/* Geometry Visual Standard V25. Source geometry is immutable. Palette separates
   visible bounded straight-line regions; it does NOT encode congruence/equality.
   No new theorem marks, lengths, arcs or mathematical claims are inferred. */
(function(root){
'use strict';
const PALETTE=['#dae9fe','#f4e8fe','#fce3d2','#e8eef9','#eae3f6'];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,t)=>[a[0]*t,a[1]*t],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],dist=(a,b)=>Math.hypot(...sub(a,b)),len=a=>Math.hypot(...a);
const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
function extent(pts){let x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);return [Math.min(...x),Math.max(...y),Math.max(...x),Math.min(...y)];}
function faces(segments,tolerance=1e-7,minArea=0){
 const clean=segments.filter(s=>valid(s[0])&&valid(s[1])&&dist(...s)>tolerance*2);
 if(clean.length<3||clean.length>140)return [];
 const t=clean.map(()=>[0,1]),param=(p,a,b)=>dot(sub(p,a),sub(b,a))/dot(sub(b,a),sub(b,a));
 const push=(i,v)=>{if(v>=-tolerance&&v<=1+tolerance)t[i].push(Math.max(0,Math.min(1,v)));};
 for(let i=0;i<clean.length;i++)for(let j=i+1;j<clean.length;j++){
  const [a,b]=clean[i],[c,d]=clean[j],u=sub(b,a),v=sub(d,c),den=cross(u,v),w=sub(c,a);
  if(Math.abs(den)>1e-10*len(u)*len(v)){
   const x=cross(w,v)/den,y=cross(w,u)/den;
   if(x>=-tolerance/len(u)&&x<=1+tolerance/len(u)&&y>=-tolerance/len(v)&&y<=1+tolerance/len(v)){push(i,x);push(j,y);}
  }else{
   if(Math.abs(cross(w,u))/len(u)<=tolerance){for(const p of [c,d])push(i,param(p,a,b));for(const p of [a,b])push(j,param(p,c,d));}
  }
  // PDF coordinates may end at a junction within a fraction of a point.
  for(const p of [c,d]){let x=param(p,a,b);if(x>=0&&x<=1&&dist(p,add(a,mul(u,x)))<=tolerance)push(i,x);}
  for(const p of [a,b]){let y=param(p,c,d);if(y>=0&&y<=1&&dist(p,add(c,mul(v,y)))<=tolerance)push(j,y);}
 }
 const points=[],adj=[],vertex=p=>{let i=points.findIndex(q=>dist(p,q)<=tolerance);if(i>=0)return i;points.push(p);adj.push(new Set());return points.length-1;};
 for(let i=0;i<clean.length;i++){
  const [a,b]=clean[i],u=sub(b,a),v=t[i].sort((x,y)=>x-y),split=[];
  for(const f of v){const n=vertex(add(a,mul(u,f)));if(split.at(-1)!==n)split.push(n);}
  for(let j=1;j<split.length;j++){const x=split[j-1],y=split[j];if(x!==y){adj[x].add(y);adj[y].add(x);}}
 }
 // Remove dangling marks and bridges before traversing bounded faces.
 // This preserves all actual strokes on the board; affects only the color overlay.
 let changed=true;while(changed){changed=false;for(let i=0;i<adj.length;i++)if(adj[i].size===1){const j=[...adj[i]][0];adj[i].delete(j);adj[j].delete(i);changed=true;}}
 const disc=Array(points.length).fill(-1),low=Array(points.length).fill(-1),bridges=[];let clock=0;
 function visit(u,parent){disc[u]=low[u]=clock++;for(const v of adj[u]){if(disc[v]<0){visit(v,u);low[u]=Math.min(low[u],low[v]);if(low[v]>disc[u])bridges.push([u,v]);}else if(v!==parent)low[u]=Math.min(low[u],disc[v]);}}
 for(let i=0;i<adj.length;i++)if(adj[i].size&&disc[i]<0)visit(i,-1);
 for(const [u,v] of bridges){adj[u].delete(v);adj[v].delete(u);}
 const neighbors=adj.map((a,i)=>[...a].sort((j,k)=>Math.atan2(points[j][1]-points[i][1],points[j][0]-points[i][0])-Math.atan2(points[k][1]-points[i][1],points[k][0]-points[i][0])));
 const seen=new Set(),result=[];
 for(let i=0;i<neighbors.length;i++)for(const j of neighbors[i]){
  const start=i+':'+j;if(seen.has(start))continue;
  let a=i,b=j,ring=[],closed=false;
  for(let count=0;count<points.length*4;count++){
   const key=a+':'+b;if(seen.has(key)){closed=key===start;break;}
   seen.add(key);ring.push(a);const ns=neighbors[b],idx=ns.indexOf(a);if(idx<0)break;const c=ns[(idx-1+ns.length)%ns.length];a=b;b=c;
  }
  if(!closed||ring.length<3||new Set(ring).size!==ring.length)continue;
  let poly=ring.map(i=>points[i]);let area=poly.reduce((s,p,k)=>s+cross(p,poly[(k+1)%poly.length]),0)/2;
  if(area>Math.max(minArea,tolerance*tolerance*8))result.push({points:poly,area});
 }
 return result.sort((a,b)=>b.area-a.area||a.points[0][0]-b.points[0][0]).slice(0,18);
}
function sourceFaces(g){
 // Long, unfilled straight strokes only, never arcs, arrows or tick marks.
 const minLen=Math.max(5,Math.min(g.width,g.height)*.045);
 const segments=g.paths.flatMap(e=>e.stroke&&!e.fill?e.paths.filter(p=>p.length===2&&dist(...p)>=minLen):[]);
 return faces(segments,.32,g.width*g.height*.012);
}
function modelFaces(m){
 const segments=m.segments.filter(s=>!s.aux).map(s=>[m.points[s.a],m.points[s.b]]);
 const p=Object.values(m.points).filter(valid),bb=extent(p),d=Math.max(bb[2]-bb[0],bb[1]-bb[3],1);
 return faces(segments,d*1e-7,d*d*.007);
}
function ordered(regions){const c=r=>r.points.reduce((s,p)=>add(s,p),[0,0]).map(x=>x/r.points.length);return [...regions].sort((a,b)=>c(b)[1]-c(a)[1]||c(a)[0]-c(b)[0]);}
function addFaces(board,regions){
 ordered(regions).forEach((r,i)=>board.create('polygon',r.points,{fixed:true,highlight:false,hasInnerPoints:false,vertices:{visible:false,fixed:true,withLabel:false},borders:{visible:false},fillColor:PALETTE[i%PALETTE.length],fillOpacity:1,layer:2,strokeOpacity:0,withLines:false}));
}
function normalizedBounds(m,w,h){
 let p=Object.values(m.points).filter(valid).map(a=>a.slice());
 for(const c of m.circles){const a=m.points[c.center];if(a&&Number.isFinite(c.r))p.push(add(a,[c.r,c.r]),sub(a,[c.r,c.r]));}
 let [l,t,r,b]=extent(p),dx=Math.max(r-l,.3),dy=Math.max(t-b,.3),cx=(r+l)/2,cy=(t+b)/2;
 w=Math.max(w||320,60);h=Math.max(h||240,60);
 const margin=Math.min(36,Math.min(w,h)*.17), k=Math.min((w-2*margin)/dx,(h-2*margin)/dy);
 return [cx-w/(2*k),cy+h/(2*k),cx+w/(2*k),cy-h/(2*k)];
}
function groups(m){const out=[];for(const [name,p] of Object.entries(m.points)){if(!valid(p)||m.hiddenLabels?.includes(name))continue;const g=out.find(x=>dist(x.p,p)<1e-6);if(g)g.names.push(name);else out.push({p,names:[name]});}return out;}
function pointRectDist(p,rect){
 const dx=Math.max(rect[0]-p[0],0,p[0]-rect[2]),dy=Math.max(rect[1]-p[1],0,p[1]-rect[3]);return Math.hypot(dx,dy);
}
function overlap(a,b){return Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));}
function layout(m,project,w,h,fontSize){
 const labels=groups(m).map(g=>({...g,xy:project(g.p),name:g.names.join('=' )}));
 const ink=[];
 const sample=(a,b)=>{const n=Math.max(2,Math.ceil(dist(a,b)/3));for(let i=0;i<=n;i++)ink.push(add(a,mul(sub(b,a),i/n)));};
 for(const s of m.segments){if(m.points[s.a]&&m.points[s.b])sample(project(m.points[s.a]),project(m.points[s.b]));}
 for(const c of m.circles){const center=project(m.points[c.center]),r=dist(center,project(add(m.points[c.center],[c.r,0]))),n=Math.max(32,Math.ceil(2*Math.PI*r/3));for(let i=0;i<n;i++)ink.push(add(center,[r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n)]));}
 const boxes=[],center=labels.reduce((s,l)=>add(s,l.xy),[0,0]).map(x=>x/Math.max(1,labels.length));
 const results=[];
 // Place crowded points first; stable ordering and deterministic tie break.
 for(const l of labels.slice().sort((a,b)=>labels.filter(x=>dist(x.xy,b.xy)<55).length-labels.filter(x=>dist(x.xy,a.xy)<55).length)){
  // A merged MathJax name has relation spacing around each '='; for 4+ names
  // in the narrowest chart the generic character estimate undercounts this.
  // Reserve conservative actual glyph space without changing mathematical labels.
  const genericWidth=Math.max(fontSize*.82,l.name.length*fontSize*.62)+6;
  const longMergedWidth=l.names.length>=4&&w<250?fontSize*(l.names.join('').length*1.05+(l.names.length-1)*1.8)+10:0;
  const tw=Math.max(genericWidth,longMergedWidth),th=fontSize+5;
  const v=sub(l.xy,center),outward=len(v)>1?Math.atan2(v[1],v[0]):-Math.PI/2;
  let best;
  for(const r of [14,20,28,36,47,60])for(let i=0;i<16;i++){
    let a=outward+i*2*Math.PI/16,xy=add(l.xy,[Math.cos(a)*(r+tw*.21),Math.sin(a)*(r+th*.17)]);
    const rect=[xy[0]-tw/2,xy[1]-th/2,xy[0]+tw/2,xy[1]+th/2];
    let border=Math.max(0,4-rect[0],4-rect[1],rect[2]-w+4,rect[3]-h+4);
    let score=border*1000+r*.9+(1-Math.cos(a-outward))*3;
    for(const box of boxes)score+=overlap(rect,box)*24;
    for(const p of ink){const d=pointRectDist(p,rect);if(d<2.5)score+=(2.5-d)*15;}
    for(const p of labels){if(p===l)continue;const d=pointRectDist(p.xy,rect);if(d<6)score+=(6-d)*32;}
    if(!best||score<best.score)best={xy,rect,score};
  }
  boxes.push(best.rect);results.push({...l,screen:best.xy,rect:best.rect,offset:sub(best.xy,l.xy),score:best.score});
 }
 return results;
}
const texName=s=>s.replace(/[′']/g,'^{\\prime}').replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>'_'+('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/[^A-Za-z0-9_=^{}\\]+/g,'');
// JSXGraph 1.10.1's media-query handler can outlive a freed board
// (listener is added with a new bind). A print lifecycle must not resize a
// disposed renderer. Guard only this callback, without changing vendor bytes.
function guardPrint(JXG){
 const proto=JXG?.Board?.prototype;
 if(!proto||proto.__geoV25PrintGuard||typeof proto.printListener!=='function')return;
 const original=proto.printListener;
 proto.printListener=function(ev){if(this.renderer&&typeof this.renderer.resize==='function'&&this.containerObj)return original.call(this,ev);};
 Object.defineProperty(proto,'__geoV25PrintGuard',{value:true,configurable:true});
}
// Dynamic exploration-only label annotation. This is SVG decoration, not a
// JSXGraph geometric segment or a point. Source positions and labels remain exact.
function dynamicLabelAnnotation(div,result,l,fontSize,modelContext=null){
 const d=len(l.offset),other=result.filter(g=>g!==l&&dist(g.xy,l.xy)>1e-3);
 const nearest=Math.min(Infinity,...other.map(g=>dist(g.xy,l.screen)));
 const pair=Math.min(Infinity,...other.map(g=>dist(g.xy,l.xy)));
 const central=l.names.some(n=>['O','M','H','P','T'].includes(n)) ||
  !!(modelContext&&l.names.some(n=>['O','I','M','H','P','T'].includes(n.replace(/[′']/g,''))||modelContext.model.circles.some(c=>c.center===n)));
 const ambiguous=(d>32)||(d>22&&nearest+4<d)||(central&&d>22&&nearest+3<d)||(central&&d>27)||(d>15&&pair<11&&nearest+1<d);
 if(!ambiguous)return false;
 const svg=div.querySelector('svg');if(!svg)return false;
 const u=mul(l.offset,1/d),halfW=(l.rect[2]-l.rect[0])/2,halfH=(l.rect[3]-l.rect[1])/2;
 const edge=Math.min(Math.abs(u[0])>1e-9?halfW/Math.abs(u[0]):Infinity,Math.abs(u[1])>1e-9?halfH/Math.abs(u[1]):Infinity);
 const travel=d-edge-1.5;if(travel<3)return false;
 const end=add(l.xy,mul(u,travel)),line=div.ownerDocument.createElementNS('http://www.w3.org/2000/svg','path');
 line.setAttribute('d','M '+l.xy[0]+' '+l.xy[1]+' L '+end[0]+' '+end[1]);
 line.setAttribute('fill','none');line.setAttribute('stroke','#788b9c');line.setAttribute('stroke-width','0.85');
 line.setAttribute('stroke-dasharray','1.5 2.5');line.setAttribute('stroke-linecap','round');line.setAttribute('pointer-events','none');
 line.setAttribute('aria-hidden','true');line.setAttribute('data-geo-label-leader',l.name);
 svg.append(line);
 // Model worksheets can resize for actual print. Keep the decoration's
 // anchor attached to the same mathematical point after JSXGraph updates.
 // Existing dynamic explorations retain their exact renderer behavior.
 if(modelContext){const board=modelContext.board;
  const reposition=()=>{if(!line.isConnected||!board.origin?.scrCoords)return;const x=board.origin.scrCoords[1]+l.p[0]*board.unitX,y=board.origin.scrCoords[2]-l.p[1]*board.unitY;
   line.setAttribute('d','M '+x+' '+y+' L '+(x+u[0]*travel)+' '+(y+u[1]*travel));};
  board.on('update',reposition);reposition();
 }
 return true;
}
function draw(board,div,m,options={}){
 const W=Math.max(div.clientWidth||board.canvasWidth,60),H=Math.max(div.clientHeight||board.canvasHeight,60),fontsize=W<370?14:16;
 const regions=modelFaces(m);board.suspendUpdate();addFaces(board,regions);
 const p={};
 for(const [n,xy] of Object.entries(m.points))p[n]=board.create('point',xy,{name:n,withLabel:false,visible:false,size:0,fixed:true,highlight:false});
 for(const s of m.segments)board.create('segment',[p[s.a],p[s.b]],{fixed:true,highlight:false,strokeColor:'#000000',strokeWidth:s.aux?1.35:2,dash:s.aux?2:0,layer:6});
 for(const c of m.circles)board.create('circle',[p[c.center],c.r],{fixed:true,highlight:false,strokeColor:'#000000',strokeWidth:c.aux?1.35:2,fillOpacity:0,dash:c.aux?2:0,layer:6});
 const project=xy=>[board.origin.scrCoords[1]+xy[0]*board.unitX,board.origin.scrCoords[2]-xy[1]*board.unitY];
 const result=layout(m,project,W,H,fontsize);
 for(const l of result){
  const dx=l.offset[0],dy=l.offset[1];
  const t=board.create('text',[()=>l.p[0]+dx/board.unitX,()=>l.p[1]-dy/board.unitY,'\\('+texName(l.name)+'\\)'],{fixed:true,highlight:false,anchorX:'middle',anchorY:'middle',fontSize:fontsize,useMathJax:true,parse:false,display:'html',strokeColor:'#000000',cssClass:'geo-v25-point-label',layer:9});
  if(t.rendNode){t.rendNode.dataset.geoLabel=l.name;t.rendNode.dataset.geoOffset=JSON.stringify(l.offset);
   // The diagonal-count illustration can put dense dashed ink behind O.
   // An exact small glyph background keeps the existing label readable.
   if(options.dynamicAnchors&&m.id===15&&l.name==='O'&&m.segments.length>=20){
    t.rendNode.style.backgroundColor='rgba(255,255,255,.92)';t.rendNode.style.borderRadius='2px';t.rendNode.dataset.geoLabelHalo='true';
   }
  }
 }
 board.unsuspendUpdate();
 if(options.dynamicAnchors)for(const l of result)dynamicLabelAnnotation(div,result,l,fontsize);
 if(options.modelAnchors)for(const l of result)dynamicLabelAnnotation(div,result,l,fontsize,{board,model:m});
 div.dataset.geoV25='true';div.dataset.geoFaces=String(regions.length);div.dataset.geoLabels=String(result.length);
 div.setAttribute('data-geo-visual-policy','pastel regions for visual separation only');
 return board;
}
function svgFallback(div,m){
 const doc=div.ownerDocument,w=660,h=330,b=normalizedBounds(m,w,h),k=w/(b[2]-b[0]),project=p=>[(p[0]-b[0])*k,(b[1]-p[1])*k];
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 660 330');svg.setAttribute('role','img');svg.setAttribute('aria-label','שרטוט SVG חלופי לדוגמה');
 function el(tag,attrs){const x=doc.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>x.setAttribute(k,v));svg.append(x);return x;}
 const regions=modelFaces(m);ordered(regions).forEach((r,i)=>el('polygon',{points:r.points.map(p=>project(p).join(',')).join(' '),fill:PALETTE[i%PALETTE.length]}));
 for(const s of m.segments){const [x1,y1]=project(m.points[s.a]),[x2,y2]=project(m.points[s.b]);el('line',{x1,y1,x2,y2,stroke:'#000','stroke-width':s.aux?1.35:2,'stroke-dasharray':s.aux?'6 4':'none'});}
 for(const c of m.circles){const [cx,cy]=project(m.points[c.center]);el('circle',{cx,cy,r:c.r*k,fill:'none',stroke:'#000','stroke-width':2});}
 const labelResults=layout(m,project,w,h,16);for(const l of labelResults){el('text',{x:l.screen[0],y:l.screen[1],'text-anchor':'middle','dominant-baseline':'central','font-family':'Georgia,serif','font-style':'italic','font-size':16,fill:'#000'}).textContent=l.name;}
 div.replaceChildren(svg);div.dataset.geoV25='fallback';div.dataset.geoFaces=String(regions.length);div.dataset.geoLabels=String(labelResults.length);
}
const api={guardPrint,faces,sourceFaces,modelFaces,addFaces,normalizedBounds,layout,draw,svgFallback,PALETTE};
if(typeof module==='object'&&module.exports)module.exports=api;else root.GEO_V25_VISUAL=api;
})(typeof window==='undefined'?globalThis:window);
