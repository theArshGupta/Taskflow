import React,{useState} from 'react';
import {useLoginMutation,useRegisterMutation,useRefreshMutation} from '../../store/api/authApi.js';
import NavLink from '../nav-link/index.jsx';
import {navigate} from '../../utils/navigation.js';
import styles from './style.module.css';
export default function AuthForm({register=false}){
    const [values,setValues]=useState({name:'',email:'',password:''});
    const [error,setError]=useState('');
    const [login,loginState]=useLoginMutation();
    const [signup,signupState]=useRegisterMutation();
    const [refresh,refreshState]=useRefreshMutation();
    const busy=loginState.isLoading || signupState.isLoading || refreshState.isLoading;
    function change(event){const {name,value}=event.target;setValues(old=>({...old,[name]:value}));setError('');}
    async function submit(event){
        event.preventDefault();setError('');
        try{
            const body={email:values.email.trim(),password:values.password};
            if(register) await signup({...body,name:values.name.trim()}).unwrap();
            else await login(body).unwrap();
            navigate('/boards');
        }catch(error){setError(error.error || error.message || 'Authentication failed.');}
    }
    async function restore(){try{await refresh().unwrap();navigate('/boards');}catch(error){setError(error.error || 'No active session.');}}
    return <div className={styles.wrapper}><div className="page-heading"><div><span className="eyebrow">YOUR SECURE WORKSPACE</span><h1>{register?'Create account':'Welcome back'}<span className="heading-dot">.</span></h1><p>{register?'Start organizing work with your team.':'Sign in to access your boards and tasks.'}</p></div></div><form className={'panel '+styles.form} onSubmit={submit}>
        {register && <div><label htmlFor="auth-name">Name</label><input id="auth-name" name="name" autoComplete="name" value={values.name} onChange={change} required maxLength={100}/></div>}
        <div><label htmlFor="auth-email">Email</label><input id="auth-email" name="email" type="email" autoComplete="email" value={values.email} onChange={change} required/></div>
        <div><label htmlFor="auth-password">Password</label><input id="auth-password" name="password" type="password" autoComplete={register?'new-password':'current-password'} value={values.password} onChange={change} minLength={8} required/></div>
        {error && <p role="alert" className="field-error">{error}</p>}
        <button className="primary" type="submit" disabled={busy}>{busy?'Please wait…':register?'Register':'Log in'}</button>
        <p>{register?'Already registered?':'New to TaskFlow?'} <NavLink to={register?'/login':'/register'} className="small-button">{register?'Log in':'Create account'}</NavLink></p>
        {!register && <button type="button" onClick={restore} disabled={busy}>Restore existing session</button>}
    </form></div>;
}
