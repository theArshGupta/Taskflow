import React, {Component} from 'react';
import styles from './style.module.css';
export default class ErrorBoundary extends Component {
    constructor(props) { super(props); this.state = {failed:false}; }
    static getDerivedStateFromError() { return {failed:true}; }
    componentDidCatch(error) { console.error(error); }
    render() { if (this.state.failed) return <div className={'panel '+styles.error}><h1>Something went wrong</h1><button onClick={() => window.location.reload()}>Reload workspace</button></div>; return this.props.children; }
}
