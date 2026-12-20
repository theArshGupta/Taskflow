import React from 'react';
import {useDispatch,useSelector} from 'react-redux';
import {useGetBoardStatsQuery} from '../../store/api/boardApi.js';
import {setBoard} from '../../store/slices/uiSlice.js';
import BoardSelector from '../../components/board-selector/index.jsx';
import Loading from '../../components/loading/index.jsx';
import LoadError from '../../components/load-error/index.jsx';
import styles from './style.module.css';
export default function BoardStatsPage(){
    const id=useSelector(state=>state.ui.boardId);const dispatch=useDispatch();
    const {currentData:stats,isFetching,error,refetch}=useGetBoardStatsQuery(id,{skip:!id});
    return <div className={styles.page}><div className="page-heading"><div><span className="eyebrow">MONGODB AGGREGATION</span><h1>Board statistics<span className="heading-dot">.</span></h1><p>Calculated by the backend, not by the browser.</p></div></div><BoardSelector value={id} onChange={id=>dispatch(setBoard(id))}/>{!id?<div className="panel empty">Choose a board to view statistics.</div>:error?<LoadError error={error} retry={refetch}/>:isFetching && !stats?<Loading/>:stats && <><div className={styles.grid}>{[['To do',stats.byStatus.todo],['In progress',stats.byStatus['in-progress']],['Done',stats.byStatus.done],['Overdue',stats.overdue]].map(([label,count])=><div className="panel" key={label}><p>{label}</p><h1>{count}</h1></div>)}</div><div className="panel"><h2>Tasks per assignee</h2>{stats.byAssignee.length?stats.byAssignee.map(row=><div className={styles.row} key={row.assignee || 'none'}><span>{row.name}</span><strong>{row.count}</strong></div>):<p>No tasks yet.</p>}</div><button onClick={refetch}>Refresh statistics</button></>}</div>;
}
