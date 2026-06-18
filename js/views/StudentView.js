import View from './View.js';

export default class StudentView extends View {
    constructor() {
        super();
        this.bindNavigation();
    }

    bindNavigation() {
        const navItems = document.querySelectorAll('#student-dashboard .sidebar-nav .nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                navItems.forEach(nav => nav.classList.remove('active'));
                e.target.classList.add('active');
                
                const targetId = e.target.getAttribute('data-target');
                document.querySelectorAll('#student-dashboard .dashboard-section').forEach(sec => sec.classList.remove('active'));
                document.getElementById(targetId).classList.add('active');
            });
        });
    }

    bindLogout(handler) {
        document.getElementById('btn-student-logout').addEventListener('click', handler);
    }

    setStudentName(name) {
        const el = document.getElementById('student-nav-name');
        if (el) el.textContent = `Welcome, ${name}!`;
    }

    // --- Home / Quiz State ---
    renderHomeState(state, handlerStartQuiz) {
        document.getElementById('no-quiz-card').classList.add('hidden');
        document.getElementById('start-quiz-card').classList.add('hidden');
        document.getElementById('quiz-taking-container').classList.add('hidden');
        document.getElementById('quiz-pending-card').classList.add('hidden');
        document.getElementById('quiz-result-ready-card').classList.add('hidden');

        if (state.status === 'no_quiz') {
            document.getElementById('no-quiz-card').classList.remove('hidden');
        } else if (state.status === 'available') {
            document.getElementById('start-quiz-card').classList.remove('hidden');
            const btn = document.getElementById('btn-start-quiz');
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            newBtn.addEventListener('click', handlerStartQuiz);
        } else if (state.status === 'pending') {
            document.getElementById('quiz-pending-card').classList.remove('hidden');
        } else if (state.status === 'result_ready') {
            document.getElementById('quiz-result-ready-card').classList.remove('hidden');
            const summary = document.getElementById('quiz-result-summary');
            summary.textContent = `You scored ${state.result.score}/${state.result.totalPossible} (${state.result.percentage}%)`;
        }
    }

    bindViewLatestResult(handler) {
        document.getElementById('btn-view-latest-result').addEventListener('click', handler);
    }

    // --- Quiz Taking ---
    startQuiz(quiz, handlerSubmit) {
        document.getElementById('start-quiz-card').classList.add('hidden');
        document.getElementById('quiz-taking-container').classList.remove('hidden');

        let currentQuestionIndex = 0;
        const answers = {};
        const totalQuestions = quiz.questions.length;

        document.getElementById('total-q-num').textContent = totalQuestions;
        let nextBtn = document.getElementById('btn-next-question');
        let submitBtn = document.getElementById('btn-submit-quiz');

        const renderQuestion = () => {
            const q = quiz.questions[currentQuestionIndex];
            document.getElementById('current-q-num').textContent = currentQuestionIndex + 1;
            document.getElementById('quiz-progress').style.width = `${((currentQuestionIndex) / totalQuestions) * 100}%`;
            document.getElementById('q-text').textContent = q.text;

            const mcqOptions = document.getElementById('q-mcq-options');
            const subjInput = document.getElementById('q-subjective-input');
            const subjTextarea = document.getElementById('subj-answer');

            if (q.type === 'MCQ') {
                mcqOptions.classList.remove('hidden');
                subjInput.classList.add('hidden');
                
                this.clearElement(mcqOptions);
                ['A', 'B', 'C', 'D'].forEach(opt => {
                    const label = document.createElement('label');
                    label.style.display = 'block';
                    label.style.marginBottom = '0.5rem';
                    label.innerHTML = `
                        <input type="radio" name="mcq-answer" value="${opt}">
                        <strong>${opt}:</strong> ${q.options[opt]}
                    `;
                    mcqOptions.appendChild(label);
                });
            } else {
                mcqOptions.classList.add('hidden');
                subjInput.classList.remove('hidden');
                subjTextarea.value = '';
            }

            if (currentQuestionIndex === totalQuestions - 1) {
                nextBtn.classList.add('hidden');
                submitBtn.classList.remove('hidden');
            } else {
                nextBtn.classList.remove('hidden');
                submitBtn.classList.add('hidden');
            }
        };

        const saveAnswer = () => {
            const q = quiz.questions[currentQuestionIndex];
            if (q.type === 'MCQ') {
                const checked = document.querySelector('input[name="mcq-answer"]:checked');
                if (checked) {
                    answers[q.id] = checked.value;
                }
            } else {
                answers[q.id] = document.getElementById('subj-answer').value.trim();
            }
        };

        const newNextBtn = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
        nextBtn = newNextBtn; // Reassign so renderQuestion updates the correct node
        nextBtn.addEventListener('click', () => {
            saveAnswer();
            currentQuestionIndex++;
            renderQuestion();
        });

        const newSubmitBtn = submitBtn.cloneNode(true);
        submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);
        submitBtn = newSubmitBtn; // Reassign so renderQuestion updates the correct node
        submitBtn.addEventListener('click', () => {
            saveAnswer();
            handlerSubmit(answers);
        });

        renderQuestion();
    }

    // --- History ---
    renderHistory(history) {
        const tbody = document.querySelector('#my-history-table tbody');
        this.clearElement(tbody);

        history.forEach(res => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${new Date(res.date).toLocaleDateString()}</td>
                <td>${res.score}/${res.totalPossible}</td>
                <td>${res.percentage}%</td>
                <td><span class="badge ${res.status === 'PASS' ? 'badge-success' : 'badge-danger'}">${res.status}</span></td>
                <td><button class="btn btn-sm btn-primary btn-view-res" data-id="${res.id}">View</button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    bindViewHistoryDetail(handler) {
        document.getElementById('my-history-table').addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-view-res')) {
                handler(e.target.getAttribute('data-id'));
            }
        });

        document.getElementById('btn-back-to-history').addEventListener('click', () => {
            document.getElementById('student-result-detail').classList.remove('active');
            document.getElementById('student-home').classList.add('active');
        });
    }

    renderResultDetail(result) {
        document.querySelectorAll('#student-dashboard .dashboard-section').forEach(sec => sec.classList.remove('active'));
        document.getElementById('student-result-detail').classList.add('active');

        document.getElementById('res-score').textContent = `${result.score}/${result.totalPossible}`;
        document.getElementById('res-percentage').textContent = `${result.percentage}%`;
        const statusEl = document.getElementById('res-status');
        statusEl.textContent = result.status;
        statusEl.className = `badge ${result.status === 'PASS' ? 'badge-success' : 'badge-danger'}`;

        const container = document.getElementById('res-questions-list');
        this.clearElement(container);

        result.breakdown.forEach((ans, idx) => {
            const div = document.createElement('div');
            div.className = 'mb-2 p-2 border-radius';
            div.style.background = 'rgba(255,255,255,0.05)';
            div.innerHTML = `
                <p><strong>Q${idx + 1}:</strong> ${ans.questionText}</p>
                <p class="text-sm ${ans.earned === ans.possible ? 'text-success' : 'text-danger'}">Earned: ${ans.earned}/${ans.possible}</p>
            `;
            container.appendChild(div);
        });
    }
}
