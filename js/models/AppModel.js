import Store from '../../Database/Store.js';

export default class AppModel {
    constructor(userModel) {
        this.userModel = userModel;
    }

    async init() {
        await Store.init();
    }

    getQuestions() {
        return Store.get('questions') || [];
    }

    addQuestion(question) {
        const questions = this.getQuestions();
        question.id = 'Q' + Date.now().toString();
        questions.push(question);
        Store.set('questions', questions);
        return true;
    }

    deleteQuestion(questionId) {
        const questions = this.getQuestions();
        const index = questions.findIndex(q => q.id === questionId);
        if (index > -1) {
            questions.splice(index, 1);
            Store.set('questions', questions);
            return true;
        }
        return false;
    }

    getActiveQuiz() {
        return Store.get('activeQuiz');
    }

    assignQuiz(questionIds, passThreshold) {
        const allQuestions = this.getQuestions();
        const quizQuestions = allQuestions.filter(q => questionIds.includes(q.id));
        const activeQuiz = {
            id: 'QZ' + Date.now().toString(),
            questions: quizQuestions,
            passThreshold: passThreshold || 1,
            assignedAt: new Date().toISOString()
        };
        Store.set('activeQuiz', activeQuiz);
        return activeQuiz;
    }

    deactivateQuiz() {
        Store.set('activeQuiz', null);
    }

    getSummaryStats() {
        const students = this.userModel.getStudents();
        const activeQuiz = this.getActiveQuiz();
        const submissions = Store.get('submissions') || [];
        
        let activeQuizSubmissions = [];
        if (activeQuiz) {
             activeQuizSubmissions = submissions.filter(s => s.quizId === activeQuiz.id);
        }

        const pending = submissions.filter(s => s.status === 'pending');
        const graded = submissions.filter(s => s.status === 'graded');

        return {
            totalStudents: students.length,
            activeQuizStatus: activeQuiz ? 'Active' : 'None',
            submissionsCount: activeQuizSubmissions.length,
            pendingCount: pending.length,
            gradedCount: graded.length
        };
    }

    getStudentHistory(studentId) {
        const results = Store.get('results') || [];
        return results.filter(r => r.studentId === studentId).sort((a,b) => new Date(b.date) - new Date(a.date));
    }

    getStudentPendingSubmission() {
        const activeQuiz = this.getActiveQuiz();
        if (!activeQuiz) return null;
        
        const submissions = Store.get('submissions') || [];
        return submissions.find(s => s.quizId === activeQuiz.id && s.studentId === this.userModel.currentUser.id && s.status === 'pending');
    }
    
    getStudentLatestResult() {
        const activeQuiz = this.getActiveQuiz();
        if (!activeQuiz) return null;

        const results = Store.get('results') || [];
        return results.find(r => r.quizId === activeQuiz.id && r.studentId === this.userModel.currentUser.id);
    }

    hasSubmittedActiveQuiz() {
        const activeQuiz = this.getActiveQuiz();
        if (!activeQuiz) return false;
        
        const submissions = Store.get('submissions') || [];
        return submissions.some(s => s.quizId === activeQuiz.id && s.studentId === this.userModel.currentUser.id);
    }

    submitQuiz(answers) {
        const activeQuiz = this.getActiveQuiz();
        if (!activeQuiz) return false;

        let needsValidation = false;
        let initialScore = 0;
        let totalPossible = 0;
        
        const processedAnswers = activeQuiz.questions.map(q => {
            const studentAns = answers[q.id];
            let isCorrect = false;
            
            if (q.type === 'MCQ') {
                isCorrect = studentAns === q.correctOption;
                if (isCorrect) initialScore++;
                totalPossible += 1;
            } else {
                needsValidation = true;
                totalPossible += 5; 
            }

            return {
                questionId: q.id,
                questionText: q.text,
                type: q.type,
                modelAnswer: q.modelAnswer || null,
                answer: studentAns || '',
                isCorrect: isCorrect
            };
        });

        const submission = {
            id: 'SUB' + Date.now().toString(),
            studentId: this.userModel.currentUser.id,
            studentName: this.userModel.currentUser.name,
            quizId: activeQuiz.id,
            submittedAt: new Date().toISOString(),
            answers: processedAnswers,
            status: needsValidation ? 'pending' : 'graded',
            score: needsValidation ? null : initialScore,
            totalPossible: totalPossible
        };

        const submissions = Store.get('submissions') || [];
        submissions.push(submission);
        Store.set('submissions', submissions);

        if (!needsValidation) {
            const percentage = Math.round((initialScore / totalPossible) * 100);
            const passThreshold = activeQuiz.passThreshold || 1;
            
            const results = Store.get('results') || [];
            results.push({
                id: 'RES' + Date.now().toString(),
                studentId: this.userModel.currentUser.id,
                studentName: this.userModel.currentUser.name,
                quizId: activeQuiz.id,
                score: initialScore,
                totalPossible: totalPossible,
                percentage: percentage,
                passThreshold: passThreshold,
                date: new Date().toISOString(),
                status: initialScore >= passThreshold ? 'PASS' : 'FAIL',
                breakdown: processedAnswers.map(ans => ({
                    questionText: ans.questionText,
                    earned: ans.isCorrect ? 1 : 0,
                    possible: 1
                }))
            });
            Store.set('results', results);
        }

        return true;
    }

    getPendingSubmissions() {
        const submissions = Store.get('submissions') || [];
        return submissions.filter(s => s.status === 'pending');
    }

    getSubmission(subId) {
        const submissions = Store.get('submissions') || [];
        return submissions.find(s => s.id === subId);
    }

    gradeSubmission(subId, marks) {
        const submissions = Store.get('submissions') || [];
        const index = submissions.findIndex(s => s.id === subId);
        if (index === -1) return false;

        const sub = submissions[index];
        let score = 0;
        
        sub.answers.forEach(ans => {
            if (ans.type === 'MCQ') {
                if (ans.isCorrect) score += 1;
            } else {
                const earned = marks[ans.questionId] || 0;
                ans.earned = earned;
                ans.possible = 5;
                score += earned;
                ans.isCorrect = earned > 0;
            }
        });

        sub.score = score;
        sub.status = 'graded';
        Store.set('submissions', submissions);

        const percentage = Math.round((score / sub.totalPossible) * 100);
        const activeQuiz = this.getActiveQuiz();
        const passThreshold = (activeQuiz && activeQuiz.passThreshold) ? activeQuiz.passThreshold : 1;
        const mcqScore = sub.answers.filter(a => a.type === 'MCQ' && a.isCorrect).length;
        const results = Store.get('results') || [];
        
        results.push({
            id: 'RES' + Date.now().toString(),
            studentId: sub.studentId,
            studentName: sub.studentName,
            quizId: sub.quizId,
            score: score,
            totalPossible: sub.totalPossible,
            percentage: percentage,
            passThreshold: passThreshold,
            date: new Date().toISOString(),
            status: mcqScore >= passThreshold ? 'PASS' : 'FAIL',
            breakdown: sub.answers.map(ans => ({
                questionText: ans.questionText,
                earned: ans.type === 'MCQ' ? (ans.isCorrect ? 1 : 0) : ans.earned,
                possible: ans.type === 'MCQ' ? 1 : 5
            }))
        });
        Store.set('results', results);
        return true;
    }

    exportData() {
        return Store.exportData();
    }

    importData(data) {
        return Store.importData(data);
    }
}
