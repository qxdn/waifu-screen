---
type: Project
title: Waifu Screen 项目需求
description: 可触摸横屏长条副屏上的伴侣应用：token 用量展示 + 二次元图片/场景轮播 + 触摸按钮
tags: [requirements, touch-screen, dashboard]
timestamp: 2026-09-05T17:45:00+08:00
---

# Waifu Screen 项目需求

## 硬件背景

- 一块**可触摸的横屏长条副屏**（接在 Windows 主机的第二显示器上）
- 典型尺寸类似 1920×480 的长条比例（前端需自适应横向长条布局）

## 功能需求

### 视图一：Token 用量页

- 展示 token 消耗统计：今日用量（大数字）、近 7 日趋势、按模型分组
- 数据来源（当前 → 未来）：
  1. **当前**：mock 数据（`getUsage()` 内置，`mock: true`）
  2. **未来**：加小后端读本地 CLI 会话日志（Kimi CLI `~/.kimi`、Claude Code `~/.claude`）或平台 API，只改 `getUsage()` 实现，UI 不动

### 视图二：二次元图片/场景页

- 轮播项目 `images/` 目录下的图片（jpg/png/webp/gif）
- 媒体文件由用户通过 `.env` 中的 `VITE_MEDIA_FILES` 配置（纯前端无法自动扫目录，用户显式维护清单）
- 图片全屏填充（`object-fit: cover`），淡入淡出切换
- 默认 30 秒自动轮播

### 触摸按钮（触屏友好，≥64px）

| 按钮 | 功能 |
|------|------|
| 📊/🖼️ | 切换视图（用量页 ↔ 图片页） |
| ⏭ | 下一张图片（图片视图下有效） |
| 🔄 | 手动刷新 token 数据 |

另支持左右滑动触摸手势切换图片/视图。

## 运行方式

- **纯前端静态页面，无后端**：Windows 上浏览器直接以 `file://` 打开构建产物 `dist/index.html`，kiosk 全屏显示在副屏
- 技术栈：**React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui**（`bun run build` 产出静态 `dist/`，以 `file://` 打开；包管理器用 bun）
- 媒体清单配置：`.env` / `VITE_MEDIA_FILES`
- 一键启动脚本 `start.bat`

## 非目标

- 不做手机端 / 响应式小屏适配
- 不上云、不做多用户
- 不做用户登录/权限
- 暂不接真实 token 数据源（mock 先行，`getUsage()` 接口预留，未来可加后端替换）
