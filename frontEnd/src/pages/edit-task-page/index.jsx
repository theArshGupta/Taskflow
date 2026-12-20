import React from 'react';
import {useSelector} from 'react-redux';
import {canEditTask} from '../../utils/permissions.js';
import styles from './style.module.css';
import useTasks from '../../hooks/useTasks.js';
import {selectTaskById} from '../../store/selectors/taskSelectors.js';
import {navigate} from '../../utils/navigation.js';
import TaskForm from '../../components/task-form/index.jsx';
import NavLink from '../../components/nav-link/index.jsx';
import Loading from '../../components/loading/index.jsx';
import LoadError from '../../components/load-error/index.jsx';
export default function EditTaskPage({id}) {
    const {loading,error,retry,edit,saving} = useTasks();
    const user=useSelector(state=>state.auth.user);
    const task = useSelector(state => selectTaskById(state,id));
    const path = '/tasks/'+encodeURIComponent(id);
    async function save(values) { const ok = await edit(id,values); if (ok) navigate(path); return ok; }
    if (loading) return <Loading/>;
    if (error) return <LoadError error={error} retry={retry}/>;
    if (!task) return <div className="panel empty"><h1>Task not found</h1><NavLink to="/tasks" className="button">Return to task board</NavLink></div>;
    if(!canEditTask(task,user)) return <div className="panel empty"><h2>Editing not permitted</h2><NavLink to={path}>Return to task details</NavLink></div>;
    return <div className={styles.page}><NavLink to={path} className="back-link">← Back to task details</NavLink><div className="page-heading"><div><span className="eyebrow">REFINE YOUR PLAN</span><h1 tabIndex={-1}>Edit task<span className="heading-dot">.</span></h1><p>Update the information for this task.</p></div></div><TaskForm key={id} initial={task} onSave={save} busy={saving} cancelTo={path}/></div>;
}
