import { useState, useEffect } from 'react';
import { Moon, Sun, Shield, HelpCircle, ChevronRight, LogOut, Bell, Key } from 'lucide-react';
import { studentService } from '../services/studentService';

const Settings = () => {
    const user = studentService.getCurrentUser();
    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            return document.documentElement.classList.contains('dark') ||
                localStorage.getItem('theme') === 'dark';
        }
        return false;
    });

    const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
        return localStorage.getItem('notifications') === 'true';
    });

    const [showPasswordChange, setShowPasswordChange] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    const toggleNotifications = () => {
        const newState = !notificationsEnabled;
        setNotificationsEnabled(newState);
        localStorage.setItem('notifications', String(newState));
    };

    const handleLogout = () => {
        studentService.logout();
        window.location.href = '/';
    };

    const handleChangePassword = async () => {
        if (!user) return;
        if (newPassword.length < 6) {
            setPasswordMessage({ text: 'Password must be at least 6 characters', type: 'error' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordMessage({ text: 'Passwords do not match', type: 'error' });
            return;
        }

        setLoading(true);
        try {
            await studentService.updateProfile(user.id, { password: newPassword });
            setPasswordMessage({ text: 'Password updated successfully', type: 'success' });
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => {
                setShowPasswordChange(false);
                setPasswordMessage({ text: '', type: '' });
            }, 1500);
        } catch (error) {
            setPasswordMessage({ text: 'Failed to update password', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto pt-10 pb-20">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Settings</h1>

            <div className="space-y-8">
                {/* Preferences */}
                <section>
                    <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Preferences</h2>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-700">
                        {/* Theme Toggle */}
                        <div className="w-full flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400">
                                    {isDark ? <Moon size={20} /> : <Sun size={20} />}
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
                                    <p className="text-sm text-slate-500">Adjust the appearance</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsDark(!isDark)}
                                className={`w-12 h-6 rounded-full transition-colors relative ${isDark ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                            >
                                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${isDark ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>

                        {/* Notifications Toggle */}
                        <div className="w-full flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                                    <Bell size={20} />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Notifications</p>
                                    <p className="text-sm text-slate-500">Receive email updates</p>
                                </div>
                            </div>
                            <button
                                onClick={toggleNotifications}
                                className={`w-12 h-6 rounded-full transition-colors relative ${notificationsEnabled ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                            >
                                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${notificationsEnabled ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Account */}
                <section>
                    <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Account</h2>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-700">
                        {/* Change Password */}
                        <div className="flex flex-col">
                            <button
                                onClick={() => setShowPasswordChange(!showPasswordChange)}
                                className="w-full flex items-center justify-between p-4 hover:bg-cream-50 dark:hover:bg-slate-750 transition-colors text-left"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                                        <Key size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-white">Change Password</p>
                                        <p className="text-sm text-slate-500">Update your security credentials</p>
                                    </div>
                                </div>
                                <ChevronRight size={18} className={`text-slate-400 transition-transform ${showPasswordChange ? 'rotate-90' : ''}`} />
                            </button>

                            {showPasswordChange && (
                                <div className="px-4 pb-4 pt-0 animate-in fade-in slide-in-from-top-2">
                                    <div className="p-4 bg-cream-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700 space-y-4">
                                        <div>
                                            <label className="text-xs font-semibold text-slate-500 mb-1 block">New Password</label>
                                            <input
                                                type="password"
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all text-sm"
                                                placeholder="Enter new password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-slate-500 mb-1 block">Confirm Password</label>
                                            <input
                                                type="password"
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all text-sm"
                                                placeholder="Confirm new password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                            />
                                        </div>

                                        {passwordMessage.text && (
                                            <div className={`text-xs font-medium ${passwordMessage.type === 'error' ? 'text-red-500' : 'text-emerald-600'}`}>
                                                {passwordMessage.text}
                                            </div>
                                        )}

                                        <div className="flex justify-end">
                                            <button
                                                onClick={handleChangePassword}
                                                disabled={loading}
                                                className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold text-sm hover:bg-primary-700 transition-colors flex items-center gap-2"
                                            >
                                                {loading && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                                                Update Password
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Help */}
                        <button className="w-full flex items-center justify-between p-4 hover:bg-cream-50 dark:hover:bg-slate-750 transition-colors text-left">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400">
                                    <HelpCircle size={20} />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Help & Support</p>
                                    <p className="text-sm text-slate-500">FAQs and contact</p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-slate-400" />
                        </button>
                    </div>
                </section>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-red-50 dark:border-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors font-semibold"
                >
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default Settings;
