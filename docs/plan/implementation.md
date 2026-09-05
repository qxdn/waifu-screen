---
type: Playbook
title: Waifu Screen 实施计划
description: 分 5 步的接力实施计划（React + Vite + shadcn/ui 纯前端），每步含产出文件、实现要点与验收标准
tags: [plan, playbook, handoff, typescript, react, vite]
timestamp: 2026-09-05T18:40:00+08:00
---

# Waifu Screen 实施计划

前置阅读：[项目需求](../project.md)、[技术决策](../decisions/tech-stack.md)、[架构设计](../architecture.md)。

**环境前提**：Windows + Node.js v18+（本机 v24.14.0）+ **bun（本机已装 1.3.4，包管理器）** + Chrome/Edge。

**进度总览**：步骤 1 ✅、步骤 4 ✅ 已完成；步骤 2、3、5 ⬜ 待做。接力时从第一个 ⬜ 步骤开始。

---

## 步骤 1：脚手架搭建 ✅

> **已于 2026-09-05 完成**。实际执行采用手写确定性脚手架（未跑 `bun create vite` / `bunx shadcn init`，避免交互式提示与覆盖冲突），Button 组件为标准 shadcn 源码手写。实际版本：react 19.2.8 / vite 8.2.2 / tailwindcss 4.3.3 / typescript 7.0.2 / bun 1.3.4。注意 TS 7 已移除 `baseUrl`（paths 直接相对 tsconfig）；vite.config.ts 用 `import.meta.dirname` 而非 `__dirname`。

**产出文件**：`package.json`、`vite.config.ts`、`tsconfig*.json`、`components.json`、`index.html`、`src/main.tsx`、`src/index.css`、`public/images.js`、`public/images/`（空目录）

**实现要点**：
- `bun create vite . --template react-ts`（在当前目录初始化）
- 装 Tailwind（v4：`bun add tailwindcss @tailwindcss/vite`，vite 插件接入）
- `bunx shadcn@latest init`（选深色基色），然后 `bunx shadcn@latest add button`
- **`vite.config.ts` 必须加 `base: './'`**（否则 file:// 打开产物 404）
- `public/images.js` 初始内容：`window.WAIFU_IMAGES = [];`（附注释说明用法）
- `index.html` 中在模块 script 之前加 `<script src="./images.js"></script>`；`index.css` 设深色背景
- 声明全局类型：`src/lib/types.ts` 里 `declare global { interface Window { WAIFU_IMAGES?: string[] } }`

**验收标准**：
- `bun run dev` 能起，页面显示默认内容
- `bun run build` 产出 `dist/`，且 `dist/index.html` 中资源引用为相对路径（`./assets/...`）
- 直接用浏览器打开 `dist/index.html` 不白屏

---

## 步骤 2：用量视图 ⬜

**产出文件**：`src/lib/types.ts`、`src/lib/usage.ts`、`src/components/UsageView.tsx`、`src/App.tsx`（视图切换骨架）

**实现要点**：
- `usage.ts`：按 [architecture.md](../architecture.md) 契约定义 `UsageData`，`getUsage()` 返回 mock（数值随机扰动、`mock: true`、`updatedAt` 为当前时间）
- UsageView：今日总量大数字、input/output 分列、近 7 日柱状图（**纯 Tailwind div**，不引 recharts）、按模型分布条、`mock: true` 时显示小字"演示数据"
- App 维护 `view` state 与 `usage` state；60s `setInterval` 轮询 `getUsage()`；🔄 手动刷新（刷新中按钮置灰）
- 布局：深色主题，横屏长条（内容区 + 右侧固定 ButtonBar），1920×480 比例下不破版

**验收标准**：
- `bun run dev` 下用量视图完整渲染 mock 数据
- 点 🔄 数字变化（mock 扰动生效）
- 窗口拉成 1920×480 长条布局正常

---

## 步骤 3：图片视图 + 轮播 + 触摸交互 ⬜

**产出文件**：`src/components/ImageView.tsx`、`src/components/ButtonBar.tsx`、`src/App.tsx`（补全）

