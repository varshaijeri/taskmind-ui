export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Task {
    id: number;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: string;
    createdAt: string;
    updatedAt: string;
}

export interface TaskRequest {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
}

export interface ChatMessage {
    role: 'USER' | 'ASSISTANT' | string;
    content: string;
    timestamp?: string;
}

export interface DailyPlan {
    focusSummary: string;
    topPriorities: string[];
    overdueWarnings: string[];
    suggestedNewTasksFromNotes: string[];
}
