import {tasksApi} from './tasksApi.js';
import {authRequest} from '../../services/api.js';
export const authApi=tasksApi.injectEndpoints({endpoints:builder=>({
    register:builder.mutation({queryFn:(body,api,extra)=>authRequest('register',body,api,extra)}),
    login:builder.mutation({queryFn:(body,api,extra)=>authRequest('login',body,api,extra)}),
    refresh:builder.mutation({queryFn:(_body,api,extra)=>authRequest('refresh',undefined,api,extra)}),
    logout:builder.mutation({queryFn:(_body,api,extra)=>authRequest('logout',undefined,api,extra)})
})});
export const {useRegisterMutation,useLoginMutation,useRefreshMutation,useLogoutMutation}=authApi;
