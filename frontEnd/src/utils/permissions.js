export function canEditTask(task,user){return !!(task && user && (user.role==='admin' || task.createdBy===user.id || task.assignee===user.id));}
export function canDeleteTask(task,user){return !!(task && user && (user.role==='admin' || task.createdBy===user.id));}
export function canManageBoard(board,user){return !!(board && user && (user.role==='admin' || board.createdBy===user.id));}
