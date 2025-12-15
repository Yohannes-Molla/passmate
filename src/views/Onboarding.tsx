import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { studentService } from '../services/studentService';
import { ArrowRight, ArrowLeft, User, BookOpen, Lock, Eye, EyeOff, Mail } from 'lucide-react';
import type { Department, StudentDraft } from '../types';
import ThemeToggle from '../components/common/ThemeToggle';

const Onboarding = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [error, setError] = useState('');

    // Form State
    const [formData, setFormData] = useState<StudentDraft>({
        name: '',
        email: '',
        phone: '',
        username: '',
        password: '',
        departmentId: '',
    });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        const init = async () => {
            await dataService.initialize();
            setDepartments(dataService.getDepartments());
        };
        init();
    }, []);

    const handleChange = (field: keyof StudentDraft, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setError('');
    };

    const validateStep1 = () => {
        if (!formData.departmentId) return 'Please select a department.';
        return '';
    };

    const validateStep2 = () => {
        if (!formData.name.trim()) return 'Full name is required.';
        if (!formData.email.includes('@')) return 'Invalid email address.';

        // Phone Validation
        const phone = formData.phone?.trim();
        if (!phone) return 'Phone number is required.';

        if (phone.startsWith('0')) {
            if (!/^0[97]/.test(phone)) return 'Phone must start with 09 or 07.';
            if (phone.length !== 10) return 'Phone starting with 0 must be 10 digits.';
        } else if (phone.startsWith('9') || phone.startsWith('7')) {
            if (phone.length !== 9) return 'Phone starting with 9 or 7 must be 9 digits.';
        } else {
            return 'Phone must start with 09, 07, 9, or 7.';
        }

        // Ensure digits only (regex check could also work but length/start checks cover the specific request logic)
        if (!/^\d+$/.test(phone)) return 'Phone must contain only numbers.';

        return '';
    };

    const validateStep3 = () => {
        if (!formData.username.trim()) return 'Username is required.';
        if (formData.password.length < 6) return 'Password must be at least 6 characters.';
        if (formData.password !== confirmPassword) return 'Passwords do not match.';
        return '';
    };

    const handleNext = () => {
        let err = '';
        if (step === 1) err = validateStep1();
        if (step === 2) err = validateStep2();

        if (err) {
            setError(err);
        } else {
            setStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        setStep(prev => prev - 1);
        setError('');
    };

    const handleSubmit = async () => {
        const err = validateStep3();
        if (err) {
            setError(err);
            return;
        }

        try {
            // Format phone number
            let formattedPhone = formData.phone || '';
            if (formattedPhone.startsWith('0')) {
                formattedPhone = formattedPhone.substring(1);
            }
            const payload = {
                ...formData,
                phone: `+251${formattedPhone}`
            };

            await studentService.register(payload);
            navigate('/dashboard');
        } catch (e: any) {
            let msg = e.message || 'Registration failed.';

            // Sanitize technical errors
            if (msg.includes('undefined') || msg.includes('crypto')) {
                msg = 'Registration failed due to a technical issue. Please try again.';
            }

            setError(msg);

            // Auto-navigate to error step
            if (msg.toLowerCase().includes('email') || msg.toLowerCase().includes('phone') || msg.toLowerCase().includes('name')) {
                setStep(2);
            }
        }
    };

    const StepIndicator = ({ num, active }: { num: number; active: boolean }) => (
        <div className={`
            w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300
            ${active ? 'bg-primary-600 text-white shadow-md scale-110' : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}
        `}>
            {num}
        </div>
    );

    const getInputClass = (fieldName: string) => `
        w-full px-4 py-3 rounded-xl border bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all
        focus:outline-none
        ${error && error.toLowerCase().includes(fieldName)
            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-50/50 dark:bg-red-900/10'
            : 'border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'}
    `;

    return (
        <div className="h-screen w-full overflow-hidden flex items-center justify-center bg-cream-50 dark:bg-slate-900 p-4 transition-colors duration-300">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-xl flex flex-col max-h-full border border-slate-100 dark:border-slate-700 transition-colors duration-300">
                <div className="absolute top-4 right-4 z-10">
                    <ThemeToggle />
                </div>
                <div className="p-6 md:p-8 flex flex-col h-full overflow-hidden">
                    <div className="flex-shrink-0">
                        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mb-2 text-center tracking-tight">
                            Welcome to PassMate
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-center mb-6 md:mb-8 font-medium">
                            Let's get your student profile set up correctly.
                        </p>

                        <div className="flex items-center justify-center mb-6 md:mb-8">
                            <StepIndicator num={1} active={step >= 1} />
                            <div className="w-10 h-0.5 bg-slate-200 dark:bg-slate-600 mx-3" />
                            <StepIndicator num={2} active={step >= 2} />
                            <div className="w-10 h-0.5 bg-slate-200 dark:bg-slate-600 mx-3" />
                            <StepIndicator num={3} active={step >= 3} />
                        </div>

                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg mb-6 text-sm font-medium text-center border border-red-100 dark:border-red-800 animate-in fade-in zoom-in-95">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar px-1 -mx-1 mb-6 pb-4">
                        {step === 1 && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Select Department</h2>

                                <div className="relative mb-6">
                                    <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <select
                                        value={formData.departmentId}
                                        onChange={(e) => handleChange('departmentId', e.target.value)}
                                        className="w-full pl-11 pr-10 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-slate-900 dark:text-white"
                                    >
                                        <option value="" disabled>Select a department...</option>
                                        {departments.map(dept => (
                                            <option key={dept.id} value={dept.id}>
                                                {dept.name}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                        </svg>
                                    </div>
                                </div>

                                {formData.departmentId && (
                                    <div className="bg-cream-50 dark:bg-slate-700/30 rounded-xl p-4 border border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-2">
                                        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                                            Included Topics
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {departments.find(d => d.id === formData.departmentId)?.categories.map(cat => (
                                                <div
                                                    key={cat.id}
                                                    className="flex items-center p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl shadow-sm"
                                                >
                                                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400 mr-3">
                                                        <BookOpen size={18} />
                                                    </div>
                                                    <span className="font-medium text-slate-700 dark:text-slate-200 text-sm">
                                                        {cat.name}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {step === 2 && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6 text-center">Personal Information</h2>
                                <div className="max-w-md mx-auto space-y-5">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Full Name</label>
                                        <div className="relative">
                                            <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="text"
                                                className={`${getInputClass('name')} pl-10`}
                                                placeholder="Abebe Kebede"
                                                value={formData.name}
                                                onChange={e => handleChange('name', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Email Address</label>
                                        <div className="relative">
                                            <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="email"
                                                className={`${getInputClass('email')} pl-10`}
                                                placeholder="someone@example.com"
                                                value={formData.email}
                                                onChange={e => handleChange('email', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Phone Number</label>
                                        <div className="relative flex">
                                            <div className="flex items-center justify-center px-4 bg-slate-100 dark:bg-slate-700 border border-r-0 border-slate-200 dark:border-slate-700 rounded-l-xl text-slate-500 dark:text-slate-300 font-medium select-none">
                                                +251
                                            </div>
                                            <input
                                                type="tel"
                                                className={`${getInputClass('phone')} rounded-l-none`}
                                                placeholder="911 234 567"
                                                value={formData.phone || ''}
                                                onChange={e => handleChange('phone', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6 text-center">Create Account</h2>
                                <div className="max-w-md mx-auto space-y-5">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Username</label>
                                        <div className="relative">
                                            <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="text"
                                                className={`${getInputClass('username')} pl-10`}
                                                placeholder="abekebe"
                                                value={formData.username}
                                                onChange={e => handleChange('username', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Password</label>
                                        <div className="relative">
                                            <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                className={`${getInputClass('password')} pl-10 pr-12`}
                                                placeholder="Min 6 characters"
                                                value={formData.password}
                                                onChange={e => handleChange('password', e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Confirm Password</label>
                                        <div className="relative">
                                            <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                className={`${getInputClass('password')} pl-10 pr-12`}
                                                placeholder="Re-enter password"
                                                value={confirmPassword}
                                                onChange={e => setConfirmPassword(e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                            >
                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex-shrink-0 flex gap-4 pt-2">
                        {step > 1 && (
                            <button
                                onClick={handleBack}
                                className="px-6 py-3.5 flex items-center justify-center text-slate-600 dark:text-slate-300 font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-cream-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                <ArrowLeft size={18} className="mr-2" />
                                Back
                            </button>
                        )}

                        {step < 3 ? (
                            <button
                                onClick={handleNext}
                                className="flex-1 flex items-center justify-center py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-primary-500/20 transition-all duration-200"
                            >
                                Next
                                <ArrowRight size={18} className="ml-2" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                className="flex-1 flex items-center justify-center py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-emerald-500/20 transition-all duration-200"
                            >
                                Create Account
                            </button>
                        )}
                    </div>

                    <div className="mt-6 text-center text-sm font-medium text-slate-600 dark:text-slate-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors">
                            Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
