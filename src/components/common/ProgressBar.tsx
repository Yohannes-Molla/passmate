interface ProgressBarProps {
    value: number; // 0 to 100
    max?: number;
    colorClass?: string;
    heightClass?: string;
}

const ProgressBar = ({
    value,
    max = 100,
    colorClass = 'bg-primary-500',
    heightClass = 'h-2'
}: ProgressBarProps) => {
    const percentage = Math.min(100, Math.max(0, (typeof max === 'number' && max > 0 ? (value / max) * 100 : value)));

    return (
        <div className={`w-full ${heightClass} bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden`}>
            <div
                className={`h-full ${colorClass} transition-all duration-500 ease-out`}
                style={{ width: `${percentage}%` }}
            />
        </div>
    );
};

export default ProgressBar;
