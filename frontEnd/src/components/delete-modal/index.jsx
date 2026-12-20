import React, {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import styles from './style.module.css';
export default function DeleteModal({task,onClose,onConfirm}) {
    const dialog = useRef(null);
    const cancel = useRef(null);
    const pending = useRef(false);
    const [working,setWorking] = useState(false);
    const [error,setError] = useState('');
    useEffect(() => {
        const element = dialog.current;
        const previous = document.activeElement;
        element.showModal();
        cancel.current.focus();
        return () => { element.close(); if (previous && previous.isConnected && !previous.disabled) previous.focus(); };
    }, []);
    async function confirm() {
        pending.current = true; setWorking(true); setError('');
        const ok = await onConfirm();
        pending.current = false;
        if (ok) onClose(true);
        else { setWorking(false); setError('Delete failed. Your task was restored. Try again.'); }
    }
    function close() { if (!pending.current) onClose(false); }
    return createPortal(<dialog ref={dialog} className={styles.modal} aria-labelledby="delete-title" aria-describedby="delete-description" onCancel={event => {event.preventDefault();close();}}>
        <div className={styles.icon}>!</div><h2 id="delete-title">Delete this task?</h2><p id="delete-description">“{task.title}” will be removed from your board.</p>{error && <p className="field-error" role="alert">{error}</p>}
        <div className={'actions '+styles.actions}><button ref={cancel} onClick={close} disabled={working}>Cancel</button><button className="danger" onClick={confirm} disabled={working}>{working ? 'Deleting…' : 'Delete task'}</button></div>
    </dialog>,document.getElementById('modal-root') || document.body);
}
