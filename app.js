const STORAGE_KEY = "nexora_atf_tasks_v1";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "all";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const prioritySelect = document.getElementById("priority-select");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  taskList.innerHTML = "";

  if (filteredTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No tasks in this view.";
    taskList.appendChild(empty);
  } else {
    filteredTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item ${task.completed ? "completed" : ""}`;

      li.innerHTML = `
        <div class="task-left">
          <input type="checkbox" ${task.completed ? "checked" : ""} aria-label="Toggle task" />
          <span class="priority-dot priority-${task.priority}" title="Priority: ${task.priority}"></span>
          <span class="task-text"></span>
        </div>
        <div class="task-actions">
          <button class="icon-btn edit-btn">Edit</button>
          <button class="icon-btn delete-btn">Del</button>
        </div>
      `;

      li.querySelector(".task-text").textContent = task.text;

      li.querySelector('input[type="checkbox"]').addEventListener("change", () => {
        toggleTask(task.id);
      });

      li.querySelector(".edit-btn").addEventListener("click", () => {
        editTask(task.id);
      });

      li.querySelector(".delete-btn").addEventListener("click", () => {
        deleteTask(task.id);
      });

      taskList.appendChild(li);
    });
  }

  const activeCount = tasks.filter((t) => !t.completed).length;
  taskCounter.textContent = `${activeCount} task${activeCount === 1 ? "" : "s"} left`;
}

function addTask(text, priority) {
  tasks.unshift({
    id: Date.now().toString(),
    text: text.trim(),
    priority,
    completed: false,
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const target = tasks.find((t) => t.id === id);
  if (!target) return;
  const updated = prompt("Update task:", target.text);
  if (updated !== null && updated.trim() !== "") {
    target.text = updated.trim();
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!taskInput.value.trim()) return;
  addTask(taskInput.value, prioritySelect.value);
  taskInput.value = "";
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
