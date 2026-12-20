// Dependency-free contract smoke tests using the actual source with a mocked HTTP adapter.
// Run from frontEnd: node --test tests/api-contract.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
function loadApi(http,initial){
    const state={auth:{...initial}};
    const context={AbortController,setTimeout,Promise,fetchBaseQuery:options=>{
        assert.equal(options.credentials,'include');
        return async(req,api)=>{
            const headers=new Headers();options.prepareHeaders(headers,api);
            return http(req,headers);
        };
    },BACKEND_URL:'http://localhost:8080',setSession:data=>({type:'set',data}),clearSession:()=>({type:'clear'})};
    vm.createContext(context);
    const source=fs.readFileSync(path.join(__dirname,'../src/services/api.js'),'utf8').replace(/^import .*;\n/gm,'').replace(/\bexport /g,'');
    vm.runInContext(source+'\nthis.functions={taskBaseQuery,authRequest,simulateFailure};',context);
    const api={getState:()=>state,dispatch:action=>{
        if(action.type==='set')state.auth={...action.data,status:'authenticated'};
        if(action.type==='clear')state.auth={user:null,accessToken:null,status:'anonymous'};
    }};
    return {api,state,...context.functions};
}
const user={id:'user1',role:'member'};
const auth={user,accessToken:'old',status:'authenticated'};
const response=(data,total)=>({data,meta:{response:{headers:new Headers({'X-Total-Count':String(total)})}}});
test('reads array pages and X-Total-Count, and normalizes dates',async()=>{
    const x=loadApi((req,headers)=>{
        assert.equal(headers.get('Authorization'),'Bearer old');
        return req.params.page===1?response([{id:'1',dueDate:'2026-12-20T00:00:00.000Z'}],2):response([{id:'2',dueDate:null}],2);
    },auth);
    const result=await x.taskBaseQuery({url:'tasks'},x.api,{});
    assert.equal(result.data.length,2);assert.equal(result.data[0].dueDate,'2026-12-20');assert.equal(result.data[1].dueDate,'');
});
test('concurrent 401s use one refresh and retry with the new bearer token',async()=>{
    let refreshes=0;
    const x=loadApi(async(req,headers)=>{
        if(req.url==='auth/refresh'){refreshes++;await new Promise(r=>setTimeout(r,10));return {data:{user,accessToken:'new'}};}
        if(headers.get('Authorization')==='Bearer old')return {error:{status:401,data:{error:'Expired'}}};
        assert.equal(headers.get('Authorization'),'Bearer new');return {data:[]};
    },auth);
    const results=await Promise.all([x.taskBaseQuery({url:'boards'},x.api,{}),x.taskBaseQuery({url:'boards'},x.api,{})]);
    assert.equal(refreshes,1);assert.ok(results.every(r=>Array.isArray(r.data)));assert.equal(x.state.auth.accessToken,'new');
});
test('403 does not refresh and preserves backend error message',async()=>{
    const x=loadApi(req=>{assert.notEqual(req.url,'auth/refresh');return {error:{status:403,data:{error:'Forbidden'}}};},auth);
    const result=await x.taskBaseQuery({url:'tasks/id',method:'DELETE'},x.api,{});
    assert.equal(result.error.status,403);assert.equal(result.error.error,'Forbidden');
});
test('failed refresh clears an expired session',async()=>{
    const x=loadApi(()=>({error:{status:401,data:{error:'Expired'}}}),auth);
    await x.taskBaseQuery({url:'boards'},x.api,{});assert.equal(x.state.auth.status,'anonymous');
});
test('login returns only safe user data to RTK Query, then logout clears session',async()=>{
    const x=loadApi(req=>req.url==='auth/login'?{data:{user,accessToken:'new'}}:{data:null},{status:'anonymous',user:null,accessToken:null});
    const result=await x.authRequest('login',{email:'a@example.com',password:'password'},x.api,{});
    assert.equal(result.data.id,user.id);assert.equal(result.data.accessToken,undefined);assert.equal(x.state.auth.accessToken,'new');
    await x.authRequest('logout',undefined,x.api,{});assert.equal(x.state.auth.user,null);
});
test('demo failure affects tasks without sending a write',async()=>{
    const x=loadApi(()=>{throw new Error('Unexpected HTTP request');},auth);x.simulateFailure();
    const result=await x.taskBaseQuery({url:'tasks/id',method:'PATCH'},x.api,{});assert.equal(result.error.status,'CUSTOM_ERROR');
});
