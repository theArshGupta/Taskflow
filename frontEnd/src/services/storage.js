// Keep all browser storage access in one place.
const KEY = 'taskflow.day4.tasks';
export function readTasks() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return null;
    const tasks = JSON.parse(raw);
    if (!Array.isArray(tasks)) throw new Error('Saved tasks are invalid. Reset saved tasks to continue.');
    return tasks;
}
export function saveTasks(tasks) { localStorage.setItem(KEY, JSON.stringify(tasks)); }
export function resetTasks() { localStorage.removeItem(KEY); }
export function readTheme() {
    try { return localStorage.getItem('taskflow.theme') === 'dark' ? 'dark' : 'light'; }
    catch (error) { return 'light'; }
}
export function saveTheme(theme) {
    try { localStorage.setItem('taskflow.theme', theme); }
    catch (error) { /* Theme still works for this session. */ }
}
