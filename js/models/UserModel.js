import Store from '../../Database/Store.js';

export default class UserModel {
    constructor() {
        this.currentUser = Store.get('currentUser') || null;
        this.currentRole = Store.get('currentRole') || null;
    }

    loginStudent(studentId, password) {
        const students = Store.get('students') || [];
        const student = students.find(s => s.id === studentId && s.password === password);
        if (student) {
            this.currentUser = student;
            this.currentRole = 'student';
            Store.set('currentUser', this.currentUser);
            Store.set('currentRole', this.currentRole);
            return true;
        }
        return false;
    }

    loginAdmin(username, password) {
        const admin = Store.get('admin') || { username: 'admin', password: 'admin123', name: 'Muhammad Mustafa' };
        if (admin && admin.username === username && admin.password === password) {
            this.currentUser = { username, name: admin.name || 'Muhammad Mustafa' };
            this.currentRole = 'admin';
            Store.set('currentUser', this.currentUser);
            Store.set('currentRole', this.currentRole);
            return true;
        }
        return false;
    }

    logout() {
        this.currentUser = null;
        this.currentRole = null;
        Store.set('currentUser', null);
        Store.set('currentRole', null);
    }

    getStudents() {
        return Store.get('students') || [];
    }

    addStudent(student) {
        const students = this.getStudents();
        if (students.some(s => s.id === student.id)) {
            throw new Error('Student ID already exists');
        }
        students.push(student);
        Store.set('students', students);
        return true;
    }

    removeStudent(studentId) {
        const students = this.getStudents();
        const index = students.findIndex(s => s.id === studentId);
        if (index > -1) {
            students.splice(index, 1);
            Store.set('students', students);
            return true;
        }
        return false;
    }

    changeAdminPassword(currentPassword, newPassword) {
        const admin = Store.get('admin') || { username: 'admin', password: 'admin123', name: 'Muhammad Mustafa' };
        if (admin.password !== currentPassword) {
            throw new Error('Current password is incorrect');
        }
        admin.password = newPassword;
        Store.set('admin', admin);
        return true;
    }

    changeStudentPassword(studentId, newPassword) {
        const students = this.getStudents();
        const student = students.find(s => s.id === studentId);
        if (!student) {
            throw new Error('Student not found');
        }
        student.password = newPassword;
        Store.set('students', students);
        return true;
    }
}
