import AppModel from './models/AppModel.js';
import UserModel from './models/UserModel.js';
import AppController from './controllers/AppController.js';
import UserController from './controllers/UserController.js';
import AuthView from './views/AuthView.js';
import AdminView from './views/AdminView.js';
import StudentView from './views/StudentView.js';
import Store from '../Database/Store.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize DB/Store
    await Store.init();

    // 2. Instantiate Models
    const userModel = new UserModel();
    const appModel = new AppModel(userModel);

    const path = window.location.pathname;

    // 3. Central Routing Logic
    const route = () => {
        if (!userModel.currentUser) {
            if (!path.endsWith('index.html') && path !== '/' && !path.endsWith('Academix/')) {
                window.location.href = 'index.html';
            }
        } else if (userModel.currentRole === 'admin') {
            if (!path.endsWith('admin.html')) {
                window.location.href = 'admin.html';
            }
        } else if (userModel.currentRole === 'student') {
            if (!path.endsWith('student.html')) {
                window.location.href = 'student.html';
            }
        }
    };

    // 4. Initialize Specific Page based on Path
    if (path.endsWith('index.html') || path === '/' || path.endsWith('Academix/')) {
        const authView = new AuthView();
        const userController = new UserController(userModel, authView, null, null, route);
        userController.init();
        route();
    } 
    else if (path.endsWith('admin.html')) {
        const adminView = new AdminView();
        const userController = new UserController(userModel, null, adminView, null, route);
        const appController = new AppController(appModel, userModel, null, adminView, null);
        
        userController.init();
        await appController.init();
        
        if (userModel.currentUser && userModel.currentRole === 'admin') {
            appController.loadAdminData();
        } else {
            route(); // Redirect if not authorized
        }
    } 
    else if (path.endsWith('student.html')) {
        const studentView = new StudentView();
        const userController = new UserController(userModel, null, null, studentView, route);
        const appController = new AppController(appModel, userModel, null, null, studentView);
        
        userController.init();
        await appController.init();
        
        if (userModel.currentUser && userModel.currentRole === 'student') {
            appController.loadStudentData();
        } else {
            route(); // Redirect if not authorized
        }
    }
});

// Disable right-click globally to prevent user from easily inspecting element
document.addEventListener('contextmenu', event => event.preventDefault());
