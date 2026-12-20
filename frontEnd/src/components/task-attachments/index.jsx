import React, {useState} from 'react';
import {useAttachFileMutation,useDownloadAttachmentMutation} from '../../store/api/tasksApi.js';
import styles from './style.module.css';
export default function TaskAttachments({task,editable}) {
    const [file,setFile] = useState(null);
    const [message,setMessage] = useState('');
    const [upload,{isLoading}] = useAttachFileMutation();
    const [download,{isLoading:downloading}]=useDownloadAttachmentMutation();
    async function get(item){try{await download({id:task.id,attachmentId:item.id,name:item.name}).unwrap();}catch(error){setMessage(error.error || 'Download failed.');}}
    async function submit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!file) {setMessage('Choose a file first.');return;}
        if (file.size > 2*1024*1024) {setMessage('Maximum file size is 2 MB.');return;}
        try { await upload({id:task.id,file}).unwrap(); setMessage('Attachment uploaded.'); setFile(null); form.reset(); }
        catch (error) { setMessage(error.error || 'Upload failed.'); }
    }
    return <div className={'panel '+styles.attachments}><h2>Attachments</h2><p>{editable?'Upload one file up to 2 MB.':'Read-only attachments.'}</p>{(task.attachments || []).map(item => <div className={styles.file} key={item.id}>{item.name} · {Math.ceil(item.size/1024)} KB <button disabled={downloading} onClick={()=>get(item)}>Download</button></div>)}{editable && <form onSubmit={submit}><label htmlFor="task-file">Choose file</label><input id="task-file" type="file" onChange={event => setFile(event.target.files[0] || null)}/><button type="submit" disabled={isLoading || !file}>{isLoading?'Uploading…':'Upload'}</button></form>}<p role="status">{message}</p></div>;
}
