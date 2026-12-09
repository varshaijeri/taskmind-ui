import { Bot } from 'lucide-react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { clearTaskError } from './store/tasksSlice';
import { clearAiError } from './store/aiSlice';
import { TaskBoard } from './components/TaskBoard';
import { AiAssistant } from './components/AiAssistant';

export default function App() {
  const dispatch = useAppDispatch();
  const taskError = useAppSelector((state) => state.tasks.error);
  const aiError = useAppSelector((state) => state.ai.error);
  const error = taskError || aiError;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-xl">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">TaskMind AI</h1>
            <p className="text-xs text-slate-500">
              React + Redux Toolkit • Spring AI • Groq • Gemini RAG • MySQL • MCP
            </p>
          </div>
        </div>
        <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-medium">
          Connected to Railway
        </span>
      </header>

      {error && (
        <div className="bg-rose-50 border-b border-rose-200 text-rose-700 px-6 py-2.5 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button
            onClick={() => {
              dispatch(clearTaskError());
              dispatch(clearAiError());
            }}
            className="font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <TaskBoard />
        <AiAssistant />
      </main>
    </div>
  );
}
