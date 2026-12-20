function offsetDate(days) { const date = new Date(); date.setDate(date.getDate() + days); return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0'); }
const rows = [
    ['101','Review JavaScript fundamentals','Revisit closures, promises and the event loop.','high',-1,true],
    ['102','Build React component library','Create reusable task cards and form controls.','high',0,false],
    ['103','Connect list and detail routes','Practice route parameters and shared layout.','medium',1,false],
    ['104','Write Day 3 learning notes','Explain props, state, effects and custom hooks.','medium',2,false],
    ['105','Test keyboard navigation','Check focus order, modal dismissal and screen reader labels.','low',3,false],
    ['106','Refactor task storage','Separate business logic from the UI.','medium',0,true],
    ['107','Prepare manager demonstration','Compare Day 2 JavaScript with Day 3 React.','high',1,false],
    ['108','Practice React Hook Form','Add validation and display field errors.','low',4,false],
    ['109','Read about reconciliation','Understand stable keys and component identity.','low',5,true],
    ['110','Publish project to GitHub','Create a feature-wise commit history.','medium',-2,false]
];
export function seedTasks() {
    return rows.map(([id,title,description,priority,days,completed]) => ({id,title,description,priority,dueDate:offsetDate(days),completed}));
}
