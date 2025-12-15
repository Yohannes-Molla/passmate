import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { studentService } from '../services/studentService';
import type { FlatQuestion, Difficulty, ExamSession as ExamSessionType } from '../types';
import ProgressBar from '../components/common/ProgressBar';
import {
    Clock,
    ArrowRight,
    CheckCircle,
    XCircle,
    AlertCircle,
    Check
} from 'lucide-react';

const PracticeSession = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<FlatQuestion[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [showFeedback, setShowFeedback] = useState(false);

    // Timer
    const [elapsedTime, setElapsedTime] = useState(0);
    const timerRef = useRef<number | null>(null);

    // Session State
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [score, setScore] = useState(0);

    const { difficulty, count, categoryId } = (location.state as { difficulty: Difficulty | 'mixed', count: number, categoryId?: string }) || { difficulty: 'mixed', count: 10, categoryId: 'mixed' };

    useEffect(() => {
        const init = async () => {
            await dataService.initialize();

            const user = studentService.getCurrentUser();
            if (!user) {
                navigate('/onboarding');
                return;
            }

            const q = dataService.getPracticeQuestions(
                count,
                difficulty,
                user.departmentId,
                categoryId,
                user.progress?.masteredQuestionIds || []
            );
            setQuestions(q);
            setLoading(false);

            timerRef.current = window.setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        };
        init();

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [difficulty, count, categoryId, navigate]);

    const handleAnswer = (answerId: string) => {
        if (showFeedback) return;
        setSelectedAnswer(answerId);
    };

    const confirmAnswer = () => {
        if (!selectedAnswer) return;

        setShowFeedback(true);
        const currentQ = questions[currentIndex];
        const isCorrect = selectedAnswer === currentQ.correctAnswerId;

        if (isCorrect) setScore(prev => prev + 1);

        setAnswers(prev => ({
            ...prev,
            [currentQ.id]: selectedAnswer
        }));
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setSelectedAnswer(null);
            setShowFeedback(false);
        } else {
            finishSession();
        }
    };

    const finishSession = () => {
        if (timerRef.current) clearInterval(timerRef.current);

        const session: ExamSessionType = {
            id: crypto.randomUUID(),
            startTime: Date.now() - (elapsedTime * 1000),
            endTime: Date.now(),
            totalQuestions: questions.length,
            score: score,
            answers: answers,
            type: 'practice',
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

    if (questions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
                <AlertCircle size={48} className="text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">No questions available</h3>
                <p className="text-slate-500 mt-2">There are no practice questions available for your department at this difficulty.</p>
                <button
                    onClick={() => navigate('/practice-setup')}
                    className="mt-6 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                    Go Back
                </button>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progressPercent = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            {/* Header / Progress */}
            <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-medium text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider">
                            Question {currentIndex + 1} of {questions.length}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${currentQuestion.difficulty === 'easy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                            currentQuestion.difficulty === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' :
                                'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'
                            }`}>
                            {currentQuestion.difficulty}
                        </span>
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                            {currentQuestion.categoryName}
                        </span>
                    </div>
                    <span className="flex items-center gap-2 font-mono ml-4">
                        <Clock size={16} />
                        {Math.floor(elapsedTime / 60)}:{(elapsedTime % 60).toString().padStart(2, '0')}
                    </span>
                </div>
                <ProgressBar value={progressPercent} heightClass="h-1.5" />
            </div>

            {/* Question Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-6 md:p-8">
                    <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 leading-relaxed mb-8">
                        {currentQuestion.text}
                    </h2>

                    <div className="space-y-3">
                        {currentQuestion.options.map(opt => {
                            const isSelected = selectedAnswer === opt.id;
                            const isCorrect = currentQuestion.correctAnswerId === opt.id;

                            let containerClass = "relative flex items-center p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer group";

                            if (showFeedback) {
                                if (isCorrect) {
                                    containerClass += " bg-emerald-50 dark:bg-emerald-900/10 border-emerald-500 z-10";
                                } else if (selectedAnswer === opt.id) {
                                    containerClass += " bg-red-50 dark:bg-red-900/10 border-red-500 z-10";
                                } else {
                                    containerClass += " border-slate-100 dark:border-slate-700 opacity-50";
                                }
                            } else {
                                if (isSelected) {
                                    containerClass += " bg-primary-50 dark:bg-primary-900/10 border-primary-500 shadow-sm z-10";
                                } else {
                                    containerClass += " bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-primary-200 dark:hover:border-primary-800 hover:bg-cream-50 dark:hover:bg-slate-750";
                                }
                            }

                            return (
                                <div
                                    key={opt.id}
                                    onClick={() => handleAnswer(opt.id)}
                                    className={containerClass}
                                >
                                    <div className={`
                                        flex-shrink-0 w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-colors
                                        ${showFeedback && isCorrect ? 'border-emerald-500 bg-emerald-500 text-white' : ''}
                                        ${showFeedback && selectedAnswer === opt.id && !isCorrect ? 'border-red-500 bg-red-500 text-white' : ''}
                                        ${!showFeedback && isSelected ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300 dark:border-slate-600'}
                                    `}>
                                        {((showFeedback && isCorrect) || (!showFeedback && isSelected)) && <Check size={14} strokeWidth={3} />}
                                        {showFeedback && selectedAnswer === opt.id && !isCorrect && <div className="w-2 h-2 bg-white rounded-full" />}
                                    </div>
                                    <span className={`text-base md:text-lg font-medium ${showFeedback && isCorrect ? 'text-emerald-900 dark:text-emerald-100' : 'text-slate-700 dark:text-slate-200'}`}>
                                        {opt.text}
                                    </span>

                                    {showFeedback && isCorrect && (
                                        <CheckCircle className="absolute right-4 text-emerald-500" size={24} />
                                    )}
                                    {showFeedback && selectedAnswer === opt.id && !isCorrect && (
                                        <XCircle className="absolute right-4 text-red-500" size={24} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Feedback Section */}
                {showFeedback && (
                    <div className="border-t border-slate-100 dark:border-slate-700 bg-cream-50 dark:bg-slate-800/50 p-6 md:p-8 animate-in slide-in-from-top-2 duration-300">
                        <div className="flex gap-3">
                            <div className="mt-1">
                                {selectedAnswer === currentQuestion.correctAnswerId ? (
                                    <CheckCircle className="text-emerald-500" size={24} />
                                ) : (
                                    <AlertCircle className="text-primary-500" size={24} />
                                )}
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                                    {selectedAnswer === currentQuestion.correctAnswerId ? 'Correct!' : 'Explanation'}
                                </h4>
                                <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {currentQuestion.explanation}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-4">
                {!showFeedback ? (
                    <button
                        onClick={confirmAnswer}
                        disabled={!selectedAnswer}
                        className={`
                            flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold transition-all duration-200 shadow-md hover:shadow-lg active:scale-95
                            ${selectedAnswer
                                ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-primary-500/25'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed shadow-none'}
                        `}
                    >
                        <span>Check Answer</span>
                    </button>
                ) : (
                    <button
                        onClick={nextQuestion}
                        className="flex items-center gap-2 px-8 py-3.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 active:scale-95 animate-in fade-in zoom-in-95"
                    >
                        <span>{currentIndex === questions.length - 1 ? 'Finish Session' : 'Next Question'}</span>
                        <ArrowRight size={20} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default PracticeSession;
