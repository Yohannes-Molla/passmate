import type { Student, StudentDraft } from '../types';
import { hashString } from '../utils/crypto';

const SESSION_KEY = 'passmate_current_user';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const studentService = {
    async initialize(): Promise<void> {
        // No-op for API-based service, or could verify connection
    },

    async getAllStudents(): Promise<Student[]> {
        const response = await fetch(`${API_BASE_URL}/api/students`);
        if (!response.ok) return [];
        return await response.json();
    },

    async register(draft: StudentDraft): Promise<Student> {
        // Hash ONLY password
        const hashedPassword = await hashString(draft.password);

        // Send plain PII
        const newStudent = {
            ...draft,
            id: crypto.randomUUID(),
            createdAt: Date.now(),
            password: hashedPassword, // Store hashed password
            progress: {
                totalAttempted: 0,
                totalCorrect: 0,
                byCategory: {},
                recentSessions: [],
                masteredQuestionIds: [],
                currentStreak: 0,
                lastActiveDate: ''
            }
        };

        const response = await fetch(`${API_BASE_URL}/api/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newStudent)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Registration failed');
        }

        const savedStudent = await response.json();
        this.login(savedStudent);
        return savedStudent;
    },

    login(student: Student): void {
        localStorage.setItem(SESSION_KEY, JSON.stringify(student));
    },

    logout(): void {
        localStorage.removeItem(SESSION_KEY);
    },

    async authenticate(usernameOrEmail: string, password: string): Promise<Student> {
        const students = await this.getAllStudents();
        const passwordHash = await hashString(password);

        // Check plain username/email/phone (since we reverted hashing)
        const student = students.find(s =>
            (s.username === usernameOrEmail || s.email === usernameOrEmail || s.phone === usernameOrEmail) &&
            s.password === passwordHash
        );

        if (!student) {
            throw new Error('Invalid credentials');
        }

        this.login(student);
        return student;
    },

    async updateProfile(studentId: string, updates: Partial<StudentDraft>): Promise<Student> {
        const students = await this.getAllStudents();
        const student = students.find(s => s.id === studentId);
        if (!student) throw new Error('Student not found');

        const updatedStudent = { ...student, ...updates };

        // Hash password if updated
        if (updates.password) {
            updatedStudent.password = await hashString(updates.password);
        }

        const response = await fetch(`${API_BASE_URL}/api/students/${studentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedStudent)
        });

        if (!response.ok) throw new Error('Failed to update profile');

        const saved = await response.json();
        this.login(saved); // Update session
        return saved;
    },

    async updateProgress(studentId: string, progress: any): Promise<Student> {
        const students = await this.getAllStudents();
        const student = students.find(s => s.id === studentId);
        if (!student) throw new Error('Student not found');

        const updatedStudent = { ...student, progress };

        const response = await fetch(`${API_BASE_URL}/api/students/${studentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedStudent)
        });

        if (!response.ok) throw new Error('Failed to update progress');

        const saved = await response.json();
        this.login(saved);
        return saved;
    },

    async deleteAccount(studentId: string): Promise<void> {
        try {
            await fetch(`${API_BASE_URL}/api/students/${studentId}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Failed to delete account:', error);
        }
        this.logout();
    },

    getCurrentUser(): Student | null {
        const json = localStorage.getItem(SESSION_KEY);
        if (!json) return null;
        try {
            return JSON.parse(json);
        } catch {
            return null;
        }
    }
};
