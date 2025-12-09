// Storage Keys
const STORAGE = {
    USERS: 'users',
    PROJECTS: 'projects',
    TASKS: 'tasks'
};

// State
let currentUser = null;
let users = [];
let projects = [];
let tasks = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEvents();
    checkAuth();
});

// Load from localStorage
function loadData() {
    users = JSON.parse(localStorage.getItem(STORAGE.USERS) || '[]');
    projects = JSON.parse(localStorage.getItem(STORAGE.PROJECTS) || '[]');
    tasks = JSON.parse(localStorage.getItem(STORAGE.TASKS) || '[]');
}

// Save to localStorage
function saveUsers() {
    localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
}

function saveProjects() {
    localStorage.setItem(STORAGE.PROJECTS, JSON.stringify(projects));
}

function saveTasks() {
    localStorage.setItem(STORAGE.TASKS, JSON.stringify(tasks));
}

// Generate ID
function getId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Check Auth
function checkAuth() {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
        currentUser = JSON.parse(saved);
        showApp();
    } else {
        showLogin();
    }
}

// Show Login
function showLogin() {
    document.getElementById('loginModal').classList.remove('hidden');
    document.getElementById('registerModal').classList.add('hidden');
    document.getElementById('app').classList.add('hidden');
}

// Show Register
function showRegister() {
    document.getElementById('loginModal').classList.add('hidden');
    document.getElementById('registerModal').classList.remove('hidden');
}

// Show App
function showApp() {
    document.getElementById('loginModal').classList.add('hidden');
    document.getElementById('registerModal').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    updateUserInfo();
    renderAll();
}

// Update User Info
function updateUserInfo() {
    if (currentUser) {
        document.getElementById('userInfo').textContent = 
            `${currentUser.name} (${currentUser.role})`;
    }
}

// Setup Events
function setupEvents() {
    // Auth
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('showRegister').addEventListener('click', (e) => {
        e.preventDefault();
        showRegister();
    });
    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showLogin();
    });
    document.getElementById('logoutBtn').addEventListener('click', () => {
        currentUser = null;
        localStorage.removeItem('currentUser');
        showLogin();
    });

    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const view = e.target.dataset.view;
            switchView(view);
        });
    });

    // Projects
    document.getElementById('createProjectBtn1').addEventListener('click', () => openProjectModal());
    document.getElementById('createProjectBtn2').addEventListener('click', () => openProjectModal());
    document.getElementById('projectForm').addEventListener('submit', handleProjectSubmit);
    document.getElementById('cancelProject').addEventListener('click', () => {
        document.getElementById('projectModal').classList.add('hidden');
    });

    // Tasks
    document.getElementById('createTaskBtn').addEventListener('click', () => openTaskModal());
    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
    document.getElementById('cancelTask').addEventListener('click', () => {
        document.getElementById('taskModal').classList.add('hidden');
    });
    document.getElementById('projectFilter').addEventListener('change', renderTasks);

    // Modal closes
    document.querySelectorAll('.close').forEach(close => {
        close.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.add('hidden');
        });
    });
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = { id: user.id, name: user.name, email: user.email, role: user.role };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showApp();
        alert('Login successful!');
    } else {
        alert('Invalid email or password');
    }
}

// Handle Register
function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;

    if (users.find(u => u.email === email)) {
        alert('Email already exists');
        return;
    }

    const user = {
        id: getId(),
        name,
        email,
        password,
        role
    };

    users.push(user);
    saveUsers();
    alert('Registration successful! Please login.');
    showLogin();
    document.getElementById('loginEmail').value = email;
}

// Switch View
function switchView(view) {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    document.querySelector(`[data-view="${view}"]`).classList.add('active');
    document.getElementById(`${view}View`).classList.add('active');

    if (view === 'dashboard') {
        renderDashboard();
    } else if (view === 'projects') {
        renderProjects();
    } else if (view === 'tasks') {
        renderTasks();
    } else if (view === 'team') {
        renderTeam();
    }
}

// Render All
function renderAll() {
    renderDashboard();
    renderProjects();
    renderTasks();
    renderTeam();
    updateProjectFilter();
}

