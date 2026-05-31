# 每日任务

桌面应用，按天记录和管理每日事项。

## 功能

- **按天分组**：每天独立任务列表，通过侧边栏日历切换日期
- **任务操作**：添加、完成（打✅并移至末尾）、删除
- **拖拽排序**：通过任务左侧 `⋮⋮` 手柄拖拽调整未完成任务顺序
- **全局快捷键**：`Ctrl + Command + L` 显示窗口，`Ctrl + Command + G` 隐藏窗口
- **等比缩放**：窗口缩小时内容等比缩放，不裁切

## 技术栈

Electron 35 + Vanilla HTML/CSS/JS，JSON 文件存储

## 环境要求

运行前确保 `ELECTRON_RUN_AS_NODE` 环境变量未设置（设为空）。若终端已设置该变量，启动命令会自动覆盖。

## 命令

```bash
# 启动（开发模式）
npm start

# 停止
# 直接关闭窗口，或在终端中 Ctrl + C

# 打包为 .app（dist/mac-arm64/每日任务.app）
npm run dist

# 打包为 .dmg（dist/每日任务-1.0.0-arm64.dmg）
npm run dist:dmg

# 一键安装
npm run app:install

# 一键卸载
npm run app:uninstall
```

## 项目结构

```
├── main.js              # Electron 主进程
├── preload.js           # IPC 安全桥接
├── renderer/
│   ├── index.html       # 主界面
│   ├── style.css        # 样式
│   └── app.js           # 前端逻辑
├── assets/
│   └── icon.png         # 应用图标
├── scripts/
│   ├── install.sh       # 安装脚本
│   ├── uninstall.sh     # 卸载脚本
│   └── make-dmg.sh      # DMG 打包脚本
└── package.json
```

## 数据存储

`~/Library/Application Support/daily-task-tracker/tasks.json`
