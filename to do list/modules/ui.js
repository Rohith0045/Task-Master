import Storage from './storage.js';

export default class UIManager {
    constructor(taskManager) {
        this.taskManager = taskManager;
        this.currentFilter = 'all';
    }

    init() {
        this.initTheme();
        this.initEventListeners();
        this.renderTasks();
        this.updateDateDisplay();
    }

    initTheme() {
        const theme = Storage.getTheme();
        document.documentElement.setAttribute('data-theme', theme);
        this.updateThemeIcon(theme);
    }

    updateThemeIcon(theme) {
        const iconInfo = document.querySelector('.theme-toggle .label');
        const icon = document.querySelector('.theme-toggle .material-icons-round');
        if (theme === 'dark') {
            iconInfo.textContent = 'Dark Mode';
            icon.textContent = 'dark_mode';
        } else {
            iconInfo.textContent = 'Light Mode';
            icon.textContent = 'light_mode';
        }
    }

    initEventListeners() {
        // Theme Toggle
        document.querySelector('.theme-toggle').addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            Storage.saveTheme(newTheme);
            this.updateThemeIcon(newTheme);
        });

        // Navigation Filters
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                document.getElementById('page-title').textContent = btn.textContent.trim();
                this.renderTasks();
            });
        });

        // Modal
        const modal = document.querySelector('.modal-overlay');
        const form = document.getElementById('task-form');

        document.getElementById('add-task-btn').addEventListener('click', () => {
            form.reset();
            document.getElementById('task-id').value = '';
            document.getElementById('modal-title').textContent = 'New Task';
            modal.classList.add('open');
        });

        document.getElementById('close-modal').addEventListener('click', () => modal.classList.remove('open'));
        document.getElementById('cancel-btn').addEventListener('click', () => modal.classList.remove('open'));

        // Form Submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTaskSubmit();
            modal.classList.remove('open');
        });

        // Task List Events (Delegation)
        document.getElementById('tasks-container').addEventListener('click', (e) => {
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;

            const id = taskItem.dataset.id;

            // Delete
            if (e.target.closest('.delete-btn')) {
                // Add fade out animation class, then remove
                taskItem.style.transform = 'translateX(50px)';
                taskItem.style.opacity = '0';
                setTimeout(() => {
                    this.taskManager.deleteTask(id);
                    this.renderTasks();
                }, 300);
            }

            // Edit
            if (e.target.closest('.edit-btn')) {
                this.openEditModal(id);
            }

            // Toggle Complete
            if (e.target.classList.contains('task-checkbox')) {
                this.taskManager.toggleTask(id);
                setTimeout(() => this.renderTasks(), 300); // Small delay to see check animation
            }
        });
    }

    handleTaskSubmit() {
        const id = document.getElementById('task-id').value;
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-desc').value;
        const dueDate = document.getElementById('task-date').value;
        const priority = document.getElementById('task-priority').value;

        const task = {
            id: id || Date.now().toString(),
            title,
            description,
            dueDate,
            priority,
            completed: false, // Default to false for new, will be overwritten if editing and merged logic wasn't simplistic
            createdAt: new Date().toISOString()
        };

        if (id) {
            // Preserve completed status if editing
            const existing = this.taskManager.getTask(id);
            task.completed = existing.completed;
            task.createdAt = existing.createdAt;
            this.taskManager.editTask(task);
        } else {
            this.taskManager.addTask(task);
        }

        this.renderTasks();
    }

    openEditModal(id) {
        const task = this.taskManager.getTask(id);
        document.getElementById('task-id').value = task.id;
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-desc').value = task.description;
        document.getElementById('task-date').value = task.dueDate;
        document.getElementById('task-priority').value = task.priority;

        document.getElementById('modal-title').textContent = 'Edit Task';
        document.querySelector('.modal-overlay').classList.add('open');
    }

    renderTasks() {
        const container = document.getElementById('tasks-container');
        const tasks = this.taskManager.getTasks(this.currentFilter);

        container.innerHTML = '';

        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <span class="material-icons-round">task_alt</span>
                    <h3>No tasks found</h3>
                    <p>You're all caught up!</p>
                </div>
            `;
            return;
        }

        tasks.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'task-item';
            taskEl.dataset.id = task.id;

            taskEl.innerHTML = `
                <div class="checkbox-wrapper">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                </div>
                <div class="task-content">
                    <div class="task-title">${this.escapeHtml(task.title)}</div>
                    <div class="task-meta">
                        <span class="meta-item warning">
                            <span class="material-icons-round">calendar_today</span>
                            ${task.dueDate}
                        </span>
                        <span class="priority-tag priority-${task.priority}">${task.priority}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn">
                        <span class="material-icons-round">edit</span>
                    </button>
                    <button class="action-btn delete-btn">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            `;
            container.appendChild(taskEl);
        });
    }

    updateDateDisplay() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('date-display').textContent = new Date().toLocaleDateString(undefined, options);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