// Render Dashboard
function renderDashboard() {
    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    const todo = tasks.filter(t => t.status === 'To Do').length;
    const inProgress = tasks.filter(t => t.status === 'In Progress').length;
    const done = tasks.filter(t => t.status === 'Done').length;
    const progress = totalTasks > 0 ? Math.round((done / totalTasks) * 100) : 0;

    document.getElementById('totalProjects').textContent = totalProjects;
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('progressPercent').textContent = progress + '%';
    document.getElementById('todoCount').textContent = todo;
    document.getElementById('inProgressCount').textContent = inProgress;
    document.getElementById('doneCount').textContent = done;
}

// Render Projects
function renderProjects() {
    const list = document.getElementById('projectsList');
    list.innerHTML = '';

    projects.forEach(project => {
        const projectTasks = tasks.filter(t => t.projectId === project.id);
        const done = projectTasks.filter(t => t.status === 'Done').length;
        const progress = projectTasks.length > 0 ? Math.round((done / projectTasks.length) * 100) : 0;
        const members = project.members.map(id => users.find(u => u.id === id)).filter(Boolean);

        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
            <h3>${project.name}</h3>
            <p>${project.description || 'No description'}</p>
            <p><strong>Progress:</strong> ${progress}%</p>
            <p><strong>Members:</strong> ${members.map(m => m.name).join(', ') || 'None'}</p>
            <div class="project-actions">
                ${currentUser.role === 'Admin' || project.adminId === currentUser.id ? 
                    `<button onclick="editProject('${project.id}')">Edit</button>
                     <button onclick="deleteProject('${project.id}')" style="background: #f44336; color: white;">Delete</button>` : ''}
            </div>
        `;
        list.appendChild(card);
    });
}

// Render Tasks
function renderTasks() {
    const todoList = document.getElementById('todoTasks');
    const inProgressList = document.getElementById('inProgressTasks');
    const doneList = document.getElementById('doneTasks');

    [todoList, inProgressList, doneList].forEach(list => list.innerHTML = '');

    const filter = document.getElementById('projectFilter').value;
    const filteredTasks = filter ? tasks.filter(t => t.projectId === filter) : tasks;

    filteredTasks.forEach(task => {
        const assigned = users.find(u => u.id === task.assignedTo);
        const project = projects.find(p => p.id === task.projectId);

        const item = document.createElement('div');
        item.className = 'task-item';
        item.draggable = true;
        item.dataset.taskId = task.id;
        item.dataset.status = task.status;
        item.innerHTML = `
            <h4>${task.title}</h4>
            <p>${task.description || 'No description'}</p>
            <p><small>Project: ${project ? project.name : 'Unknown'}</small></p>
            <p><small>Assigned: ${assigned ? assigned.name : 'Unassigned'}</small></p>
            <div class="task-actions">
                <button onclick="editTask('${task.id}')">Edit</button>
                ${currentUser.role === 'Admin' ? 
                    `<button onclick="deleteTask('${task.id}')" style="background: #f44336; color: white;">Delete</button>` : ''}
            </div>
        `;

        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('taskId', task.id);
        });

        if (task.status === 'To Do') {
            todoList.appendChild(item);
        } else if (task.status === 'In Progress') {
            inProgressList.appendChild(item);
        } else {
            doneList.appendChild(item);
        }
    });

    setupDragDrop();
}

// Setup Drag Drop
function setupDragDrop() {
    const columns = ['todoTasks', 'inProgressTasks', 'doneTasks'];
    const statuses = ['To Do', 'In Progress', 'Done'];

    columns.forEach((colId, index) => {
        const col = document.getElementById(colId);
        col.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        col.addEventListener('drop', (e) => {
            e.preventDefault();
            const taskId = e.dataTransfer.getData('taskId');
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.status = statuses[index];
                saveTasks();
                renderTasks();
                renderDashboard();
            }
        });
    });
}

// Render Team
function renderTeam() {
    const list = document.getElementById('teamList');
    list.innerHTML = '';

    users.forEach(user => {
        const card = document.createElement('div');
        card.className = 'team-card';
        card.innerHTML = `
            <div class="avatar">${user.name.charAt(0).toUpperCase()}</div>
            <h3>${user.name}</h3>
            <p>${user.role}</p>
            <p>${user.email}</p>
        `;
        list.appendChild(card);
    });
}

// Update Project Filter
function updateProjectFilter() {
    const filter = document.getElementById('projectFilter');
    filter.innerHTML = '<option value="">All Projects</option>';
    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        filter.appendChild(option);
    });
}

// Open Project Modal
function openProjectModal(projectId = null) {
    const modal = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const title = document.getElementById('projectModalTitle');

    if (projectId) {
        const project = projects.find(p => p.id === projectId);
        if (project) {
            title.textContent = 'Edit Project';
            document.getElementById('projectId').value = project.id;
            document.getElementById('projectName').value = project.name;
            document.getElementById('projectDescription').value = project.description || '';
            populateMembers(project.members || []);
        }
    } else {
        title.textContent = 'New Project';
        form.reset();
        document.getElementById('projectId').value = '';
        populateMembers([]);
    }

    modal.classList.remove('hidden');
}

// Populate Members
function populateMembers(selected) {
    const container = document.getElementById('membersCheckboxes');
    container.innerHTML = '';

    users.forEach(user => {
        const label = document.createElement('label');
        label.innerHTML = `
            <input type="checkbox" value="${user.id}" ${selected.includes(user.id) ? 'checked' : ''}>
            ${user.name} (${user.role})
        `;
        container.appendChild(label);
    });
}

// Handle Project Submit
function handleProjectSubmit(e) {
    e.preventDefault();
    const projectId = document.getElementById('projectId').value;
    const name = document.getElementById('projectName').value;
    const description = document.getElementById('projectDescription').value;
    const selected = Array.from(document.querySelectorAll('#membersCheckboxes input:checked'))
        .map(cb => cb.value);

    if (projectId) {
        const project = projects.find(p => p.id === projectId);
        if (project) {
            project.name = name;
            project.description = description;
            project.members = selected;
            saveProjects();
            document.getElementById('projectModal').classList.add('hidden');
            renderAll();
            alert('Project updated!');
        }
    } else {
        const project = {
            id: getId(),
            name,
            description,
            adminId: currentUser.id,
            members: selected
        };
        projects.push(project);
        saveProjects();
        document.getElementById('projectModal').classList.add('hidden');
        renderAll();
        alert('Project created!');
    }
}

// Edit Project
function editProject(id) {
    openProjectModal(id);
}

// Delete Project
function deleteProject(id) {
    if (confirm('Delete this project? All tasks will be deleted too.')) {
        projects = projects.filter(p => p.id !== id);
        tasks = tasks.filter(t => t.projectId !== id);
        saveProjects();
        saveTasks();
        renderAll();
        alert('Project deleted!');
    }
}

// Open Task Modal
function openTaskModal(taskId = null) {
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const title = document.getElementById('taskModalTitle');

    // Populate projects
    const projectSelect = document.getElementById('taskProjectId');
    projectSelect.innerHTML = '<option value="">Select Project</option>';
    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });

    // Populate users
    const userSelect = document.getElementById('taskAssignedTo');
    userSelect.innerHTML = '<option value="">Assign To</option>';
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.name} (${user.role})`;
        userSelect.appendChild(option);
    });

    if (taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            title.textContent = 'Edit Task';
            document.getElementById('taskId').value = task.id;
            document.getElementById('taskProjectId').value = task.projectId;
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskAssignedTo').value = task.assignedTo;
            document.getElementById('taskStatus').value = task.status;
        }
    } else {
        title.textContent = 'New Task';
        form.reset();
        document.getElementById('taskId').value = '';
    }

    modal.classList.remove('hidden');
}

