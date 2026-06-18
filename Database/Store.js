export default class Store {
    static get(key) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    }

    static set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    static async init() {
        if (!localStorage.getItem('academix_data_initialized')) {
            try {
                const response = await fetch('Database/academix_initial_data.json');
                if (response.ok) {
                    const data = await response.json();

                    Store.set('admin', data.admin || { username: 'admin', password: 'admin123' });
                    Store.set('students', data.students || []);
                    Store.set('questions', data.questions || []);
                    Store.set('activeQuiz', data.activeQuiz || null);
                    Store.set('submissions', data.submissions || []);
                    Store.set('results', data.results || []);

                    localStorage.setItem('academix_data_initialized', 'true');
                } else {
                    console.error("Failed to load initial data", response.statusText);
                    Store._initDefaults();
                }
            } catch (error) {
                console.error("Could not load initial data. Falling back to defaults.", error);
                Store._initDefaults();
            }
        }
    }

    static _initDefaults() {
        Store.set('admin', { username: 'admin', password: 'admin123' });
        Store.set('students', [
            {
                "name": "Sample Student",
                "id": "STU001",
                "password": "pass123"
            }
        ]);
        Store.set('questions', []);
        Store.set('activeQuiz', null);
        Store.set('submissions', []);
        Store.set('results', []);
        localStorage.setItem('academix_data_initialized', 'true');
    }

    static exportData() {
        return {
            admin: Store.get('admin'),
            students: Store.get('students'),
            questions: Store.get('questions'),
            activeQuiz: Store.get('activeQuiz'),
            submissions: Store.get('submissions'),
            results: Store.get('results')
        };
    }

    static importData(data) {
        if (data && data.admin) {
            Store.set('admin', data.admin);
            Store.set('students', data.students || []);
            Store.set('questions', data.questions || []);
            Store.set('activeQuiz', data.activeQuiz || null);
            Store.set('submissions', data.submissions || []);
            Store.set('results', data.results || []);
            return true;
        }
        return false;
    }
}
