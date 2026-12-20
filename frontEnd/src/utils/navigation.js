import { defaultFilters } from '../store/slices/uiSlice.js';
export function navigate(path) { window.location.hash = path; }
export function currentRoute() { return window.location.hash.slice(1) || '/tasks'; }
export function readFilters(route) {
    const params = new URLSearchParams(route.split('?')[1] || '');
    const result = {...defaultFilters};
    result.q = params.get('q') || '';
    if (['all','todo','in-progress','pending','completed','overdue'].includes(params.get('status'))) result.status = params.get('status');
    if (['all','high','medium','low'].includes(params.get('priority'))) result.priority = params.get('priority');
    if (['due','priority','title'].includes(params.get('sort'))) result.sort = params.get('sort');
    const page = Number(params.get('page'));
    if (Number.isSafeInteger(page) && page > 0) result.page = page;
    return result;
}
export function writeFilters(filters) {
    const params = new URLSearchParams();
    Object.keys(defaultFilters).forEach(key => {
        if (filters[key] !== defaultFilters[key]) params.set(key, String(filters[key]));
    });
    const search = params.toString();
    window.history.replaceState(null, '', '#/tasks' + (search ? '?' + search : ''));
}
