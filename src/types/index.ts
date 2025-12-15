export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Option {
    id: string;
    text: string;
}

export interface Question {
    id: string;
    text: string;
    difficulty: Difficulty;
    explanation: string;
    correctAnswerId: string;
    options: Option[];
}

export interface Category {
    id: string;
    name: string;
    questionCount: number;
    questions: Question[];
}

export interface Department {
    id: string;
    name: string;
    questionCount: number;
    categories: Category[];
}

// Flattened question for easy access
export interface FlatQuestion extends Question {
    departmentId: string;
    categoryId: string;
    departmentName: string;
    categoryName: string;
}

export interface UserAnswer {
    questionId: string;
    selectedOptionId: string;
    isCorrect: boolean;
    timestamp: number;
}

export interface ExamSession {
    id: string;
    startTime: number;
    endTime?: number;
    answers: Record<string, string>; // questionId -> optionId
    score: number;
    totalQuestions: number;
    type: 'practice' | 'exam';
    completed: boolean;
}

export interface ProgressStats {
    totalAttempted: number;
    totalCorrect: number;
    byCategory: Record<string, {
        attempted: number;
        correct: number;
        name: string;
    }>;
    recentSessions: ExamSession[];
    masteredQuestionIds: string[];
    currentStreak: number;
    lastActiveDate: string;
}

export interface Student {
    id: string;
    name: string;
    email: string;
    phone?: string;
    username: string;
    password: string; // In real app, hash this.
    departmentId: string;
    createdAt: number;
    progress?: ProgressStats;
}

export type StudentDraft = Omit<Student, 'id' | 'createdAt'>;
