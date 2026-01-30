const API_URL = '/api';
let tasks = [];
let allTasks = [];
let currentTask = null;
let readComments = new Set(); // 儲存已讀評論 ID

// 從 localStorage 載入已讀評論
try {
  const saved = localStorage.getItem('readComments');
  if (saved) readComments = new Set(JSON.parse(saved));
} catch (e) {
  console.error('載入已讀評論失敗:', e);
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadTasks();
});

function setupEventListeners() {
  document.getElementById('newTaskBtn').addEventListener('click', openNewTaskModal);
  document.getElementById('closeBtn').addEventListener('click', closeTaskModal);
  document.getElementById('cancelBtn').addEventListener('click', closeTaskModal);
  document.getElementById('closeDetailBtn').addEventListener('click', closeDetailModal);
  document.getElementById('taskForm').addEventListener('submit', handleSubmitTask);
  document.getElementById('searchInput').addEventListener('input', handleSearch);
  
  // 模態框外部點擊關閉
  document.getElementById('taskModal').addEventListener('click', (e) => {
    if (e.target.id === 'taskModal') closeTaskModal();
  });
  document.getElementById('detailModal').addEventListener('click', (e) => {
    if (e.target.id === 'detailModal') closeDetailModal();
  });
}

// ============ API 調用 ============

async function loadTasks() {
  try {
    const res = await fetch(`${API_URL}/tasks`);
    if (!res.ok) throw new Error('加載失敗');
    allTasks = await res.json();
    tasks = allTasks;
    renderBoard();
    updateStats();
  } catch (err) {
    console.error('加載任務失敗:', err);
    alert('無法加載任務');
  }
}

async function createTask(taskData) {
  try {
    const res = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    });
    if (!res.ok) throw new Error('建立失敗');
    await loadTasks();
  } catch (err) {
    alert('建立任務失敗');
  }
}

async function updateTask(id, updates) {
  try {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error('更新失敗');
    await loadTasks();
  } catch (err) {
    alert('更新任務失敗');
  }
}

async function moveTaskToColumn(taskId, targetColumn) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}/move`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetColumn })
    });
    if (!res.ok) throw new Error('移動失敗');
    await loadTasks();
  } catch (err) {
    alert('移動任務失敗');
  }
}

async function deleteTaskById(id) {
  if (!confirm('確定要刪除嗎？')) return;
  try {
    const res = await fetch(`${API_URL}/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('刪除失敗');
    await loadTasks();
  } catch (err) {
    alert('刪除任務失敗');
  }
}

async function addComment(taskId, author, content) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, content })
    });
    if (!res.ok) throw new Error('添加失敗');
    return await res.json();
  } catch (err) {
    alert('添加評論失敗');
    return null;
  }
}

