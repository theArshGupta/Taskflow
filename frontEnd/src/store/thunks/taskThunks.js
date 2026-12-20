import { createAsyncThunk } from '@reduxjs/toolkit';
import { tasksApi } from '../api/tasksApi.js';
import { offsetDate } from '../../utils/tasks.js';
export const importStarterTasks = createAsyncThunk('tasks/importStarterTasks', async (boardId, {dispatch, getState, signal, rejectWithValue}) => {
    let count = 0;
    if(!boardId) return rejectWithValue("Select a board before importing.");
    const owner=getState().auth.user;
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=10', {signal});
        if (!response.ok) throw new Error('Import request failed.');
        const rows = await response.json();
        const cached = tasksApi.endpoints.getTasks.select()(getState()).data || [];
        for (const row of rows) {
            if (!getState().auth.user || getState().auth.user.id!==owner.id) throw new Error('Session changed.');
            if (signal.aborted) throw new Error('Import cancelled.');
            const task = {board:boardId, title:row.title, description:'Imported from JSONPlaceholder', priority:'medium', dueDate:offsetDate(2), completed:row.completed};
            if (cached.some(item => item.board === boardId && item.title === task.title && item.description === task.description)) continue;
            const request = dispatch(tasksApi.endpoints.addTask.initiate(task));
            try { await request.unwrap(); count++; }
            finally { request.reset(); }
        }
        return count;
    } catch (error) { return rejectWithValue('Imported ' + count + ' tasks. ' + (error.error || error.message || 'Import failed.')); }
});
