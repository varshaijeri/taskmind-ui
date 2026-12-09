import { AlertTriangle, Loader2, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { generateDailyPlan } from '../store/aiSlice';

export function DailyPlanView() {
    const dispatch = useAppDispatch();
    const { plan, loadingPlan } = useAppSelector((state) => state.ai);

    return (
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
            <button
                onClick={() => dispatch(generateDailyPlan())}
                disabled={loadingPlan}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
                {loadingPlan ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Generating Structured Plan...
          </>
                ) : (
                        <>
                            <Sparkles className="w-4 h-4" /> Generate Daily Plan
          </>
                    )}
            </button>

            {plan && (
                <div className="space-y-4 text-xs">
                    <div className="bg-indigo-50/70 border border-indigo-100 p-3.5 rounded-xl">
                        <h4 className="font-bold text-indigo-900 mb-1">Focus Summary</h4>
                        <p className="text-indigo-800 leading-relaxed">{plan.focusSummary}</p>
                    </div>

                    <div>
                        <h4 className="font-bold text-slate-700 mb-1.5">Top Priorities</h4>
                        <ul className="list-disc pl-4 space-y-1 text-slate-600">
                            {plan.topPriorities.map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </div>

                    {plan.overdueWarnings.length > 0 && (
                        <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl">
                            <h4 className="font-bold text-rose-800 mb-1 flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5" /> Overdue Warnings
              </h4>
                            <ul className="list-disc pl-4 space-y-1 text-rose-700">
                                {plan.overdueWarnings.map((item, i) => (
                                    <li key={i}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {plan.suggestedNewTasksFromNotes.length > 0 && (
                        <div>
                            <h4 className="font-bold text-slate-700 mb-1.5">Suggested Tasks From Your Notes</h4>
                            <ul className="list-disc pl-4 space-y-1 text-slate-600">
                                {plan.suggestedNewTasksFromNotes.map((item, i) => (
                                    <li key={i}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
