import { useDispatch, useSelector } from 'react-redux';
import { useGetTasksQuery, useAddTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } from '../store/api/tasksApi.js';
import { setMessage } from '../store/slices/uiSlice.js';
import { importStarterTasks } from '../store/thunks/taskThunks.js';
import { simulateFailure } from '../services/api.js';
export default function useTasks() {
    const dispatch = useDispatch();
    const polling = useSelector(state => state.ui.polling);
    const query = useGetTasksQuery(undefined, {pollingInterval: polling ? 30000 : 0});
    const pending = useSelector(state => state.ui.pending > 0);
    const saving = pending || query.isFetching;
    const [addTask] = useAddTaskMutation();
    const [updateTask] = useUpdateTaskMutation();
    const [deleteTask] = useDeleteTaskMutation();
    async function save(request, successMessage) {
        try { await request.unwrap(); dispatch(setMessage(successMessage)); return true; }
        catch (error) { dispatch(setMessage(error.error || error.message || 'Could not save your changes.')); return false; }
    }
    function create(values) {
        return save(addTask(values), 'Task created.');
    }
    function edit(id, values) { return save(updateTask({id,...values}), 'Task updated.'); }
    function toggle(task) { return edit(task.id, {completed:!task.completed}); }
    function remove(id) { return save(deleteTask(id), 'Task deleted.'); }
    function fail() { simulateFailure(); dispatch(setMessage('Next save will fail. Try completing a task.')); }
    return {loading:query.isLoading, error:query.error, fetching:query.isFetching, retry:query.refetch, saving, create, edit, toggle, remove, fail, importTasks:boardId => dispatch(importStarterTasks(boardId))};
}