// Handle Task Submit
function handleTaskSubmit(e) {
    e.preventDefault();
    const taskId = document.getElementById('taskId').value;
    const projectId = document.getElementById('taskProjectId').value;
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const assignedTo = document.getElementById('taskAssignedTo').value;
    const status = document.getElementById('taskStatus').value;

    if (taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.title = title;
            task.description = description;
            task.projectId = projectId;
            task.assignedTo = assignedTo;
            task.status = status;
            saveTasks();
            document.getElementById('taskModal').classList.add('hidden');
            renderTasks();
            renderDashboard();
            alert('Task updated!');
        }
    } else {
        const task = {
            id: getId(),
            title,
            description,
            projectId,
            assignedTo,
            status: status || 'To Do'
        };
        tasks.push(task);
        saveTasks();
        document.getElementById('taskModal').classList.add('hidden');
        renderTasks();
        renderDashboard();
        alert('Task created!');
    }
}

// Edit Task
function editTask(id) {
    openTaskModal(id);
}

// Delete Task
function deleteTask(id) {
    if (confirm('Delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        renderDashboard();
        alert('Task deleted!');
    }
}

// Make functions global for onclick
window.editProject = editProject;
window.deleteProject = deleteProject;
window.editTask = editTask;
window.deleteTask = deleteTask;

