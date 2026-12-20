export function validateTask(values) {
    const errors = {};
    if (!values.title.trim() || values.title.trim().length > 100) errors.title = 'Enter a title of 1–100 characters.';
    if (values.description.length > 500) errors.description = 'Keep the description within 500 characters.';
    if (!['low','medium','high'].includes(values.priority)) errors.priority = 'Choose a priority.';
    const date = new Date(values.dueDate + 'T00:00:00');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dueDate) || isNaN(date.getTime()) || date.getFullYear() !== Number(values.dueDate.slice(0,4)) || date.getMonth()+1 !== Number(values.dueDate.slice(5,7)) || date.getDate() !== Number(values.dueDate.slice(8,10))) errors.dueDate = 'Enter a valid due date.';
    return errors;
}
