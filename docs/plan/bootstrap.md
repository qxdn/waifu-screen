# 01 · 从空仓库到可安装的桌面程序

[返回总计划](implementation.md) · A1 已完成本机开发和发布构建，A2 已完成本地检查，Windows CI 待远端验证，A2a 已通过浏览器预览与前端生产构建，A2b 已完成双主题浏览器验证，A3 起待实施。每节单独提交，提交前检查暂存差异。

## A1 初始化工程

1. 在仓库根目录检查 `git status --short --branch`。保留 docs 和 .git，在仓库外临时目录生成脚手架，审查后复制工程文件，避免覆盖文档。
2. 记录 `node -v`、`pnpm -v`、`bun -v`、`rustc -vV`、`cargo -V`。检查 MSVC C++ 构建工具、Windows SDK 和 WebView2 Runtime。本机全局 Rust 为 1.82.0，项目单独使用 1.95.0。按实际依赖最低要求选择可编译版本，用 rust-toolchain.toml 固定，避免修改全局默认工具链。
3. 在临时目录执行 `pnpm create tauri-app`，选择 waifu-screen、TypeScript、pnpm、React、TypeScript。检查并记录应用标识符，正式分发前确定，后续变更会影响应用数据路径。确认 CLI 和 Rust 依赖均为 Tauri 2。
4. 根目录只保留一个 package.json 和 pnpm-lock.yaml，提交 src-tauri/Cargo.lock。pnpm 管理 JS 依赖，Bun 仅用于运行和编译后端。不引入 monorepo、第二份 JS 锁文件或通用框架。
5. 删除示例计数器、问候命令、示例资源和权限。先保留一个可正常关闭的普通窗口，用静态文字验证 React 挂载。忽略 target、dist、node_modules、生成的 sidecar 可执行文件、测试产物和本地配置。
6. 初次运行 `pnpm install`，随后验证 `pnpm install --frozen-lockfile`、`pnpm tauri dev` 和 `pnpm tauri build`。保留构建日志中的版本和目标架构。

**验收** 从干净检出执行 README 的步骤能打开窗口并生成安装包。此提交不接入插件、模型或业务 IPC。

## A2 设置检查与模块边界

建议沿用 ESLint + TypeScript，补 Prettier、Vitest。写首个 UI 测试时再加 Testing Library，做跨页面测试时再加 Playwright。使用 Tailwind CSS 4、shadcn/ui 和 CSS 变量，先不用全局状态库。

| 计划脚本 | 约定 |
| --- | --- |
| pnpm dev:web | Vite，仅浏览器预览，显式使用 fixtures |
| pnpm dev | 构建本机 sidecar 后运行 tauri dev。A3 前直接启动外壳 |
| pnpm build:sidecar | 读取目标架构，编译并验证输出文件名 |
| pnpm build:web | 前端生产构建，只产出静态页面 |
| pnpm build | Tauri 打包，使用 beforeBuildCommand 构建 sidecar 和前端，避免脚本递归 |
| pnpm check | 格式检查、ESLint、所有 TS 项目类型检查、单元测试 |
| pnpm test:e2e | 浏览器测试固定为 1920 × 720，另测 16:9 与不同 DPR |

- 分离 tsconfig.app、tsconfig.server、tsconfig.shared 和工具配置。开启 strict、noUncheckedIndexedAccess。只有前端能访问 DOM，只有后端引入 Bun 类型。shared 不依赖平台全局量。
- 用 ESLint 限制导入，覆盖相对路径和别名。src 与 server 只能通过 shared 交流。src/platform 外禁止直接引用 Tauri API。内置插件不能导入其他插件或启动子进程。用一次故意违规的本地样例验证规则确实生效，随后移除样例。
- Windows CI 首先运行冻结安装与 pnpm check。涉及原生文件时执行 cargo fmt --check、cargo clippy 和 cargo test，均在 src-tauri 目录中运行。发布前额外跑完整打包。
- README 记录前置依赖、常用命令、浏览器预览与原生运行差异、如何退出无边框窗口。仅生成脚本不算检查通过。

## A2a 在已有工程接入组件库

