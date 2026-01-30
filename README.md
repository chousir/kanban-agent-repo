# Kanban Agent

一個功能完整的 Kanban board 管理代理程式，用於追蹤和管理工作流程。包含 Web 介面、拖放功能、團隊回覆系統。

## 功能特性

- ✅ **五欄工作流程**: Backlog、ToDo、Pending、Ongoing、Done
- ✅ **任務管理**: 建立、更新、移動、刪除任務
- ✅ **拖放功能**: 直接拖動任務卡片到不同欄位
- ✅ **團隊回覆**: 支援任務評論和討論
- ✅ **任務優先級**: Low、Medium、High、Critical（自動排序）
- ✅ **任務指派**: 將任務指派給團隊成員
- ✅ **已讀狀態**: 追蹤評論的已讀/未讀狀態
- ✅ **統計分析**: 即時統計任務進度和完成率
- ✅ **Web 介面**: 現代化的視覺化介面
- ✅ **完整測試**: 單元測試覆蓋核心功能

## 專案結構

```
kanban-agent/
├── src/
│   ├── server.ts                # Express API 伺服器
│   ├── index.ts                 # CLI 演示程式
│   ├── types.ts                 # TypeScript 類型定義
│   ├── KanbanBoardManager.ts    # Kanban board 核心管理類
│   └── KanbanBoardManager.test.ts # 單元測試
├── public/
│   ├── index.html               # Web 介面
│   ├── app2.js                  # 前端邏輯
│   └── style.css                # 樣式表
├── dist/                        # 編譯後的 JavaScript 文件
├── package.json                 # 項目配置
├── tsconfig.json               # TypeScript 配置
├── jest.config.js              # Jest 測試配置
└── README.md                    # 文檔
```

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 編譯 TypeScript 代碼

```bash
npm run build
```

### 3. 啟動 Web 伺服器（推薦）

#### 背景執行
```bash
npm run server &
```

伺服器將在 `http://localhost:3000` 運行

#### 前景執行（可看到日誌）
```bash
npm run server
```

打開瀏覽器訪問 `http://localhost:3000` 即可使用 Web 介面。

> 💾 **資料持久化**：所有任務會自動保存到 `data/kanban-board.json` 檔案，重啟伺服器後資料不會遺失。

## 使用 Docker 部署

本專案支援 Docker 容器化部署，提供一致的執行環境。

### Docker 快速啟動

#### 方法 1：使用 Makefile（推薦）

```bash
# 建立 Docker 映像
make docker-build

# 執行容器
make docker-run

# 停止容器
make docker-stop
```

#### 方法 2：直接使用 Docker 命令

```bash
# 建立映像
docker build -t kanban-agent .

# 執行容器
docker run --rm -p 3000:3000 --name kanban-agent kanban-agent

# 在背景執行
docker run -d -p 3000:3000 --name kanban-agent kanban-agent

# 停止容器
docker stop kanban-agent
```

### Docker 資料持久化

如果需要在容器重啟後保留資料，使用 volume 掛載：

```bash
# 建立本地資料目錄
mkdir -p ./data

# 執行容器並掛載資料目錄
docker run -d -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  --name kanban-agent \
  kanban-agent
```

### Docker 自訂配置

可以透過環境變數自訂配置：

```bash
# 自訂埠號
docker run -d -p 8080:3000 \
  -e PORT=3000 \
  --name kanban-agent \
  kanban-agent
```

## Makefile 使用指南

本專案提供 Makefile 簡化常用操作。

### Docker 相關命令

| 命令 | 說明 |
|------|------|
| `make docker-build` | 建立 Docker 映像 |
| `make docker-run` | 執行 Docker 容器（前景執行）|
| `make docker-stop` | 停止執行中的容器 |

### 本地開發命令

| 命令 | 說明 |
|------|------|
| `make local-install` | 安裝 npm 依賴 |
| `make local-build` | 編譯 TypeScript 代碼 |
| `make local-run` | 啟動本地伺服器 |

### Makefile 自訂參數

可以透過環境變數覆寫預設值：

```bash
# 使用自訂映像名稱
DOCKER_IMAGE=my-kanban make docker-build

# 使用自訂埠號
DOCKER_PORT=8080 make docker-run

# 使用自訂容器名稱
CONTAINER_NAME=my-kanban-app make docker-run
```

### 完整開發流程範例

```bash
# 使用 Docker 開發
make docker-build     # 建立映像
make docker-run       # 執行容器

# 或使用本地開發
make local-install    # 安裝依賴
make local-build      # 編譯代碼
make local-run        # 執行伺服器
```

#### 建立示例資料（可選）
如果想快速體驗，可以使用 curl 建立示例任務：
```bash
curl -X POST http://localhost:3000/api/demo/init
```

#### 停止背景服務
```bash
# 方法 1: 使用 fuser
fuser -k 3000/tcp

# 方法 2: 使用 lsof 找到 PID 並終止
lsof -ti:3000 | xargs kill -9

# 方法 3: 使用 pkill
pkill -f "npm run server"
```

## 其他使用方式

### CLI 演示模式（開發模式，自動重編譯）

```bash
npm run dev
```

### 運行編譯後的 CLI 程式

```bash
npm start
```

### 運行測試

```bash
npm test
```

## API 端點

伺服器提供以下 REST API 端點：

