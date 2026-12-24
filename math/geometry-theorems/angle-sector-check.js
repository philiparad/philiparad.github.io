/* GQC-012. Geometric sector guard. Original source coordinates are Y-up.
   SOURCE_INFERRED is a layout hypothesis, NOT independent mathematical review.
   Unknown sector => preserve original label position rather than guess. */
(function(root){
    'use strict';
    function cross(a,b){return a[0]*b[1]-a[1]*b[0];}
    function vec(o,p){return [p[0]-o[0],p[1]-o[1]];}
    function magnitude(v){return Math.hypot(v[0],v[1]);}
    function contains(s,p,eps=0.10){
        if(!s||!s.vertex||!s.ray1||!s.ray2)return false;
        const u=vec(s.vertex,s.ray1),v=vec(s.vertex,s.ray2),w=vec(s.vertex,p);
        const mu=magnitude(u),mv=magnitude(v),mw=magnitude(w);
        if(mu<1e-8||mv<1e-8||mw<1e-8)return false;
        // Non-reflex sector with orientation-independent cross-product test.
        const C=cross(u,v), c1=cross(u,w),c2=cross(w,v);
        if(Math.abs(C)<1e-8)return false;
        const tol=eps*mu*mw;
        const inSector=C>0 ? c1>=-tol && c2>=-eps*mv*mw
                           : c1<=tol && c2<=eps*mv*mw;
        return s.sector==='reflex'?!inSector:inSector;
    }
    function constraints(theoremId,sem){
        return (root.GEO_ANGLE_SECTORS?.[String(theoremId)]||[]).find(s=>s.labelId===sem.id)||null;
    }
    function permitted(theoremId,sem,board,rect,rootRect,dx,dy){
        if(sem.role!=='angle'&&sem.role!=='angle_index')return true;
        if(!dx&&!dy)return true; // Never distort a source placement to satisfy a guess.
        const s=constraints(theoremId,sem);
        if(!s||s.status!=='SOURCE_INFERRED')return false;
        const q=[sem.origin.x+dx/board.unitX,sem.origin.y-dy/board.unitY];
        // Only move an angle within a source-derived wedge if the original
        // anchor was already inside it. Never silently reassign angle identity.
        return contains(s,[sem.origin.x,sem.origin.y])&&contains(s,q);
    }
    root.GEO_ANGLE_SECTOR_CHECK={contains,constraints,permitted};
})(typeof window==='undefined'?globalThis:window);
