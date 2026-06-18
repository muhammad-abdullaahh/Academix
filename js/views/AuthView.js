import View from './View.js';

export default class AuthView extends View {
    constructor() {
        super();
        this.btnShowStudent = document.getElementById('btn-show-student-login');
        this.btnShowAdmin = document.getElementById('btn-show-admin-login');
        this.studentForm = document.getElementById('student-login-form');
        this.adminForm = document.getElementById('admin-login-form');

        this.bindEvents();
    }

    bindEvents() {
        if(this.btnShowStudent) {
            this.btnShowStudent.addEventListener('click', () => this.toggleForm('student'));
        }
        if(this.btnShowAdmin) {
            this.btnShowAdmin.addEventListener('click', () => this.toggleForm('admin'));
        }
    }

    toggleForm(type) {
        if (type === 'student') {
            this.btnShowStudent.classList.add('active');
            this.btnShowAdmin.classList.remove('active');
            this.studentForm.classList.add('active');
            this.adminForm.classList.remove('active');
            
            this.studentForm.style.display = 'block';
            this.adminForm.style.display = 'none';
        } else {
            this.btnShowAdmin.classList.add('active');
            this.btnShowStudent.classList.remove('active');
            this.adminForm.classList.add('active');
            this.studentForm.classList.remove('active');
            
            this.adminForm.style.display = 'block';
            this.studentForm.style.display = 'none';
        }
    }

    bindLoginStudent(handler) {
        if(this.studentForm) {
            this.studentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const id = document.getElementById('student-id').value.trim();
                const password = document.getElementById('student-password').value;
                handler(id, password);
            });
        }
    }

    bindLoginAdmin(handler) {
        if(this.adminForm) {
            this.adminForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('admin-username').value.trim();
                const password = document.getElementById('admin-password').value;
                handler(username, password);
            });
        }
    }

    clearInputs() {
        if(document.getElementById('student-id')) document.getElementById('student-id').value = '';
        if(document.getElementById('student-password')) document.getElementById('student-password').value = '';
        if(document.getElementById('admin-username')) document.getElementById('admin-username').value = '';
        if(document.getElementById('admin-password')) document.getElementById('admin-password').value = '';
    }
}
