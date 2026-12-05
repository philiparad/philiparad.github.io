// View-only projection for legacy extrema tables that stored hidden second-derivative fields.
export function variationSpecForMode(spec){
    if(spec.mode!=='extrema')return spec;
    return {...spec,secondSource:'',points:spec.points.filter(p=>p.kind!=='secondZero'&&p.kind!=='secondUndefined')};
}

// Enforce consistency when editing, without making older backups unreadable.
export function validateVariationPointConflicts(spec){
    const byX=new Map();
    for(const point of variationSpecForMode(spec).points){
        const kinds=byX.get(point.x)||new Set();
        kinds.add(point.kind);byX.set(point.x,kinds);
    }
    for(const [x,kinds] of byX){
        if(kinds.has('zero')&&kinds.has('derivativeUndefined'))
            throw Error(`ב־x = ${x} הנגזרת הראשונה לא יכולה להיות גם אפס וגם לא מוגדרת.`);
        if(kinds.has('secondZero')&&kinds.has('secondUndefined'))
            throw Error(`ב־x = ${x} הנגזרת השנייה לא יכולה להיות גם אפס וגם לא מוגדרת.`);
    }
}