**实现要点**：
- ImageView：读 `window.WAIFU_IMAGES`，拼 `images/<name>`；双 `<img>` 交替 + CSS transition 淡入淡出；`object-fit: cover` 全屏；进入视图启动 30s 轮播，离开清除（useEffect cleanup）
- ButtonBar：shadcn Button，≥64px 触屏尺寸；📊/🖼️ 切视图、⏭ 下一张（清单 <2 张时隐藏）、🔄 刷新
- 触摸手势：App 层 touchstart/touchend 计算横向位移（阈值 ~50px）——图片视图滑动切图，用量视图滑动切视图
- 空态：清单为空/字段不存在 → 显示"把图片放进 public/images/ 并在 public/images.js 登记"
- 图片加载失败（onError）跳过该张

**验收标准**：
- 放 2–3 张测试图到 `public/images/` 并登记清单，`bun run build` 后打开 dist，轮播与 ⏭ 正常
- 清单改回空数组重新 build，显示空态不报错
- 三个按钮行为正确（可用 DevTools 触摸模拟验证滑动）

---

## 步骤 4：start.bat + README ✅

> **已于 2026-09-05 全部完成**（start.bat 提前落地，README.md 后补）。

> **start.bat 已于 2026-09-05 提前完成**。全屏方案：`chrome --kiosk --window-position=X,Y`（kiosk 会全屏在坐标所属的屏幕上）；坐标用内嵌 PowerShell 自动探测（非主屏中宽高比最大者优先，即长条副屏；可用 bat 顶部 MANUAL_POS 覆盖）。另附 check-screens.bat 排查工具。已实测：正确选中 1920×720 副屏 (0,1600)。注意：bat 内嵌 PowerShell 不能用管道符 `|`（for /f 转义不可靠），改用 foreach 循环；bat 文件勿用中文/UTF-8 多字节字符（cmd 按 ANSI 解析会乱码断行）。剩余工作：README.md。

**产出文件**：`start.bat`、`README.md`

**实现要点**：
- `start.bat`：探测 Chrome/Edge 常见安装路径，kiosk 打开 `dist\index.html` 的 file:// 绝对路径；屏幕坐标由 PowerShell 自动探测（非主屏 + 宽高比最大优先），顶部 `MANUAL_POS` 可手动覆盖；无需起任何服务
- `README.md`：开发（`bun run dev`）、构建（`bun run build`）、**加图流程**（拷图进 `public/images/` → 编辑 `public/images.js` → `bun run build`）、退出 kiosk（Alt+F4）、目录结构

**验收标准**：
- 双击 `start.bat` 浏览器 kiosk 打开页面且功能正常
- README 步骤可被陌生人照做

---

## 步骤 5：端到端验证 ⬜

**产出**：验证记录（追加到 [log.md](../log.md)）

**验证清单**：
- [ ] `bun run build` 成功，`dist/` 资源全为相对路径
- [ ] file:// 打开 `dist/index.html`，用量视图 mock 渲染正常
- [ ] 空清单空态正常；放 2–3 张测试图并登记重新 build 后轮播/切换正常
- [ ] 按钮与触摸滑动（DevTools 设备模拟）行为正确
- [ ] `start.bat` 一键可用
- [ ] 在真实触摸副屏上确认体验（需用户配合）

---

## 接力指南

- **当前进度**：步骤 1 开始（全部 ⬜）
- **如何继续**：读本 bundle 的 [index.md](../index.md) → 打开本文件 → 找到第一个 ⬜ 步骤 → 按"实现要点"编码 → 跑"验收标准" → 把状态改为 ✅ 并在 [log.md](../log.md) 追加一条记录
- **规则**：纯前端无后端；不引 recharts 等重型图表库；改数据契约必须同步更新 [architecture.md](../architecture.md)；非目标清单见 [project.md](../project.md)
- **未来扩展**：若要接真实 token 数据，按 [decisions/tech-stack.md](../decisions/tech-stack.md) 的"升级路径"加回小后端，只改 `getUsage()` 内部实现
