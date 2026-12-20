import React,{useState} from 'react';
import {useSelector} from 'react-redux';
import {canEditTask,canDeleteTask} from '../../utils/permissions.js';
import TaskComments from '../../components/task-comments/index.jsx';
import MoveTask from '../../components/move-task/index.jsx';
import styles from './style.module.css';
import useTasks from '../../hooks/useTasks.js';
import {selectTaskById} from '../../store/selectors/taskSelectors.js';
import {navigate} from '../../utils/navigation.js';
import {formatDate} from '../../utils/tasks.js';
import NavLink from '../../components/nav-link/index.jsx';
import Loading from '../../components/loading/index.jsx';
import LoadError from '../../components/load-error/index.jsx';
import TaskAttachments from '../../components/task-attachments/index.jsx';
import DeleteModal from '../../components/delete-modal/index.jsx';
export default function TaskDetailPage({id}) {
    const {loading,error,retry,saving,toggle,remove} = useTasks();
    const user=useSelector(state=>state.auth.user);
    const task = useSelector(state => selectTaskById(state,id));
    const [target,setTarget] = useState(null);
    const editable=canEditTask(task,user);
    const deletable=canDeleteTask(task,user);
    if (loading) return <Loading/>;
    if (error) return <LoadError error={error} retry={retry}/>;
    return <><NavLink to="/tasks" className="back-link">← Back to tasks</NavLink>{task ? <><div className="page-heading"><div><span className="eyebrow">TASK DETAILS</span><h1 tabIndex={-1}>{task.title}</h1><p>Everything you need to know about this task.</p></div>{editable && <NavLink to={'/tasks/'+encodeURIComponent(id)+'/edit'} className="button primary">Edit task</NavLink>}</div><div className={'panel '+styles.detail}><div className="metadata"><span className={'pill '+task.priority}>{task.priority} priority</span><span className="pill">{task.status}</span></div><h2>Assignee</h2><p>{task.assignee || 'Unassigned'}</p><h2>Description</h2><p>{task.description || 'No description provided.'}</p><h2>Due date</h2><p>{formatDate(task.dueDate)}</p><div className="actions">{editable && <button className="primary" disabled={saving} onClick={() => toggle(task)}>{task.completed?'Mark pending':'Mark complete'}</button>}{deletable && <button className="danger" disabled={saving} onClick={() => setTarget(task)}>Delete task</button>}</div></div><TaskAttachments task={task} editable={editable}/><TaskComments task={task}/>{editable && <MoveTask key={task.id} task={task}/>}</> : <div className="panel empty"><h1>{target ? 'Deleting task…' : 'Task not found'}</h1><NavLink to="/tasks" className="button">Return to task board</NavLink></div>}{target && <DeleteModal task={target} onConfirm={() => remove(id)} onClose={success => {setTarget(null);if(success)navigate('/tasks');}}/>}</>;
}
