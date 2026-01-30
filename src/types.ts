// 定義 Kanban board 欄位
export type BoardColumn = 'Backlog' | 'ToDo' | 'Pending' | 'Ongoing' | 'Done';

// 定義任務優先級
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

// 定義回覆/評論
export interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: Date;
  isRead: boolean;
}

// 定義任務狀態
export interface Task {
  id: string;
  title: string;
  description: string;
  column: BoardColumn;
  priority: TaskPriority;
  assignee?: string;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  tags: string[];
  comments: Comment[];
}

// 定義 Kanban board
export interface KanbanBoard {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
  createdAt: Date;
  updatedAt: Date;
}
