import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { progressService } from '../services/progressService';
import { studentService } from '../services/studentService';
import type { Department, ProgressStats } from '../types';
import ActivityCard from '../components/dashboard/ActivityCard';
import {
    CheckCircle,
    HelpCircle,
    Activity,
    Play,
    GraduationCap,
    TrendingUp,
    Zap
} from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState<ProgressStats | null>(null);
    const [studentDept, setStudentDept] = useState<Department | null>(null);
    const [categoryTotals, setCategoryTotals] = useState<Record<string, number>>({});

    useEffect(() => {
        const loadData = async () => {
            await dataService.initialize();

            const user = studentService.getCurrentUser();
            if (!user) {
                navigate('/onboarding');
                return;
            }

            const dept = dataService.getDepartments().find(d => d.id === user.departmentId);
            setStudentDept(dept || null);
            setStats(user.progress || progressService.getInitialStats());

            // Calculate total questions per category for this department
            const questions = dataService.getAllQuestions().filter(q => q.departmentId === user.departmentId);
            const catTotals: Record<string, number> = {};
            questions.forEach(q => {
                catTotals[q.categoryId] = (catTotals[q.categoryId] || 0) + 1;
            });
            setCategoryTotals(catTotals);
        };
        loadData();
    }, [navigate]);

    if (!stats || !studentDept) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    const overallAccuracy = stats.totalAttempted > 0
        ? Math.round((stats.totalCorrect / stats.totalAttempted) * 100)
        : 0;

    const totalQuestions = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
    const masteredCount = stats.masteredQuestionIds ? stats.masteredQuestionIds.length : 0;
    const availableQuestions = Math.max(0, totalQuestions - masteredCount);

    const completionRate = Math.round((stats.totalAttempted / totalQuestions) * 100) || 0;

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Track your progress in <span className="font-semibold text-slate-700 dark:text-slate-200">{studentDept.name}</span>
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/practice-setup')}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold shadow-sm shadow-primary-500/20 transition-all active:scale-95 text-sm"
                    >
                        <Play size={16} fill="currentColor" />
                        Practice
                    </button>
                    <button
                        onClick={() => navigate('/exam-setup')}
                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold hover:bg-cream-50 dark:hover:bg-slate-700 transition-all active:scale-95 text-sm"
                    >
                        <GraduationCap size={16} />
                        Simulator
                    </button>
                </div>
            </header>

            {/* Overview Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Featured Total Questions Card */}
                <div className="bg-gradient-to-br from-primary-600 to-indigo-600 rounded-2xl p-6 shadow-lg shadow-primary-500/20 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <HelpCircle size={100} />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4 opacity-90">
                            <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                                <HelpCircle size={16} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider">Available Questions in your bank</span>
                        </div>
                        <div className="text-4xl font-bold mb-1">{availableQuestions}</div>
                        <div className="text-sm font-medium text-primary-100 flex items-center gap-1">
                            Available to master
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Attempted</span>
                        <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                            <Activity size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{stats.totalAttempted}</div>
                    <div className="text-sm text-slate-500 font-medium">{completionRate}% Completion Rate</div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Accuracy</span>
                        <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                            <CheckCircle size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{overallAccuracy}%</div>
                    <div className="text-sm text-emerald-600 font-medium flex items-center gap-1">
                        <TrendingUp size={14} /> Global Average
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Streak</span>
                        <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400">
                            <Zap size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{stats.currentStreak} Days</div>
                    <div className="text-sm text-purple-600 font-medium">Keep it up!</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Category Progress - List View */}
                <div className="flex flex-col gap-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Topic Progress</h2>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="divide-y divide-slate-100 dark:divide-slate-700">
                            {studentDept.categories.map(cat => {
                                const catStats = stats.byCategory[cat.id] || { attempted: 0, correct: 0 };
                                const total = categoryTotals[cat.id] || 0;
                                const progress = total > 0 ? Math.round((catStats.attempted / total) * 100) : 0;
                                const accuracy = catStats.attempted > 0 ? Math.round((catStats.correct / catStats.attempted) * 100) : 0;

                                return (
                                    <div key={cat.id} className="p-5 hover:bg-cream-50 dark:hover:bg-slate-750 transition-colors flex items-center justify-between gap-6 group">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center mb-2">
                                                <h3 className="font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
                                                    {cat.name}
                                                </h3>
                                                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                                    <span className="text-slate-900 dark:text-white font-bold">{catStats.attempted}</span> / {total}
                                                </div>
                                            </div>

                                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary-500 rounded-full transition-all duration-500"
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="text-right min-w-[3rem]">
                                            <div className={`text-sm font-bold ${accuracy >= 70 ? 'text-emerald-600' : 'text-slate-600 dark:text-slate-400'}`}>
                                                {accuracy}%
                                            </div>
                                            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Acc</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Activity</h2>
                        <button
                            onClick={() => navigate('/results')}
                            className="text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                        >
                            View All
                        </button>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                        <ActivityCard sessions={stats.recentSessions} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