1. 在 A1 生成的 Vite 项目根目录执行 `pnpm add tailwindcss @tailwindcss/vite`。把 tailwindcss() 加入 Vite plugins，保留 Tauri 开发服务器、环境变量和 React 插件设置。在 src/styles/globals.css 顶部引入 `@import "tailwindcss";`，仅由 main.tsx 引入一次。
2. 给 Vite 和前端 TS 配置一致的 `@/*` → `src/*` 映射。根 tsconfig 若仅使用项目引用，确认 CLI 也能解析别名。不要让 server 或 shared 使用前端别名。
3. 在现有应用内运行 `pnpm dlx shadcn@4.24.1 init -t vite --base radix --preset nova`，检查生成差异。使用 TSX、非 RSC、CSS 变量模式，components.json 指向上述 CSS 入口，ui 指向 @/components/ui，utils 指向 @/lib/utils。记录实际 CLI 版本，后续按该版本增量添加组件。
4. 执行 `pnpm dlx shadcn@4.24.1 add button card radio-group label`。提交生成的组件源码、cn 工具、配置与锁文件。后续使用到 Sheet、Switch、Progress 时再添加。更新组件先对比本地差异，避免直接覆盖。
5. 用一张预览卡片验证导入、键盘导航和生产构建。检查 CSS 仅加载一次，保留生成组件依赖的动画样式。临时验证完成后移除预览，不在应用中保留调试入口。

## A2b 主题先于业务 UI

按 [主题及组件规范](frontend.md) 实现 ThemeId、偏好读写、首帧初始化以及 ThemePicker。用同一张卡片、按钮和单选组同时验证两套配色。此阶段不依赖 sidecar 或角色素材。A2b 通过后，B1 只消费已定义的语义颜色。

**验收** 测试无配置、保存 Arona 后重载、配置非法、存储不可用四种情况。确认没有先展示错误主题再切换的闪烁。首次引入弹层和图表时补双主题截图。

参考 [shadcn/ui 的 Vite 接入](https://ui.shadcn.com/docs/installation/vite) · [主题变量](https://ui.shadcn.com/docs/theming) · [Tailwind Vite 插件](https://tailwindcss.com/docs/installation/using-vite)

## A3 最小 TS 后端

1. 先写 shared/protocol.ts 的握手、请求、响应与事件校验，再写 server/main.ts。先用 stdin 输入一条 ping，核对 stdout 只有一行合法响应。
2. scripts/build-sidecar.ts 读取目标 triple。首版只验证 Windows x64，本机构建用 `rustc -vV` 中的 host。针对该目标执行：

```powershell
bun build server/main.ts --compile --outfile src-tauri/binaries/waifu-server-x86_64-pc-windows-msvc.exe
```

3. 在 tauri.conf.json 的 bundle.externalBin 中声明 `binaries/waifu-server`。添加 shell 插件并限制主窗口权限，只允许固定 sidecar、所需读写与退出操作。拒绝任意命令和任意参数。
4. src/platform/sidecar.ts 在 React 挂载之外管理唯一进程，先绑定输出和退出事件，再启动并握手。开发时改动后端需重建并重启，先不引入第二个 watcher。
5. 验证一问一答、订阅计数、取消、强制退出、刷新前端与关闭主窗口。若 WebView 生命周期无法保证唯一进程和清理，才把进程所有权移到 Rust，业务协议不变。

**验收** 在未安装 Bun 的 Windows 环境验证安装包，包含带空格及中文路径。记录进程数量与退出结果。开发机调通只算开发验证。

## A4 多屏验证

- 先通过窗口适配器列出显示器名称、物理位置、尺寸和缩放。用户选中后保存描述。下一次优先匹配所选屏，歧义时让用户重选。
- 用物理位置和物理尺寸设置无边框窗口，避免再次乘缩放系数。开发阶段保留 Escape 退出全屏、Alt+F4 关闭。找不到目标屏时回到可见窗口。
- 用临时测试页显示四角触摸坐标与中心点。实测主屏 150%、副屏 100%，切换主屏、热拔插及重启。确认没有越界或重复输入后再做正式 UI。

参考 [Windows 前置依赖](https://v2.tauri.app/start/prerequisites/) · [官方脚手架](https://v2.tauri.app/start/create-project/) · [Sidecar 命名与打包](https://v2.tauri.app/develop/sidecar/)
