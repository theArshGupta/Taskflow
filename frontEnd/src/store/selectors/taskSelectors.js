import { createSelector, createEntityAdapter } from '@reduxjs/toolkit';
import { tasksApi } from '../api/tasksApi.js';
import { getStats, selectTasks } from '../../utils/tasks.js';
const empty = [];
const selectQuery = tasksApi.endpoints.getTasks.select();
export const selectAllTasks = state => selectQuery(state).data || empty;
const selectFilters = state => state.ui.filters;
const selectToday = (state, today) => today;
export const selectBoardTasks = createSelector([selectAllTasks,state=>state.ui.boardId],(tasks,boardId)=>boardId?tasks.filter(task=>task.board===boardId):tasks);
export const selectStats = createSelector([selectBoardTasks, selectToday], getStats);
export const selectVisibleTasks = createSelector([selectBoardTasks, selectFilters, selectToday], selectTasks);
// Optional normalized, derived lookup; the RTK Query cache remains the single source of truth.
const adapter = createEntityAdapter();
const selectNormalizedTasks = createSelector([selectAllTasks], tasks => adapter.setAll(adapter.getInitialState(), tasks));
const entitySelectors = adapter.getSelectors(selectNormalizedTasks);
export const selectTaskById = entitySelectors.selectById;
