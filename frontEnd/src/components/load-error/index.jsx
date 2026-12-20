import React from 'react';
import styles from './style.module.css';
export default function LoadError({error,retry,reset}) { return <div className={'panel '+styles.error} role="alert"><h2>Couldn't load data</h2><p>{error.error || error.message || 'Check your connection and try again.'}</p><div className="actions"><button className="primary" onClick={retry}>Try again</button><p>Check the backend URL in the sidebar and make sure the server is running.</p></div></div>; }
