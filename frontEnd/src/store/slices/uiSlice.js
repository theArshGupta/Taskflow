import {clearSession} from './authSlice.js';
import { createSlice } from '@reduxjs/toolkit';
import { tasksApi } from '../api/tasksApi.js';
import { importStarterTasks } from '../thunks/taskThunks.js';
import { readTheme } from '../../services/storage.js';
export const defaultFilters = {q:'', status:'all', priority:'all', sort:'due', page:1};
const uiSlice = createSlice({
    name: 'ui',
    initialState: {theme:readTheme(), filters:{...defaultFilters}, message:'', pending:0, polling:true, boardId:''},
    reducers: {
        toggleTheme(state) { state.theme = state.theme === 'light' ? 'dark' : 'light'; },
        setFilter(state, action) {
            const {key, value} = action.payload;
            state.filters[key] = value;
            if (key !== 'page') state.filters.page = 1;
        },
        replaceFilters(state, action) { state.filters = {...defaultFilters, ...action.payload}; },
        clearFilters(state) { state.filters = {...defaultFilters}; },
        setMessage(state, action) { state.message = action.payload; },
        setBoard(state,action) {state.boardId=action.payload;state.filters.page=1;},
        setPolling(state, action) { state.polling = action.payload; }
    },
    extraReducers: builder => {
        builder.addCase(clearSession,state=>{state.boardId='';state.message='';state.pending=0;state.filters={...defaultFilters};});
        builder.addCase(importStarterTasks.pending, state => { state.pending++; state.message = 'Importing starter tasks…'; });
        builder.addCase(importStarterTasks.fulfilled, (state, action) => { state.pending=Math.max(0,state.pending-1); state.message = 'Imported ' + action.payload + ' new tasks.'; });
        builder.addCase(importStarterTasks.rejected, (state, action) => { state.pending=Math.max(0,state.pending-1); state.message = action.payload || 'Import failed.'; });
        const writes = [tasksApi.endpoints.addTask, tasksApi.endpoints.updateTask, tasksApi.endpoints.deleteTask, tasksApi.endpoints.attachFile,tasksApi.endpoints.addComment,tasksApi.endpoints.moveTask];
        // Match mutation actions from every task screen.
        builder.addMatcher(action => writes.some(endpoint => endpoint.matchPending(action)), state => { state.pending++; });
        builder.addMatcher(action => writes.some(endpoint => endpoint.matchFulfilled(action) || endpoint.matchRejected(action)), state => { state.pending = Math.max(0, state.pending - 1); });
    }
});
export const {toggleTheme,setFilter,replaceFilters,clearFilters,setMessage,setPolling,setBoard} = uiSlice.actions;
export default uiSlice.reducer;
