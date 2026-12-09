import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../api';
import type { ChatMessage, DailyPlan, TaskStatus } from '../types';
import { fetchTasks } from './tasksSlice';

const getInitialSessionId = () => {
    const saved = localStorage.getItem('taskmind_session_id');
    if (saved) return saved;
    const fresh = `web-session-${Date.now()}`;
    localStorage.setItem('taskmind_session_id', fresh);
    return fresh;
};

interface AiState {
    sessionId: string;
    messages: ChatMessage[];
    sendingChat: boolean;
    ingesting: boolean;
    ingestStatus: string | null;
    plan: DailyPlan | null;
    loadingPlan: boolean;
    error: string | null;
}

const initialState: AiState = {
    sessionId: getInitialSessionId(),
    messages: [],
    sendingChat: false,
    ingesting: false,
    ingestStatus: null,
    plan: null,
    loadingPlan: false,
    error: null,
};

export const fetchChatHistory = createAsyncThunk(
    'ai/fetchChatHistory',
    async (sessionId: string) => {
        const history = await api.getChatHistory(sessionId);
        return history.filter((m) => m.content && m.content.trim().length > 0);
    }
);

export const sendChatMessage = createAsyncThunk(
    'ai/sendChatMessage',
    async (message: string, { dispatch, getState }) => {
        const state = getState() as {
            ai: AiState;
            tasks: { statusFilter: TaskStatus | 'ALL' };
        };
        const res = await api.chat(message, state.ai.sessionId);
        // Automatically refresh the MySQL Task Board after the AI agent runs tools
        dispatch(fetchTasks(state.tasks.statusFilter));
        return res.reply;
    }
);

export const ingestRagNote = createAsyncThunk(
    'ai/ingestRagNote',
    async ({ title, content }: { title: string; content: string }) => {
        const res = await api.ingestNote(title, content);
        return res.status;
    }
);

export const generateDailyPlan = createAsyncThunk(
    'ai/generateDailyPlan',
    async () => {
        return await api.getDailyPlan();
    }
);

const aiSlice = createSlice({
    name: 'ai',
    initialState,
    reducers: {
        startNewSession(state) {
            const fresh = `web-session-${Date.now()}`;
            localStorage.setItem('taskmind_session_id', fresh);
            state.sessionId = fresh;
            state.messages = [];
        },
        clearAiError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchChatHistory.fulfilled, (state, action) => {
                state.messages = action.payload;
            })
            .addCase(sendChatMessage.pending, (state, action) => {
                state.sendingChat = true;
                state.messages.push({ role: 'USER', content: action.meta.arg });
            })
            .addCase(sendChatMessage.fulfilled, (state, action) => {
                state.sendingChat = false;
                state.messages.push({ role: 'ASSISTANT', content: action.payload });
            })
            .addCase(sendChatMessage.rejected, (state, action) => {
                state.sendingChat = false;
                state.messages.push({
                    role: 'ASSISTANT',
                    content: `Error: ${action.error.message || 'Agent call failed'}`,
                });
            })
            .addCase(ingestRagNote.pending, (state) => {
                state.ingesting = true;
                state.ingestStatus = null;
            })
            .addCase(ingestRagNote.fulfilled, (state, action) => {
                state.ingesting = false;
                state.ingestStatus = action.payload;
            })
            .addCase(ingestRagNote.rejected, (state, action) => {
                state.ingesting = false;
                state.error = action.error.message || 'Failed to ingest note';
            })
            .addCase(generateDailyPlan.pending, (state) => {
                state.loadingPlan = true;
            })
            .addCase(generateDailyPlan.fulfilled, (state, action) => {
                state.loadingPlan = false;
                state.plan = action.payload;
            })
            .addCase(generateDailyPlan.rejected, (state, action) => {
                state.loadingPlan = false;
                state.error = action.error.message || 'Failed to generate daily plan';
            });
    },
});

export const { startNewSession, clearAiError } = aiSlice.actions;
export default aiSlice.reducer;
