---
type: Architecture Decision
title: 技术选型：React + Vite + shadcn/ui（纯前端，无后端）
description: 最终决策为 React 19 + Vite + TS + Tailwind + shadcn/ui 纯静态前端；保留决策演进历史
tags: [decision, tech-stack, typescript, react, vite, shadcn]
timestamp: 2026-09-05T17:45:00+08:00
---

# 技术选型决策

**当前状态：✅ React + Vite + shadcn/ui 纯前端（2026-09-05 第三次修订，用户指定）**

## 最终决策（当前有效）

- **React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui**（shadcn 依赖 Tailwind，二者绑定）
- **无后端、无常驻服务**：`bun run build` 产出静态 `dist/`，浏览器直接以 `file://` 打开：
  ```
  chrome --kiosk --app=file:///D:/Code/waifu-screen/dist/index.html
  ```
- **file:// 兼容关键配置**：`vite.config.ts` 必须设 `base: './'`（否则产物引用绝对路径 `/assets/...`，file:// 下 404）
- **图片走手动清单**：`public/images.js`（Vite public 目录，构建时原样拷入 dist/），定义 `window.WAIFU_IMAGES`；加图 = 拷图进 `public/images/` + 改清单 + `bun run build`
- **Token 数据暂用 mock**：`src/lib/usage.ts` 的 `getUsage()` 接口隔离，未来加后端只改这一处
- **包管理器：bun 1.3.4**（本机已装，用户指定；所有装包/跑脚本命令用 `bun`/`bunx`，构建仍由 Vite 完成）
- **柱状图用纯 Tailwind div 实现**，不引入 recharts（保持轻量；如需更复杂图表可选升级 shadcn chart + recharts）

### 理由

- 用户指定该技术栈；组件生态现成（shadcn Button 等），触屏 UI 开发效率高
- 架构保持不变：仍是纯静态产物，file:// 直开，无后端

### 代价（已接受）

- 构建链比原生 TS + esbuild 重：依赖增多（react、tailwind、radix 等），任何代码/清单变更需 `bun run build`
- shadcn/ui 组件源码拷入项目（`src/components/ui/`），体积略增但可控

### 已知限制（沿用，用户已知情）

- file:// 协议下 `fetch` 本地文件会被 Chrome CORS 拦截 → 清单必须用 `<script>` 加载的 JS 文件，不能用 JSON
- 以后若要自动扫图/读 CLI 日志，需要加回一个小后端（见下方"升级路径"）

## 决策演进历史

### 第一次决策（2026-09-05）：Web 方案 vs Electron

**结论：Web 页面方案**——本地服务 + 浏览器 kiosk，而非 Electron 桌面应用。理由：个人副屏项目轻量优先；前端与外壳解耦，未来可升级 Electron 且前端代码复用。

### 第一次修订（2026-09-05）：JS → TypeScript

用户要求技术栈用 TS。当时计划：后端用 Node 24 原生 type-stripping，前端 esbuild。**"后端 TS"部分已被第二次修订作废。**

### 第二次修订（2026-09-05）：放弃后端，纯前端

用户确认图片自己维护、不要常驻服务 → 改为纯静态前端 + 手动图片清单；token 数据 mock 先行。**其中"原生 TS + esbuild 无框架"部分已被第三次修订取代**；纯前端架构、手动清单、mock 接口隔离三项保留至今。

## 升级路径（未来可选）

- **加回小后端**：Node 24 原生运行 `server.ts`（type-stripping，只用可擦除语法），暴露 `/api/usage`、`/api/images`；前端 `getUsage()` 改 fetch，图片清单改接口返回
- **Electron 外壳**：如需无边框/置顶/开机自启，Electron 加载 dist/ 静态页面，前端代码完全复用
- **图表升级**：如需更丰富的用量可视化，引入 shadcn chart（recharts）
