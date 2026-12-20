import React, {useEffect} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import styles from './style.module.css';
import BackendSettings from '../../components/backend-settings/index.jsx';
import NavLink from '../../components/nav-link/index.jsx';
import {toggleTheme} from '../../store/slices/uiSlice.js';
import {useLogoutMutation} from '../../store/api/authApi.js';
import {navigate} from '../../utils/navigation.js';
import {setMessage} from '../../store/slices/uiSlice.js';
import {saveTheme} from '../../services/storage.js';
export default function RootLayout({path,children,liveStatus}) {
    const dispatch = useDispatch();
    const user=useSelector(state=>state.auth.user);
    const [logout,{isLoading:loggingOut}]=useLogoutMutation();
    async function signOut(){try{await logout().unwrap();navigate('/login');}catch(error){dispatch(setMessage(error.error || 'Logout failed. Please retry.'));}}
    const theme = useSelector(state => state.ui.theme);
    const message = useSelector(state => state.ui.message);
    const saving = useSelector(state => state.ui.pending > 0);
    useEffect(() => { document.documentElement.dataset.theme = theme; saveTheme(theme); }, [theme]);
    useEffect(() => { const heading = document.querySelector('#main-content h1'); if (heading) heading.focus({preventScroll:true}); }, [path]);
    return <div className={styles.shell}>
        <div className={styles.sidebar} role="complementary">
            <NavLink to="/tasks" className={styles.brand}><span className={styles.brandIcon}>✓</span><span>TaskFlow<small>WORK WITH CLARITY</small></span></NavLink>
            <div className={styles.caption}>WORKSPACE</div>
            {user ? <><div role="navigation" aria-label="Main navigation" className={styles.nav}>
                <NavLink to="/boards" active={path==='/boards'} className={path==='/boards'?styles.selected:''}>▤ &nbsp; Boards</NavLink>
                <NavLink to="/boards/stats" active={path==='/boards/stats'} className={path==='/boards/stats'?styles.selected:''}>◷ &nbsp; Board stats</NavLink>
                <NavLink to="/tasks" active={path==='/tasks'} className={path==='/tasks' ? styles.selected : ''}>▦ &nbsp; All tasks</NavLink>
                <NavLink to="/tasks/new" active={path==='/tasks/new'} className={path==='/tasks/new' ? styles.selected : ''}>＋ &nbsp; New task</NavLink>
                <NavLink to="/learn" active={path==='/learn'} className={path==='/learn' ? styles.selected : ''}>◇ &nbsp; Learn API</NavLink>
            </div><div className={styles.account}><strong>{user.name}</strong><p>{user.role} · {user.email}</p><p>Your user ID: <span className={styles.userId}>{user.id}</span></p><button disabled={loggingOut} onClick={signOut}>{loggingOut?'Logging out…':'Log out'}</button></div></> : <div className={styles.nav}><NavLink to="/login">Log in</NavLink><NavLink to="/register">Register</NavLink></div>}
            <div className={styles.bottom}><div className={styles.day}><span className={styles.dot}/> DAY 06 / MONGOOSE</div><p>Small steps.<br/>Meaningful progress.</p><button onClick={() => dispatch(toggleTheme())} aria-pressed={theme==='dark'}>{theme==='dark' ? '☀ Light mode' : '☾ Dark mode'}</button><BackendSettings liveStatus={liveStatus}/></div>
        </div>
        <div className={styles.workspace}>
            <div className={styles.topbar} role="banner"><div><h1 className={styles.sandbox}>Sandbox Pro</h1><h2 className={styles.subtitle}>Your Personalised Coding Environment</h2><span>Workspace / <strong>Task management</strong></span></div><span className={styles.version}>CLIENT V4.0</span></div>
            <div className={styles.status} role="status" aria-live="polite">{saving ? 'Saving / syncing…' : message}</div>
            <div id="main-content" className={styles.content} role="main" tabIndex={-1}>{children}</div>
            <div className={styles.footer} role="contentinfo">TaskFlow · Built with React, one feature at a time.</div>
        </div>
    </div>;
}
