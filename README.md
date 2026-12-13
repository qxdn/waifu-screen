# Waifu Screen

面向 Windows 触摸副屏的桌面应用。当前界面为 Plana 与 Arona 主题选择器，偏好保存在 WebView 或浏览器中。[开发路线](docs/plan/implementation.md)

## 开发

工程基于 [Electrobun 2.0.1 React + Tailwind + Vite 模板](https://github.com/blackboardsh/electrobun/tree/v2.0.1/templates/react-tailwind-vite)。Windows 开发机准备 WebView2、[Hutch](https://docs.electrobun.dev/electrobun/guides/hutch/) 和 Node.js 24。项目锁定 Hutch 0.24.3，由它管理依赖、SDK 与桌面任务。前端用 React 18、Vite 6 和 Tailwind CSS 4。首次运行需要联网。

```powershell
hutch run install
hutch run dev
```

| 命令                   | 用途                                    |
| ---------------------- | --------------------------------------- |
| hutch run install      | 根据 hutch.lock 冻结安装                |
| hutch run start        | 构建前端并打开桌面窗口                  |
| hutch run dev          | 使用整应用监听模式                      |
| hutch run dev:hmr      | 同时启动 Vite 和桌面，支持 React 热更新 |
| hutch run hmr          | 单独启动 Vite，端口 5173                |
| hutch run build        | 打包 stable 版本到 artifacts            |
| hutch run build:canary | 打包 canary 版本                        |

使用 Ctrl+C 停止开发任务，打包前退出监听以释放构建锁。未生成 SDK 时可运行 `hutch electrobun prepare`。

## 目录

- src/bun/index.ts 是 Cottontail 主进程入口，默认在 (200, 200) 打开 900 × 700 的普通窗口。
- src/mainview 是 Vite 根目录，包含 React 页面和主题。开发版检查本地 Vite 服务，发布版加载 views://mainview/index.html。
- src/shared 保存跨端契约和校验规则。

当前启动流程不启用桌面 RPC。后续接入方案见[通信契约](docs/plan/contracts.md)。
