
import { useEffect, useState } from 'react';
import { progressService } from '../services/progressService';
import type { ProgressStats } from '../types';
import { BarChart2, Target, Trophy } from 'lucide-react';

const Progress = () => {
    const [stats, setStats] = useState<ProgressStats | null>(null);

    useEffect(() => {
        setStats(progressService.getStats());
    }, []);

    if (!stats) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    const overallAccuracy = stats.totalAttempted > 0
        ? Math.round((stats.totalCorrect / stats.totalAttempted) * 100)
        : 0;

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl text-primary-600 dark:text-primary-400">
                    <BarChart2 size={28} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Detailed Progress</h1>
                    <p className="text-slate-500 dark:text-slate-400">Track your performance statistics</p>
                </div>
            </div>

            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-card dark:shadow-none flex items-center gap-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-full text-blue-600 dark:text-blue-400">
                        <Target size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Questions Attempted</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.totalAttempted}</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-card dark:shadow-none flex items-center gap-4">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-full text-emerald-600 dark:text-emerald-400">
                        <Trophy size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Average Accuracy</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{overallAccuracy}%</p>
                    </div>
                </div>
            </div>

            {/* Detailed Categories */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Performance by Category</h2>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {Object.keys(stats.byCategory).length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No data available yet. Start practicing!</div>
                    ) : (
                        Object.keys(stats.byCategory).map(catKey => {
                            const cat = stats.byCategory[catKey];
                            const acc = cat.attempted > 0 ? Math.round((cat.correct / cat.attempted) * 100) : 0;

                            return (
                                <div key={catKey} className="p-6 hover:bg-cream-50 dark:hover:bg-slate-750 transition-colors">
                                    <div className="flex justify-between items-center mb-2">
                                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">{cat.name}</h3>
                                        <span className={`font-bold ${acc >= 70 ? 'text-emerald-600' : 'text-primary-600'}`}>{acc}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${acc >= 70 ? 'bg-emerald-500' : 'bg-primary-500'}`}
                                            style={{ width: `${acc}%` }}
                                        />
                                    </div>
                                    <div className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 flex justify-end">
                                        {cat.correct} / {cat.attempted} correct
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default Progress;
