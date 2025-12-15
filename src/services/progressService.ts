import type { ExamSession, ProgressStats, FlatQuestion } from '../types';

const STORAGE_KEY = 'passmate_progress';

const initialStats: ProgressStats = {
    totalAttempted: 0,
    totalCorrect: 0,
    byCategory: {},
    recentSessions: [],
    masteredQuestionIds: [],
    currentStreak: 0,
    lastActiveDate: ''
};

export const progressService = {
    stats: initialStats,

    getStats(): ProgressStats {
        const json = localStorage.getItem(STORAGE_KEY);
        if (json) {
            try {
                this.stats = JSON.parse(json);
            } catch (e) {
                console.error('Failed to parse progress stats', e);
                this.stats = { ...initialStats };
            }
        }
        // Ensure structure is correct if migrated from old version
        if (!this.stats.byCategory) {
            this.stats.byCategory = {};
        }
        return this.stats;
    },

    saveProgress() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stats));
    },

    // Updated to accept optional currentStats to work with Student object
    saveSession(session: ExamSession, questions: FlatQuestion[], currentStats?: ProgressStats): ProgressStats {
        // Use passed stats or fall back to local (legacy support)
        const stats = currentStats ? { ...currentStats } : this.getStats();

        // Streak Logic
        const today = new Date().toISOString().split('T')[0];
        const lastActive = stats.lastActiveDate;

        if (lastActive !== today) {
            if (lastActive) {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                if (lastActive === yesterdayStr) {
                    stats.currentStreak = (stats.currentStreak || 0) + 1;
                } else {
                    stats.currentStreak = 1;
                }
            } else {
                stats.currentStreak = 1;
            }
            stats.lastActiveDate = today;
        }

        // Add to recent sessions
        stats.recentSessions.unshift(session);
        if (stats.recentSessions.length > 10) {
            stats.recentSessions.pop();
        }

        // Update aggregates
        stats.totalAttempted += session.totalQuestions;

        let sessionScore = session.score;
        if (sessionScore === undefined) {
            sessionScore = 0;
            Object.keys(session.answers).forEach(qId => {
                const q = questions.find(qu => qu.id === qId);
                if (q && q.correctAnswerId === session.answers[qId]) {
                    sessionScore++;
                }
            });
        }
        stats.totalCorrect += sessionScore;

        // Update Category Status
        questions.forEach(q => {
            if (!stats.byCategory[q.categoryId]) {
                stats.byCategory[q.categoryId] = {
                    attempted: 0,
                    correct: 0,
                    name: q.categoryName
                };
            }

            stats.byCategory[q.categoryId].attempted++;
            if (session.answers[q.id] === q.correctAnswerId) {
                stats.byCategory[q.categoryId].correct++;
            }
        });

        // If we are managing local state, save it
        if (!currentStats) {
            this.stats = stats;
            this.saveProgress();
        }

        return stats;
    },

    // Add getInitialStats method correct syntax
    getInitialStats(): ProgressStats {
        return {
            totalAttempted: 0,
            totalCorrect: 0,
            byCategory: {},
            recentSessions: [],
            masteredQuestionIds: [],
            currentStreak: 0,
            lastActiveDate: ''
        };
    },

    resetProgress(): void {
        this.stats = this.getInitialStats();
        this.saveProgress();
    }
};
