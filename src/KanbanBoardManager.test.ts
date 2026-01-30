import { KanbanBoardManager } from '../src/KanbanBoardManager';

describe('KanbanBoardManager', () => {
  let board: KanbanBoardManager;

  beforeEach(() => {
    board = new KanbanBoardManager('Test Board', 'A test board');
  });

  describe('createTask', () => {
    it('should create a task with default values', () => {
      const task = board.createTask('Test Task', 'Test Description');
      expect(task.title).toBe('Test Task');
      expect(task.description).toBe('Test Description');
      expect(task.column).toBe('Backlog');
      expect(task.priority).toBe('Medium');
    });

    it('should create a task with specified values', () => {
      const task = board.createTask(
        'High Priority Task',
        'Urgent task',
        'Critical',
        'ToDo',
        'John'
      );
      expect(task.priority).toBe('Critical');
      expect(task.column).toBe('ToDo');
      expect(task.assignee).toBe('John');
    });
  });

  describe('getTasksByColumn', () => {
    it('should return tasks in a specific column', () => {
      board.createTask('Task 1', 'Desc 1', 'Medium', 'Backlog');
      board.createTask('Task 2', 'Desc 2', 'Medium', 'Backlog');
      board.createTask('Task 3', 'Desc 3', 'Medium', 'ToDo');

      const backlogTasks = board.getTasksByColumn('Backlog');
      expect(backlogTasks).toHaveLength(2);
    });
  });

  describe('moveTask', () => {
    it('should move a task to a different column', () => {
      const task = board.createTask('Task', 'Desc', 'Medium', 'Backlog');
      board.moveTask(task.id, 'ToDo');

      const todoTasks = board.getTasksByColumn('ToDo');
      expect(todoTasks).toHaveLength(1);
      expect(todoTasks[0].column).toBe('ToDo');
    });
  });

  describe('updateTask', () => {
    it('should update a task', () => {
      const task = board.createTask('Original Title', 'Desc');
      board.updateTask(task.id, { title: 'Updated Title' });

      const allTasks = board.getAllTasks();
      expect(allTasks[0].title).toBe('Updated Title');
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', () => {
      const task = board.createTask('Task to delete', 'Desc');
      const initialCount = board.getAllTasks().length;

      board.deleteTask(task.id);
      const finalCount = board.getAllTasks().length;

      expect(finalCount).toBe(initialCount - 1);
    });
  });

  describe('getStatistics', () => {
    it('should calculate correct statistics', () => {
      board.createTask('Task 1', 'Desc', 'High', 'Backlog');
      board.createTask('Task 2', 'Desc', 'Medium', 'ToDo');
      board.createTask('Task 3', 'Desc', 'Low', 'Done');

      const stats = board.getStatistics();
      expect(stats.totalTasks).toBe(3);
      expect(stats.byColumn.Backlog).toBe(1);
      expect(stats.byColumn['ToDo']).toBe(1);
      expect(stats.byColumn.Done).toBe(1);
      expect(stats.completionRate).toBe(33);
    });
  });

  describe('JSON export/import', () => {
    it('should export and import board data', () => {
      board.createTask('Task 1', 'Desc 1', 'High', 'Ongoing', 'Alice');
      board.createTask('Task 2', 'Desc 2', 'Low', 'Done', 'Bob');

      const json = board.toJSON();
      const newBoard = new KanbanBoardManager('Empty Board');
      newBoard.fromJSON(json);

      const tasks = newBoard.getAllTasks();
      expect(tasks).toHaveLength(2);
      expect(tasks[0].assignee).toBe('Alice');
    });
  });
});
