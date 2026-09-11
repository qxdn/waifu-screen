---
type: Architecture
title: Waifu Screen 架构设计
description: React + Vite + shadcn/ui 纯前端静态架构：目录结构、组件划分、数据契约、file:// 兼容要点
tags: [architecture, typescript, react, vite, shadcn]
timestamp: 2026-09-05T18:25:00+08:00
---

# Waifu Screen 架构设计

技术选型见 [decisions/tech-stack.md](decisions/tech-stack.md)：**React + Vite + shadcn/ui，纯前端无后端**。

## 目录结构

```
waifu-screen/
├── index.html           # Vite 入口 HTML
├── vite.config.ts       # 必须 base: './'（file:// 兼容）
├── package.json / tsconfig*.json / components.json（shadcn 配置）
├── src/
│   ├── main.tsx         # React 入口
│   ├── App.tsx          # 根组件：视图状态、轮询、手势
│   ├── index.css        # Tailwind + shadcn 主题变量（深色）
│   ├── components/
│   │   ├── ui/          # shadcn 组件（Button 等）
│   │   ├── UsageView.tsx    # token 用量视图
│   │   ├── ImageView.tsx    # 图片轮播视图
│   │   └── ButtonBar.tsx    # 触屏按钮栏
│   └── lib/
│       ├── usage.ts     # getUsage()（Electrobun RPC）
│       ├── types.ts     # UsageData 等类型
│       └── utils.ts     # shadcn cn() 等
├── public/              # Vite 原样拷贝目录
│   ├── images/          # 图片、GIF、视频媒体
│   └── images/          # 图片文件（jpg/png/webp/gif）
├── dist/                # 构建产物 = 部署单元（start.bat 打开这里）
├── start.bat            # chrome kiosk 打开 dist/index.html
├── README.md
└── docs/                # 本知识包
```

## 运行方式

- 构建：`bun run build` → 产物 `dist/`
- 运行：`start.bat` —— 自动探测浏览器（Chrome/Edge）与副屏坐标，执行：
  `chrome --kiosk --window-position=X,Y --app=file:///.../dist/index.html`
  - `--kiosk` 全屏覆盖坐标所属的屏幕；坐标由 PowerShell 枚举 `System.Windows.Forms.Screen` 得出（非主屏中宽高比最大者优先，即长条副屏；单屏时回退主屏）
- **file:// 兼容要点**：
  1. `vite.config.ts` 设 `base: './'`（产物资源用相对路径）
  2. 媒体列表通过构建时注入的 `VITE_MEDIA_FILES` 配置，避免在 `file://` 下扫描本地目录

## 组件划分与状态流转

```
App
├── state: view: 'usage' | 'image'
├── state: usage: UsageData（60s 轮询 getUsage() + 手动刷新）
├── 手势: touchstart/touchend → 左/右滑（usage 视图滑动切视图；image 视图滑动切图）
├── UsageView        (view === 'usage')
│     大数字 / 7 日柱状图（纯 Tailwind div）/ agent 与模型分布条
├── ImageView        (view === 'image')
│     读 VITE_MEDIA_FILES → <img>/<video> 全屏 cover，媒体交替淡入淡出，按配置间隔轮播
└── ButtonBar（固定，≥64px 触屏按钮，shadcn Button）
      📊/🖼️ 切视图 | ⏭ 下一张 | 🔄 刷新（刷新中置灰）
```

切到图片视图时启动轮播计时器，切走时清除（useEffect cleanup）。

## 数据契约

### 媒体配置（public/media.json）

```env
{
  "wallpaper": [
    { "src": "waifu1.png" },
    { "src": "scene01.webp" },
    { "src": "clip.mp4" }
  ]
}
```

前端运行时读取 `public/media.json` 的 `wallpaper` 数组，从 `/images/<src>` 渲染；其他字段预留给后续媒体类型。清单为空或读取失败时显示空态。

### Token 用量（src/lib/usage.ts）

```ts
export interface UsageData {
  updatedAt: string;          // ISO 8601
  today: { input: number; output: number; total: number; sessions: number };
  week: { date: string; total: number }[];      // 近 7 日
  byAgent: { agent: string; input: number; output: number; total: number; sessions: number }[];
  byModel: { model: string; input: number; output: number; total: number }[];
}

export function getUsage(): Promise<UsageData>;
```

- 当前由 Bun 主进程执行内置 tok-scale，前端通过 Electrobun RPC 获取数据
- **可替换性**：替换 provider/聚合器即可切换其他 agent 日志源，UI 零改动

## 构建命令

包管理器用 **bun**（1.3.4，本机已装；锁文件 `bun.lock`）。构建仍由 Vite 完成，bun 仅作包管理与 script runner；package.json 保持标准格式，bun 异常时可回退 npm/pnpm。

```bash
bun run dev        # Vite 开发服务器（热更新）
bun run build      # tsc -b && vite build → dist/
bun run preview    # 本地预览产物
```
