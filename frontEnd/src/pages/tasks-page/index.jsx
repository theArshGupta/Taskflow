import React, {useState} from 'react';
import {useDispatch,useSelector} from 'react-redux';
import styles from './style.module.css';
import useTasks from '../../hooks/useTasks.js';
import {selectStats,selectVisibleTasks} from '../../store/selectors/taskSelectors.js';
import {setFilter,clearFilters,setPolling} from '../../store/slices/uiSlice.js';
import {store} from '../../store/index.js';
import {writeFilters} from '../../utils/navigation.js';
import {localDate,PAGE_SIZE} from '../../utils/tasks.js';
import TaskCard from '../../components/task-card/index.jsx';
import DeleteModal from '../../components/delete-modal/index.jsx';
import Pagination from '../../components/pagination/index.jsx';
import Loading from '../../components/loading/index.jsx';
import LoadError from '../../components/load-error/index.jsx';
import BoardSelector from '../../components/board-selector/index.jsx';
import {setBoard} from '../../store/slices/uiSlice.js';
import NavLink from '../../components/nav-link/index.jsx';
export default function TasksPage() {
    const dispatch = useDispatch();
    const {loading,error,saving,fetching,retry,toggle,remove,importTasks,fail} = useTasks();
    const boardId=useSelector(state=>state.ui.boardId);
    const filters = useSelector(state => state.ui.filters);
    const polling = useSelector(state => state.ui.polling);
    const today = localDate();
    const stats = useSelector(state => selectStats(state,today));
    const filtered = useSelector(state => selectVisibleTasks(state,today));
    const [target,setTarget] = useState(null);
    const pages = Math.max(1, Math.ceil(filtered.length/PAGE_SIZE));
    const page = Math.min(pages,filters.page);
    const visible = filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
    const progress = stats.total ? Math.round(stats.completed/stats.total*100) : 0;
    function update(key,value) { dispatch(setFilter({key,value})); writeFilters(store.getState().ui.filters); }
    function clear() { dispatch(clearFilters()); writeFilters(store.getState().ui.filters); }
    return <><div className="page-heading"><div><span className="eyebrow">YOUR PRODUCTIVITY SPACE</span><h1 tabIndex={-1}>My tasks<span className="heading-dot">.</span></h1><p>Organize your work and make every day count.</p></div><NavLink to="/tasks/new" className="button primary">＋ New task</NavLink></div>
        <BoardSelector value={boardId} allowAll onChange={id=>{dispatch(setBoard(id));setTarget(null);}}/>
        {loading ? <Loading/> : error ? <LoadError error={error} retry={retry}/> : <>
            <div className={styles.stats}>{[['Total tasks',stats.total,'▦'],['Completed',stats.completed,'✓'],['Unfinished',stats.pending,'◷'],['Overdue',stats.overdue,'!']].map(([label,value,icon],i) => <div className={styles.stat} key={label}><div className={styles.statIcon+' '+styles['stat'+i]}>{icon}</div><span>{label}</span><strong>{value}</strong></div>)}</div>
            <div className={styles.progress}><div><span className="eyebrow">YOUR PROGRESS</span><h2>{progress}% completed</h2><p>{stats.completed} of {stats.total} tasks finished.</p></div><progress value={progress} max="100" aria-label="Task completion percentage"/></div>
            <div className={'panel '+styles.board} role="region" aria-labelledby="list-title">
                <div className={styles.heading}><div><h2 id="list-title">Task board</h2><p>{filtered.length} matching tasks {fetching && !saving ? '· Refreshing…' : ''}</p></div><button disabled={saving || fetching || !boardId} onClick={()=>importTasks(boardId)}>↓ Import starter tasks</button></div>
                <div className={styles.filters}>
                    <div><label htmlFor="search">Search</label><input id="search" type="search" value={filters.q} onChange={e => update('q',e.target.value)} placeholder="Search by title or description"/></div>
                    <div><label htmlFor="status">Status</label><select id="status" value={filters.status} onChange={e => update('status',e.target.value)}>{['all','todo','in-progress','pending','completed','overdue'].map(value => <option key={value} value={value}>{value==='all'?'All statuses':value==='pending'?'Unfinished':value}</option>)}</select></div>
                    <div><label htmlFor="priority-filter">Priority</label><select id="priority-filter" value={filters.priority} onChange={e => update('priority',e.target.value)}>{['all','high','medium','low'].map(value => <option key={value} value={value}>{value==='all'?'All priorities':value}</option>)}</select></div>
                    <div><label htmlFor="sort">Sort by</label><select id="sort" value={filters.sort} onChange={e => update('sort',e.target.value)}><option value="due">Due date</option><option value="priority">Priority</option><option value="title">Title A–Z</option></select></div>
                </div>
                {visible.length ? <div className={styles.list}>{visible.map(task => <TaskCard key={task.id} task={task} onToggle={toggle} onDelete={setTarget} disabled={saving}/>)}</div> : <div className="empty"><h3>No matching tasks</h3><p>Try changing your filters or adding a task.</p><button onClick={clear}>Clear filters</button></div>}
                <Pagination page={page} total={pages} onChange={value => update('page',value)}/>
            </div>
            <details className={'panel '+styles.demo}><summary>Developer demo · optimistic rollback</summary><p>Arm a simulated save failure, then complete, edit or delete a task. The cached task changes immediately and is restored if saving fails.</p><button onClick={fail} disabled={saving}>Fail next save</button><label className={styles.polling}><input type="checkbox" checked={polling} onChange={event => dispatch(setPolling(event.target.checked))}/> Auto-refresh every 30 seconds</label></details>
        </>}
        {target && <DeleteModal task={target} onClose={() => setTarget(null)} onConfirm={() => remove(target.id)}/>}
    </>;
}
