export const PAGE_SIZE = 5;
export function localDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function offsetDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return localDate(date);
}
export function formatDate(value) {
    if(!value) return 'No due date';
    return new Date(String(value).slice(0,10) + 'T00:00:00').toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'});
}
export function getStats(tasks, today) {
    const completed = tasks.filter(task => task.completed).length;
    const overdue = tasks.filter(task => !task.completed && !!task.dueDate && task.dueDate < today).length;
    return {total: tasks.length, completed, pending: tasks.length - completed, overdue};
}
export function selectTasks(tasks, filters, today) {
    const rank = {high:3, medium:2, low:1};
    const search = filters.q.trim().toLowerCase();
    const result = tasks.filter(task => {
        const matchesSearch = (task.title + ' ' + task.description).toLowerCase().includes(search);
        const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
        let matchesStatus = true;
        if (filters.status === 'todo' || filters.status === 'in-progress') matchesStatus = task.status === filters.status;
        if (filters.status === 'completed') matchesStatus = task.completed;
        if (filters.status === 'pending') matchesStatus = !task.completed;
        if (filters.status === 'overdue') matchesStatus = !task.completed && !!task.dueDate && task.dueDate < today;
        return matchesSearch && matchesPriority && matchesStatus;
    });
    return result.sort((a, b) => {
        if (filters.sort === 'title') return a.title.localeCompare(b.title);
        if (filters.sort === 'priority') return rank[b.priority] - rank[a.priority] || (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
        return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });
}
