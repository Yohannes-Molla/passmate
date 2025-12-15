import { useState, useRef, useEffect } from 'react';
import { Menu, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { studentService } from '../../services/studentService';
import ThemeToggle from '../common/ThemeToggle';
import { Link } from 'react-router-dom';

interface HeaderProps {
    onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
    const user = studentService.getCurrentUser();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        studentService.logout();
        window.location.href = '/';
    };

    return (
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 transition-colors duration-300">
            {/* Left: Mobile Menu */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-lg lg:hidden transition-colors"
                >
                    <Menu size={24} />
                </button>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
                <ThemeToggle />

                <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

                {/* Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="flex items-center gap-3 pl-1 pr-1 py-1 rounded-full hover:bg-cream-50 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-primary-500/20">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="hidden md:block text-left mr-1">
                            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-none">
                                {user?.name || 'Guest'}
                            </div>
                        </div>
                        <ChevronDown size={14} className="text-slate-400" />
                    </button>

                    {/* Dropdown Menu */}
                    {isProfileOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-1.5 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 mb-1">
                                <div className="font-semibold text-slate-900 dark:text-white truncate">{user?.name}</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</div>
                            </div>

                            <div className="px-1.5 space-y-0.5">
                                <Link
                                    to="/profile"
                                    onClick={() => setIsProfileOpen(false)}
                                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-cream-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors"
                                >
                                    <User size={16} className="text-slate-400" />
                                    Profile
                                </Link>
                                <Link
                                    to="/settings"
                                    onClick={() => setIsProfileOpen(false)}
                                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-cream-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors"
                                >
                                    <Settings size={16} className="text-slate-400" />
                                    Settings
                                </Link>
                            </div>

                            <div className="my-1.5 border-t border-slate-100 dark:border-slate-700" />

                            <div className="px-1.5">
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
