import { createApi } from '@reduxjs/toolkit/query/react';
import { taskBaseQuery } from '../../services/api.js';
// Successful writes invalidate the task list; failed writes keep the restored cache.
function invalidate(result, error) { return error ? [] : ['Tasks','Stats']; }
export const tasksApi = createApi({
    reducerPath: 'tasksApi',
    baseQuery: taskBaseQuery,
    tagTypes: ['Tasks','Boards','Stats'],
    refetchOnFocus: true,
    endpoints: builder => ({
        getTasks: builder.query({
            query: () => ({url:'tasks'}),
            providesTags: ['Tasks']
        }),
        addTask: builder.mutation({
            query: task => ({url:'tasks', method:'POST', body:task}),
            invalidatesTags: invalidate
        }),
        updateTask: builder.mutation({
            query: ({id, ...changes}) => ({url:'tasks/' + encodeURIComponent(id), method:'PATCH', body:changes}),
            invalidatesTags: invalidate,
            async onQueryStarted({id, ...changes}, {dispatch, queryFulfilled}) {
                // 1. Change the cached task immediately.
                const patch = dispatch(tasksApi.util.updateQueryData('getTasks', undefined, tasks => {
                    const task = tasks.find(item => item.id === id);
                    if (task) {
                        Object.assign(task, changes);
                        if (changes.status !== undefined) task.completed = changes.status === 'done';
                        else if (changes.completed !== undefined) task.status = changes.completed ? 'done' : 'todo';
                    }
                }));
                // 2. Wait for the API. 3. Undo if it failed.
                try { await queryFulfilled; }
                catch (error) { patch.undo(); }
            }
        }),
        deleteTask: builder.mutation({
            query: id => ({url:'tasks/' + encodeURIComponent(id), method:'DELETE'}),
            invalidatesTags: invalidate,
            async onQueryStarted(id, {dispatch, queryFulfilled}) {
                const patch = dispatch(tasksApi.util.updateQueryData('getTasks', undefined, tasks => {
                    const index = tasks.findIndex(task => task.id === id);
                    if (index !== -1) tasks.splice(index, 1);
                }));
                try { await queryFulfilled; }
                catch (error) { patch.undo(); }
            }
        }),
        attachFile: builder.mutation({
            query: ({id,file}) => {
                const body = new FormData();
                body.append('file',file);
                return {url:'tasks/' + encodeURIComponent(id) + '/attachments',method:'POST',body};
            },
            invalidatesTags: invalidate
        }),
        addComment: builder.mutation({
            query: ({id,text}) => ({url:'tasks/'+encodeURIComponent(id)+'/comments',method:'POST',body:{text}}),
            invalidatesTags: invalidate
        }),
        moveTask: builder.mutation({
            query: ({id,board}) => ({url:'tasks/'+encodeURIComponent(id)+'/move',method:'PATCH',body:{board}}),
            invalidatesTags: invalidate
        }),
        downloadAttachment: builder.mutation({
            async queryFn({id,attachmentId,name},api,extraOptions,baseQuery) {
                const result=await baseQuery({url:'tasks/'+encodeURIComponent(id)+'/attachments/'+encodeURIComponent(attachmentId),responseHandler:response=>response.ok?response.blob():response.json()});
                if(result.error) return {error:result.error};
                const url=URL.createObjectURL(result.data);
                const anchor=document.createElement('a');
                anchor.href=url;anchor.download=name;anchor.click();
                setTimeout(()=>URL.revokeObjectURL(url),1000);
                return {data:null};
            }
        })
    })
});
export const {useGetTasksQuery, useAddTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation, useAttachFileMutation, useAddCommentMutation, useMoveTaskMutation, useDownloadAttachmentMutation} = tasksApi;
