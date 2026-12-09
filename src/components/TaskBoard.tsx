import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { createTask, cycleTaskStatus, deleteTask, fetchTasks, setStatusFilter } from '../store/tasksSlice';
import type { Task, TaskPriority } from '../types';

const PRIORITY_BADGE: Record<TaskPriority, string> = {
    HIGH: 'bg-rose-100 text-rose-700 border-rose-200',
    MEDIUM: 'bg-amber-100 text-amber-700 border-amber-200',
    LOW: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function TaskBoard() {
    const dispatch = useAppDispatch();
    const { items: tasks, statusFilter, loading, creating } = useAppSelector((state) => state.tasks);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
    const [dueDate, setDueDate] = useState('');

    useEffect(() => {
        dispatch(fetchTasks(statusFilter));
    }, [dispatch, statusFilter]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        dispatch(
            createTask({
                title: title.trim(),
                description: description.trim() || undefined,
                priority,
                dueDate: dueDate || null,
            })
        );
        setTitle('');
        setDescription('');
        setDueDate('');
    };

    const isOverdue = (task: Task) =>
        Boolean(task.dueDate && task.status !== 'DONE' && new Date(task.dueDate) < new Date(new Date().toDateString()));

    return (
        <section className="lg:col-span-7 flex flex-col gap-5">
            <form onSubmit={handleCreate} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                    <input
                        type="text"
                        placeholder="Add a new task..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as TaskPriority)}
                        className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                        <option value="LOW">Low Priority</option>
                        <option value="MEDIUM">Medium Priority</option>
                        <option value="HIGH">High Priority</option>
                    </select>
                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={creating || !title.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                        {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        Add
          </button>
                </div>
                <input
                    type="text"
                    placeholder="Optional description or context..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </form>

            <div className="flex items-center justify-between">
                <div className="flex gap-1.5 bg-slate-200/70 p-1 rounded-xl">
                    {(['ALL', 'TODO', 'IN_PROGRESS', 'DONE'] as const).map((st) => (
                        <button
                            key={st}
                            onClick={() => dispatch(setStatusFilter(st))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            {st.replace('_', ' ')}
                        </button>
                    ))}
                </div>
                <button
                    onClick={() => dispatch(fetchTasks(statusFilter))}
                    className="text-slate-500 hover:text-slate-800 p-2 rounded-lg hover:bg-slate-200/60 cursor-pointer"
                    title="Refresh tasks"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="space-y-2.5">
                {tasks.length === 0 && !loading ? (
                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-slate-400 text-sm">
                        No tasks found. Create one above or ask TaskMind AI on the right!
          </div>
                ) : (
                        tasks.map((task) => (
                            <div
                                key={task.id}
                                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between gap-3 hover:border-indigo-200 transition"
                            >
                                <button
                                    onClick={() => dispatch(cycleTaskStatus(task))}
                                    className="mt-0.5 text-slate-400 hover:text-indigo-600 cursor-pointer"
                                    title="Click to cycle status"
                                >
                                    {task.status === 'DONE' ? (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                    ) : task.status === 'IN_PROGRESS' ? (
                                        <Clock className="w-5 h-5 text-amber-500" />
                                    ) : (
                                                <Circle className="w-5 h-5" />
                                            )}
                                </button>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-xs font-mono text-slate-400">#{task.id}</span>
                                        <h3 className={`font-semibold text-sm ${task.status === 'DONE' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                            {task.title}
                                        </h3>
                                        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${PRIORITY_BADGE[task.priority]}`}>
                                            {task.priority}
                                        </span>
                                        {isOverdue(task) && (
                                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-medium">
                                                OVERDUE
                    </span>
                                        )}
                                    </div>
                                    {task.description && <p className="text-xs text-slate-500 mt-1">{task.description}</p>}
                                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-400">
                                        <span>Status: {task.status.replace('_', ' ')}</span>
                                        {task.dueDate && (
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" /> Due {task.dueDate}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => dispatch(deleteTask(task.id))}
                                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                                    title="Delete task"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))
                    )}
            </div>
        </section>
    );
}
