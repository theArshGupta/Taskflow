import React from 'react';
import styles from './style.module.css';
import NavLink from '../../components/nav-link/index.jsx';
export default function NotFoundPage() { return <div className={'panel empty '+styles.page}><span className="eyebrow">404 / NOT FOUND</span><h1 tabIndex={-1}>Page not found.</h1><p>This page does not exist in your workspace.</p><NavLink to="/tasks" className="button primary">Return to task board</NavLink></div>; }
