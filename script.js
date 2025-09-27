class TaskManager {

    constructor() {
        this.tasks = [];
        this.editingId = null;
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        // Optionally load demo tasks here
        // this.loadTasksFromData([{title: 'Sample Task', description: 'Try editing or completing me!', priority: 'high', dueDate: '', completed: false}]);
        this.render();
        this.updateStats();
    }

    bindEvents() {
        // Add task button
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.handleSubmit();
        });

        // Cancel edit button
        document.getElementById('cancelEditBtn').addEventListener('click', () => {
            this.cancelEdit();
        });

        // Enter key to submit
        document.getElementById('taskTitle').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSubmit();
            }
        });

        // Filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Robust event delegation for task actions
        document.getElementById('taskList').addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            const taskItem = btn.closest('.task-item');
            if (!taskItem) return;
            const id = Number(taskItem.dataset.id);
            if (btn.classList.contains('btn-complete')) {
                this.toggleComplete(id);
            } else if (btn.classList.contains('btn-undo')) {
                this.toggleComplete(id);
            } else if (btn.classList.contains('btn-edit')) {
                this.editTask(id);
            } else if (btn.classList.contains('btn-delete')) {
                this.deleteTask(id);
            }
        });
    }

    handleSubmit() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const dueDate = document.getElementById('taskDueDate').value;

        if (!title) {
            alert('Please enter a task title!');
            return;
        }

        if (this.editingId) {
            this.updateTask(this.editingId, { title, description, priority, dueDate });
        } else {
            this.addTask({ title, description, priority, dueDate });
        }

        this.clearForm();
    }

    addTask(taskData) {
        const task = {
            id: Date.now() + Math.floor(Math.random() * 10000),
            title: taskData.title,
            description: taskData.description,
            priority: taskData.priority,
            dueDate: taskData.dueDate,
            completed: !!taskData.completed,
            createdAt: taskData.createdAt || new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.render();
        this.updateStats();
        if (!taskData.silent) alert('Task added successfully!');
    }

    // Load tasks from an array of objects
    loadTasksFromData(tasksArray) {
        if (!Array.isArray(tasksArray)) return;
        for (const t of tasksArray) {
            this.addTask({
                title: t.title || '',
                description: t.description || '',
                priority: t.priority || 'medium',
                dueDate: t.dueDate || '',
                completed: !!t.completed,
                createdAt: t.createdAt || new Date().toISOString(),
                silent: true
            });
        }
        this.render();
        this.updateStats();
    }

    updateTask(id, updates) {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
            this.tasks[index] = { ...this.tasks[index], ...updates };
            this.render();
            this.updateStats();
            alert('Task updated successfully!');
        }
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.render();
            this.updateStats();
            
            if (this.editingId === id) {
                this.cancelEdit();
            }
        }
    }

    toggleComplete(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.render();
            this.updateStats();
        }
    }

    editTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description;
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskDueDate').value = task.dueDate;
            
            this.editingId = id;
            document.getElementById('formTitle').textContent = 'Edit Task';
            document.getElementById('addTaskBtn').textContent = 'Update Task';
            document.getElementById('cancelEditBtn').style.display = 'block';
            
            document.getElementById('taskTitle').focus();
            this.render();
        }
    }

    cancelEdit() {
        this.editingId = null;
        document.getElementById('formTitle').textContent = 'Add New Task';
        document.getElementById('addTaskBtn').textContent = 'Add Task';
        document.getElementById('cancelEditBtn').style.display = 'none';
        this.clearForm();
        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'high':
                return this.tasks.filter(task => task.priority === 'high');
            default:
                return this.tasks;
        }
    }

    render() {
        const taskList = document.getElementById('taskList');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <h3>No tasks found!</h3>
                    <p>Add some tasks or change the filter to see your tasks here.</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''} ${this.editingId === task.id ? 'editing' : ''}" data-id="${task.id}">
                <div class="task-header">
                    <div>
                        <div class="task-title">${this.escapeHtml(task.title)}</div>
                        <div class="task-meta">
                            <span class="priority-badge priority-${task.priority}">
                                ${task.priority} priority
                            </span>
                            ${task.dueDate ? `• Due: ${this.formatDate(task.dueDate)}` : ''}
                            • Created: ${this.formatDate(task.createdAt, true)}
                        </div>
                    </div>
                </div>
                
                ${task.description ? `
                    <div class="task-description">
                        ${this.escapeHtml(task.description)}
                    </div>
                ` : ''}
                
                <div class="task-actions">
                    <button class="btn btn-small ${task.completed ? 'btn-undo' : 'btn-complete'}">
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="btn btn-small btn-edit">Edit</button>
                    <button class="btn btn-small btn-delete">Delete</button>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('completionRate').textContent = rate + '%';
        
        document.getElementById('progressFill').style.width = rate + '%';
        document.getElementById('progressText').textContent = rate + '% Complete';
    }

    clearForm() {
        document.getElementById('taskTitle').value = '';
        document.getElementById('taskDescription').value = '';
        document.getElementById('taskPriority').value = 'medium';
        document.getElementById('taskDueDate').value = '';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString, includeTime = false) {
        const date = new Date(dateString);
        if (includeTime) {
            return date.toLocaleString();
        }
        return date.toLocaleDateString();
    }
}

// Initialize the task manager
const taskManager = new TaskManager();

// Example: load tasks from data (uncomment to use)
// taskManager.loadTasksFromData([
//   {title: 'Buy groceries', description: 'Milk, Bread, Eggs', priority: 'high', dueDate: '2025-09-30', completed: false},
//   {title: 'Read a book', description: 'Finish reading the novel', priority: 'medium', dueDate: '', completed: false}
// ]);
