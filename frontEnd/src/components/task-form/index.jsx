import React, {useState} from 'react';
import {useSelector} from 'react-redux';
import {useGetBoardsQuery} from '../../store/api/boardApi.js';
import styles from './style.module.css';
import {localDate} from '../../utils/tasks.js';
import {validateTask} from '../../utils/validation.js';
import NavLink from '../nav-link/index.jsx';
export default function TaskForm({initial,onSave,busy,cancelTo='/tasks'}) {
    const user=useSelector(state=>state.auth.user);
    const selectedBoard=useSelector(state=>state.ui.boardId);
    const {data:boards=[],isLoading:boardsLoading}=useGetBoardsQuery();
    const [values,setValues] = useState(initial ? {title:initial.title,description:initial.description,priority:initial.priority,dueDate:initial.dueDate || '',status:initial.status || 'todo',board:initial.board,assignee:initial.assignee || ''} : {title:'',description:'',priority:'medium',dueDate:localDate(),status:'todo',board:selectedBoard,assignee:''});
    const [errors,setErrors] = useState({});
    function change(event) {
        const {name,value} = event.target;
        setValues(previous => ({...previous,[name]:value,...(name==='board'?{assignee:''}:{})}));
        setErrors(previous => ({...previous,[name]:''}));
    }
    async function submit(event) {
        event.preventDefault();
        const nextErrors = validateTask(values);
        if (values.dueDate < localDate() && (!initial || values.dueDate !== initial.dueDate)) {
            nextErrors.dueDate = 'Choose today or a future date.';
        }
        if(!values.board) nextErrors.board='Choose a board first.';
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;
        const {board,...fields}=values;
        const payload={...fields,assignee:fields.assignee || null,title:values.title.trim(),description:values.description.trim()};
        if(!initial) payload.board=board;
        const ok=await onSave(payload);
        if (!ok) setErrors({root:'Could not save the task. Please try again.'});
    }
    function error(name) { return errors[name] && <span id={name+'-error'} className="field-error" role="alert">{errors[name]}</span>; }
    function a11y(name) { return {'aria-invalid':!!errors[name],'aria-describedby':errors[name] ? name+'-error' : undefined}; }
    const board=boards.find(item=>item._id===values.board);
    return <form className={'panel '+styles.form} noValidate onSubmit={submit}>
        <fieldset disabled={busy}><legend>Task information</legend>
            {!initial && <><label htmlFor="task-board">Board</label><select id="task-board" name="board" value={values.board} onChange={change} disabled={boardsLoading}><option value="">Choose a board</option>{boards.map(board=><option key={board._id} value={board._id}>{board.name}</option>)}</select>{error('board')}{!boards.length && <NavLink to="/boards" className="small-button">Create a board first</NavLink>}</>}
            <label htmlFor="task-status">Status</label><select id="task-status" name="status" value={values.status} onChange={change}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></select>
            <label htmlFor="task-assignee">Assignee (user ID)</label><select id="task-assignee" name="assignee" value={values.assignee} onChange={change}><option value="">Unassigned</option>{board && board.members.map(id=><option key={id} value={id}>{id===user.id?'Me · '+id:id}</option>)}</select>
            <label htmlFor="title">Task title <span className="required">*</span></label>
            <input id="title" name="title" value={values.title} onChange={change} {...a11y('title')} placeholder="e.g. Learn Redux Toolkit" required/>
            <div className={styles.fieldBottom}>{error('title')}<small>{values.title.length}/100</small></div>
            <label htmlFor="description">Description</label><textarea id="description" name="description" value={values.description} onChange={change} {...a11y('description')} rows={4} placeholder="What needs to be done?"/>{error('description')}
            <div className={styles.grid}><div><label htmlFor="priority">Priority</label><select id="priority" name="priority" value={values.priority} onChange={change} {...a11y('priority')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>{error('priority')}</div><div><label htmlFor="dueDate">Due date <span className="required">*</span></label><input type="date" id="dueDate" name="dueDate" min={initial && initial.dueDate < localDate() ? initial.dueDate : localDate()} value={values.dueDate} onChange={change} {...a11y('dueDate')} required/>{error('dueDate')}</div></div>
        </fieldset>{error('root')}
        <div className={'actions '+styles.footer}><NavLink to={cancelTo} className="button">Cancel</NavLink><button className="primary" disabled={busy || boardsLoading || !board} type="submit">{busy ? 'Saving…' : initial ? 'Save changes' : 'Create task'}</button></div>
    </form>;
}
