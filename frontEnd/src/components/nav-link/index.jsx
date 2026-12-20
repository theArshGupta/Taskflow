import React from 'react';
import styles from './style.module.css';
import { navigate } from '../../utils/navigation.js';
// Our own div-based NavLink: no anchor elements or react-router-dom dependency.
export default function NavLink({to, children, active = false, className = '', label}) {
    function open() { navigate(to); }
    function onKeyDown(event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
    }
    return <div role="link" tabIndex={0} aria-label={label} aria-current={active ? 'page' : undefined} className={`${styles.link} ${active ? styles.active : ''} ${className}`} onClick={open} onKeyDown={onKeyDown}>{children}</div>;
}
