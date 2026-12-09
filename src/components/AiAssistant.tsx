import React, { useEffect, useState } from 'react';
import { Bot, FileText, Loader2, MessageSquarePlus, Send, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchChatHistory, ingestRagNote, sendChatMessage, startNewSession } from '../store/aiSlice';
import { DailyPlanView } from './DailyPlanView';

export function AiAssistant() {
    const dispatch = useAppDispatch();
    const { sessionId, messages, sendingChat, ingesting, ingestStatus } = useAppSelector((state) => state.ai);

    const [activeTab, setActiveTab] = useState<'chat' | 'notes' | 'plan'>('chat');
    const [chatInput, setChatInput] = useState('');
    const [noteTitle, setNoteTitle] = useState('');
    const [noteContent, setNoteContent] = useState('');

    useEffect(() => {
        dispatch(fetchChatHistory(sessionId));
    }, [dispatch, sessionId]);

    const handleSendChat = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || sendingChat) return;
        dispatch(sendChatMessage(chatInput.trim()));
        setChatInput('');
    };

    const handleIngestNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (!noteTitle.trim() || !noteContent.trim()) return;
        dispatch(ingestRagNote({ title: noteTitle.trim(), content: noteContent.trim() }));
        setNoteTitle('');
        setNoteContent('');
    };

    return (
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[calc(100vh-8.5rem)] min-h-[540px]">
            <div className="flex border-b border-slate-200 p-2 gap-1">
                <button
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        activeTab === 'chat' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                        }`}
                >
                    <Bot className="w-4 h-4" /> AI Agent
        </button>
                <button
                    onClick={() => setActiveTab('notes')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        activeTab === 'notes' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                        }`}
                >
                    <FileText className="w-4 h-4" /> RAG Notes
        </button>
                <button
                    onClick={() => setActiveTab('plan')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        activeTab === 'plan' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                        }`}
                >
                    <Sparkles className="w-4 h-4" /> Daily Plan
        </button>
            </div>

            {activeTab === 'chat' && (
                <>
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono truncate max-w-[220px]">Session: {sessionId}</span>
                        <button
                            onClick={() => dispatch(startNewSession())}
                            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 cursor-pointer"
                        >
                            <MessageSquarePlus className="w-3.5 h-3.5" /> New Chat
            </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {messages.length === 0 && (
                            <div className="text-center text-slate-400 text-xs mt-10 space-y-2 px-4">
                                <p className="font-medium text-slate-600">Ask TaskMind AI anything!</p>
                                <p>Try: <em>"Check my ingested notes and create any missing high-priority tasks."</em></p>
                            </div>
                        )}
                        {messages.map((m, idx) => (
                            <div key={idx} className={`flex ${m.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                                        m.role === 'USER' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'
                                        }`}
                                >
                                    {m.content}
                                </div>
                            </div>
                        ))}
                        {sendingChat && (
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <Loader2 className="w-4 h-4 animate-spin" /> Agent thinking & calling tools...
              </div>
                        )}
                    </div>

                    <form onSubmit={handleSendChat} className="p-3 border-t border-slate-200 flex gap-2">
                        <input
                            type="text"
                            placeholder="Tell the agent to create, update, or review tasks..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                            type="submit"
                            disabled={sendingChat || !chatInput.trim()}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2.5 rounded-xl cursor-pointer"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </>
            )}

            {activeTab === 'notes' && (
                <form onSubmit={handleIngestNote} className="p-4 flex-1 flex flex-col gap-3">
                    <p className="text-xs text-slate-500">
                        Ingest project checklists, SOPs, or meeting notes into your vector store.
          </p>
                    <input
                        type="text"
                        placeholder="Document title (e.g., Q4 Launch Checklist)"
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <textarea
                        placeholder="Paste Markdown or plain text notes here..."
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        className="flex-1 p-3.5 rounded-xl border border-slate-300 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {ingestStatus && (
                        <div className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 p-2.5 rounded-xl">
                            {ingestStatus}
                        </div>
                    )}
                    <button
                        type="submit"
                        disabled={ingesting || !noteTitle.trim() || !noteContent.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                        {ingesting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" /> Embedding into Vector Store...
              </>
                        ) : (
                                'Ingest & Embed Note'
                            )}
                    </button>
                </form>
            )}

            {activeTab === 'plan' && <DailyPlanView />}
        </section>
    );
}
