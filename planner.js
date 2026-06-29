
let tasks = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    initTaskForm();
    initFilters();
    renderTasks();
});

function loadTasks() {
    const savedTasks = localStorage.getItem('studyPlannerTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

function saveTasks() {
    localStorage.setItem('studyPlannerTasks', JSON.stringify(tasks));
}

function initTaskForm() {
    const form = document.getElementById('taskForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDesc').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const deadline = document.getElementById('taskDeadline').value;
        const subject = document.getElementById('taskSubject').value;
        
        if (!title || !deadline) {
            alert('Please fill in all required fields (Title and Deadline)');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            title,
            description,
            priority,
            deadline,
            subject,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.unshift(newTask);
        saveTasks();
        renderTasks();
        form.reset();
    });
}

function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            renderTasks();
        });
    });
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;
    
    let filteredTasks = tasks;
    
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    } else if (currentFilter === 'high' || currentFilter === 'medium' || currentFilter === 'low') {
        filteredTasks = tasks.filter(t => t.priority === currentFilter);
    }
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3>No tasks found</h3>
                <p>Add your first study task to get started!</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => `
        <div class="task-item fade-in ${task.completed ? 'completed' : ''}">
            <div class="task-info">
                <h4>${escapeHtml(task.title)}</h4>
                ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ''}
                <div class="task-meta">
                    <span class="task-priority ${task.priority}">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                    ${task.subject ? `<span class="tag">${escapeHtml(task.subject)}</span>` : ''}
                    <span class="task-deadline">📅 ${formatDate(task.deadline)}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="task-btn complete" onclick="toggleComplete(${task.id})" title="Mark as ${task.completed ? 'incomplete' : 'complete'}">
                    ${task.completed ? '↩️' : '✓'}
                </button>
                <button class="task-btn delete" onclick="deleteTask(${task.id})" title="Delete task">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
    
    setTimeout(() => {
        document.querySelectorAll('.task-item.fade-in').forEach(el => {
            el.classList.add('visible');
        });
    }, 50);
}

function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
