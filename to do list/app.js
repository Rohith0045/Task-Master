import TaskManager from './modules/taskManager.js';
import UIManager from './modules/ui.js';
import Storage from './modules/storage.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Modules
    const taskManager = new TaskManager();
    const uiManager = new UIManager(taskManager);
    
    // Initial Render
    uiManager.init();
});
