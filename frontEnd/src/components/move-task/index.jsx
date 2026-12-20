import React,{useState} from 'react';
import {useMoveTaskMutation} from '../../store/api/tasksApi.js';
import {useGetBoardsQuery} from '../../store/api/boardApi.js';
import styles from './style.module.css';
export default function MoveTask({task}){
    const {data:boards=[]}=useGetBoardsQuery();const [board,setBoard]=useState('');const [message,setMessage]=useState('');const [move,{isLoading}]=useMoveTaskMutation();
    async function submit(event){event.preventDefault();try{await move({id:task.id,board}).unwrap();setBoard('');setMessage('Task moved.');}catch(error){setMessage(error.error || 'Move failed. Check replica-set configuration.');}}
    return <div className={'panel '+styles.move}><h2>Move task</h2><form onSubmit={submit}><label htmlFor="destination-board">Destination board</label><select id="destination-board" value={board} onChange={event=>setBoard(event.target.value)} required><option value="">Choose destination</option>{boards.filter(board=>board._id!==task.board).map(board=><option key={board._id} value={board._id}>{board.name}</option>)}</select><button disabled={!board || isLoading}>Move task</button></form><p role="status">{message}</p></div>;
}
