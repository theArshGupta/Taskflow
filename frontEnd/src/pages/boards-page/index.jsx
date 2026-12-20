import React,{useState} from 'react';
import {useDispatch,useSelector} from 'react-redux';
import {useGetBoardsQuery,useCreateBoardMutation,useAddMemberMutation} from '../../store/api/boardApi.js';
import {setBoard} from '../../store/slices/uiSlice.js';
import {canManageBoard} from '../../utils/permissions.js';
import {navigate} from '../../utils/navigation.js';
import Loading from '../../components/loading/index.jsx';
import LoadError from '../../components/load-error/index.jsx';
import styles from './style.module.css';
function BoardCard({board,user}){
    const dispatch=useDispatch();
    const [userId,setUserId]=useState('');const [message,setMessage]=useState('');
    const [addMember,{isLoading}]=useAddMemberMutation();
    async function add(event){event.preventDefault();try{await addMember({id:board._id,userId:userId.trim()}).unwrap();setUserId('');setMessage('Member added.');}catch(error){setMessage(error.error || 'Could not add member.');}}
    function open(path){dispatch(setBoard(board._id));navigate(path);}
    return <div className={'panel '+styles.card}><h2>{board.name}</h2><p>{board.members.length} member(s)</p><div className="actions"><button className="primary" onClick={()=>open('/tasks')}>Open tasks</button><button onClick={()=>open('/boards/stats')}>Statistics</button></div><details><summary>Member IDs</summary>{board.members.map(id=><p className={styles.id} key={id}>{id}{id===user.id?' (you)':''}</p>)}</details>{canManageBoard(board,user) && <form className={styles.form} onSubmit={add}><label htmlFor={'member-'+board._id}>Add member by user ID</label><input id={'member-'+board._id} value={userId} onChange={event=>setUserId(event.target.value)} required pattern="[a-fA-F0-9]{24}" placeholder="24-character user ID"/><button disabled={isLoading}>Add member</button><p role="status">{message}</p></form>}</div>;
}
export default function BoardsPage(){
    const user=useSelector(state=>state.auth.user);
    const dispatch=useDispatch();
    const {data:boards=[],isLoading,error,refetch}=useGetBoardsQuery();
    const [create,{isLoading:creating}]=useCreateBoardMutation();
    const [name,setName]=useState('');const [message,setMessage]=useState('');
    async function submit(event){event.preventDefault();try{const board=await create(name.trim()).unwrap();dispatch(setBoard(board._id));setName('');setMessage('Board created.');}catch(error){setMessage(error.error || 'Could not create board.');}}
    return <div className={styles.page}><div className="page-heading"><div><span className="eyebrow">COLLABORATE WITH YOUR TEAM</span><h1>My boards<span className="heading-dot">.</span></h1><p>Only boards you belong to are visible.</p></div></div><form className={'panel '+styles.form} onSubmit={submit}><label htmlFor="board-name">New board name</label><input id="board-name" value={name} onChange={event=>setName(event.target.value)} required maxLength={150} placeholder="Engineering"/><button className="primary" disabled={creating}>Create board</button><p role="status">{message}</p></form>{isLoading?<Loading/>:error?<LoadError error={error} retry={refetch}/>:<div className={styles.grid}>{boards.length?boards.map(board=><BoardCard key={board._id} board={board} user={user}/>):<div className="panel empty">Create your first board to start adding tasks.</div>}</div>}</div>;
}
