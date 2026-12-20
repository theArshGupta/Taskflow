import {createSlice} from '@reduxjs/toolkit';
const authSlice = createSlice({
    name:'auth',
    initialState:{user:null,accessToken:null,status:'checking'},
    reducers:{
        setSession(state,action) { state.user=action.payload.user; state.accessToken=action.payload.accessToken; state.status='authenticated'; },
        clearSession(state) { state.user=null; state.accessToken=null; state.status='anonymous'; }
    }
});
export const {setSession,clearSession}=authSlice.actions;
export default authSlice.reducer;
