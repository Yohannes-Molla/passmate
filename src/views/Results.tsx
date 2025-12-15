import { useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import type { ExamSession, FlatQuestion } from '../types';
import {
    CheckCircle2,
    XCircle,
    Clock,
    RotateCcw,
    LayoutDashboard,
    Trophy,
    Target,
    AlertCircle
} from 'lucide-react';
import { studentService } from '../services/studentService';
import { progressService } from '../services/progressService';

const Results = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state as { session: ExamSession; questions: FlatQuestion[] } | null;

    if (!state) {
        return <Navigate to="/dashboard" replace />;
    }

    const { session, questions } = state;
    const percentage = Math.round((session.score / session.totalQuestions) * 100);
    const timeTaken = Math.round((session.endTime! - session.startTime) / 1000); // seconds

    const isPassed = percentage >= 50;

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}m ${s}s`;
    };

    const getScoreColor = (p: number) => {
        if (p >= 80) return 'text-green-600 dark:text-green-400';
        if (p >= 50) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
    };

    const getScoreBg = (p: number) => {
        if (p >= 80) return 'bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-900/30';
        if (p >= 50) return 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-900/30';
        return 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-900/30';
    };

    useEffect(() => {
        const updateProgress = async () => {
            const user = studentService.getCurrentUser();
            if (!user) return;

            // 1. Identify mastered questions (correct answers)
            const newMasteredIds = questions
                .filter(q => session.answers[q.id] === q.correctAnswerId)
                .map(q => q.id);

            const currentMastered = user.progress?.masteredQuestionIds || [];

            // Combine and deduplicate
            const updatedMastered = Array.from(new Set([...currentMastered, ...newMasteredIds]));

            // 2. Calculate Streak and Session Stats using progressService helper
            // We pass the current user progress (or empty default) and get back the updated progress object
            // This handles streak logic + adding the session to history
            const baseProgress = user.progress || progressService.getInitialStats();

            // Note: mastery update logic is separate from general session stats in our thinking,
            // but we need to merge them.
            // Let's first get updated stats (streak, history, counts)
            const updatedStats = progressService.saveSession(session, questions, baseProgress);

            // Now merge in the mastery list
            updatedStats.masteredQuestionIds = updatedMastered;

            try {
                await studentService.updateProgress(user.id, updatedStats);
            } catch (error) {
                console.error('Failed to update progress:', error);
            }
        };

        if (session.completed) {
            updateProgress();
        }
    }, [session, questions]);

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            {/* Header / Score Card */}
            <div className="text-center space-y-6">
                <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 mb-2">
                    {session.type === 'practice' ? (
                        <Target className="text-primary-600 dark:text-primary-400 mr-2" size={24} />
                    ) : (
                        <Trophy className="text-yellow-500 mr-2" size={24} />
                    )}
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-lg">
                        {session.type === 'practice' ? 'Practice Complete' : 'Exam Results'}
                    </span>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 relative overflow-hidden">
                    <div className="relative z-10 flex flex-col items-center">
                        <div className={`w-40 h-40 rounded-full flex items-center justify-center border-8 mb-6 ${isPassed ? 'border-green-100 dark:border-green-900/20' : 'border-red-100 dark:border-red-900/20'
                            }`}>
                            <div className="text-center">
                                <span className={`block text-5xl font-extrabold ${getScoreColor(percentage)}`}>
                                    {percentage}%
                                </span>
                                <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider mt-1">Score</span>
                            </div>
                        </div>

                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                            {isPassed ? 'Great Job!' : 'Keep Practicing'}
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto">
                            You answered <strong className="text-slate-900 dark:text-white">{session.score}</strong> out of <strong className="text-slate-900 dark:text-white">{session.totalQuestions}</strong> questions correctly.
                        </p>

                        <div className="flex flex-wrap gap-4 justify-center">
                            <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-cream-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                                <Clock className="text-slate-400" size={20} />
                                <div className="text-left">
                                    <div className="text-xs text-slate-500 font-semibold uppercase">Time Taken</div>
                                    <div className="font-mono font-bold text-slate-700 dark:text-slate-300">{formatTime(timeTaken)}</div>
                                </div>
                            </div>
                            <div className={`flex items-center gap-3 px-5 py-3 rounded-xl border ${getScoreBg(percentage)}`}>
                                {isPassed ? <CheckCircle2 className="text-green-600 dark:text-green-400" size={20} /> : <AlertCircle className="text-red-600 dark:text-red-400" size={20} />}
                                <div className="text-left">
                                    <div className={`text-xs font-semibold uppercase ${isPassed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>Outcome</div>
                                    <div className={`font-bold ${isPassed ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                                        {isPassed ? 'Passed' : 'Failed'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Review Section */}
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 px-1">Detailed Review</h2>

                <div className="space-y-4">
                    {questions.map((q, index) => {
                        const userAnswerId = session.answers[q.id];
                        const isCorrect = userAnswerId === q.correctAnswerId;
                        const isSkipped = !userAnswerId;

                        return (
                            <div
                                key={q.id}
                                className={`
                                    bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border-l-4 transition-all hover:shadow-md
                                    ${isCorrect
                                        ? 'border-l-green-500 border-y border-r border-slate-100 dark:border-slate-700 dark:border-l-green-500'
                                        : 'border-l-red-500 border-y border-r border-slate-100 dark:border-slate-700 dark:border-l-red-500'
                                    }
                                `}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="block text-sm font-bold text-slate-400 mb-2">QUESTION {index + 1}</span>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${q.difficulty === 'easy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                                                q.difficulty === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' :
                                                    'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'
                                                }`}>
                                                {q.difficulty}
                                            </span>
                                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider border border-slate-200 dark:border-slate-600">
                                                {q.categoryName}
                                            </span>
                                        </div>
                                    </div>
                                    {isCorrect ? (
                                        <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full text-xs font-bold border border-green-100 dark:border-green-900/30">
                                            <CheckCircle2 size={14} />
                                            <span>Correct</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full text-xs font-bold border border-red-100 dark:border-red-900/30">
                                            <XCircle size={14} />
                                            <span>{isSkipped ? 'Skipped' : 'Incorrect'}</span>
                                        </div>
                                    )}
                                </div>

                                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-6 leading-relaxed">
                                    {q.text}
                                </h3>

                                <div className="space-y-2 mb-6">
                                    {q.options.map((opt) => {
                                        const isSelected = userAnswerId === opt.id;
                                        const isCorrectOption = opt.id === q.correctAnswerId;

                                        let optionClass = "bg-cream-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400";
                                        let icon = null;

                                        if (isCorrectOption) {
                                            optionClass = "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-300 font-medium";
                                            icon = <CheckCircle2 size={18} className="text-green-600 dark:text-green-400" />;
                                        } else if (isSelected && !isCorrectOption) {
                                            optionClass = "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-300 font-medium";
                                            icon = <XCircle size={18} className="text-red-600 dark:text-red-400" />;
                                        }

                                        if (isSelected && isCorrectOption) {
                                            optionClass = "bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-800 text-green-800 dark:text-green-200 font-bold";
                                        }

                                        return (
                                            <div
                                                key={opt.id}
                                                className={`flex items-center justify-between p-3 rounded-xl border text-sm ${optionClass}`}
                                            >
                                                <span>{opt.text}</span>
                                                {icon}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="bg-cream-50 dark:bg-slate-900/30 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle className="text-primary-500 mt-0.5 flex-shrink-0" size={18} />
                                        <div>
                                            <span className="block text-xs font-bold text-primary-600 dark:text-primary-400 uppercase mb-1">Explanation</span>
                                            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                                                {q.explanation}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Sticky Bottom Actions */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 p-4 z-20">
                <div className="max-w-4xl mx-auto flex justify-between gap-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold hover:bg-cream-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </button>
                    <button
                        onClick={() => navigate(session.type === 'practice' ? '/practice-setup' : '/exam-setup')}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold shadow-lg shadow-primary-500/25 transition-all"
                    >
                        <RotateCcw size={20} />
                        Try Again
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Results;
