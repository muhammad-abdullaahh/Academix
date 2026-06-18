export default class AppController {
    constructor(appModel, userModel, authView, adminView, studentView) {
        this.model = appModel;
        this.userModel = userModel;
        this.authView = authView;
        this.adminView = adminView;
        this.studentView = studentView;
    }

    async init() {
        await this.model.init();
        
                // Bind Admin Events (Quiz/Settings)
        if (this.adminView) {
            this.adminView.bindAddQuestion(this.handleAddQuestion.bind(this));
            this.adminView.bindEditQuestion(this.handleEditQuestion.bind(this));
            this.adminView.bindDeleteQuestion(this.handleDeleteQuestion.bind(this));
            this.adminView.bindAssignQuiz(this.handleAssignQuiz.bind(this), this.handleDeactivateQuiz.bind(this));

            this.adminView.bindHistory(this.handleAdminHistorySelect.bind(this));
            this.adminView.bindSettings(this.handleExportData.bind(this), this.handleImportData.bind(this));
            this.adminView.bindGenerateStudentReport(this.handleGenerateStudentReport.bind(this));
        }

        
        // Bind Student Events (Quiz/Results)
        if (this.studentView) {
            this.studentView.bindViewLatestResult(this.handleStudentViewLatestResult.bind(this));
            this.studentView.bindViewHistoryDetail(this.handleStudentViewHistoryDetail.bind(this));
        }
    }



    handleDeleteQuestion(questionId) {
        this.model.deleteQuestion(questionId);
        this.adminView.showToast('Question deleted', 'success');
        this.adminView.renderQuestions(this.model.getQuestions());
        this.adminView.renderQuizAssignment(this.model.getQuestions(), this.model.getActiveQuiz(), this.model.getSummaryStats());
    }

    handleEditQuestion(questionId) {
        // Placeholder: implement edit UI flow as needed
        this.adminView.showToast('Edit functionality not yet implemented', 'info');
    }
    loadAdminData() {
        this.adminView.renderStudents(this.userModel.getStudents());
        this.adminView.renderQuestions(this.model.getQuestions());
        this.adminView.renderQuizAssignment(this.model.getQuestions(), this.model.getActiveQuiz(), this.model.getSummaryStats());
        
        const pending = this.model.getPendingSubmissions();
        this.adminView.renderPendingSubmissions(pending, this.handleLoadValidationDetail.bind(this));

        this.adminView.renderHistoryStudents(this.userModel.getStudents());
        this.adminView.renderPasswordStudents(this.userModel.getStudents());
    }

    handleAddQuestion(questionData) {
        this.model.addQuestion(questionData);
        this.adminView.showToast('Question added', 'success');
        this.adminView.renderQuestions(this.model.getQuestions());
        this.adminView.renderQuizAssignment(this.model.getQuestions(), this.model.getActiveQuiz(), this.model.getSummaryStats());
    }

    handleAssignQuiz(questionIds, passThreshold) {
        this.model.assignQuiz(questionIds, passThreshold);
        this.adminView.showToast('Quiz assigned successfully', 'success');
        this.adminView.renderQuizAssignment(this.model.getQuestions(), this.model.getActiveQuiz(), this.model.getSummaryStats());
    }

    handleDeactivateQuiz() {
        this.model.deactivateQuiz();
        this.adminView.showToast('Quiz deactivated', 'success');
        this.adminView.renderQuizAssignment(this.model.getQuestions(), this.model.getActiveQuiz(), this.model.getSummaryStats());
    }



    handleAdminHistorySelect(studentId) {
        if (!studentId) {
            this.adminView.renderStudentHistory([]);
            return;
        }
        const history = this.model.getStudentHistory(studentId);
        this.adminView.renderStudentHistory(history);
    }

    handleGenerateStudentReport(studentId) {
        const student = this.userModel.getStudents().find(s => s.id === studentId);
        if (!student) return;

        const history = this.model.getStudentHistory(studentId);
        
        let report = `=======================================\n`;
        report += `           STUDENT REPORT\n`;
        report += `=======================================\n`;
        report += `Name: ${student.name}\n`;
        report += `ID:   ${student.id}\n`;
        report += `Date: ${new Date().toLocaleString()}\n`;
        report += `---------------------------------------\n\n`;
        
        if (history.length === 0) {
            report += `No quizzes have been attempted by this student yet.\n`;
        } else {
            report += `QUIZ HISTORY:\n\n`;
            history.forEach((res, index) => {
                report += `Quiz #${index + 1} (Completed on: ${new Date(res.date).toLocaleString()})\n`;
                report += `  Status:      ${res.status}\n`;
                report += `  Score:       ${res.score} / ${res.totalPossible}\n`;
                report += `  Percentage:  ${res.percentage}%\n`;
                report += `  Breakdown:\n`;
                res.breakdown.forEach((ans, i) => {
                    report += `    Q${i+1}: ${ans.earned}/${ans.possible} marks\n`;
                });
                report += `\n`;
            });
            
            const totalScore = history.reduce((acc, curr) => acc + curr.score, 0);
            const totalPossible = history.reduce((acc, curr) => acc + curr.totalPossible, 0);
            const overallPercentage = Math.round((totalScore / totalPossible) * 100);
            
            report += `---------------------------------------\n`;
            report += `OVERALL PERFORMANCE:\n`;
            report += `Total Score:   ${totalScore} / ${totalPossible}\n`;
            report += `Overall %:     ${overallPercentage}%\n`;
            report += `=======================================\n`;
        }

        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `student_report_${studentId}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    handleExportData() {
        const data = this.model.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `academix_backup_${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    handleImportData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (this.model.importData(data)) {
                    this.adminView.showToast('Data imported successfully', 'success');
                    this.loadAdminData();
                } else {
                    this.adminView.showToast('Invalid backup file format', 'error');
                }
            } catch (err) {
                this.adminView.showToast('Error parsing file', 'error');
            }
        };
        reader.readAsText(file);
    }

    // --- Student Actions ---
    loadStudentData() {
        this.studentView.setStudentName(this.userModel.currentUser.name);
        this.updateStudentHomeState();
        this.studentView.renderHistory(this.model.getStudentHistory(this.userModel.currentUser.id));
    }

    updateStudentHomeState() {
        const activeQuiz = this.model.getActiveQuiz();
        const pending = this.model.getStudentPendingSubmission();
        const latestResult = this.model.getStudentLatestResult();

        let state = { status: 'no_quiz' };

        if (!activeQuiz) {
            state.status = 'no_quiz';
        } else if (latestResult) {
            state = { status: 'result_ready', result: latestResult };
        } else if (pending) {
            state.status = 'pending';
        } else {
            state.status = 'available';
        }

        this.studentView.renderHomeState(state, () => {
            this.studentView.startQuiz(activeQuiz, this.handleStudentSubmitQuiz.bind(this));
        });
    }

    handleStudentSubmitQuiz(answers) {
        if (this.model.submitQuiz(answers)) {
            this.studentView.showToast('Quiz submitted successfully', 'success');
            this.updateStudentHomeState();
            this.studentView.renderHistory(this.model.getStudentHistory(this.userModel.currentUser.id));
        }
    }

    handleStudentViewLatestResult() {
        const res = this.model.getStudentLatestResult();
        if (res) {
            this.studentView.renderResultDetail(res);
        }
    }

    handleStudentViewHistoryDetail(resultId) {
        const history = this.model.getStudentHistory(this.userModel.currentUser.id);
        const res = history.find(r => r.id === resultId);
        if (res) {
            this.studentView.renderResultDetail(res);
        }
    }

    // --- Validation Actions ---
    handleLoadValidationDetail(subId) {
        const submission = this.model.getSubmission(subId);
        if (submission) {
            this.adminView.renderValidationDetail(submission, this.handleGradeSubmission.bind(this));
        }
    }

    handleGradeSubmission(subId, marks) {
        if (this.model.gradeSubmission(subId, marks)) {
            this.adminView.showToast('Grades submitted successfully', 'success');
            this.loadAdminData();
            document.getElementById('validation-list').classList.remove('hidden');
            document.getElementById('validation-detail').classList.add('hidden');
        }
    }
}
