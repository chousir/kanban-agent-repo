import { v4 as uuidv4 } from 'uuid';
import { Task, BoardColumn, TaskPriority, KanbanBoard, Comment } from './types';

export class KanbanBoardManager {
  private board: KanbanBoard;

  constructor(name: string, description: string = '') {
    this.board = {
      id: uuidv4(),
      name,
      description,
      tasks: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  // 建立新任務
  createTask(
    title: string,
    description: string,
    priority: TaskPriority = 'Medium',
    column: BoardColumn = 'Backlog',
    assignee?: string,
    dueDate?: Date,
    tags: string[] = []
  ): Task {
    const task: Task = {
      id: uuidv4(),
      title,
      description,
      column,
      priority,
      assignee,
      createdAt: new Date(),
      updatedAt: new Date(),
      dueDate,
      tags,
      comments: [],
    };

    this.board.tasks.push(task);
    this.board.updatedAt = new Date();
    return task;
  }

  // 獲取所有任務
  getAllTasks(): Task[] {
    return this.board.tasks;
  }

  // 根據欄位獲取任務
  getTasksByColumn(column: BoardColumn): Task[] {
    return this.board.tasks.filter((task) => task.column === column);
  }

  // 根據優先級獲取任務
  getTasksByPriority(priority: TaskPriority): Task[] {
    return this.board.tasks.filter((task) => task.priority === priority);
  }

  // 獲取指派給特定人員的任務
  getTasksByAssignee(assignee: string): Task[] {
    return this.board.tasks.filter((task) => task.assignee === assignee);
  }

  // 更新任務
  updateTask(taskId: string, updates: Partial<Task>): Task | null {
    const task = this.board.tasks.find((t) => t.id === taskId);
    if (!task) {
      return null;
    }

    Object.assign(task, updates, { updatedAt: new Date() });
    this.board.updatedAt = new Date();
    return task;
  }

  // 移動任務到另一個欄位
  moveTask(taskId: string, targetColumn: BoardColumn): Task | null {
    const task = this.board.tasks.find((t) => t.id === taskId);
    if (!task) {
      return null;
    }

    task.column = targetColumn;
    task.updatedAt = new Date();
    this.board.updatedAt = new Date();
    return task;
  }

  // 刪除任務
  deleteTask(taskId: string): boolean {
    const index = this.board.tasks.findIndex((t) => t.id === taskId);
    if (index === -1) {
      return false;
    }

    this.board.tasks.splice(index, 1);
    this.board.updatedAt = new Date();
    return true;
  }

  // 獲取 Kanban board 統計信息
  getStatistics() {
    const stats = {
      totalTasks: this.board.tasks.length,
      byColumn: {
        'Backlog': 0,
        'ToDo': 0,
        'Pending': 0,
        'Ongoing': 0,
        'Done': 0,
      },
      byPriority: {
        'Low': 0,
        'Medium': 0,
        'High': 0,
        'Critical': 0,
      },
      completionRate: 0,
    };

    this.board.tasks.forEach((task) => {
      stats.byColumn[task.column]++;
      stats.byPriority[task.priority]++;
    });

    if (stats.totalTasks > 0) {
      stats.completionRate = Math.round(
        (stats.byColumn['Done'] / stats.totalTasks) * 100
      );
    }

    return stats;
  }

  // 獲取 Kanban board
  getBoard(): KanbanBoard {
    return this.board;
  }

  // 添加評論到任務
  addComment(taskId: string, author: string, content: string): Comment | null {
    const task = this.board.tasks.find((t) => t.id === taskId);
    if (!task) {
      return null;
    }

    const comment: Comment = {
      id: uuidv4(),
      author,
      content,
      createdAt: new Date(),
      isRead: false,
    };

    if (!task.comments) {
      task.comments = [];
    }
    task.comments.push(comment);
    task.updatedAt = new Date();
    this.board.updatedAt = new Date();
    return comment;
  }

  // 獲取任務的所有評論
  getComments(taskId: string): Comment[] {
    const task = this.board.tasks.find((t) => t.id === taskId);
    return task?.comments || [];
  }

  // 標記評論為已讀
  markCommentAsRead(taskId: string, commentId: string): boolean {
    const task = this.board.tasks.find((t) => t.id === taskId);
    if (!task) return false;

    const comment = task.comments?.find((c) => c.id === commentId);
    if (!comment) return false;

    comment.isRead = true;
    task.updatedAt = new Date();
    this.board.updatedAt = new Date();
    return true;
  }

  // 標記任務的所有評論為已讀
  markAllCommentsAsRead(taskId: string): number {
    const task = this.board.tasks.find((t) => t.id === taskId);
    if (!task || !task.comments) return 0;

    let count = 0;
    task.comments.forEach((comment) => {
      if (!comment.isRead) {
        comment.isRead = true;
        count++;
      }
    });

    if (count > 0) {
      task.updatedAt = new Date();
      this.board.updatedAt = new Date();
    }
    return count;
  }

  // 匯出為 JSON
  toJSON(): string {
    return JSON.stringify(this.board, null, 2);
  }

  // 從 JSON 導入
  fromJSON(jsonString: string): void {
    try {
      const data = JSON.parse(jsonString);
      this.board = data;
      // 轉換日期字符串回 Date 對象
      this.board.createdAt = new Date(this.board.createdAt);
      this.board.updatedAt = new Date(this.board.updatedAt);
      this.board.tasks.forEach((task) => {
        task.createdAt = new Date(task.createdAt);
        task.updatedAt = new Date(task.updatedAt);
        if (task.dueDate) {
          task.dueDate = new Date(task.dueDate);
        }
      });
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  }
}
