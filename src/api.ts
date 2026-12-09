import type { ChatMessage, DailyPlan, Task, TaskPriority, TaskRequest, TaskStatus } from './types';


const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');
const API_KEY = import.meta.env.VITE_API_KEY || 'dev-secret-key-123';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'X-API-KEY': API_KEY,
            ...(options.headers || {}),
        },
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || `HTTP ${res.status}`);
    }

    if (res.status === 204) {
        return undefined as T;
    }

    return res.json();
}

export const api = {
    // Phase 1: MySQL Task CRUD
    getTasks: (status?: TaskStatus, priority?: TaskPriority) => {
        const params = new URLSearchParams();
        if (status) params.append('status', status);
        if (priority) params.append('priority', priority);
        const query = params.toString() ? `?${params.toString()}` : '';
        return request<Task[]>(`/api/tasks${query}`);
    },
    getOverdueTasks: () => request<Task[]>('/api/tasks/overdue'),
    createTask: (data: TaskRequest) =>
        request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) }),
    updateTaskStatus: (id: number, status: TaskStatus) =>
        request<Task>(`/api/tasks/${id}/status?status=${status}`, { method: 'PATCH' }),
    deleteTask: (id: number) =>
        request<void>(`/api/tasks/${id}`, { method: 'DELETE' }),

    // Phase 2: Groq Agent, Gemini RAG, MySQL Session History & Daily Plan
    chat: (message: string, conversationId: string) =>
        request<{ conversationId: string; reply: string }>('/api/ai/chat', {
            method: 'POST',
            body: JSON.stringify({ message, conversationId }),
        }),
    getChatHistory: (conversationId: string) =>
        request<ChatMessage[]>(`/api/ai/sessions/${encodeURIComponent(conversationId)}/history`),
    ingestNote: (title: string, content: string) =>
        request<{ status: string }>('/api/ai/notes', {
            method: 'POST',
            body: JSON.stringify({ title, content }),
        }),
    getDailyPlan: () => request<DailyPlan>('/api/ai/plan'),
};
