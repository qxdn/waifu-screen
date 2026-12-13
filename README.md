# Waifu Screen

面向 Windows 触摸副屏的桌面应用。当前已接入 Tailwind CSS 4 和 shadcn/ui，窗口只显示 “Waifu Screen”，用于验证 React 挂载和 Tauri 构建。后续计划见 [开发路线](docs/plan/implementation.md)。

## 开发环境

- Windows x64，安装 [Tauri Windows 构建依赖](https://v2.tauri.app/start/prerequisites/)（MSVC C++ 工具、Windows SDK、WebView2 Runtime）。
- Node.js 24、pnpm 9.15.4 和 rustup。仓库的 rust-toolchain.toml 指定 Rust 1.95.0，首次构建需要下载工具链和 Cargo 依赖。
- 依赖由 pnpm-lock.yaml 和 src-tauri/Cargo.lock 锁定。此阶段无需安装 Bun。

## 本地启动

在仓库根目录运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

开发命令会启动 Vite 并打开普通桌面窗口。关闭该窗口或在终端按 Ctrl+C 结束。仅查看网页时单独运行 `pnpm dev:web`，访问 http://localhost:1420。两个模式共用端口，请勿同时运行。

## UI 组件

使用 shadcn CLI 4.24.1 的 Radix Nova 预设。组件源码位于 `src/components/ui`，全局样式由 `src/main.tsx` 引入一次。新增组件时运行 `pnpm dlx shadcn@4.24.1 add <组件名>`，确认生成的导入、样式和依赖差异后再格式化。项目通过 `@/lib/utils` 统一导出 cn。

## 提交前检查

运行 `pnpm check` 依次检查 Prettier、ESLint、TypeScript 和 Vitest。格式问题可用 `pnpm format` 修复。单独运行 `pnpm typecheck` 会检查前端、后端、共享代码与工具四个 TS 项目。`tests/types` 中的文件只做编译期验证。

- `src/` 使用浏览器 API，只有 `src/platform/` 可以导入 Tauri。别名 `@/` 指向前端根目录。
- `server/` 使用 Bun。两端通过 `shared/` 共享平台无关的代码，不互相导入。
- `src/widgets/builtin/` 下各插件独立，使用注入的数据接口。边界测试见 `tests/boundaries.test.mjs`。

改动原生工程时，在 src-tauri 目录运行以下命令。Windows CI 在推送和 PR 上执行相同检查。

```powershell
rustup component add rustfmt clippy
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

## 构建

```powershell
pnpm build
```

该命令会先执行 `pnpm build:web`（TypeScript 检查与 Vite 构建），再编译桌面程序。首次打包可能需要联网下载 WiX 工具。

- 桌面程序位于 `src-tauri/target/release/waifu-screen.exe`。
- Windows 安装包位于 `src-tauri/target/release/bundle/msi/`。本地构建默认未签名。

应用标识符暂定为 `com.qxdn.waifu-screen`。正式分发前确认，避免后续变更导致应用数据路径变化。
