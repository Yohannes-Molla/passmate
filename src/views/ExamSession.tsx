import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { studentService } from '../services/studentService';
import type { FlatQuestion, ExamSession as ExamSessionType } from '../types';
import {
    Clock,
    ArrowRight,
    ArrowLeft,
    Flag,
    CheckCircle2
} from 'lucide-react';

const ExamSession = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<FlatQuestion[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Exam State
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [flagged, setFlagged] = useState<Record<string, boolean>>({});

    // Timer: Countdown from 180 mins (10800s)
    const [timeLeft, setTimeLeft] = useState(10800);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        const init = async () => {
            await dataService.initialize();

            const user = studentService.getCurrentUser();
            if (!user) {
                navigate('/onboarding');
                return;
            }

            const q = dataService.getExamQuestions(100, user.departmentId, user.progress?.masteredQuestionIds || []);
            setQuestions(q);
            setLoading(false);

            timerRef.current = window.setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        finishExam();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        };
        init();

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
        // eslint-disable-next-line
    }, []);

    const handleAnswer = (answerId: string) => {
        const currentQ = questions[currentIndex];
        setAnswers(prev => ({
            ...prev,
            [currentQ.id]: answerId
        }));
    };

    const toggleFlag = () => {
        const currentQ = questions[currentIndex];
        setFlagged(prev => ({
            ...prev,
            [currentQ.id]: !prev[currentQ.id]
        }));
    };

    const finishExam = () => {
        if (timerRef.current) clearInterval(timerRef.current);

        // Calculate score
        let score = 0;
        questions.forEach(q => {
            if (answers[q.id] === q.correctAnswerId) {
                score++;
            }
        });

        const session: ExamSessionType = {
            id: crypto.randomUUID(),
            startTime: Date.now() - ((3600 - timeLeft) * 1000),
            endTime: Date.now(),
            totalQuestions: questions.length,
            score: score,
            answers: answers,
            type: 'exam',
            completed: true
        };

        // Note: Actual persistence happens in Results.tsx
        navigate('/results', { state: { session, questions } });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    if (questions.length === 0) return <div>No exam questions available for your department.</div>;

    const currentQuestion = questions[currentIndex];

    // Timer formatting
    // Timer formatting
    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const isLoTime = timeLeft < 300; // Less than 5 mins


    return (
        <div className="lg:h-[calc(100vh-8.5rem)] w-full grid grid-cols-1 lg:grid-cols-[1fr_24rem] gap-6">

            {/* Main Content Column */}
            <div className="flex flex-col gap-4 h-full min-h-0">

                {/* Header */}
                <div className="flex-none bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center z-20">
                    <div className="flex items-center gap-3">
                        <span className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border border-red-100 dark:border-red-900/30">
                            Exam Mode
                        </span>
                        <span className="text-sm text-slate-500 font-medium">
                            {Object.keys(answers).length} of {questions.length} Answered
                        </span>
                    </div>

                    <div className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono font-bold
                        ${isLoTime ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}
                    `}>
                        <Clock size={16} />
                        {formatTime(timeLeft)}
                    </div>
                </div>

                {/* Question Card (Scrollable) */}
                <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 lg:overflow-hidden flex flex-col min-h-0">
                    <div className="p-6 md:p-8 flex-1 lg:overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-start mb-6">
                            <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                                Question {currentIndex + 1}
                            </span>
                            <button
                                onClick={toggleFlag}
                                className={`p-2 rounded-full transition-colors ${flagged[currentQuestion.id] ? 'bg-yellow-100 text-yellow-600' : 'text-slate-300 hover:bg-cream-50 dark:hover:bg-slate-700'}`}
                                title="Flag for review"
                            >
                                <Flag size={20} fill={flagged[currentQuestion.id] ? "currentColor" : "none"} />
                            </button>
                        </div>

                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 leading-relaxed mb-8">
                            {currentQuestion.text}
                        </h2>

                        <div className="space-y-3">
                            {currentQuestion.options.map(ans => {
                                const isSelected = answers[currentQuestion.id] === ans.id;

                                return (
                                    <div
                                        key={ans.id}
                                        onClick={() => handleAnswer(ans.id)}
                                        className={`
                                            relative flex items-center p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer group
                                            ${isSelected
                                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500 shadow-sm z-10'
                                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-primary-200 dark:hover:border-primary-800 hover:bg-cream-50 dark:hover:bg-slate-750'
                                            }
                                        `}
                                    >
                                        <div className={`
                                            flex-shrink-0 w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center transition-colors
                                            ${isSelected ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300 dark:border-slate-600'}
                                        `}>
                                            {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                                        </div>
                                        <span className={`text-base font-medium ${isSelected ? 'text-primary-900 dark:text-primary-100' : 'text-slate-700 dark:text-slate-200'}`}>
                                            {ans.text}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Actions (Fixed Footer) */}
                <div className="flex-none flex justify-between items-center py-2">
                    <button
                        onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                        disabled={currentIndex === 0}
                        className={`
                            flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200
                            ${currentIndex === 0
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm hover:bg-cream-50 dark:hover:bg-slate-700'}
                        `}
                    >
                        <ArrowLeft size={18} />
                        <span>Previous</span>
                    </button>

                    {currentIndex < questions.length - 1 ? (
                        <button
                            onClick={() => setCurrentIndex(prev => prev + 1)}
                            className="flex items-center gap-2 px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 active:scale-95"
                        >
                            <span>Next Question</span>
                            <ArrowRight size={18} />
                        </button>
                    ) : (
                        <button
                            onClick={finishExam}
                            className="flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 active:scale-95"
                        >
                            <span>Submit Exam</span>
                            <CheckCircle2 size={18} />
                        </button>
                    )}
                </div>
            </div>

            {/* Sidebar Navigation for Questions */}
            <div className="flex flex-col h-full min-h-0">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 lg:overflow-hidden flex flex-col h-full">
                    <div className="flex-none p-4 border-b border-slate-100 dark:border-slate-700 bg-cream-50/50 dark:bg-slate-800/50">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-bold text-slate-800 dark:text-slate-200">Question Navigator</h3>
                            <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 px-2 py-1 rounded-md">{questions.length} Items</span>
                        </div>
                        <div className="flex gap-4 text-xs font-medium text-slate-500">
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-primary-500"></div> Answered</div>
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-yellow-400"></div> Flagged</div>
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-600"></div> Unseen</div>
                        </div>
                    </div>

                    <div className="flex-1 lg:overflow-y-auto p-4 custom-scrollbar">
                        <div className="grid grid-cols-7 gap-2">
                            {questions.map((q, idx) => {
                                const isAnswered = !!answers[q.id];
                                const isFlagged = !!flagged[q.id];
                                const isCurrent = idx === currentIndex;

                                let bgClass = "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 border-transparent";
                                if (isCurrent) bgClass = "ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-slate-800 z-10";
                                if (isFlagged) bgClass = "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-500 border-yellow-300 dark:border-yellow-700";
                                else if (isAnswered) bgClass = "bg-primary-500 text-white shadow-sm";

                                return (
                                    <button
                                        key={q.id}
                                        onClick={() => setCurrentIndex(idx)}
                                        className={`
                                            h-9 w-full rounded-lg text-xs font-bold transition-all duration-150 border
                                            flex items-center justify-center relative
                                            ${bgClass}
                                            ${isCurrent ? 'scale-105' : 'hover:scale-105'}
                                        `}
                                    >
                                        {idx + 1}
                                        {isFlagged && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full border-2 border-white dark:border-slate-800"></div>}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <div className="flex-none p-4 border-t border-slate-100 dark:border-slate-700">
                        <button
                            onClick={finishExam}
                            className="w-full py-3 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-slate-900/10"
                        >
                            Finish & Submit
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamSession;

