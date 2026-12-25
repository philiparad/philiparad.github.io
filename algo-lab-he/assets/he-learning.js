const normalize = value => value.toLowerCase().replace(/[-_־]/g, ' ').replace(/\s+/g, ' ').trim();
const aliases = {'breadth-first-search':['bfs','חיפוש לרוחב'], 'depth-first-search':['dfs','חיפוש לעומק'], 'longest-increasing-subsequence':['lis'], 'memoization':['dp','dynamic programming'], 'tabulation':['dp','dynamic programming'], 'quick-sort':['quicksort'], 'merge-sort':['mergesort'], 'union-find':['disjoint set','dsu'], 'shortest-paths':['dijkstra'], 'minimum-spanning-trees':['mst','kruskal'], 'lowest-common-ancestor':['lca'], 'strongly-connected-components':['scc']};
export const searchAliases = (id, title) => [title, id, ...(aliases[id] || [])];
export function scoreAlias(query, values) {
    const q = normalize(query); if (!q) return Infinity;
    return Math.min(...values.map(value => {
        const v = normalize(value), words = v.split(' '), tokens = q.split(' ');
        if (v === q) return 0.1;
        if (tokens.every(t => words.includes(t))) return 1.2;
        if (tokens.every(t => words.some(w => w.startsWith(t)))) return 2.2;
        return v.includes(q) ? 3.2 : Infinity;
    }));
}
const key = 'algolab:progress:v2';
let records = {};
try { const saved = JSON.parse(localStorage.getItem(key)); if (saved && typeof saved === 'object' && !Array.isArray(saved)) records = saved; } catch {}
export const completedIds = () => Object.keys(records).filter(id => records[id]?.completed === true);
function save() { try { localStorage.setItem(key, JSON.stringify(records)); return true; } catch { return false; } }
export function createProgressCard(context) {
    const id = context.lesson.id, total = context.lesson.steps.length;
    const raw = records[id];
    const record = records[id] = {completed: raw?.completed === true, visited: Array.isArray(raw?.visited) ? [...new Set(raw.visited.filter(n => Number.isInteger(n) && n >= 0 && n < total))] : []};
    let legacy = false;
    try { const old = JSON.parse(localStorage.getItem('algolab:done')); legacy = Array.isArray(old) && old.includes(id); } catch {}
    const el = document.createElement('section'); el.className = 'card he-progress';
    el.innerHTML = '<h2 class="card__title">ההתקדמות שלי בשיעור</h2><p data-visited></p><label><input type="checkbox" data-complete> סיימתי ללמוד את השיעור</label><p class="he-progress-help">המעבר בין השלבים אינו מסמן השלמה. אפשר לבטל את הסימון בכל עת. ההתקדמות נשמרת בדפדפן זה בלבד.</p><p role="status"></p>';
    const checkbox = el.querySelector('input'), status = el.querySelector('[role=status]');
    checkbox.checked = record.completed;
    if (legacy && !record.completed) status.textContent = 'השיעור סומן כנצפה בגרסה הקודמת; השלמה דורשת סימון שלך.';
    checkbox.addEventListener('change', () => {
        record.completed = checkbox.checked;
        status.textContent = save() ? (record.completed ? 'השיעור סומן כהושלם.' : 'סימון ההשלמה בוטל.') : 'השינוי תקף לביקור זה; הדפדפן אינו מאפשר לשמור התקדמות.';
        window.dispatchEvent(new Event('algolab:completion'));
    });
    return {el, update(step) {
        if (!record.visited.includes(step)) { record.visited.push(step); if (!save()) status.textContent = 'הדפדפן אינו מאפשר לשמור התקדמות בין ביקורים.'; }
        el.querySelector('[data-visited]').textContent = `צפית ב־${record.visited.length} מתוך ${total} שלבים`;
    }};
}
