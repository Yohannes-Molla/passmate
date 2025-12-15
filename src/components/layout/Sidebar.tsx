import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    PenTool,
    Settings,
    User,
    ChevronLeft,
    ChevronRight,
    GraduationCap
} from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    isCollapsed: boolean;
    toggleCollapse: () => void;
}

const Sidebar = ({ isOpen, onClose, isCollapsed, toggleCollapse }: SidebarProps) => {

    const navItems = [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/practice-setup', label: 'Practice', icon: BookOpen },
        { to: '/exam-setup', label: 'Exam Simulator', icon: PenTool },
    ];

    const bottomItems = [
        { to: '/profile', label: 'Profile', icon: User },
        { to: '/settings', label: 'Settings', icon: Settings },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <aside
                className={`
                    fixed top-0 left-0 bottom-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50
                    transition-all duration-300 ease-in-out flex flex-col
                    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                    ${isCollapsed ? 'w-20' : 'w-64'}
                `}
            >
                {/* Header / Logo */}
                <div className={`h-16 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-6'} border-b border-slate-100 dark:border-slate-800`}>
                    <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
                        <div className="w-9 h-9 min-w-[2.25rem] rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
                            <GraduationCap size={20} />
                        </div>
                        <span className={`font-extrabold text-lg text-slate-900 dark:text-white transition-opacity duration-300 ${isCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
                            PassMate
                        </span>
                    </div>

                    <button
                        onClick={toggleCollapse}
                        className={`
                            hidden lg:flex items-center justify-center w-6 h-6 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-200 dark:hover:border-primary-800 transition-all
                            ${isCollapsed ? 'absolute -right-3 top-16 shadow-sm' : ''}
                        `}
                    >
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    </button>
                </div>

                {/* Main Navigation */}
                <nav className={`flex-1 px-3 py-6 space-y-1 ${isCollapsed ? 'overflow-visible' : 'overflow-y-auto custom-scrollbar'}`}>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={onClose}
                        >
                            {({ isActive }) => (
                                <div className={`
                                    flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-3'} py-2.5 rounded-xl transition-all duration-200 group relative
                                    ${isActive
                                        ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-semibold'
                                        : 'text-slate-500 dark:text-slate-400 hover:bg-cream-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                                    }
                                `}>
                                    <item.icon
                                        size={22}
                                        className={`transition-colors duration-200 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'} ${!isCollapsed && 'mr-3'}`}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                    {!isCollapsed && <span>{item.label}</span>}

                                    {/* Tooltip for collapsed state */}
                                    {isCollapsed && (
                                        <div className="absolute left-14 px-3 py-1.5 bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl z-50 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                            {item.label}
                                        </div>
                                    )}
                                </div>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Bottom Section */}
                <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    {bottomItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={onClose}
                        >
                            {({ isActive }) => (
                                <div className={`
                                    flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-3'} py-2.5 rounded-xl transition-all duration-200 group relative
                                    ${isActive
                                        ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-semibold'
                                        : 'text-slate-500 dark:text-slate-400 hover:bg-cream-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                                    }
                                `}>
                                    <item.icon
                                        size={22}
                                        className={`transition-colors duration-200 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'} ${!isCollapsed && 'mr-3'}`}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                    {!isCollapsed && <span>{item.label}</span>}

                                    {isCollapsed && (
                                        <div className="absolute left-14 px-3 py-1.5 bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl z-50 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                            {item.label}
                                        </div>
                                    )}
                                </div>
                            )}
                        </NavLink>
                    ))}
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
