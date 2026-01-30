# Kanban Agent - 開發指南

## 概述

Kanban Agent 是一個完整的 TypeScript 項目，提供 Kanban board 管理功能。本文檔描述如何開發和擴展該項目。

## 快速開始

### 1. 安裝依賴

```bash
cd project/kanban-agent
npm install
```

### 2. 開發模式（帶監視）

```bash
npm run dev
```

### 3. 編譯代碼

```bash
npm run build
```

### 4. 運行編譯後的代碼

```bash
npm start
```

### 5. 運行測試

```bash
npm test
```

## 項目結構詳解

### src/types.ts
定義了項目使用的所有 TypeScript 類型：
- `BoardColumn`: Kanban board 的五個欄位
- `TaskPriority`: 任務優先級
- `Task`: 任務接口
- `KanbanBoard`: Board 接口

### src/KanbanBoardManager.ts
核心業務邏輯類，提供以下功能：
- `createTask()`: 建立新任務
- `getAllTasks()`: 獲取所有任務
- `getTasksByColumn()`: 按欄位篩選任務
- `getTasksByPriority()`: 按優先級篩選任務
- `getTasksByAssignee()`: 按指派人篩選任務
- `updateTask()`: 更新任務
- `moveTask()`: 移動任務到其他欄位
- `deleteTask()`: 刪除任務
- `getStatistics()`: 獲取統計信息
- `toJSON()` / `fromJSON()`: 導出/導入數據

### src/index.ts
演示程式，展示如何使用 KanbanBoardManager 類進行各種操作。

### src/KanbanBoardManager.test.ts
單元測試，使用 Jest 框架。

## 核心概念

### 五欄工作流程

```
Backlog → To Do → Pending ↔ Ongoing → Done
                    ↑         ↓
                    └─────────┘
```

### 任務生命周期

1. **新建**: 任務在 Backlog 中建立
2. **規劃**: 移至 To Do 進行規劃
3. **等待**: 可能進入 Pending 等待批准/資源
4. **進行**: 進入 Ongoing 開始執行
5. **完成**: 最終進入 Done

## 擴展功能

### 添加新的任務欄位

1. 修改 `src/types.ts` 中的 `BoardColumn` 類型
2. 在 `getStatistics()` 方法中添加新欄位的統計

### 添加新的優先級

修改 `src/types.ts` 中的 `TaskPriority` 類型

### 添加新方法

在 `KanbanBoardManager` 類中添加新方法，並在 `src/index.ts` 中演示使用

### 添加測試

在 `src/KanbanBoardManager.test.ts` 中添加新的 describe 塊和測試用例

## 最佳實踐

1. **類型安全**: 充分利用 TypeScript 的類型系統
2. **文檔**: 為公開方法添加 JSDoc 註釋
3. **測試**: 為新功能編寫單元測試
4. **錯誤處理**: 適當處理邊界情況
5. **代碼風格**: 遵循 ESLint 規則

## 常見任務

### 查看所有任務

```typescript
const allTasks = board.getAllTasks();
allTasks.forEach(task => {
  console.log(`${task.title} - ${task.column}`);
});
```

### 查看特定優先級的任務

```typescript
const highPriority = board.getTasksByPriority('High');
```

### 將任務分配給成員

```typescript
board.updateTask(taskId, { assignee: 'John' });
```

### 完成任務

```typescript
board.moveTask(taskId, 'Done');
```

## 性能考慮

- 當任務數量增加時，考慮使用 Map 或索引進行優化
- 定期清理已完成的任務或歸檔
- 考慮實現分頁或虛擬滾動

## 未來改進

- [ ] 數據庫持久化層
- [ ] REST API 端點
- [ ] 實時協作功能
- [ ] 通知系統
- [ ] 高級搜索和篩選
- [ ] 性能監控

## 許可證

MIT
