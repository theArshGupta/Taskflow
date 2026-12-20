import React, {useState} from 'react';
import styles from './style.module.css';
import { BACKEND_URL, saveBackendUrl } from '../../services/backendConfig.js';
export default function BackendSettings({liveStatus}) {
    const [url,setUrl] = useState(BACKEND_URL);
    const [error,setError] = useState('');
    function connect(event) {
        event.preventDefault();
        try { saveBackendUrl(url); window.location.reload(); }
        catch (error) { setError(error.message); }
    }
    return <details className={styles.settings}><summary>API · {liveStatus}</summary><form onSubmit={connect}><label htmlFor="api-url">Backend base URL</label><input id="api-url" type="url" value={url} onChange={event => setUrl(event.target.value)} required/><p>Use the URL from your company backend preview, without /api/v1.</p>{error && <p role="alert">{error}</p>}<button type="submit">Connect</button></form></details>;
}
