export default class UserController {
    constructor(userModel, authView, adminView, studentView, routeCallback) {
        this.userModel = userModel;
        this.authView = authView;
        this.adminView = adminView;
        this.studentView = studentView;
        this.routeCallback = routeCallback;
    }

    init() {
        if (this.authView) {
            this.authView.bindLoginStudent(this.handleLoginStudent.bind(this));
            this.authView.bindLoginAdmin(this.handleLoginAdmin.bind(this));
        }
        
        if (this.adminView) {
            this.adminView.bindLogout(this.handleLogout.bind(this));
            this.adminView.bindAddStudent(this.handleAddStudent.bind(this));
            this.adminView.bindRemoveStudent(this.handleDeleteStudent.bind(this));
            this.adminView.bindChangePasswords(
                this.handleChangeAdminPassword.bind(this),
                this.handleChangeStudentPassword.bind(this)
            );
        }
        
        if (this.studentView) {
            this.studentView.bindLogout(this.handleLogout.bind(this));
        }
    }

    handleLoginStudent(id, password) {
        if (this.userModel.loginStudent(id, password)) {
            this.authView.clearInputs();
            this.authView.showToast('Login successful', 'success');
            window.location.href = 'student.html';
        } else {
            this.authView.showToast('Invalid student credentials', 'error');
        }
    }

    handleLoginAdmin(username, password) {
        if (this.userModel.loginAdmin(username, password)) {
            this.authView.clearInputs();
            this.authView.showToast('Admin login successful', 'success');
            this.routeCallback();
        } else {
            this.authView.showToast('Invalid admin credentials', 'error');
        }
    }

    handleLogout() {
        this.userModel.logout();
        if (this.authView) {
            this.authView.showToast('Logged out', 'success');
        } else if (this.adminView) {
            this.adminView.showToast('Logged out', 'success');
        } else if (this.studentView) {
            this.studentView.showToast('Logged out', 'success');
        }
        this.routeCallback();
    }

    handleAddStudent(studentData) {
        try {
            this.userModel.addStudent(studentData);
            this.adminView.showToast('Student added successfully', 'success');
            // We need to re-render the student list, but the list rendering might be handled by AppController
            // We'll let AppController handle it via a callback or just re-render directly.
            // Since AdminView is shared, we can call it here.
            this.adminView.renderStudents(this.userModel.getStudents());
            this.adminView.renderHistoryStudents(this.userModel.getStudents());
        } catch (e) {
            this.adminView.showToast(e.message, 'error');
        }
    }

    handleDeleteStudent(studentId) {
        if (this.userModel.removeStudent(studentId)) {
            this.adminView.showToast('Student removed successfully', 'success');
            this.adminView.renderStudents(this.userModel.getStudents());
            this.adminView.renderHistoryStudents(this.userModel.getStudents());
            this.adminView.renderPasswordStudents(this.userModel.getStudents());
        } else {
            this.adminView.showToast('Error removing student', 'error');
        }
    }

    handleChangeAdminPassword(currentPw, newPw) {
        try {
            this.userModel.changeAdminPassword(currentPw, newPw);
            this.adminView.showToast('Admin password updated successfully', 'success');
        } catch (e) {
            this.adminView.showToast(e.message, 'error');
        }
    }

    handleChangeStudentPassword(studentId, newPw) {
        try {
            this.userModel.changeStudentPassword(studentId, newPw);
            this.adminView.showToast('Student password updated successfully', 'success');
            // Re-render students table to show updated password
            this.adminView.renderStudents(this.userModel.getStudents());
        } catch (e) {
            this.adminView.showToast(e.message, 'error');
        }
    }
}
