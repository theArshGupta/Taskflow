import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer,{clearSession,setSession} from './slices/authSlice.js';
import {resetSimulation} from '../services/api.js';
import uiReducer from './slices/uiSlice.js';
import { tasksApi } from './api/tasksApi.js';
// Never keep another user's cached tasks after a session ends.
const sessionCleanup=api=>next=>action=>{
    const previous=api.getState().auth.user;
    const result=next(action);
    if(clearSession.match(action) || (setSession.match(action) && previous && previous.id!==action.payload.user.id)){
        resetSimulation();
        api.dispatch(tasksApi.util.resetApiState());
    }
    return result;
};
export function makeStore() {
    return configureStore({
        reducer: {auth:authReducer,ui:uiReducer, [tasksApi.reducerPath]:tasksApi.reducer},
        middleware: getDefaultMiddleware => getDefaultMiddleware().concat(sessionCleanup,tasksApi.middleware),
        devTools: false
    });
}
export const store = makeStore();
setupListeners(store.dispatch);
