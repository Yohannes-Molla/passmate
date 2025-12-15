import { useNavigate } from 'react-router-dom';
import { Play, GraduationCap, CheckCircle2 } from 'lucide-react';

const ExamSetup = () => {
    const navigate = useNavigate();

    const startExam = () => {
        navigate('/exam', { state: { mode: 'exam', count: 100 } });
    };

    return (
        <div className="max-w-2xl mx-auto pt-10">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-600 dark:text-red-400">
                            <GraduationCap size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Exam Simulator</h1>
                            <p className="text-slate-500 dark:text-slate-400">Test your knowledge under exam conditions</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="bg-cream-50 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-100 dark:border-slate-700">
                            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Exam Rules</h3>
                            <ul className="space-y-3">
                                {[
                                    "100 Questions, Mixed Difficulty",
                                    "3 Hours Time Limit",
                                    "No immediate feedback (review at end)",
                                    "Answers locked after submission"
                                ].map((rule, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                                        <CheckCircle2 size={18} className="text-primary-500 mt-0.5 flex-shrink-0" />
                                        <span>{rule}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            onClick={startExam}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 transition-all active:scale-[0.98]"
                        >
                            <Play size={20} fill="currentColor" />
                            Start Exam
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamSetup;
