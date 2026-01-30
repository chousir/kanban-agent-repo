// API 基礎 URL - 使用相對路徑以支持 Codespaces 和本地開發
const API_URL = '/api';

// 全局狀態
let tasks = [];
let draggedTask = null;

// DOM 元素
const newTaskBtn = document.getElementById('newTaskBtn');
const newTaskModal = document.getElementById('newTaskModal');
const taskForm = document.getElementById('taskForm');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const taskDetailModal = document.getElementById('taskDetailModal');
const closeDetailBtn = document.getElementById('closeDetailBtn');
const searchInput = document.getElementById('searchInput');

// ======================== 初始化 ========================

window.addEventListener('load', () => {
  console.log('頁面已加載');
  loadTasks();
  setupEventListeners();
});

// ======================== 事件監聽器 ========================

function setupEventListeners() {
  if (!newTaskBtn) return;
  
  newTaskBtn.addEventListener('click', openNewTaskModal);
  closeModalBtn.addEventListener('click', closeNewTaskModal);
  cancelBtn.addEventListener('click', closeNewTaskModal);
  closeDetailBtn.addEventListener('click', closeTaskDetailModal);
  taskForm.addEventListener('submit', handleCreateTask);
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }

  // 模態框外部點擊關閉
  newTaskModal.addEventListener('click', (e) => {
    if (e.target === newTaskModal) {
      closeNewTaskModal();
    }
  });

  taskDetailModal.addEventListener('click', (e) => {
    if (e.target === taskDetailModal) {
      closeTaskDetailModal();
    }
  });
}

// ======================== API 調用 ========================

async function loadTasks() {
  try {
    const response = await fetch(`${API_URL}/tasks`);
    tasks = await response.json();
    renderBoard();
    updateStatistics();
  } catch (error) {
    console.error('Failed to load tasks:', error);
    alert('無法加載任務，請確保伺服器正在運行');
  }
}

async function createTask(taskData) {
  try {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    });

    if (!response.ok) {
      throw new Error('Failed to create task');
    }

    const newTask = await response.json();
    tasks.push(newTask);
    renderBoard();
    updateStatistics();
    return newTask;
  } catch (error) {
    console.error('Failed to create task:', error);
    alert('建立任務失敗');
  }
}

async function updateTask(taskId, updates) {
  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error('Failed to update task');
    }

    const updatedTask = await response.json();
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      tasks[index] = updatedTask;
    }
    renderBoard();
    updateStatistics();
    return updatedTask;
  } catch (error) {
    console.error('Failed to update task:', error);
    alert('更新任務失敗');
  }
}

