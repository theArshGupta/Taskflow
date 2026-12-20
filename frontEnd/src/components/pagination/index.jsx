import React from 'react';
import styles from './style.module.css';
export default function Pagination({page,total,onChange}) {
    return <div className={styles.pagination} role="navigation" aria-label="Pagination"><button disabled={page===1} onClick={() => onChange(page-1)}>← Previous</button><span>Page {page} of {total}</span><button disabled={page===total} onClick={() => onChange(page+1)}>Next →</button></div>;
}
