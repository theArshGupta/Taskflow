import React, {memo} from 'react';
import {useSelector} from 'react-redux';
import {canEditTask,canDeleteTask} from '../../utils/permissions.js';
import styles from './style.module.css';
import NavLink from '../nav-link/index.jsx';
import {formatDate, localDate} from '../../utils/tasks.js';
function TaskCard({task,onToggle,onDelete,disabled}) {
    const user=useSelector(state=>state.auth.user);
    const editable=canEditTask(task,user);
    const overdue = !task.completed && !!task.dueDate && task.dueDate < localDate();
    const path = '/tasks/' + encodeURIComponent(task.id);
    return <div role="article" className={`${styles.card} ${task.completed ? styles.done : ''}`}>
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task)} disabled={disabled || !editable} aria-label={'Mark ' + task.title + (task.completed ? ' pending' : ' complete')}/>
        <div className={styles.body}>
            <NavLink to={path} className={styles.title}>{task.title}</NavLink>
            <p>{task.description || 'No description provided.'}</p>
            <div className="metadata"><span className="pill">{task.status}</span><span className={'pill ' + task.priority}>{task.priority} priority</span><span className={overdue ? 'overdue' : ''}>{overdue ? 'Overdue · ' : ''}{formatDate(task.dueDate)}</span></div>
        </div>
        <div className={styles.actions}>{editable && <NavLink to={path + '/edit'} className="small-button" label={'Edit ' + task.title}>Edit</NavLink>}{canDeleteTask(task,user) && <button className="small-button danger-text" disabled={disabled} onClick={() => onDelete(task)} aria-label={'Delete ' + task.title}>Delete</button>}</div>
    </div>;
}
export default memo(TaskCard);
