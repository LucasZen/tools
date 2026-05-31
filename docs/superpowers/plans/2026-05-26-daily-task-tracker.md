# 每日任务追踪 - 实施计划

> 日期：2026-05-26 | 对应设计：[2026-05-26-daily-task-tracker-design.md](../specs/2026-05-26-daily-task-tracker-design.md)

## 实施概览

共 6 步，预计 ~250 行核心代码，约 1 个下午完成。

## 步骤

### 第1步：项目初始化

创建 `package.json`、`main.js`、`preload.js`、`.gitignore`，安装依赖。

`package.json` 关键配置：
- 入口 `main.js`
- scripts: `start`、`dist`、`dist:mac`
- electron-builder build 配置（appId、productName、mac target dmg）
- devDependencies: `electron`、`electron-builder`

`main.js` 关键功能：
- `createWindow()`：800×600 窗口，加载 `renderer/index.html`
- IPC `load-tasks`：读取 JSON → 解析返回
- IPC `save-tasks`：原子写入（tmp + rename）
- 数据目录：`app.getPath('userData')`

`preload.js`：`contextBridge.exposeInMainWorld('electronAPI', { loadTasks, saveTasks })`

### 第2步：HTML 结构

`renderer/index.html`，页面分区：
- `.date-nav`：◀ 按钮 + 日期显示 + ▶ 按钮 + [今天] 按钮
- `.input-area`：input + 添加按钮
- `.active-tasks`：未完成任务列表
- `.completed-tasks`：已完成任务列表
- `.footer`：统计信息

### 第3步：CSS 样式

`renderer/style.css`：
- 字体栈：`-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif`
- 背景 `#f5f5f5`，卡片式任务列表
- 颜色方案：主题蓝 `#4A90D9`、完成灰 `#999`、危险红 `#E74C3C`
- 圆圈：22px，`border: 2px solid #ccc`，`border-radius: 50%`，hover 变蓝
- `.task-circle.checked`：蓝色填充 + 白色 ✓（`::after` 伪元素）
- 动画：`@keyframes checkBounce`（scale 0.8→1.0）、`.task-item.slide-down` 过渡

### 第4步：JS 逻辑

`renderer/app.js`：
- 状态：`currentDate`（当前选中日期）、`allTasks`（全部数据缓存）
- `init()`：加载数据 → 设置默认日期为今天 → 渲染
- `switchDate(date)`：切换日期 → 重新渲染
- `addTask(text)`：创建 task → push → save → render
- `toggleTask(id)`：切换 completed → save → render
- `deleteTask(id)`：splice → save → render
- `sortTasks(tasks)`：未完成在前（createdAt 倒序），已完成在后（completedAt 倒序）
- `render()`：DocumentFragment 批量构建 DOM
- 事件委托在列表容器上，根据 `data-action` / `data-id` 分发
- 键盘：Enter 添加、Escape 清空输入

### 第5步：图标 + 安装脚本

- `assets/icon.png`：占位图标（1024×1024）
- `scripts/install.sh`：挂载 dmg → 复制 .app → 卸载 dmg
- `scripts/uninstall.sh`：删除 .app + 询问是否删除数据

### 第6步：验证

- `npm start`：添加/完成/删除/切换日期/重开验证持久化
- `npm run dist`：生成 .dmg
- 安装卸载脚本功能测试

## npm scripts

```json
{
  "start": "electron .",
  "dist": "electron-builder",
  "dist:mac": "electron-builder --mac"
}
```

## 关键文件清单

| 文件 | 步骤 | 说明 |
|---|---|---|
| `package.json` | 1 | 项目配置、依赖、打包 |
| `main.js` | 1 | Electron 主进程 |
| `preload.js` | 1 | 安全桥接 |
| `.gitignore` | 1 | 忽略 node_modules、dist |
| `renderer/index.html` | 2 | UI 结构 |
| `renderer/style.css` | 3 | 样式与动画 |
| `renderer/app.js` | 4 | 核心逻辑 |
| `assets/icon.png` | 5 | 应用图标 |
| `scripts/install.sh` | 5 | 安装脚本 |
| `scripts/uninstall.sh` | 5 | 卸载脚本 |
