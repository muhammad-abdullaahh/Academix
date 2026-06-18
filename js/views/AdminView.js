import View from './View.js';

export default class AdminView extends View {
    constructor() {
        super();
        this.bindNavigation();
    }

    bindNavigation() {
        const navItems = document.querySelectorAll('#admin-dashboard .sidebar-nav .nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                navItems.forEach(nav => nav.classList.remove('active'));
                const currentItem = e.currentTarget;
                currentItem.classList.add('active');
                
                const targetId = currentItem.getAttribute('data-target');
                document.querySelectorAll('#admin-dashboard .dashboard-section').forEach(sec => sec.classList.remove('active'));
                const targetSection = document.getElementById(targetId);
                if (targetSection) targetSection.classList.add('active');
            });
        });
    }

    bindLogout(handler) {
        document.getElementById('btn-admin-logout').addEventListener('click', handler);
    }

    // --- Student Management ---
    bindAddStudent(handler) {
        document.getElementById('btn-add-student').addEventListener('click', () => {
            document.getElementById('add-student-panel').classList.remove('hidden');
        });
        document.getElementById('btn-cancel-add-student').addEventListener('click', () => {
            document.getElementById('add-student-panel').classList.add('hidden');
        });

        document.getElementById('add-student-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('new-student-name').value.trim();
            const id = document.getElementById('new-student-id').value.trim();
            const password = document.getElementById('new-student-password').value;
            handler({ name, id, password });
            
            e.target.reset();
            document.getElementById('add-student-panel').classList.add('hidden');
        });
    }

    renderStudents(students) {
        const tbody = document.querySelector('#students-table tbody');
        this.clearElement(tbody);
        
        students.forEach(student => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.password}</td>
                <td><button class="btn btn-sm btn-primary btn-generate-report" data-id="${student.id}">Generate Report</button></td>
                <td><button class="btn btn-sm btn-danger btn-remove-student" data-id="${student.id}">Remove</button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    bindGenerateStudentReport(handler) {
        const tbody = document.querySelector('#students-table tbody');
        tbody.addEventListener('click', (e) => {
            if (e.target && e.target.classList.contains('btn-generate-report')) {
                const id = e.target.getAttribute('data-id');
                handler(id);
            }
        });
    }

    bindRemoveStudent(handler) {
        const tbody = document.querySelector('#students-table tbody');
        tbody.addEventListener('click', (e) => {
            if (e.target && e.target.classList.contains('btn-remove-student')) {
                const id = e.target.getAttribute('data-id');
                if(confirm('Are you sure you want to remove this student?')) {
                    handler(id);
                }
            }
        });
    }

    // --- Question Bank ---
    bindAddQuestion(handler) {
        const typeSelect = document.getElementById('new-question-type');
        const mcqFields = document.getElementById('mcq-fields');
        const subjFields = document.getElementById('subjective-fields');

        typeSelect.addEventListener('change', (e) => {
            if (e.target.value === 'MCQ') {
                mcqFields.classList.remove('hidden');
                subjFields.classList.add('hidden');
                document.querySelectorAll('#mcq-fields input').forEach(i => i.setAttribute('required', 'true'));
            } else {
                mcqFields.classList.add('hidden');
                subjFields.classList.remove('hidden');
                document.querySelectorAll('#mcq-fields input').forEach(i => i.removeAttribute('required'));
            }
        });

        document.getElementById('btn-add-question').addEventListener('click', () => {
            document.getElementById('add-question-panel').classList.remove('hidden');
        });
        document.getElementById('btn-cancel-add-question').addEventListener('click', () => {
            document.getElementById('add-question-panel').classList.add('hidden');
        });

        document.getElementById('add-question-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const type = typeSelect.value;
            const text = document.getElementById('new-question-text').value.trim();

            const question = { type, text };

            if (type === 'MCQ') {
                question.options = {
                    A: document.getElementById('opt-a').value.trim(),
                    B: document.getElementById('opt-b').value.trim(),
                    C: document.getElementById('opt-c').value.trim(),
                    D: document.getElementById('opt-d').value.trim()
                };
                question.correctOption = document.getElementById('correct-option').value;
            } else {
                question.modelAnswer = document.getElementById('model-answer').value.trim();
            }

            handler(question);
            e.target.reset();
            document.getElementById('add-question-panel').classList.add('hidden');
        });
    }

    bindEditQuestion(handler) {
        document.querySelectorAll('#questions-table .btn-edit-question').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                handler(id);
            });
        });
    }

    bindDeleteQuestion(handler) {
        // Store the handler for later use
        this._deleteHandler = handler;
        const tbody = document.querySelector('#questions-table tbody');
        // Use event delegation to handle dynamically added rows
        tbody.addEventListener('click', (e) => {
            if (e.target && e.target.classList.contains('btn-delete-question')) {
                const id = e.target.getAttribute('data-id');
                if (this._deleteHandler) {
                    this._deleteHandler(id);
                }
            }
        });
    }

    renderQuestions(questions) {
        const tbody = document.querySelector('#questions-table tbody');
        this.clearElement(tbody);

        questions.forEach(q => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="badge ${q.type === 'MCQ' ? 'badge-primary' : 'badge-secondary'}">${q.type}</span></td>
                <td>${q.text.substring(0, 50)}${q.text.length > 50 ? '...' : ''}</td>
                <td>
                    <button class="btn btn-sm btn-danger btn-delete-question" data-id="${q.id}">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // --- Quiz Assignment ---
    bindAssignQuiz(handlerAssign, handlerDeactivate) {
        document.getElementById('assign-quiz-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const checkboxes = document.querySelectorAll('.quiz-question-checkbox:checked');
            const selectedIds = Array.from(checkboxes).map(cb => cb.value);
            const passThreshold = parseInt(document.getElementById('quiz-pass-threshold').value, 10) || 1;
            
            if (selectedIds.length === 0) {
                this.showToast('Please select at least one question', 'error');
                return;
            }

            if (passThreshold > selectedIds.length) {
                this.showToast('Pass threshold cannot exceed selected questions count', 'error');
                return;
            }

            handlerAssign(selectedIds, passThreshold);
        });

        document.getElementById('btn-deactivate-quiz').addEventListener('click', () => {
            handlerDeactivate();
        });

        document.getElementById('btn-select-all-quiz-questions').addEventListener('click', () => {
            document.querySelectorAll('.quiz-question-checkbox').forEach(cb => cb.checked = true);
            this.updateSelectedCount();
        });
        
        document.getElementById('btn-clear-quiz-questions').addEventListener('click', () => {
            document.querySelectorAll('.quiz-question-checkbox').forEach(cb => cb.checked = false);
            this.updateSelectedCount();
        });

        // Add MCQ button navigates to Question Bank section
        document.getElementById('btn-open-add-mcq').addEventListener('click', () => {
            const navItems = document.querySelectorAll('#admin-dashboard .sidebar-nav .nav-item');
            navItems.forEach(nav => nav.classList.remove('active'));
            document.querySelectorAll('#admin-dashboard .dashboard-section').forEach(sec => sec.classList.remove('active'));
            
            // Activate Question Bank tab
            const questionNav = document.querySelector('.nav-item[data-target="admin-questions"]');
            if (questionNav) questionNav.classList.add('active');
            document.getElementById('admin-questions').classList.add('active');
            
            // Also open the add question panel
            const panel = document.getElementById('add-question-panel');
            if (panel) panel.classList.remove('hidden');
        });
    }

    updateSelectedCount() {
        const count = document.querySelectorAll('.quiz-question-checkbox:checked').length;
        document.getElementById('quiz-selected-count').textContent = `${count} selected`;
    }

    renderQuizAssignment(questions, activeQuiz, stats) {
        const picker = document.getElementById('quiz-question-picker');
        this.clearElement(picker);

        questions.forEach(q => {
            const div = document.createElement('div');
            div.className = 'form-group mb-1';
            const isChecked = activeQuiz && activeQuiz.questions.some(aq => aq.id === q.id);
            div.innerHTML = `
                <label style="display:flex; align-items:flex-start; gap:0.5rem; cursor:pointer;">
                    <input type="checkbox" class="quiz-question-checkbox mt-1" value="${q.id}" ${isChecked ? 'checked disabled' : ''}>
                    <span>
                        <strong>[${q.type}]</strong> ${q.text}
                    </span>
                </label>
            `;
            picker.appendChild(div);
        });

        document.querySelectorAll('.quiz-question-checkbox').forEach(cb => {
            cb.addEventListener('change', () => this.updateSelectedCount());
        });
        this.updateSelectedCount();

        const statusDiv = document.getElementById('active-quiz-status');
        const submitBtn = document.getElementById('btn-assign-quiz-submit');
        const deactivateBtn = document.getElementById('btn-deactivate-quiz');
        const thresholdGroup = document.getElementById('quiz-pass-threshold').closest('.form-group');

        if (activeQuiz) {
            const thresholdText = activeQuiz.passThreshold ? `Min. correct to pass: ${activeQuiz.passThreshold}.` : '';
            statusDiv.innerHTML = `<strong>Current Active Quiz:</strong> ${activeQuiz.questions.length} questions. ${thresholdText} Assigned at ${new Date(activeQuiz.assignedAt).toLocaleString()}`;
            submitBtn.classList.add('hidden');
            thresholdGroup.classList.add('hidden');
            deactivateBtn.classList.remove('hidden');
        } else {
            statusDiv.innerHTML = `<strong>Status:</strong> No active quiz.`;
            submitBtn.classList.remove('hidden');
            thresholdGroup.classList.remove('hidden');
            deactivateBtn.classList.add('hidden');
        }

        document.getElementById('summary-total-students').textContent = stats.totalStudents;
        document.getElementById('summary-active-quiz').textContent = stats.activeQuizStatus;
        document.getElementById('summary-submissions').textContent = stats.submissionsCount;
        document.getElementById('summary-pending-graded').textContent = `${stats.pendingCount} / ${stats.gradedCount}`;
    }

    // --- Pending Validations ---
    renderPendingSubmissions(pendingSubmissions, handlerLoadDetail) {
        const badge = document.getElementById('pending-badge');
        if (badge) {
            badge.textContent = pendingSubmissions.length;
            if (pendingSubmissions.length > 0) {
                badge.style.background = '#ef4444';
                badge.style.color = 'white';
            } else {
                badge.style.background = '#6b7280';
                badge.style.color = 'white';
            }
        }

        const tbody = document.querySelector('#pending-validations-table tbody');
        if (!tbody) return;

        this.clearElement(tbody);

        pendingSubmissions.forEach(sub => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${sub.studentName} (${sub.studentId})</td>
                <td>${new Date(sub.submittedAt).toLocaleString()}</td>
                <td><button class="btn btn-sm btn-primary btn-validate" data-id="${sub.id}">Grade Now</button></td>
            `;
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-validate').forEach(btn => {
            btn.addEventListener('click', (e) => {
                handlerLoadDetail(e.target.getAttribute('data-id'));
            });
        });
    }
    renderValidationDetail(submission, handlerGrade) {
        document.getElementById('validation-list').classList.add('hidden');
        const detailView = document.getElementById('validation-detail');
        detailView.classList.remove('hidden');
        detailView.setAttribute('data-subid', submission.id);

        document.getElementById('val-student-name').textContent = `Grading: ${submission.studentName}`;

        const container = document.getElementById('val-questions-container');
        this.clearElement(container);

        submission.answers.forEach((ans, idx) => {
            const div = document.createElement('div');
            div.className = 'mb-2 p-2 border-radius';
            div.style.background = 'rgba(255,255,255,0.05)';

            if (ans.type === 'MCQ') {
                div.innerHTML = `
                    <p><strong>Q${idx + 1}:</strong> ${ans.questionText}</p>
                    <p class="text-sm">Student Answer: ${ans.answer}</p>
                    <p class="text-sm ${ans.isCorrect ? 'text-success' : 'text-danger'}">Auto-graded: ${ans.isCorrect ? '1/1' : '0/1'}</p>
                `;
            } else {
                div.innerHTML = `
                    <p><strong>Q${idx + 1}: [Subjective]</strong> ${ans.questionText}</p>
                    <div class="mb-1 p-1" style="background: rgba(0,0,0,0.2); border-left: 3px solid #3b82f6;">
                        <p class="text-sm text-muted">Model Answer:</p>
                        <p class="text-sm">${ans.modelAnswer || 'No model answer provided.'}</p>
                    </div>
                    <div class="mb-1 p-1" style="background: rgba(0,0,0,0.2); border-left: 3px solid #10b981;">
                        <p class="text-sm text-muted">Student Answer:</p>
                        <p>${ans.answer}</p>
                    </div>
                    <div class="form-group mt-1">
                        <label>Assign Marks (Out of 5)</label>
                        <input type="number" class="val-mark-input" data-qid="${ans.questionId}" min="0" max="5" value="0" required>
                    </div>
                `;
            }
            container.appendChild(div);
        });

        // Add submit button for grading
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-primary mt-2';
        submitBtn.textContent = 'Submit Grades';
        submitBtn.addEventListener('click', () => {
            const marks = {};
            document.querySelectorAll('.val-mark-input').forEach(input => {
                marks[input.getAttribute('data-qid')] = parseInt(input.value, 10);
            });
            if (handlerGrade) handlerGrade(submission.id, marks);
        });
        container.appendChild(submitBtn);
    }

    // --- History ---
    bindHistory(handlerSelectStudent) {
        document.getElementById('history-student-select').addEventListener('change', (e) => {
            handlerSelectStudent(e.target.value);
        });
    }

    renderHistoryStudents(students) {
        const select = document.getElementById('history-student-select');
        select.innerHTML = '<option value="">-- Select a student --</option>';
        students.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = `${s.name} (${s.id})`;
            select.appendChild(opt);
        });
    }

    renderStudentHistory(history) {
        const table = document.getElementById('student-history-table');
        const tbody = table.querySelector('tbody');
        const msg = document.getElementById('no-history-msg');
        
        this.clearElement(tbody);

        if (history.length === 0) {
            table.classList.add('hidden');
            msg.classList.remove('hidden');
        } else {
            table.classList.remove('hidden');
            msg.classList.add('hidden');
            
            history.forEach(res => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${new Date(res.date).toLocaleDateString()}</td>
                    <td>${res.score}/${res.totalPossible}</td>
                    <td>${res.percentage}%</td>
                    <td><span class="badge ${res.status === 'PASS' ? 'badge-success' : 'badge-danger'}">${res.status}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    // --- Settings ---
    bindSettings(handlerExport, handlerImport) {
        document.getElementById('btn-export-data').addEventListener('click', handlerExport);
        document.getElementById('btn-import-data').addEventListener('click', () => {
            const fileInput = document.getElementById('import-file');
            if (fileInput.files.length > 0) {
                handlerImport(fileInput.files[0]);
            } else {
                this.showToast('Please select a TXT file first.', 'error');
            }
        });
    }

    // --- Change Password ---
    bindChangePasswords(handlerAdminPw, handlerStudentPw) {
        document.getElementById('change-admin-password-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const currentPw = document.getElementById('admin-current-pw').value;
            const newPw = document.getElementById('admin-new-pw').value;
            const confirmPw = document.getElementById('admin-confirm-pw').value;

            if (newPw !== confirmPw) {
                this.showToast('New passwords do not match', 'error');
                return;
            }
            if (newPw.length < 4) {
                this.showToast('Password must be at least 4 characters', 'error');
                return;
            }
            handlerAdminPw(currentPw, newPw);
            e.target.reset();
        });

        document.getElementById('change-student-password-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const studentId = document.getElementById('pw-student-select').value;
            const newPw = document.getElementById('student-new-pw').value;
            const confirmPw = document.getElementById('student-confirm-pw').value;

            if (!studentId) {
                this.showToast('Please select a student', 'error');
                return;
            }
            if (newPw !== confirmPw) {
                this.showToast('New passwords do not match', 'error');
                return;
            }
            if (newPw.length < 4) {
                this.showToast('Password must be at least 4 characters', 'error');
                return;
            }
            handlerStudentPw(studentId, newPw);
            e.target.reset();
        });
    }

    renderPasswordStudents(students) {
        const select = document.getElementById('pw-student-select');
        select.innerHTML = '<option value="">-- Select a student --</option>';
        students.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = `${s.name} (${s.id})`;
            select.appendChild(opt);
        });
    }
}
