import type { ExamSession } from '../../types';
import { Calendar, Clock } from 'lucide-react';

interface ActivityCardProps {
    sessions: ExamSession[];
}

const ActivityCard = ({ sessions }: ActivityCardProps) => {
    if (!sessions || sessions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-cream-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <Clock size={40} className="mb-3 opacity-50" />
                <p className="font-medium">No recent activity. Start a practice session!</p>
            </div>
        );
    }

    return (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {sessions.slice(0, 5).map((session, index) => {
                const date = session.endTime ? new Date(session.endTime).toLocaleDateString() : 'N/A';
                const accuracy = session.score / session.totalQuestions;
                const isPassing = accuracy >= 0.7;

                return (
                    <div
                        key={session.id || index}
                        className="p-5 hover:bg-cream-50 dark:hover:bg-slate-750 transition-colors flex items-center justify-between gap-4 group"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`
                                w-10 h-10 rounded-full flex items-center justify-center
                                ${session.type === 'exam'
                                    ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                                    : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                                }
                            `}>
                                {session.type === 'exam' ? <Calendar size={18} /> : <Clock size={18} />}
                            </div>
                            <div>
                                <div className="font-bold text-slate-800 dark:text-slate-200 text-sm group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                                    {session.type === 'exam' ? 'Full Exam' : 'Practice Session'}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{date}</div>
                            </div>
                        </div>

                        <div className="text-right">
                            <div className={`font-bold text-lg leading-tight ${isPassing ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500 dark:text-amber-400'}`}>
                                {Math.round(accuracy * 100)}%
                            </div>
                            <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                                {session.score}/{session.totalQuestions}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ActivityCard;
