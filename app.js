const DUMMY_DEF = [
  {
    id: '1',
    title: 'Complete React Project',
    course: 'Web Development',
    priority: 'High',
    dueDate: '2026-05-15',
    status: 'Pending',
  },
  {
    id: '2',
    title: 'Study for Midterm',
    course: 'Database Systems',
    priority: 'High',
    dueDate: '2026-05-10',
    status: 'Pending',
  },
  {
    id: '3',
    title: 'Read Chapter 4 & 5',
    course: 'Software Engineering',
    priority: 'Medium',
    dueDate: '2026-05-12',
    status: 'Completed',
  },
  {
    id: '4',
    title: 'Write Weekly Reflection',
    course: 'Human Computer Interaction',
    priority: 'Low',
    dueDate: '2026-05-14',
    status: 'Pending',
  }
];

let tasks = [];
let searchQuery = '';
let darkMode = false;

// Initialization
function init() {
  const savedTasks = localStorage.getItem('tasks');
  tasks = savedTasks ? JSON.parse(savedTasks) : DUMMY_DEF;

  const savedMode = localStorage.getItem('darkMode');
  if (savedMode !== null) {
    darkMode = JSON.parse(savedMode);
  } else {
    darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  applyDarkMode();
  renderApp();
  setupEventListeners();
}

function applyDarkMode() {
  if (darkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  localStorage.setItem('darkMode', JSON.stringify(darkMode));
  
  // Update toggle button icon
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.innerHTML = darkMode 
      ? '<i data-lucide="sun" class="w-5 h-5"></i>' 
      : '<i data-lucide="moon" class="w-5 h-5"></i>';
    lucide.createIcons();
  }
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Event Listeners
function setupEventListeners() {
  document.getElementById('theme-toggle').addEventListener('click', () => {
    darkMode = !darkMode;
    applyDarkMode();
  });

  document.getElementById('task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('task-title');
    const courseInput = document.getElementById('task-course');
    const priorityInput = document.getElementById('task-priority');

    const title = titleInput.value;
    const course = courseInput.value;
    const priority = priorityInput.value;
    const dueDate = ''; // Optionally add a due date field to the form later

    if (!title.trim() || !course.trim()) return;

    const newTask = {
      id: Date.now().toString(),
      title,
      course,
      priority,
      dueDate,
      status: 'Pending',
    };

    tasks = [newTask, ...tasks];
    saveTasks();
    renderApp();

    titleInput.value = '';
    courseInput.value = '';
    priorityInput.value = 'Medium';
  });

  document.getElementById('task-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTasks();
  });
}

// Handlers for dynamic elements
window.handleToggleStatus = (id) => {
  tasks = tasks.map((task) =>
    task.id === id
      ? { ...task, status: task.status === 'Completed' ? 'Pending' : 'Completed' }
      : task
  );
  saveTasks();
  renderApp();
};

window.handleDeleteTask = (id) => {
  if (confirm('Are you sure you want to delete this task?')) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderApp();
  }
};

function renderApp() {
  renderStats();
  renderTasks();
}

function renderStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const pending = tasks.filter(t => t.status === 'Pending').length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-pending').textContent = pending;
}

function renderTasks() {
  const taskListEl = document.getElementById('task-list');
  
  let filteredTasks = tasks;
  if (searchQuery) {
    const lowerQuery = searchQuery.toLowerCase();
    filteredTasks = tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(lowerQuery) ||
        task.course.toLowerCase().includes(lowerQuery)
    );
  }

  if (filteredTasks.length === 0) {
    taskListEl.innerHTML = `
      <div class="py-16 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 pb-20">
        <i data-lucide="package-open" class="w-16 h-16 mb-4 opacity-50"></i>
        <h3 class="text-xl font-medium mb-2 text-slate-700 dark:text-slate-300">No tasks found</h3>
        <p class="text-sm">You are all caught up! Enjoy your free time.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  const priorityColors = {
    High: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
    Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    Low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  };

  taskListEl.innerHTML = filteredTasks.map(task => {
    const isCompleted = task.status === 'Completed';
    return `
      <div class="card p-5 group flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-300 ${isCompleted ? 'opacity-70 grayscale-[0.5]' : ''}">
        <div class="flex items-start gap-4 flex-1">
          <button 
            onclick="handleToggleStatus('${task.id}')"
            class="mt-1 text-slate-400 hover:text-emerald-500 transition-colors"
          >
            ${isCompleted 
              ? '<i data-lucide="check-circle-2" class="w-6 h-6 text-emerald-500"></i>' 
              : '<i data-lucide="circle" class="w-6 h-6"></i>'}
          </button>
          <div class="flex-1">
            <h3 class="text-lg font-medium mb-1 transition-all ${isCompleted ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'}">
              ${task.title}
            </h3>
            
            <div class="flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span class="flex items-center gap-1.5">
                <i data-lucide="book-open" class="w-4 h-4"></i>
                ${task.course}
              </span>
              ${task.dueDate ? `
                <span class="flex items-center gap-1.5">
                  <i data-lucide="calendar" class="w-4 h-4"></i>
                  ${task.dueDate}
                </span>
              ` : ''}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4 sm:ml-auto w-full sm:w-auto justify-between sm:justify-end">
          <span class="px-3 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority]}">
            ${task.priority}
          </span>
          
          <button 
            onclick="handleDeleteTask('${task.id}')"
            class="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 opacity-100 sm:opacity-0 group-hover:opacity-100 focus:opacity-100"
            aria-label="Delete task"
          >
            <i data-lucide="trash-2" class="w-5 h-5"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// Start app
document.addEventListener('DOMContentLoaded', init);