async function moveTask(taskId, targetColumn) {
  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}/move`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ targetColumn }),
    });

    if (!response.ok) {
      throw new Error('Failed to move task');
    }

    const updatedTask = await response.json();
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      tasks[index] = updatedTask;
    }
    renderBoard();
    updateStatistics();
    return updatedTask;
  } catch (error) {
    console.error('Failed to move task:', error);
    alert('移動任務失敗');
  }
}

async function deleteTask(taskId) {
  if (!confirm('確定要刪除此任務嗎？')) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete task');
    }

    tasks = tasks.filter((t) => t.id !== taskId);
    renderBoard();
    updateStatistics();
  } catch (error) {
    console.error('Failed to delete task:', error);
    alert('刪除任務失敗');
  }
}
}

async function getStatistics() {
  try {
    const response = await fetch(`${API_URL}/statistics`);
    return await response.json();
  } catch (error) {
    console.error('Failed to get statistics:', error);
    return null;
  }
}

// ======================== UI 更新 ========================

function renderBoard() {
  const columns = ['Backlog', 'To Do', 'Pending', 'Ongoing', 'Done'];

  columns.forEach((column) => {
    const columTasks = tasks.filter((t) => t.column === column);
    const tasksContainer = document.querySelector(`[data-column="${column}"] .tasks`);
    const countBadge = document.querySelector(
      `[data-column="${column}"] .count`
    );

    countBadge.textContent = columTasks.length;

    tasksContainer.innerHTML = columTasks
      .map((task) => createTaskCard(task))
      .join('');

    // 添加拖放監聽器
    tasksContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
      tasksContainer.style.background = 'rgba(102, 126, 234, 0.1)';
    });

    tasksContainer.addEventListener('dragleave', () => {
      tasksContainer.style.background = '';
    });

    tasksContainer.addEventListener('drop', async (e) => {
      e.preventDefault();
      tasksContainer.style.background = '';

      if (draggedTask) {
        await moveTask(draggedTask.id, column);
        draggedTask = null;
      }
    });

    // 為每個任務卡添加拖放事件
    document.querySelectorAll(`[data-column="${column}"] .task-card`).forEach((card) => {
      card.addEventListener('dragstart', (e) => {
        const taskId = card.dataset.taskId;
        draggedTask = tasks.find((t) => t.id === taskId);
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
      });
    });
  });
}

function createTaskCard(task) {
  const priorityClass = `priority-${task.priority.toLowerCase()}`;
  const dueDateStr = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('zh-TW')
    : '';

  return `
    <div class="task-card" draggable="true" data-task-id="${task.id}">
      <div class="task-header">
        <div class="task-title" onclick="viewTaskDetail('${task.id}')" title="點擊查看詳情">
          ${escapeHtml(task.title)}
        </div>
        <span class="priority-badge ${priorityClass}">
          ${task.priority}
        </span>
      </div>
      <div class="task-description">${escapeHtml(task.description)}</div>
      <div class="task-meta">
        ${task.assignee ? `<span class="task-assignee">👤 ${escapeHtml(task.assignee)}</span>` : ''}
        ${dueDateStr ? `<span class="task-due-date">📅 ${dueDateStr}</span>` : ''}
      </div>
      <div class="task-actions">
        <button onclick="editTask('${task.id}')" title="編輯">編輯</button>
        <button onclick="deleteTask('${task.id}')" class="btn-danger" title="刪除">刪除</button>
      </div>
    </div>
  `;
}

async function updateStatistics() {
  const stats = await getStatistics();
  if (stats) {
    document.getElementById('totalTasks').textContent = `總任務: ${stats.totalTasks}`;
    document.getElementById('completionRate').textContent = `完成率: ${stats.completionRate}%`;
  }
}

function viewTaskDetail(taskId) {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  const dueDateStr = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('zh-TW')
    : '未設定';

  const detailContent = `
    <div class="detail-field">
      <div class="detail-label">標題</div>
      <div class="detail-value">${escapeHtml(task.title)}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">描述</div>
      <div class="detail-value" style="white-space: pre-wrap;">${escapeHtml(task.description)}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">狀態</div>
      <div class="detail-value">${task.column}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">優先級</div>
      <div class="detail-value">
        <span class="priority-badge priority-${task.priority.toLowerCase()}">
          ${task.priority}
        </span>
      </div>
    </div>

    ${task.assignee ? `
      <div class="detail-field">
        <div class="detail-label">指派給</div>
        <div class="detail-value">${escapeHtml(task.assignee)}</div>
      </div>
    ` : ''}

    <div class="detail-field">
      <div class="detail-label">截止日期</div>
      <div class="detail-value">${dueDateStr}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">建立時間</div>
      <div class="detail-value">${new Date(task.createdAt).toLocaleString('zh-TW')}</div>
    </div>

    <div class="detail-actions">
      <button class="btn btn-primary" onclick="editTask('${task.id}')">編輯</button>
      <button class="btn btn-danger" onclick="deleteTaskAndClose('${task.id}')">刪除</button>
    </div>
  `;

  document.getElementById('detailTitle').textContent = task.title;
  document.getElementById('taskDetailContent').innerHTML = detailContent;
  taskDetailModal.classList.remove('hidden');
}

function editTask(taskId) {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  document.getElementById('taskTitle').value = task.title;
  document.getElementById('taskDesc').value = task.description;
  document.getElementById('taskPriority').value = task.priority;
  document.getElementById('taskColumn').value = task.column;
  document.getElementById('taskAssignee').value = task.assignee || '';
  if (task.dueDate) {
    document.getElementById('taskDueDate').value = task.dueDate.split('T')[0];
  }

  taskForm.dataset.editingTaskId = taskId;
  openNewTaskModal();
}

function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();
  const filteredTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm)
  );

  // 暫時替換 tasks 以進行渲染
  const originalTasks = tasks;
  tasks = filteredTasks;
  renderBoard();
  tasks = originalTasks;
}

async function deleteTaskAndClose(taskId) {
  if (confirm('確定要刪除此任務嗎？')) {
    await deleteTask(taskId);
    closeTaskDetailModal();
  }
}

// ======================== 模態框控制 ========================

function openNewTaskModal() {
  newTaskModal.classList.remove('hidden');
  if (!taskForm.dataset.editingTaskId) {
    taskForm.reset();
  }
}

function closeNewTaskModal() {
  newTaskModal.classList.add('hidden');
  taskForm.reset();
  delete taskForm.dataset.editingTaskId;
}

function closeTaskDetailModal() {
  taskDetailModal.classList.add('hidden');
}

// ======================== 表單提交 ========================

async function handleCreateTask(e) {
  e.preventDefault();

  const title = document.getElementById('taskTitle').value;
  const description = document.getElementById('taskDesc').value;
  const priority = document.getElementById('taskPriority').value;
  const column = document.getElementById('taskColumn').value;
  const assignee = document.getElementById('taskAssignee').value;
  const dueDate = document.getElementById('taskDueDate').value;

  const taskData = {
    title,
    description,
    priority,
    column,
    assignee: assignee || undefined,
    dueDate: dueDate || undefined,
  };

  const editingTaskId = taskForm.dataset.editingTaskId;

  if (editingTaskId) {
    // 編輯現有任務
    await updateTask(editingTaskId, taskData);
    delete taskForm.dataset.editingTaskId;
  } else {
    // 建立新任務
    await createTask(taskData);
  }

  closeNewTaskModal();
}

// ======================== 工具函數 ========================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
