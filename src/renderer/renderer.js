const STORAGE_KEY = 'four-quadrant-tasks-v1';

const QUADRANTS = ['q1', 'q2', 'q3', 'q4'];

const taskForm = document.getElementById('task-form');
const taskTextInput = document.getElementById('task-text');
const taskQuadrantSelect = document.getElementById('task-quadrant');
const lists = document.querySelectorAll('.task-list');

let tasks = loadTasks();

function isValidTask(task) {
  return (
    task &&
    typeof task.id === 'string' &&
    typeof task.text === 'string' &&
    QUADRANTS.includes(task.quadrant)
  );
}

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(isValidTask) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderTasks() {
  lists.forEach((list) => {
    const quadrant = list.dataset.list;
    const quadrantTasks = tasks.filter((task) => task.quadrant === quadrant);

    if (quadrantTasks.length === 0) {
      list.innerHTML = '<li class="empty">暂无待办事项</li>';
      return;
    }

    list.innerHTML = quadrantTasks
      .map(
        (task) => `
          <li class="task-item">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button type="button" class="delete-button" data-id="${escapeHtml(task.id)}" aria-label="删除待办">删除</button>
          </li>
        `,
      )
      .join('');
  });
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = taskTextInput.value.trim();
  const quadrant = taskQuadrantSelect.value;

  if (!text || !QUADRANTS.includes(quadrant)) {
    return;
  }

  tasks.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    quadrant,
    createdAt: Date.now(),
  });

  saveTasks();
  renderTasks();
  taskTextInput.value = '';
  taskTextInput.focus();
});

lists.forEach((list) => {
  list.addEventListener('click', (event) => {
    const button = event.target.closest('.delete-button');
    if (!button) return;

    tasks = tasks.filter((task) => task.id !== button.dataset.id);
    saveTasks();
    renderTasks();
  });
});

renderTasks();
