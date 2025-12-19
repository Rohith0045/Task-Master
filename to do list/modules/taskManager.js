import Storage from './storage.js';

export default class TaskManager {
    constructor() {
        this.tasks = Storage.getTasks();
    }

    getTasks(filter = 'all') {
        const today = new Date().toISOString().split('T')[0];

        switch (filter) {
            case 'today':
                return this.tasks.filter(task => task.dueDate === today && !task.completed);
            case 'upcoming':
                return this.tasks.filter(task => task.dueDate > today && !task.completed);
            case 'important':
                return this.tasks.filter(task => task.priority === 'high' && !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default: // 'all'
                return this.tasks.filter(task => !task.completed);
        }
    }

    addTask(task) {
        this.tasks.push(task);
        Storage.saveTasks(this.tasks);
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        Storage.saveTasks(this.tasks);
    }

    toggleTask(id) {
        this.tasks = this.tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        Storage.saveTasks(this.tasks);
    }

    editTask(updatedTask) {
        this.tasks = this.tasks.map(task =>
            task.id === updatedTask.id ? updatedTask : task
        );
        Storage.saveTasks(this.tasks);
    }

    getTask(id) {
        return this.tasks.find(task => task.id === id);
    }
}
