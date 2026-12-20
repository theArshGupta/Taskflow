import React,{useState} from 'react';
import {useAddCommentMutation} from '../../store/api/tasksApi.js';
import styles from './style.module.css';
export default function TaskComments({task}){
    const [text,setText]=useState('');const [error,setError]=useState('');const [add,{isLoading}]=useAddCommentMutation();
    async function submit(event){event.preventDefault();try{await add({id:task.id,text:text.trim()}).unwrap();setText('');setError('');}catch(error){setError(error.error || 'Could not add comment.');}}
    return <div className={'panel '+styles.comments}><h2>Comments</h2>{(task.comments || []).map(comment=><div className={styles.comment} key={comment._id}><p>{comment.text}</p><small>{comment.author} · {new Date(comment.createdAt).toLocaleString()}</small></div>)}<form onSubmit={submit}><label htmlFor="comment">Add comment</label><textarea id="comment" value={text} onChange={event=>setText(event.target.value)} maxLength={1000} required/><button disabled={isLoading || !text.trim()}>Post comment</button></form>{error && <p className="field-error" role="alert">{error}</p>}</div>;
}
