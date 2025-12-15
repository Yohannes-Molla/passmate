import { useState } from 'react';
import { User, Mail, Shield, Smartphone, Edit2, Save, X, LogOut, Trash2 } from 'lucide-react';
import { studentService } from '../services/studentService';
import { useNavigate } from 'react-router-dom';
import type { StudentDraft } from '../types';

const Profile = () => {
    const navigate = useNavigate();
    const user = studentService.getCurrentUser();
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<StudentDraft>>({});
    const [loading, setLoading] = useState(false);

    if (!user) return null;

    const handleLogout = () => {
        studentService.logout();
        navigate('/login');
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            studentService.deleteAccount(user.id);
            navigate('/onboarding');
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            await studentService.updateProfile(user.id, editForm);
            setIsEditing(false);
            setEditForm({});
        } catch (error) {
            console.error(error);
            alert('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto pt-10 pb-20">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden mb-6">
                <div className="relative h-32 bg-gradient-to-r from-primary-500 to-indigo-600">
                    <div className="absolute -bottom-10 left-8">
                        <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 bg-white dark:bg-slate-700 flex items-center justify-center text-3xl font-bold text-primary-600 dark:text-primary-400 shadow-sm">
                            {user.username.charAt(0).toUpperCase()}
                        </div>
                    </div>
                    <div className="absolute top-4 right-4 flex gap-2">
                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white rounded-lg font-semibold transition-colors text-sm"
                            >
                                <Edit2 size={16} />
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { setIsEditing(false); setEditForm({}); }}
                                    className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white rounded-lg font-semibold transition-colors text-sm"
                                >
                                    <X size={16} />
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-4 py-2 bg-white text-primary-600 rounded-lg font-bold shadow-sm hover:bg-cream-50 transition-colors text-sm"
                                >
                                    {loading ? (
                                        <div className="w-4 h-4 border-2 border-primary-600 border-b-transparent rounded-full animate-spin" />
                                    ) : (
                                        <Save size={16} />
                                    )}
                                    Save Changes
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="pt-14 px-8 pb-8">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                            {user.username}
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">
                            Student • {user.departmentId.toUpperCase()}
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl flex gap-3 text-emerald-800 dark:text-emerald-200 text-sm">
                            <Shield className="shrink-0" size={20} />
                            <p>
                                Your password is securely hashed. Your personal profile information is stored safely and can be updated below.
                            </p>
                        </div>

                        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Personal Information
                        </h2>

                        <div className="grid grid-cols-1 gap-4">
                            {/* FULL NAME */}
                            <div className="p-4 rounded-xl bg-cream-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 text-slate-400">
                                        <User size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">
                                            Full Name
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all text-sm"
                                                placeholder="Enter new name"
                                                value={editForm.name ?? user.name}
                                                onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                            />
                                        ) : (
                                            <div className="font-medium text-slate-700 dark:text-slate-200 text-sm">
                                                {user.name}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* EMAIL */}
                            <div className="p-4 rounded-xl bg-cream-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 text-slate-400">
                                        <Mail size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">
                                            Email Address
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="email"
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all text-sm"
                                                placeholder="Enter new email"
                                                value={editForm.email ?? user.email}
                                                onChange={e => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                                            />
                                        ) : (
                                            <div className="font-medium text-slate-700 dark:text-slate-200 text-sm">
                                                {user.email}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* PHONE */}
                            <div className="p-4 rounded-xl bg-cream-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 text-slate-400">
                                        <Smartphone size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">
                                            Phone Number
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="tel"
                                                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 dark:text-slate-400 cursor-not-allowed outline-none transition-all text-sm"
                                                value={user.phone || ''}
                                                readOnly
                                                disabled
                                                title="Phone number cannot be changed"
                                            />
                                        ) : (
                                            <div className="font-medium text-slate-700 dark:text-slate-200 text-sm">
                                                {user.phone || 'Not set'}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                <button
                    onClick={handleLogout}
                    className="w-full p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-cream-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                >
                    <LogOut size={20} />
                    Log Out
                </button>

                <button
                    onClick={handleDelete}
                    className="w-full p-4 rounded-2xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 font-semibold hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2"
                >
                    <Trash2 size={20} />
                    Delete Account
                </button>
            </div>
        </div>
    );
};

export default Profile;
