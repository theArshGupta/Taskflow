import {tasksApi} from './tasksApi.js';
export const boardApi=tasksApi.injectEndpoints({endpoints:builder=>({
    getBoards:builder.query({query:()=>({url:'boards'}),providesTags:['Boards']}),
    createBoard:builder.mutation({query:name=>({url:'boards',method:'POST',body:{name}}),invalidatesTags:(r,e)=>e?[]:['Boards','Tasks']}),
    addMember:builder.mutation({query:({id,userId})=>({url:'boards/'+encodeURIComponent(id)+'/members',method:'POST',body:{userId}}),invalidatesTags:(r,e)=>e?[]:['Boards']}),
    getBoardStats:builder.query({query:id=>({url:'boards/'+encodeURIComponent(id)+'/stats'}),providesTags:['Stats']})
})});
export const {useGetBoardsQuery,useCreateBoardMutation,useAddMemberMutation,useGetBoardStatsQuery}=boardApi;
