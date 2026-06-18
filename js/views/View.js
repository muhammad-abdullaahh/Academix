export default class View {
    constructor() {
        this.appElement = document.getElementById('app');
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.padding = '1rem 1.5rem';
        toast.style.margin = '0.5rem';
        toast.style.borderRadius = '8px';
        toast.style.background = type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6';
        toast.style.color = '#fff';
        toast.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
        toast.style.fontWeight = '500';
        toast.style.opacity = '1';
        toast.style.transition = 'opacity 0.3s ease';

        // Assuming toast-container is positioned fixed in index.html/style.css
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '9999';

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    hideAllViews() {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    }

    showView(viewId) {
        this.hideAllViews();
        const view = document.getElementById(viewId);
        if(view) view.classList.add('active');
    }

    clearElement(element) {
        if(element) {
            while (element.firstChild) {
                element.removeChild(element.firstChild);
            }
        }
    }
}
