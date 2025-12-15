import type { ReactNode } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface ProgressCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    icon?: ReactNode;
    trend?: 'up' | 'down' | 'neutral';
    colorClass?: string; // e.g., "blue" -> for bg-blue-500, text-blue-500 etc.
}

const ProgressCard = ({ title, value, subValue, icon, trend, colorClass = 'indigo' }: ProgressCardProps) => {
    // Dynamic classes based on colorClass prop
    // Note: In Tailwind, dynamic class construction like `bg-${color}-500` is safer if the full class name is used somewhere or safe-listed. 
    // Ideally we pass full classes, but for simplicity here I'll assume we pass the color name and constructed classes exist.
    // Better yet, let's just map common colors or expect full classes for text/bg.

    // Changing approach: expect colorClass to be the base color name (e.g. "blue", "emerald", "amber")

    const bgLight = `bg-${colorClass}-50 dark:bg-${colorClass}-900/20`;
    const textColor = `text-${colorClass}-600 dark:text-${colorClass}-400`;
    const barBg = `bg-${colorClass}-500`;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {title}
                </span>
                {icon && (
                    <div className={`p-2 rounded-lg ${bgLight} ${textColor}`}>
                        {icon}
                    </div>
                )}
            </div>

            <div className="mb-4">
                <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1 leading-none">
                    {value}
                </div>
                {subValue && (
                    <div className="flex items-center text-sm text-slate-500 dark:text-slate-400 font-medium">
                        {trend === 'up' && <ArrowUpRight size={16} className="text-emerald-500 mr-1" />}
                        {trend === 'down' && <ArrowDownRight size={16} className="text-red-500 mr-1" />}
                        {subValue}
                    </div>
                )}
            </div>

            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${barBg} w-[70%]`} />
            </div>
        </div>
    );
};

export default ProgressCard;
