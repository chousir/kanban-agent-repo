import { KanbanBoardManager } from './KanbanBoardManager';

// 建立 Kanban board 實例
const board = new KanbanBoardManager(
  'My Project Board',
  '一個用於管理專案工作流程的 Kanban board'
);

// 建立示例任務
console.log('🚀 建立示例任務...\n');

// Backlog 中的任務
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

// ToDo 中的任務
const task1 = board.createTask(
  '設置開發環境',
  '安裝所有必要的開發工具和依賴',
  'High',
  'ToDo',
  'Alice'
);

const task2 = board.createTask(
  '建立項目基礎結構',
  '建立 TypeScript 項目配置',
  'High',
  'ToDo',
  'Bob'
);

// Pending 中的任務
board.createTask(
  '獲取設計批准',
  '等待設計團隊批准 UI 設計',
  'Medium',
  'Pending',
  'Charlie',
  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
);

// Ongoing 中的任務
const task3 = board.createTask(
  '實現用戶認證',
  '實現登入和註冊功能',
  'Critical',
  'Ongoing',
  'Alice'
);

// Done 中的任務
board.createTask(
  '初始化 Git 倉庫',
  '建立版本控制倉庫',
  'High',
  'Done',
  'Bob'
);

console.log('✅ 任務建立完成！\n');

// 顯示統計信息
console.log('📊 Kanban Board 統計信息：\n');
const stats = board.getStatistics();
console.log(`總任務數: ${stats.totalTasks}`);
console.log(`完成率: ${stats.completionRate}%`);
console.log('\n按欄位分布:');
Object.entries(stats.byColumn).forEach(([column, count]) => {
  console.log(`  ${column}: ${count}`);
});
console.log('\n按優先級分布:');
Object.entries(stats.byPriority).forEach(([priority, count]) => {
  console.log(`  ${priority}: ${count}`);
});

// 顯示不同欄位的任務
console.log('\n📋 按欄位顯示任務：\n');

const columns = ['Backlog', 'ToDo', 'Pending', 'Ongoing', 'Done'] as const;
columns.forEach((column) => {
  const tasks = board.getTasksByColumn(column);
  console.log(`\n${column} (${tasks.length} 個任務):`);
  tasks.forEach((task) => {
    console.log(
      `  ✓ ${task.title} [${task.priority}] ${task.assignee ? `- 指派給: ${task.assignee}` : ''}`
    );
  });
});

// 演示移動任務
console.log('\n\n🔄 演示任務移動...');
console.log(`移動 "${task1.title}" 從 "ToDo" 到 "Ongoing"`);
board.moveTask(task1.id, 'Ongoing');
console.log('✅ 任務已移動\n');

// 演示更新任務
console.log('📝 演示任務更新...');
console.log(`更新 "${task2.title}" 的指派人為 "Diana"`);
board.updateTask(task2.id, { assignee: 'Diana', column: 'Ongoing' });
console.log('✅ 任務已更新\n');

// 顯示最終狀態
console.log('\n📊 最終統計信息：');
const finalStats = board.getStatistics();
console.log(`總任務數: ${finalStats.totalTasks}`);
console.log(`完成率: ${finalStats.completionRate}%`);
console.log('\n按欄位分布 (最終):');
Object.entries(finalStats.byColumn).forEach(([column, count]) => {
  console.log(`  ${column}: ${count}`);
});

// 顯示所有 Alice 的任務
console.log('\n\n👤 Alice 的所有任務:');
const aliceTasks = board.getTasksByAssignee('Alice');
aliceTasks.forEach((task) => {
  console.log(`  - ${task.title} [${task.column}]`);
});

console.log('\n✨ Kanban Agent 演示完成！');
