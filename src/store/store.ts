import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './tasksSlice';
import aiReducer from './aiSlice';

export const store = configureStore({
    reducer: {
        tasks: tasksReducer,
        ai: aiReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
