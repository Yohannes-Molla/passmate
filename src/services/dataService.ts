import type { Department, FlatQuestion, Difficulty } from '../types';

class DataService {
    private departments: Department[] = [];
    private flatQuestions: FlatQuestion[] = [];
    private isInitialized = false;

    async initialize(): Promise<void> {
        if (this.isInitialized) return;

        try {
            const response = await fetch('/data.json');
            if (!response.ok) throw new Error('Failed to load data');
            this.departments = await response.json();
            this.flattenQuestions();
            this.isInitialized = true;
        } catch (error) {
            console.error('Error initializing DataService:', error);
            throw error;
        }
    }

    private flattenQuestions() {
        this.flatQuestions = [];
        this.departments.forEach(dept => {
            dept.categories.forEach(cat => {
                cat.questions.forEach(q => {
                    this.flatQuestions.push({
                        ...q,
                        departmentId: dept.id,
                        departmentName: dept.name,
                        categoryId: cat.id,
                        categoryName: cat.name,
                    });
                });
            });
        });
    }

    getDepartments(): Department[] {
        return this.departments;
    }

    getAllQuestions(): FlatQuestion[] {
        return this.flatQuestions;
    }

    // Renamed from getQuestionsByCriteria and updated
    getPracticeQuestions(count: number, difficulty: Difficulty | 'mixed', departmentId?: string, categoryId?: string, excludeIds: string[] = []): FlatQuestion[] {
        let available = this.getAllQuestions();

        if (excludeIds.length > 0) {
            available = available.filter(q => !excludeIds.includes(q.id));
        }

        if (departmentId) {
            available = available.filter(q => q.departmentId === departmentId);
        }

        if (categoryId && categoryId !== 'mixed') {
            available = available.filter(q => q.categoryId === categoryId);
        }

        if (difficulty !== 'mixed') {
            available = available.filter(q => q.difficulty === difficulty);
        }

        return this.shuffleArray(available).slice(0, count);
    }

    getExamQuestions(count: number = 100, departmentId?: string, excludeIds: string[] = []): FlatQuestion[] {
        let available = this.getAllQuestions();

        if (excludeIds.length > 0) {
            available = available.filter(q => !excludeIds.includes(q.id));
        }

        if (departmentId) {
            available = available.filter(q => q.departmentId === departmentId);
        }

        return this.shuffleArray(available).slice(0, count);
    }

    getQuestionById(id: string): FlatQuestion | undefined {
        return this.flatQuestions.find(q => q.id === id);
    }

    // Helper to get questions by category if needed
    getQuestionsByCategory(categoryId: string): FlatQuestion[] {
        return this.getAllQuestions().filter(q => q.categoryId === categoryId);
    }

    private shuffleArray<T>(array: T[]): T[] {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
}

export const dataService = new DataService();
