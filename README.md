# Four-Quadrants-Note

基于 Electron 的四象限待办笔记应用，使用重要程度与紧急程度组成的矩阵整理日常任务。

## 功能

- 添加、删除待办事项
- 任务归类到四个象限：重要且紧急、重要不紧急、不重要紧急、不重要不紧急
- 任务通过浏览器本地存储持久化
- 桌面窗口自适应布局

## 技术栈

- Electron 25
- Electron Forge
- 原生 HTML、CSS、JavaScript

## 运行

```bash
npm install
npm start
```

## 打包

```bash
npm run make
```

## 目录结构

```text
src/
├── index.js              # Electron 主进程
├── preload.js            # 预加载脚本
└── renderer/
    ├── index.html        # 界面结构
    ├── renderer.js       # 任务渲染与本地存储逻辑
    └── styles.css        # 界面样式
```

## 当前状态

当前为 MVP 版本，数据保存在应用本地的 localStorage 中，暂未接入账号、云同步或任务编辑功能。
