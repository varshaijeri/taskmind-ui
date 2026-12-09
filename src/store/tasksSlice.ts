import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../api';
import type { Task, TaskRequest, TaskStatus } from '../types';

interface TasksState {
    items: Task[];
    statusFilter: TaskStatus | 'ALL';
    loading: boolean;
    creating: boolean;
    error: string | null;
}

const initialState: TasksState = {
    items: [],
    statusFilter: 'ALL',
    loading: false,
    creating: false,
    error: null,
};

export const fetchTasks = createAsyncThunk(
    'tasks/fetchTasks',
    async (status?: TaskStatus | 'ALL') => {
        const filter = status && status !== 'ALL' ? status : undefined;
        return await api.getTasks(filter);
    }
);

export const createTask = createAsyncThunk(
    'tasks/createTask',
    async (data: TaskRequest, { dispatch, getState }) => {
        await api.createTask(data);
        const state = getState() as { tasks: TasksState };
        dispatch(fetchTasks(state.tasks.statusFilter));
    }
);

export const cycleTaskStatus = createAsyncThunk(
    'tasks/cycleTaskStatus',
    async (task: Task, { dispatch, getState }) => {
        const nextStatus: Record<TaskStatus, TaskStatus> = {
            TODO: 'IN_PROGRESS',
            IN_PROGRESS: 'DONE',
            DONE: 'TODO',
        };
        await api.updateTaskStatus(task.id, nextStatus[task.status]);
        const state = getState() as { tasks: TasksState };
        dispatch(fetchTasks(state.tasks.statusFilter));
    }
);

export const deleteTask = createAsyncThunk(
    'tasks/deleteTask',
    async (id: number, { dispatch, getState }) => {
        await api.deleteTask(id);
        const state = getState() as { tasks: TasksState };
        dispatch(fetchTasks(state.tasks.statusFilter));
    }
);

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        setStatusFilter(state, action: PayloadAction<TaskStatus | 'ALL'>) {
            state.statusFilter = action.payload;
        },
        clearTaskError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
                state.error = null;
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to load tasks';
            })
            .addCase(createTask.pending, (state) => {
                state.creating = true;
            })
            .addCase(createTask.fulfilled, (state) => {
                state.creating = false;
            })
            .addCase(createTask.rejected, (state, action) => {
                state.creating = false;
                state.error = action.error.message || 'Failed to create task';
            });
    },
});

export const { setStatusFilter, clearTaskError } = tasksSlice.actions;
export default tasksSlice.reducer;
