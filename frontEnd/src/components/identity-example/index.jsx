import React, {useState} from 'react';
import styles from './style.module.css';
export default function IdentityExample() { const [value,setValue] = useState(''); return <div className={styles.example}><label htmlFor="identity-demo">Child state</label><input id="identity-demo" value={value} onChange={e => setValue(e.target.value)} placeholder="Type something"/></div>; }
