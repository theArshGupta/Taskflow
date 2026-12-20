import React from 'react';
import styles from './style.module.css';
export default function Loading() { return <div className={'panel '+styles.loading} role="status"><div className={styles.spinner}/><h2>Loading your tasks…</h2><p>Getting your workspace ready.</p></div>; }
