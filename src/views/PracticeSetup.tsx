import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Difficulty, Category } from '../types';
import { Play, Settings, Info, ChevronDown } from 'lucide-react';
import { studentService } from '../services/studentService';
import { dataService } from '../services/dataService';

const PracticeSetup = () => {
    const navigate = useNavigate();
    const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>('mixed');
    const [count, setCount] = useState<number>(10);
    const [categoryId, setCategoryId] = useState<string>('mixed');
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCategories = async () => {
            await dataService.initialize();
            const user = studentService.getCurrentUser();
            if (user && user.departmentId) {
                const departments = dataService.getDepartments();
                const userDept = departments.find(d => d.id === user.departmentId);
                if (userDept) {
                    setCategories(userDept.categories);
                }
            }
            setLoading(false);
        };
        loadCategories();
    }, []);

    const startPractice = () => {
        // Navigate to session with config
        navigate('/practice', { state: { mode: 'practice', difficulty, count, categoryId } });
    };

    if (loading) return null;

    return (
        <div className="max-w-2xl mx-auto pt-10">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl text-primary-600 dark:text-primary-400">
                            <Settings size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Practice Setup</h1>
                            <p className="text-slate-500 dark:text-slate-400">Customize your practice session</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Select Difficulty
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {(['easy', 'medium', 'hard', 'mixed'] as const).map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDifficulty(d)}
                                        className={`
                                            px-4 py-3 rounded-xl border-2 font-medium capitalize transition-all duration-200
                                            ${difficulty === d
                                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                                            }
                                        `}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Number of Questions
                            </label>
                            <div className="flex gap-3">
                                {[10, 15, 20].map((c) => (
                                    <button
                                        key={c}
                                        onClick={() => setCount(c)}
                                        className={`
                                            flex-1 px-4 py-3 rounded-xl border-2 font-medium transition-all duration-200
                                            ${count === c
                                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                                            }
                                        `}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Select Category
                            </label>
                            <div className="relative">
                                <select
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    className="w-full appearance-none px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium focus:border-primary-500 focus:outline-none transition-all duration-200"
                                >
                                    <option value="mixed">Mixed (All Categories)</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                            </div>
                        </div>

                        <div className="bg-cream-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700 flex gap-3">
                            <Info className="flex-shrink-0 text-primary-500 mt-0.5" size={20} />
                            <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                                <p>You will practice with <strong>{count} questions</strong> selected from <strong>{categoryId === 'mixed' ? 'all categories' : categories.find(c => c.id === categoryId)?.name}</strong>.</p>
                                <p>This is an untimed session with immediate feedback and explanations.</p>
                            </div>
                        </div>

                        <button
                            onClick={startPractice}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all active:scale-[0.98]"
                        >
                            <Play size={20} fill="currentColor" />
                            Start Practice
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PracticeSetup;
