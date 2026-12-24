/* Geometry chart label quality engine - does not modify mathematical diagram paths.
 * Source: original PDF coordinates (Y up), geometry preserve, label-only styling.
 * Available for static pages without a server or a build step.
 */
(function(root) {
    'use strict';
    const EPS = 1e-8;
    function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
    function pointOnScreen(board, p) {
        const origin=board.origin && board.origin.scrCoords;
        return [origin[1]+p[0]*board.unitX, origin[2]-p[1]*board.unitY];
    }
    function pathSegments(geometry, board) {
        const result=[];
        for (const entry of geometry.paths || []) {
            for (const poly of entry.paths || []) {
                if (poly.length < 2) continue;
                const raw=poly.map(p=>pointOnScreen(board,p));
                for(let j=1;j<raw.length;j++) {
                    const a=raw[j-1],b=raw[j];
                    // Ignore zero-length vector fragments.
                    if(Math.hypot(a[0]-b[0],a[1]-b[1])<.14)continue;
                    result.push({a,b,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minY:Math.min(a[1],b[1]),maxY:Math.max(a[1],b[1])});
                }
                if(entry.closed && raw.length>2 && Math.hypot(raw[0][0]-raw.at(-1)[0],raw[0][1]-raw.at(-1)[1])>.2){
                    const a=raw.at(-1),b=raw[0];
                    result.push({a,b,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minY:Math.min(a[1],b[1]),maxY:Math.max(a[1],b[1])});
                }
            }
        }
        return result;
    }
    function segmentRectHit(seg,r) {
        const {a,b}=seg;
        if(seg.maxX<r.x1||seg.minX>r.x2||seg.maxY<r.y1||seg.minY>r.y2)return false;
        // Liang-Barsky: intersects closed rectangle.
        const dx=b[0]-a[0],dy=b[1]-a[1];
        const p=[-dx,dx,-dy,dy],q=[a[0]-r.x1,r.x2-a[0],a[1]-r.y1,r.y2-a[1]];
        let lo=0,hi=1;
        for(let i=0;i<4;i++){
            if(Math.abs(p[i])<EPS){if(q[i]<0)return false;continue;}
            const t=q[i]/p[i];
            if(p[i]<0){if(t>hi)return false;lo=Math.max(lo,t);}
            else {if(t<lo)return false;hi=Math.min(hi,t);}
        }
        return lo<=hi;
    }
    function rectOverlap(a,b,pad=0) {
        const w=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1)+pad;
        const h=Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1)+pad;
        return (w>0 && h>0)?w*h:0;
    }
    function rectFromDOM(rect,parent) {return {x1:rect.left-parent.left,y1:rect.top-parent.top,x2:rect.right-parent.left,y2:rect.bottom-parent.top};}
    function shift(r,dx,dy){return {x1:r.x1+dx,y1:r.y1+dy,x2:r.x2+dx,y2:r.y2+dy};}
    function textInk(r) {
        // CSS boxes can include inline line-height and math glyph whitespace.
        // Narrow the middle-line height only; keep width conservative.
        const h=r.y2-r.y1,w=r.x2-r.x1;
        return {x1:r.x1+Math.min(.8,w*.04),y1:r.y1+Math.min(1.9,h*.14),x2:r.x2-Math.min(.8,w*.04),y2:r.y2-Math.min(1.9,h*.14)};
    }
    function candidates(maxPx) {
        const coords=[[0,0]];
        // nearest-first, rotationally symmetric; retain source-related label side.
        for(const radius of [2,4,6,8,11,14,17,21,26,30,36,42]){
            if(radius>maxPx+.02)continue;
            for(const [sx,sy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
                const coeff=(sx&&sy)?Math.SQRT1_2:1;
                coords.push([sx*radius*coeff,sy*radius*coeff]);
            }
        }
        return coords;
    }
    function crossingMovement(lines,a,b){
        const moved={a,b,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minY:Math.min(a[1],b[1]),maxY:Math.max(a[1],b[1])};
        // A relocating label must not jump across a drawn line or angle arm.
        const movementBox={x1:moved.minX+.1,x2:moved.maxX-.1,y1:moved.minY+.1,y2:moved.maxY-.1};
        if(movementBox.x1>=movementBox.x2 || movementBox.y1>=movementBox.y2)return false;
        let crossings=0;
        for(const seg of lines){
            if(!segmentRectHit(seg,movementBox))continue;
            // Ignore shared endpoint intersections due to natural vertex proximity.
            const orientation=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);
            const k1=orientation(a,b,seg.a),k2=orientation(a,b,seg.b);
            const k3=orientation(seg.a,seg.b,a),k4=orientation(seg.a,seg.b,b);
            if(k1*k2<-0.05 && k3*k4<-0.05)crossings++;
            if(crossings)return true;
        }
        return false;
    }
    function rectInBoard(r,width,height,margin=1){return r.x1>=margin && r.y1>=margin && r.x2<=width-margin && r.y2<=height-margin;}
    function resolve(args){
        const {board,geometry,element,nodes,semantics,policy,theoremId}=args;
        if(!board || !geometry || !element || !nodes || !policy)return {state:'NOT_TESTED',reason:'Missing graph or configuration'};
        const rootRect=element.getBoundingClientRect();
        const lines=pathSegments(geometry,board);
        const defaults=policy.labelType;
        const occupied=[];
        const issues=[];
        const moved=[];
        const missing=[];
        for(let i=0;i<(semantics?.labels?.length||0);i++){
            if(!nodes[i] || !nodes[i].getBoundingClientRect)missing.push(semantics.labels[i].id);
        }
        for(const id of missing)issues.push({id,type:'missing-rendered-label'});
        const items=nodes.map((n,i)=>{
            const sem=semantics.labels[i] || {};
            return {node:n,sem,index:i,role:sem.role||'source_text',config:defaults[sem.role]||defaults.source_text};
        }).filter(x=>x.node && x.node.getBoundingClientRect && x.sem.text);
        // Protect formulas, then angles, then line names, then vertex labels.
        // Moving vertices is safer than moving an angle label out of its sector.
        const priority={formula_fragment:0,source_text:0,angle:1,numeral:2,line:3,vertex:4};
        items.sort((a,b)=>(priority[a.role]??5)-(priority[b.role]??5));
        const width=element.clientWidth, height=element.clientHeight;
        for(const item of items){
            const {node,sem,index,config}=item;
            const base=node.dataset.chartBaseTransform||'';
            node.style.transform=base;
            const original=rectFromDOM(node.getBoundingClientRect(),rootRect);
            if(original.x2<=original.x1||original.y2<=original.y1){issues.push({id:sem.id,type:'not-rendered'});continue;}
            const ox=(original.x1+original.x2)/2,oy=(original.y1+original.y2)/2;
            const bound=(sem.allowRelocation ? config.maxMovePt * board.unitX : 0);
            const trials=candidates(Math.min(bound,43));
            let best=null;
            for(const [dx,dy] of trials){
                const r=shift(original,dx,dy), ink=textInk(r);
                if(!rectInBoard(r,width,height,.8))continue;
                if((dx||dy) && crossingMovement(lines,[ox,oy],[ox+dx,oy+dy]))continue;
                if(window.GEO_ANGLE_SECTOR_CHECK && !window.GEO_ANGLE_SECTOR_CHECK.permitted(theoremId,sem,board,r,rootRect,dx,dy))continue;
                const againstText=occupied.reduce((v,b)=>v+rectOverlap(r,b,1.2),0);
                let geometryHits=0;
                for(const seg of lines) {
                    if(segmentRectHit(seg,ink))geometryHits++;
                    if(geometryHits>=4)break;
                }
                const score=againstText*3 + geometryHits*400 + Math.hypot(dx,dy)*.17;
                if(!best||score<best.score)best={dx,dy,rect:r,againstText,geometryHits,score};
                if(best.score<=.0001)break;
            }
            if(!best){issues.push({id:sem.id,type:'out-of-bounds',role:item.role});occupied.push(original);continue;}
            if(best.dx||best.dy){
                node.style.transform=base+` translate(${best.dx.toFixed(2)}px, ${best.dy.toFixed(2)}px)`;
                moved.push({id:sem.id,dx:+best.dx.toFixed(2),dy:+best.dy.toFixed(2),role:item.role});
            }
            occupied.push(best.rect);
            if(best.geometryHits||best.againstText>1.6){
                issues.push({id:sem.id,type:'potential-collision',geometryHits:best.geometryHits,textOverlapPx2:+best.againstText.toFixed(1),role:item.role});
            }
        }
        const sectorSummary={inferred:0,unmapped:0,sourceInside:0};
        for(const sem of semantics.labels||[]){
            if(sem.role!=='angle'&&sem.role!=='angle_index')continue;
            const sector=window.GEO_ANGLE_SECTOR_CHECK?.constraints(theoremId,sem);
            if(sector?.status==='SOURCE_INFERRED'){
                sectorSummary.inferred++;
                if(window.GEO_ANGLE_SECTOR_CHECK.contains(sector,[sem.origin.x,sem.origin.y]))sectorSummary.sourceInside++;
            }else sectorSummary.unmapped++;
        }
        const result={sectorSummary,state:issues.length?'NEEDS_REVIEW':'PASS',total:items.length,moved,issues,geometrySegments:lines.length};
        element.dataset.chartQuality=result.state;
        element.dataset.chartMoved=String(moved.length);
        element.dataset.chartIssues=String(issues.length);
        return result;
    }
    root.GEO_CHART_LAYOUT={resolve,segmentRectHit,rectOverlap,pathSegments,candidates,pointOnScreen,clamp};
})(typeof window==='undefined'?globalThis:window);
