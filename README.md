# Waifu Screen

面向 Windows 触摸副屏的桌面应用。当前为 A1 最小工程，窗口只显示 “Waifu Screen”，用于验证 React 挂载和 Tauri 构建。后续计划见 [开发路线](docs/plan/implementation.md)。

## 开发环境

- Windows x64，安装 [Tauri Windows 构建依赖](https://v2.tauri.app/start/prerequisites/)（MSVC C++ 工具、Windows SDK、WebView2 Runtime）。
- Node.js 24、pnpm 9.15.4 和 rustup。仓库的 rust-toolchain.toml 指定 Rust 1.95.0，首次构建需要下载工具链和 Cargo 依赖。
- 依赖由 pnpm-lock.yaml 和 src-tauri/Cargo.lock 锁定。此阶段无需安装 Bun。

## 本地启动

在仓库根目录运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm tauri dev
```

开发命令会启动 Vite 并打开普通桌面窗口。关闭该窗口或在终端按 Ctrl+C 结束。仅查看网页时单独运行 `pnpm dev`，访问 http://localhost:1420。两个模式共用端口，请勿同时运行。

## 构建

```powershell
pnpm tauri build
```

该命令会先执行 `pnpm build`（TypeScript 检查与 Vite 构建），再编译桌面程序。首次打包可能需要联网下载 WiX 工具。

- 桌面程序位于 `src-tauri/target/release/waifu-screen.exe`。
- Windows 安装包位于 `src-tauri/target/release/bundle/msi/`。本地构建默认未签名。

应用标识符暂定为 `com.qxdn.waifu-screen`。正式分发前确认，避免后续变更导致应用数据路径变化。
