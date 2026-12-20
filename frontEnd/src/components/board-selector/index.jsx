import React from 'react';
import {useGetBoardsQuery} from '../../store/api/boardApi.js';
import styles from './style.module.css';
export default function BoardSelector({value,onChange,allowAll=false,id='board-select',label='Board'}){
    const {data:boards=[],isLoading,error}=useGetBoardsQuery();
    return <div className={styles.selector}><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={event=>onChange(event.target.value)} disabled={isLoading || !!error}>
        <option value="">{allowAll?'All boards':'Choose a board'}</option>{boards.map(board=><option key={board._id} value={board._id}>{board.name}</option>)}
    </select>{error && <p className="field-error">{error.error || 'Could not load boards.'}</p>}</div>;
}