async function getComments(taskId) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}/comments`);
    if (!res.ok) throw new Error('獲取失敗');
    const data = await res.json();
    // API 現在返回 { comments: [], unreadCount: 0, totalCount: 0 }
    return data.comments || data; // 相容舊格式
  } catch (err) {
    return [];
  }
}

// ============ UI 渲染 ============

function renderBoard() {
  const columns = ['Backlog', 'ToDo', 'Pending', 'Ongoing', 'Done'];
  
  // 優先級排序權重
  const priorityWeight = {
    'Critical': 1,
    'High': 2,
    'Medium': 3,
    'Low': 4
  };
  
  columns.forEach(column => {
    const columnTasks = tasks.filter(t => t.column === column)
      .sort((a, b) => priorityWeight[a.priority] - priorityWeight[b.priority]); // 按優先級排序
    
    const container = document.getElementById(`tasks-${column}`);
    const countEl = document.getElementById(`count-${column}`);
    
    countEl.textContent = columnTasks.length;
    container.innerHTML = columnTasks.map(task => createTaskCard(task)).join('');
    
    // 設置拖放事件
    setupDragAndDrop(container, column);
  });
}

function createTaskCard(task) {
  const commentCount = task.comments ? task.comments.length : 0;
  const unreadCount = task.comments ? task.comments.filter(c => !readComments.has(c.id)).length : 0;
  
  return `
    <div class="task-card" draggable="true" data-task-id="${task.id}">
      <div class="task-header">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <span class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
      </div>
      <div class="task-desc">${escapeHtml(task.description)}</div>
      <div class="task-meta">
        ${task.assignee ? `<span class="task-assignee"><i class="fas fa-user"></i> ${escapeHtml(task.assignee)}</span>` : ''}
        ${commentCount > 0 ? `
          <span class="comment-count" style="${unreadCount > 0 ? 'background: #fff7ed; color: #ea580c; font-weight: 700;' : ''}">
            <i class="fas fa-comments"></i> ${commentCount}${unreadCount > 0 ? ` (${unreadCount} 新)` : ''}
          </span>
        ` : ''}
      </div>
      <div class="task-actions">
        <button onclick="viewTaskDetail('${task.id}')"><i class="fas fa-eye"></i> 查看</button>
        <button onclick="editTask('${task.id}')"><i class="fas fa-edit"></i> 編輯</button>
        <button class="btn-danger" onclick="deleteTaskById('${task.id}')"><i class="fas fa-trash"></i> 刪除</button>
      </div>
    </div>
  `;
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.column === 'Done').length;
  document.getElementById('totalTasks').textContent = total;
  document.getElementById('completionRate').textContent = total > 0 ? Math.round(done / total * 100) : 0;
}

// ============ 拖放功能 ============

function setupDragAndDrop(container, column) {
  // 為容器設置拖放事件
  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    container.classList.add('drag-over');
  });
  
  container.addEventListener('dragleave', () => {
    container.classList.remove('drag-over');
  });
  
  container.addEventListener('drop', async (e) => {
    e.preventDefault();
    container.classList.remove('drag-over');
    
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      await moveTaskToColumn(taskId, column);
    }
  });
  
  // 為每個任務卡設置拖動事件
  container.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('dragstart', (e) => {
      const taskId = card.dataset.taskId;
      e.dataTransfer.setData('taskId', taskId);
      card.classList.add('dragging');
    });
    
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });
  });
}

// ============ 任務操作 ============

function openNewTaskModal() {
  document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus-circle"></i> 建立新任務';
  document.getElementById('taskForm').reset();
  delete document.getElementById('taskForm').dataset.editId;
  document.getElementById('taskModal').classList.add('show');
}

function closeTaskModal() {
  document.getElementById('taskModal').classList.remove('show');
  document.getElementById('taskForm').reset();
}

function editTask(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  
  document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> 編輯任務';
  document.getElementById('taskTitle').value = task.title;
  document.getElementById('taskDesc').value = task.description;
  document.getElementById('taskPriority').value = task.priority;
  document.getElementById('taskColumn').value = task.column;
  document.getElementById('taskAssignee').value = task.assignee || '';
  
  document.getElementById('taskForm').dataset.editId = id;
  document.getElementById('taskModal').classList.add('show');
}

async function handleSubmitTask(e) {
  e.preventDefault();
  
  const taskData = {
    title: document.getElementById('taskTitle').value,
    description: document.getElementById('taskDesc').value,
    priority: document.getElementById('taskPriority').value,
    column: document.getElementById('taskColumn').value,
    assignee: document.getElementById('taskAssignee').value || undefined
  };
  
  const editId = document.getElementById('taskForm').dataset.editId;
  
  if (editId) {
    await updateTask(editId, taskData);
  } else {
    await createTask(taskData);
  }
  
  closeTaskModal();
}

// ============ 任務詳情和評論 ============

async function viewTaskDetail(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  
  currentTask = task;
  const comments = await getComments(id);
  
  // 調用後端 API 標記所有評論為已讀
  try {
    await fetch(`${API_URL}/tasks/${id}/comments/read-all`, {
      method: 'PATCH'
    });
  } catch (err) {
    console.error('標記評論為已讀失敗:', err);
  }
  
  // 在前端 localStorage 也標記為已讀（用於前端顯示）
  comments.forEach(comment => {
    readComments.add(comment.id);
  });
  saveReadComments();
  
  const content = `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
        <h3 style="font-size: 22px; color: #2d3748; flex: 1;">${escapeHtml(task.title)}</h3>
        <span class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
      </div>
      
      <div style="background: #f7fafc; padding: 15px; border-radius: 10px; margin-bottom: 15px;">
        <p style="color: #4a5568; line-height: 1.6;">${escapeHtml(task.description)}</p>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
        <div>
          <strong style="color: #667eea; display: block; margin-bottom: 5px;">
            <i class="fas fa-columns"></i> 狀態
          </strong>
          <span style="background: #ebf4ff; color: #3182ce; padding: 8px 15px; border-radius: 8px; display: inline-block;">
            ${task.column}
          </span>
        </div>
        ${task.assignee ? `
        <div>
          <strong style="color: #667eea; display: block; margin-bottom: 5px;">
            <i class="fas fa-user"></i> 指派給
          </strong>
          <span style="background: #ebf4ff; color: #3182ce; padding: 8px 15px; border-radius: 8px; display: inline-block;">
            ${escapeHtml(task.assignee)}
          </span>
        </div>
        ` : ''}
      </div>
      
      <div style="font-size: 12px; color: #a0aec0;">
        <i class="fas fa-clock"></i> 建立於 ${new Date(task.createdAt).toLocaleString('zh-TW')}
      </div>
    </div>
    
    <div class="comments-section">
      <div class="comments-header">
        <i class="fas fa-comments"></i> 團隊回覆 (${comments.length})
      </div>
      
      <div class="comments-list" id="commentsList">
        ${comments.length === 0 ? '<p style="color: #a0aec0; text-align: center; padding: 20px;">尚無回覆</p>' : 
          comments.map(comment => {
            const isUnread = !readComments.has(comment.id);
            return `
              <div class="comment ${isUnread ? 'unread' : ''}">
                <div class="comment-author"><i class="fas fa-user-circle"></i> ${escapeHtml(comment.author)}</div>
                <div class="comment-content">${escapeHtml(comment.content)}</div>
                <div class="comment-time"><i class="fas fa-clock"></i> ${new Date(comment.createdAt).toLocaleString('zh-TW')}</div>
              </div>
            `;
          }).join('')
        }
      </div>
      
      <div class="comment-form">
        <input type="text" id="commentAuthor" placeholder="你的名字" style="flex: 0 0 150px;">
        <input type="text" id="commentContent" placeholder="輸入回覆內容...">
        <button onclick="submitComment()"><i class="fas fa-paper-plane"></i> 發送</button>
      </div>
    </div>
  `;
  
  document.getElementById('detailContent').innerHTML = content;
  document.getElementById('detailModal').classList.add('show');
}

async function submitComment() {
  if (!currentTask) return;
  
  const author = document.getElementById('commentAuthor').value.trim();
  const content = document.getElementById('commentContent').value.trim();
  
  if (!author || !content) {
    alert('請填寫名字和回覆內容');
    return;
  }
  
  const comment = await addComment(currentTask.id, author, content);
  if (comment) {
    document.getElementById('commentAuthor').value = '';
    document.getElementById('commentContent').value = '';
    await loadTasks();
    viewTaskDetail(currentTask.id);
  }
}

function closeDetailModal() {
  document.getElementById('detailModal').classList.remove('show');
  currentTask = null;
}

// ============ 搜索 ============

function handleSearch(e) {
  const search = e.target.value.toLowerCase();
  tasks = allTasks.filter(t =>
    t.title.toLowerCase().includes(search) ||
    t.description.toLowerCase().includes(search) ||
    (t.assignee && t.assignee.toLowerCase().includes(search))
  );
  renderBoard();
  updateStats();
}

// ============ 工具函數 ============

function saveReadComments() {
  try {
    localStorage.setItem('readComments', JSON.stringify([...readComments]));
  } catch (e) {
    console.error('儲存已讀評論失敗:', e);
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
