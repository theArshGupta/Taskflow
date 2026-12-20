import React from 'react';
import AuthForm from '../../components/auth-form/index.jsx';
import styles from './style.module.css';
export default function LoginPage(){return <div className={styles.page}><AuthForm register={false}/></div>;}
