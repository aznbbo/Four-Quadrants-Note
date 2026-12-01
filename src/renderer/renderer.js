const STORAGE_KEY = 'four-quadrant-tasks-v1';

const QUADRANTS = ['q1', 'q2', 'q3', 'q4'];
const QUADRANT_LABELS = {
  q1: '重要且紧急',
  q2: '重要不紧急',
  q3: '不重要紧急',
  q4: '不重要不紧急',
};

const taskForm = document.getElementById('task-form');
const taskTextInput = document.getElementById('task-text');
const taskQuadrantSelect = document.getElementById('task-quadrant');
const searchInput = document.getElementById('task-search');
const sortSelect = document.getElementById('task-sort');
const clearButton = document.getElementById('clear-completed');
const lists = document.querySelectorAll('.task-list');

let tasks = loadTasks();
let editingId = null;

function isValidTask(task) {
  return (
    task &&
    typeof task.id === 'string' &&
    typeof task.text === 'string' &&
    typeof task.completed === 'boolean' &&
    QUADRANTS.includes(task.quadrant) &&
    typeof task.createdAt === 'number'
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

function getVisibleTasks() {
  const keyword = searchInput.value.trim().toLowerCase();
  const sortMode = sortSelect.value;

  const visible = tasks.filter((task) => {
    const matchesKeyword = !keyword || task.text.toLowerCase().includes(keyword);
    return matchesKeyword;
  });

  visible.sort((a, b) => {
    if (sortMode === 'oldest') return a.createdAt - b.createdAt;
    if (sortMode === 'az') return a.text.localeCompare(b.text, 'zh-CN');
    return b.createdAt - a.createdAt;
  });

  return visible;
}

function renderTasks() {
  lists.forEach((list) => {
    const quadrant = list.dataset.list;
    const quadrantTasks = getVisibleTasks().filter((task) => task.quadrant === quadrant);

    if (quadrantTasks.length === 0) {
      list.innerHTML = '<li class="empty">暂无待办事项</li>';
      return;
    }

    list.innerHTML = quadrantTasks
      .map((task) => {
        const editing = task.id === editingId;
        return `
          <li class="task-item ${task.completed ? 'completed' : ''}">
            <label class="task-main">
              <input type="checkbox" data-action="toggle" data-id="${escapeHtml(task.id)}" ${task.completed ? 'checked' : ''} aria-label="标记完成" />
              <span class="task-text">${escapeHtml(task.text)}</span>
            </label>
            <span class="task-meta">${QUADRANT_LABELS[quadrant]}</span>
            <span class="task-actions">
              <button type="button" data-action="edit" data-id="${escapeHtml(task.id)}" aria-label="编辑待办">编辑</button>
              <button type="button" data-action="delete" data-id="${escapeHtml(task.id)}" aria-label="删除待办">删除</button>
            </span>
          </li>
        `;
      })
      .join('');
  });

  renderCounts();
}

function renderCounts() {
  const completed = tasks.filter((task) => task.completed).length;
  clearButton.disabled = completed === 0;
  clearButton.textContent = `清除已完成（${completed}）`;
}

function resetForm() {
  editingId = null;
  taskTextInput.value = '';
  taskQuadrantSelect.value = 'q1';
  taskForm.querySelector('button[type="submit"]').textContent = '添加';
  taskTextInput.focus();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = taskTextInput.value.trim();
  const quadrant = taskQuadrantSelect.value;

  if (!text || !QUADRANTS.includes(quadrant)) {
    return;
  }

  if (editingId) {
    tasks = tasks.map((task) =>
      task.id === editingId ? { ...task, text, quadrant } : task,
    );
  } else {
    tasks.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      quadrant,
      completed: false,
      createdAt: Date.now(),
    });
  }

  saveTasks();
  renderTasks();
  resetForm();
});

lists.forEach((list) => {
  list.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;

    const { action, id } = actionButton.dataset;
    const target = tasks.find((task) => task.id === id);
    if (!target) return;

    if (action === 'toggle') {
      target.completed = !target.completed;
    } else if (action === 'edit') {
      editingId = target.id;
      taskTextInput.value = target.text;
      taskQuadrantSelect.value = target.quadrant;
      taskForm.querySelector('button[type="submit"]').textContent = '保存修改';
      taskTextInput.focus();
      return;
    } else if (action === 'delete') {
      tasks = tasks.filter((task) => task.id !== id);
    }

    saveTasks();
    renderTasks();
  });
});

searchInput.addEventListener('input', renderTasks);
sortSelect.addEventListener('change', renderTasks);

clearButton.addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') resetForm();
});

renderTasks();
