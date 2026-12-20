import {fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {BACKEND_URL} from './backendConfig.js';
import {setSession,clearSession} from '../store/slices/authSlice.js';
const httpQuery = fetchBaseQuery({
    baseUrl:BACKEND_URL+'/api/v1/', timeout:15000, credentials:'include',
    prepareHeaders(headers,{getState}) {
        const token=getState().auth.accessToken;
        if(token) headers.set('Authorization','Bearer '+token);
        return headers;
    }
});
let failNext=false;
let refreshPromise=null;
let loggingOut=false;
export function simulateFailure(){failNext=true;}
export function resetSimulation(){failNext=false;}
function normalize(result){
    if(result.error && result.error.data && result.error.data.error){
        const value=result.error.data.error;
        return {...result,error:{...result.error,error:typeof value==='string'?value:value.message || 'Request failed.'}};
    }
    return result;
}
function badResponse(){return {error:{status:'CUSTOM_ERROR',error:'Unexpected TaskFlow API response. Check the backend URL.'}};}
function acceptSession(result,api){
    if(result.error) return result;
    const data=result.data;
    if(!data || !data.user || !data.user.id || typeof data.accessToken!=='string') return badResponse();
    api.dispatch(setSession(data));
    return {data:data.user};
}
// Use one refresh request per tab even when several requests fail together.
export function refreshSession(api,extraOptions){
    if(loggingOut) return Promise.resolve({error:{status:401,error:'Signing out.'}});
    if(!refreshPromise){
        const previous=api.getState().auth.accessToken;
        // Refresh must not be cancelled when an individual task query unmounts.
        const controller=new AbortController();
        const refreshApi={...api,signal:controller.signal,abort:()=>controller.abort()};
        refreshPromise=(async()=>{
            const result=normalize(await httpQuery({url:'auth/refresh',method:'POST'},refreshApi,extraOptions));
            if(api.getState().auth.accessToken!==previous) return {error:{status:'CUSTOM_ERROR',error:'Session changed.'}};
            const accepted=acceptSession(result,api);
            if(accepted.error && (accepted.error.status===401 || api.getState().auth.status==='checking')) api.dispatch(clearSession());
            return accepted;
        })().finally(()=>{refreshPromise=null;});
    }
    return refreshPromise;
}
export async function authRequest(action,body,api,extraOptions){
    if(action==='refresh') return refreshSession(api,extraOptions);
    if(action==='logout') loggingOut=true;
    try {
        if(refreshPromise) await refreshPromise;
        const result=normalize(await httpQuery({url:'auth/'+action,method:'POST',body},api,extraOptions));
        if(result.error) return result;
        if(action==='logout'){api.dispatch(clearSession());return {data:null};}
        return acceptSession(result,api);
    } finally { if(action==='logout') loggingOut=false; }
}
async function authorizedQuery(request,api,extraOptions){
    if(refreshPromise) await refreshPromise;
    const previous=api.getState().auth.accessToken;
    const user=api.getState().auth.user;
    if(loggingOut || !previous || !user) return {error:{status:401,error:'Please sign in.'}};
    let result=normalize(await httpQuery(request,api,extraOptions));
    if(result.error && result.error.status===401){
        if(api.getState().auth.accessToken===previous){
            const refreshed=await refreshSession(api,extraOptions);
            if(refreshed.error) return refreshed;
        }
        const current=api.getState().auth.user;
        if(!current || current.id!==user.id) return {error:{status:401,error:'Session changed.'}};
        result=normalize(await httpQuery(request,api,extraOptions));
        if(result.error && result.error.status===401) api.dispatch(clearSession());
    }
    const current=api.getState().auth.user;
    if(!current || current.id!==user.id || loggingOut) return {error:{status:401,error:'Session changed.'}};
    return result;
}
function normalizeTask(task){return {...task,dueDate:task.dueDate?String(task.dueDate).slice(0,10):''};}
export async function taskBaseQuery(request,api,extraOptions){
    const method=request.method || 'GET';
    if(request.url.indexOf('tasks')===0 && method!=='GET' && failNext){
        failNext=false;
        await new Promise(resolve=>setTimeout(resolve,380));
        return {error:{status:'CUSTOM_ERROR',error:'Demo save failed. Your changes were rolled back.'}};
    }
    // Preserve the existing array cache and frontend pagination.
    if(request.url==='tasks' && method==='GET'){
        let tasks=[];
        for(let page=1;page<=10000;page++){
            const result=await authorizedQuery({url:'tasks',params:{page,limit:100}},api,extraOptions);
            if(result.error) return result;
            const body=result.data;
            const header=result.meta && result.meta.response && result.meta.response.headers.get('X-Total-Count');
            if(!Array.isArray(body) || header===null || header===undefined || !Number.isFinite(Number(header))) return badResponse();
            tasks=tasks.concat(body.map(normalizeTask));
            if(tasks.length>=Number(header) || body.length===0) return {data:tasks};
        }
        return {error:{status:'CUSTOM_ERROR',error:'Task pagination limit reached.'}};
    }
    const result=await authorizedQuery(request,api,extraOptions);
    if(!result.error && result.data && result.data.id && request.url.indexOf('tasks/')===0 && !request.responseHandler) return {...result,data:normalizeTask(result.data)};
    return result;
}
