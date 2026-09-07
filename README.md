# Waifu Screen

触摸长条副屏伴侣应用：Token 用量仪表板 + 二次元图片轮播，带触屏按钮（切视图 / 下一张 / 刷新）。

技术栈：React 19 + Vite + TypeScript + Tailwind + shadcn/ui，纯前端静态产物，浏览器 kiosk 全屏在副屏，**无后端**。

<!-- 效果图占位：截图放在 docs/ 后更新这里 -->

## 快速开始

```bash
bun install        # 首次安装依赖
bun run build      # 构建到 dist/
```

然后**双击 `start.bat`** —— 自动探测浏览器与副屏，kiosk 全屏打开。

## 常用命令

| 命令                | 作用                                        |
| ------------------- | ------------------------------------------- |
| `bun run dev`       | 开发服务器（热更新，http://localhost:5173） |
| `bun run build`     | 类型检查 + 构建产物到 `dist/`               |
| `bun run preview`   | 本地预览构建产物                            |
| `bun run typecheck` | 仅 TypeScript 类型检查                      |

## 日常使用

- **启动**：双击 `start.bat`（自动选"非主屏中宽高比最大"的长条屏；单屏时回退主屏）
- **退出 kiosk**：`Alt + F4`
- **选屏不对**：双击 `check-screens.bat` 看屏幕列表，然后编辑 `start.bat` 顶部取消注释 `MANUAL_POS=X,Y` 手动指定
- **想按 F11 退出全屏**：把 `start.bat` 顶部 `FULLSCREEN_MODE=--kiosk` 改为 `--start-fullscreen`

## 媒体配置

1. 复制 `.env.example` 为 `.env`
2. 把媒体文件放进 `public/images/`（支持 jpg / png / webp / gif / mp4 / webm）
3. 在 `.env` 的 `VITE_MEDIA_FILES` 中填写逗号分隔的文件名，例如 `scene.webp,loop.mp4`
4. 按需调整 `VITE_MEDIA_BASE_PATH` 和 `VITE_MEDIA_INTERVAL_MS`
5. 执行 `bun run build` 重新构建，再双击 `start.bat`

`.env` 会在构建时注入前端，只能放公开配置；不要放 API Key、Token 或其他秘密。

## 目录结构

```
├── index.html / vite.config.ts / components.json
├── src/               # React + TS 源码
│   ├── App.tsx        # 根组件（视图切换骨架）
│   ├── components/    # ui/ 为 shadcn 组件
│   └── lib/           # usage.ts（mock）/ types.ts / utils.ts
├── public/
│   ├── images.js      # 旧版清单（不再使用）
│   └── images/        # 图片文件
├── dist/              # 构建产物 = 部署单元
├── start.bat          # 一键启动（自动选副屏 kiosk）
├── check-screens.bat  # 屏幕排查工具
└── docs/              # OKF 知识包（需求/决策/架构/实施计划）
```

## 更多

项目知识与接力实施计划见 [docs/index.md](docs/index.md)（OKF 格式，给 agent 接力用）。
