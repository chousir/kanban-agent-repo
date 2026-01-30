import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { KanbanBoardManager } from './KanbanBoardManager';
import { Task, BoardColumn } from './types';

const app: Express = express();
const PORT = 3000;
const DATA_DIR = path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'kanban-board.json');

// 中間件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// 確保資料目錄存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 建立全局 board 實例
const board = new KanbanBoardManager(
  'My Kanban Board',
  'Interactive Kanban board for project management'
);

// 保存資料到檔案
const saveData = () => {
  try {
    const data = board.toJSON();
    fs.writeFileSync(DATA_FILE, data, 'utf-8');
    console.log('✅ 資料已保存到', DATA_FILE);
  } catch (error) {
    console.error('❌ 保存資料失敗:', error);
  }
};

// 從檔案載入資料
const loadData = () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      board.fromJSON(data);
      console.log('✅ 已從檔案載入資料');
      return true;
    }
  } catch (error) {
    console.error('❌ 載入資料失敗:', error);
  }
  return false;
};

// 建立示例數據（僅用於演示）
const initializeDemoData = () => {
  board.createTask(
    '設計數據庫架構',
    '設計應用程式的數據庫架構',
    'High',
    'Backlog'
  );
  board.createTask(
    '撰寫 API 文檔',
    '為 REST API 撰寫完整文檔',
    'Medium',
    'Backlog'
  );
  board.createTask(
    '設置開發環境',
    '安裝所有必要的開發工具和依賴',
    'High',
    'ToDo',
    'Alice'
  );
  board.createTask(
    '建立項目基礎結構',
    '建立 TypeScript 項目配置',
    'High',
    'ToDo',
    'Bob'
  );
  board.createTask(
    '獲取設計批准',
    '等待設計團隊批准 UI 設計',
    'Medium',
    'Pending',
    'Charlie'
  );
  board.createTask(
    '實現用戶認證',
    '實現登入和註冊功能',
    'Critical',
    'Ongoing',
    'Alice'
  );
  board.createTask(
    '初始化 Git 倉庫',
    '建立版本控制倉庫',
    'High',
    'Done',
    'Bob'
  );
  console.log('✅ 已建立示例資料');
  saveData();
};

// 啟動時載入資料，如果檔案不存在則不建立示例資料
if (!loadData()) {
  console.log('ℹ️  未找到已保存的資料，從空白看板開始');
  console.log('ℹ️  提示：使用 npm run demo 可以建立示例資料');
}

// ======================== API 路由 ========================

// 獲取所有任務
app.get('/api/tasks', (req: Request, res: Response) => {
  const tasks = board.getAllTasks();
  res.json(tasks);
});

// 按欄位獲取任務
app.get('/api/tasks/column/:column', (req: Request, res: Response) => {
  const { column } = req.params;
  const tasks = board.getTasksByColumn(column as BoardColumn);
  res.json(tasks);
});

// 按優先級獲取任務
app.get('/api/tasks/priority/:priority', (req: Request, res: Response) => {
  const { priority } = req.params;
  const tasks = board.getTasksByPriority(
    priority as 'Low' | 'Medium' | 'High' | 'Critical'
  );
  res.json(tasks);
});

// 按指派人獲取任務
app.get('/api/tasks/assignee/:assignee', (req: Request, res: Response) => {
  const { assignee } = req.params;
  const tasks = board.getTasksByAssignee(assignee);
  res.json(tasks);
});

// 獲取單個任務
app.get('/api/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const allTasks = board.getAllTasks();
  const task = allTasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

// 建立任務
app.post('/api/tasks', (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      priority = 'Medium',
      column = 'Backlog',
      assignee,
      dueDate,
      tags = [],
    } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ error: 'Title and description are required' });
    }

    const task = board.createTask(
      title,
      description,
      priority,
      column,
      assignee,
      dueDate ? new Date(dueDate) : undefined,
      tags
    );

    saveData();
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// 更新任務
app.put('/api/tasks/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const task = board.updateTask(id, updates);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    saveData();
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// 移動任務到另一個欄位
app.patch('/api/tasks/:id/move', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { targetColumn } = req.body;

    if (!targetColumn) {
      return res.status(400).json({ error: 'Target column is required' });
    }

    const task = board.moveTask(id, targetColumn as BoardColumn);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    saveData();
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to move task' });
  }
});

// 刪除任務
app.delete('/api/tasks/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = board.deleteTask(id);

    if (!success) {
      return res.status(404).json({ error: 'Task not found' });
    }

    saveData();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// 添加評論到任務
app.post('/api/tasks/:id/comments', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { author, content } = req.body;

    if (!author || !content) {
      return res.status(400).json({ error: 'Author and content are required' });
    }

    const comment = board.addComment(id, author, content);
    if (!comment) {
      return res.status(404).json({ error: 'Task not found' });
    }

    saveData();
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// 獲取任務的評論
app.get('/api/tasks/:id/comments', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const comments = board.getComments(id);
    
    // 計算未讀評論數量
    const unreadCount = comments.filter(c => !c.isRead).length;
    
    res.json({
      comments,
      unreadCount,
      totalCount: comments.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get comments' });
  }
});

// 標記評論為已讀
app.patch('/api/tasks/:taskId/comments/:commentId/read', (req: Request, res: Response) => {
  try {
    const { taskId, commentId } = req.params;
    const success = board.markCommentAsRead(taskId, commentId);
    
    if (!success) {
      return res.status(404).json({ error: 'Task or comment not found' });
    }
    
    saveData();
    res.json({ message: 'Comment marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark comment as read' });
  }
});

// 標記任務的所有評論為已讀
app.patch('/api/tasks/:id/comments/read-all', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const count = board.markAllCommentsAsRead(id);
    
    saveData();
    res.json({ message: `${count} comments marked as read`, count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark comments as read' });
  }
});

// 初始化示例資料（僅用於演示）
app.post('/api/demo/init', (req: Request, res: Response) => {
  try {
    initializeDemoData();
    res.json({ message: '示例資料已建立', tasks: board.getAllTasks().length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to initialize demo data' });
  }
});

// 獲取統計信息
app.get('/api/statistics', (req: Request, res: Response) => {
  const stats = board.getStatistics();
  res.json(stats);
});

// 獲取完整 board 信息
app.get('/api/board', (req: Request, res: Response) => {
  const boardInfo = board.getBoard();
  res.json(boardInfo);
});

// ======================== 錯誤處理 ========================

// 404 處理
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`\n🚀 Kanban Board Server 運行中`);
  console.log(`📍 地址: http://localhost:${PORT}`);
  console.log(`📝 API 文檔: http://localhost:${PORT}/docs`);
  console.log(`\n✨ 伺服器已準備好接受請求...\n`);
});
