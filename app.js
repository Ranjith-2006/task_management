const STORAGE_KEYS = {
  user: "taskManagerUser",
  tasks: "taskManagerTasks"
};

const authPanel = document.querySelector("#authPanel");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#loginForm");
const logoutBtn = document.querySelector("#logoutBtn");
const taskForm = document.querySelector("#taskForm");
const cancelEditBtn = document.querySelector("#cancelEditBtn");
const filterInput = document.querySelector("#filterInput");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");

const userName = document.querySelector("#userName");
const nameInput = document.querySelector("#nameInput");
const emailInput = document.querySelector("#emailInput");
const taskId = document.querySelector("#taskId");
const titleInput = document.querySelector("#titleInput");
const descriptionInput = document.querySelector("#descriptionInput");
const dueDateInput = document.querySelector("#dueDateInput");
const statusInput = document.querySelector("#statusInput");
const formTitle = document.querySelector("#formTitle");
const submitTaskBtn = document.querySelector("#submitTaskBtn");

const totalCount = document.querySelector("#totalCount");
const pendingCount = document.querySelector("#pendingCount");
const progressCount = document.querySelector("#progressCount");
const doneCount = document.querySelector("#doneCount");

let tasks = loadTasks();

function loadUser() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.user));
}

function saveUser(user) {
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

function loadTasks() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

function showDashboard(user) {
  userName.textContent = user.name;
  authPanel.classList.add("hidden");
  dashboard.classList.remove("hidden");
  renderTasks();
}

function showLogin() {
  authPanel.classList.remove("hidden");
  dashboard.classList.add("hidden");
}

function resetTaskForm() {
  taskForm.reset();
  taskId.value = "";
  formTitle.textContent = "Create Task";
  submitTaskBtn.textContent = "Add Task";
  cancelEditBtn.classList.add("hidden");
}

function normalizeStatus(status) {
  const classes = {
    Pending: "pending",
    "In Progress": "progress",
    Completed: "completed"
  };
  return classes[status] || "pending";
}

function renderStats() {
  totalCount.textContent = tasks.length;
  pendingCount.textContent = tasks.filter((task) => task.status === "Pending").length;
  progressCount.textContent = tasks.filter((task) => task.status === "In Progress").length;
  doneCount.textContent = tasks.filter((task) => task.status === "Completed").length;
}

function renderTasks() {
  const selectedFilter = filterInput.value;
  const visibleTasks = selectedFilter === "All"
    ? tasks
    : tasks.filter((task) => task.status === selectedFilter);

  taskList.innerHTML = "";
  emptyState.classList.toggle("hidden", visibleTasks.length > 0);

  visibleTasks.forEach((task) => {
    const statusClass = normalizeStatus(task.status);
    const card = document.createElement("article");
    card.className = `task-card ${statusClass}`;
    card.innerHTML = `
      <header>
        <div>
          <h3>${escapeHtml(task.title)}</h3>
          <p>${escapeHtml(task.description || "No description added.")}</p>
        </div>
        <div class="card-actions">
          <button class="icon-btn secondary-btn" type="button" data-action="edit" data-id="${task.id}">Edit</button>
          <button class="icon-btn danger-btn" type="button" data-action="delete" data-id="${task.id}">Delete</button>
        </div>
      </header>
      <div class="task-meta">
        <span class="badge ${statusClass}">${task.status}</span>
        <span class="due-date">Due: ${formatDate(task.dueDate)}</span>
      </div>
    `;
    taskList.appendChild(card);
  });

  renderStats();
}

function formatDate(dateValue) {
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const user = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim()
  };
  saveUser(user);
  showDashboard(user);
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.user);
  showLogin();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const currentTask = {
    id: taskId.value || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    dueDate: dueDateInput.value,
    status: statusInput.value
  };

  if (taskId.value) {
    tasks = tasks.map((task) => task.id === taskId.value ? currentTask : task);
  } else {
    tasks.unshift(currentTask);
  }

  saveTasks();
  resetTaskForm();
  renderTasks();
});

cancelEditBtn.addEventListener("click", resetTaskForm);

filterInput.addEventListener("change", renderTasks);

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  const task = tasks.find((item) => item.id === id);

  if (button.dataset.action === "delete") {
    tasks = tasks.filter((item) => item.id !== id);
    saveTasks();
    renderTasks();
    return;
  }

  if (button.dataset.action === "edit" && task) {
    taskId.value = task.id;
    titleInput.value = task.title;
    descriptionInput.value = task.description;
    dueDateInput.value = task.dueDate;
    statusInput.value = task.status;
    formTitle.textContent = "Update Task";
    submitTaskBtn.textContent = "Save Changes";
    cancelEditBtn.classList.remove("hidden");
  }
});

const storedUser = loadUser();

if (storedUser) {
  showDashboard(storedUser);
} else {
  showLogin();
}