### 任務管理
- `GET /api/tasks` - 取得所有任務
- `GET /api/tasks/:column` - 取得特定欄位的任務
- `POST /api/tasks` - 建立新任務
- `PUT /api/tasks/:id` - 更新任務
- `PATCH /api/tasks/:id/move` - 移動任務到不同欄位
- `DELETE /api/tasks/:id` - 刪除任務

### 評論管理
- `POST /api/tasks/:id/comments` - 新增評論
- `GET /api/tasks/:id/comments` - 取得任務評論（包含未讀數量）
- `PATCH /api/tasks/:taskId/comments/:commentId/read` - 標記單個評論為已讀
- `PATCH /api/tasks/:id/comments/read-all` - 標記任務的所有評論為已讀

### 統計資訊
- `GET /api/stats` - 取得看板統計資訊

### 其他
- `POST /api/demo/init` - 初始化示例資料（用於演示）

## curl 命令示例

### 查看所有任務
```bash
curl http://localhost:3000/api/tasks
```

### 查看特定欄位的任務（例如：ToDo）
```bash
curl http://localhost:3000/api/tasks/column/ToDo
```

### 建立新任務
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "實作登入功能",
    "description": "建立使用者登入與驗證系統",
    "column": "ToDo",
    "priority": "High",
    "assignee": "Alice"
  }'
```

### 更新任務資訊
```bash
curl -X PUT http://localhost:3000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{
    "title": "實作登入功能（更新）",
    "description": "建立使用者登入與驗證系統，包含 OAuth",
    "priority": "Critical",
    "assignee": "Bob"
  }'
```

### 移動任務到不同欄位
```bash
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID/move \
  -H "Content-Type: application/json" \
  -d '{
    "targetColumn": "Ongoing"
  }'
```

### 刪除任務
```bash
curl -X DELETE http://localhost:3000/api/tasks/TASK_ID
```

### 新增評論
```bash
curl -X POST http://localhost:3000/api/tasks/TASK_ID/comments \
  -H "Content-Type: application/json" \
  -d '{
    "author": "Alice",
    "content": "我已經開始處理這個任務了"
  }'
```

### 取得任務的所有評論
```bash
curl http://localhost:3000/api/tasks/TASK_ID/comments
```

**回應格式：**
```json
{
  "comments": [
    {
      "id": "comment-id",
      "author": "Alice",
      "content": "評論內容",
      "createdAt": "2026-01-30T...",
      "isRead": false
    }
  ],
  "unreadCount": 2,
  "totalCount": 5
}
```

### 標記單個評論為已讀
```bash
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID/comments/COMMENT_ID/read
```

### 標記所有評論為已讀
```bash
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID/comments/read-all
```

### 查看統計資訊
```bash
curl http://localhost:3000/api/stats
```

### 初始化示例資料
```bash
curl -X POST http://localhost:3000/api/demo/init
```

### Lint 代碼

```bash
npm run lint
```

## TypeScript API 使用示例

### 建立 Kanban Board

```typescript
import { KanbanBoardManager } from './src/KanbanBoardManager';

const board = new KanbanBoardManager(
  'My Project',
  '專案描述'
);
```

### 建立任務

```typescript
const task = board.createTask(
  'Task Title',
  'Task Description',
  'High',           // 優先級: Low | Medium | High | Critical
  'ToDo',          // 欄位: Backlog | ToDo | Pending | Ongoing | Done
  'John',           // 指派給 (可選)
  new Date(...),    // 截止日期 (可選)
  ['tag1', 'tag2']  // 標籤 (可選)
);
```

### 移動任務

```typescript
board.moveTask(taskId, 'Ongoing');
```

### 更新任務

```typescript
board.updateTask(taskId, {
  title: 'Updated Title',
  priority: 'Critical',
  assignee: 'Alice'
});
```

### 獲取任務

```typescript
// 獲取所有任務
const allTasks = board.getAllTasks();

// 根據欄位獲取
const todoTasks = board.getTasksByColumn('ToDo');

// 根據優先級獲取
const criticalTasks = board.getTasksByPriority('Critical');

// 根據指派人獲取
const johnTasks = board.getTasksByAssignee('John');
```

### 刪除任務

```typescript
board.deleteTask(taskId);
```

### 獲取統計信息

```typescript
const stats = board.getStatistics();
// {
//   totalTasks: 10,
//   byColumn: { Backlog: 3, 'ToDo': 2, Pending: 1, Ongoing: 3, Done: 1 },
//   byPriority: { Low: 2, Medium: 5, High: 2, Critical: 1 },
//   completionRate: 10
// }
```

## Kanban Board 欄位說明

### Backlog（積壓工作）
存放所有計劃中但尚未開始的工作項目

### ToDo（待做）
即將開始或已排程的工作項目

### Pending（待處理）
正在等待某些條件或批准的工作

### Ongoing（進行中）
目前正在進行的工作項目

### Done（完成）
已完成的工作項目

## 任務優先級

- **Low**: 低優先級，可以延後處理
- **Medium**: 中等優先級，正常處理
- **High**: 高優先級，應盡快處理
- **Critical**: 緊急優先級，需要立即處理

## 測試

本專案包含完整的單元測試，使用 Jest 框架：

```bash
npm test
```

測試覆蓋範圍包括：
- 任務建立
- 任務檢索
- 任務移動
- 任務更新
- 任務刪除
- 統計計算
- JSON 匯入/匯出

## 貢獻

歡迎提交 Pull Request 和 Issue！

## 許可證

MIT
