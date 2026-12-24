/* GQC-013: print-quality stroke widths without changing any path coordinates,
   topology, endpoints, dashes or arrowheads from the historical source. */
(function(root){
    'use strict';
    const params={minPx:1.20,maxPx:2.00,thinPx:1.20,
        longLinePx:1.95,arcPx:1.45,markPx:1.35};
    function widthFor(entry,pixelScale){
        if(!entry||!entry.stroke)return 0;
        const pts=entry.paths||[];
        const scale=Math.max(0.25,pixelScale||1);
        // Original filled polygons encode arrowheads, small dots and ticks.
        // They must not be re-stroked or reshaped.
        if(entry.fill)return Math.min(params.maxPx,Math.max(params.minPx,entry.width*scale));
        const main=pts.some(poly=>poly.length===2 && Math.hypot(poly[1][0]-poly[0][0],poly[1][1]-poly[0][1])>18);
        const curve=pts.some(poly=>poly.length>3);
        const goal=main?params.longLinePx:(curve?params.arcPx:params.markPx);
        return Math.min(params.maxPx,Math.max(params.minPx,goal));
    }
    root.GEO_STROKE_POLICY={params,widthFor};
})(typeof window==='undefined'?globalThis:window);
