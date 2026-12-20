import React from 'react';
import styles from './style.module.css';
import useTasks from '../../hooks/useTasks.js';
import TaskForm from '../../components/task-form/index.jsx';
import NavLink from '../../components/nav-link/index.jsx';
import {navigate} from '../../utils/navigation.js';
export default function NewTaskPage() {
    const {create,saving} = useTasks();
    async function save(values) { const ok = await create(values); if (ok) navigate('/tasks'); return ok; }
    return <div className={styles.page}><NavLink to="/tasks" className="back-link">← Back to tasks</NavLink><div className="page-heading"><div><span className="eyebrow">PLAN YOUR WORK</span><h1 tabIndex={-1}>New task<span className="heading-dot">.</span></h1><p>Turn an idea into an actionable task.</p></div></div><TaskForm onSave={save} busy={saving}/></div>;
}
