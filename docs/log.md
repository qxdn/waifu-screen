---
type: Change Log
title: Waifu Screen 变更日志
description: 项目知识包的变更历史，按时间倒序
tags: [changelog]
timestamp: 2026-09-05T18:40:00+08:00
---

# 变更日志

## 2026-09-05（实施：步骤 4 完成）

- **README.md 补写完成**：快速开始、命令表、日常使用、加图流程、目录结构
- 实施计划步骤 4 ✅；剩余：步骤 2（用量视图）、3（图片视图与交互）、5（端到端验证）

## 2026-09-05（实施：start.bat 副屏全屏方案）

- **通用副屏全屏方案落地**：`chrome --kiosk --window-position=X,Y`，坐标由 bat 内嵌 PowerShell 自动探测（非主屏 + 宽高比最大优先）；实测选中 1920×720 长条副屏 (0,1600)
- 产出 `start.bat`（一键启动）与 `check-screens.bat`（屏幕排查工具）
- 坑记录：bat 内嵌 PowerShell 避免管道符（for /f 转义不可靠）用 foreach 替代；bat 文件须纯 ASCII（cmd 按 ANSI 解析，UTF-8 中文会乱码断行）
- 实施计划步骤 4 的 start.bat 部分完成，README 待做

## 2026-09-05（实施：步骤 1 完成）

- **项目骨架搭建完成**（[实施计划](plan/implementation.md)步骤 1 ✅）：手写确定性脚手架，含 Vite `base: './'`、Tailwind v4 深色主题、shadcn Button、mock `getUsage()`、`public/images.js` 清单
- 实际版本：react 19.2.8 / vite 8.2.2 / tailwindcss 4.3.3 / typescript 7.0.2 / bun 1.3.4
- 验证：`bun run typecheck` 无错误；`bun run build` 成功，`dist/index.html` 资源全为相对路径，`images.js` 与 `images/` 已拷入 dist

## 2026-09-05（工具链补充）

- **包管理器定为 bun**（1.3.4，本机已装，用户指定；tnpm 未安装故未选）
- 所有 npm/npx 命令改为 bun/bunx；锁文件 `bun.lock`；package.json 保持标准格式可回退 npm/pnpm

## 2026-09-05（第三次修订）

- **前端技术栈修订：原生 TS + esbuild → React 19 + Vite + TypeScript + Tailwind + shadcn/ui**（用户指定）
- 架构不变：仍纯前端、无后端、file:// 直开；部署单元变为 `dist/`（`vite.config.ts` 需 `base: './'`）
- 图片清单 `public/images.js` 与 `getUsage()` mock 契约不变；加图流程改为需 `bun run build`
- 柱状图用纯 Tailwind div，不引 recharts
- 详见 [decisions/tech-stack.md](decisions/tech-stack.md) 决策演进历史；实施步骤见 [plan/implementation.md](plan/implementation.md)

## 2026-09-05（第二次修订）

- **架构修订：放弃后端，改纯前端 + TypeScript**。浏览器 `file://` 直接打开静态页面；TS 经 esbuild 打包（后被第三次修订改为 Vite）
- 图片数据：改为用户手动维护的 `public/images.js` 清单（浏览器无法静默扫目录，用户知情并接受；file:// 下 fetch 受限故清单用 JS 而非 JSON）
- Token 数据：暂用 mock，抽象为 `getUsage(): Promise<UsageData>`，未来加后端只改该函数
- 实施计划由 6 步精简为 5 步，见 [plan/implementation.md](plan/implementation.md)
- 详见 [decisions/tech-stack.md](decisions/tech-stack.md) 决策演进历史

## 2026-09-05（创建）

- **创建知识包**：新建 OKF bundle（docs/），含 index.md、project.md、decisions/tech-stack.md、architecture.md、plan/implementation.md
- **决策记录**：确定采用 Web 方案（本地服务 + 浏览器 kiosk 全屏）——后被第二次修订取代
- **进度**：实施计划全部待做
