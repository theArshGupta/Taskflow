import React from 'react';
import {useSelector} from 'react-redux';
import Loading from '../loading/index.jsx';
import LoginPage from '../../pages/login-page/index.jsx';
import styles from './style.module.css';
export default function ProtectedRoute({children}){
    const status=useSelector(state=>state.auth.status);
    if(status==='checking') return <div className={styles.checking}><Loading/></div>;
    if(status!=='authenticated') return <LoginPage/>;
    return children;
}
