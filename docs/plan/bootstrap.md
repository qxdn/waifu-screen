# 01 · 从空仓库到可安装的桌面程序

[返回总计划](implementation.md)

## A1 桌面工程

按 [README](../../README.md) 准备 Windows 环境。hutch.config.ts 固定工具链，electrobun.config.ts 指定 Cottontail 入口和前端产物。首次运行 hutch electrobun prepare 生成 SDK。按 [Electrobun 开发模式](https://docs.electrobun.dev/electrobun/guides/hot-reloading/) 分开整应用重启与 Vite 热更新。开发版探测 localhost:5173，未启动时加载内置页面。发布版只加载内置页面。

## A2 基础检查

使用 Prettier、ESLint 和 TypeScript。写首个 UI 测试时再加 Testing Library，做跨页面测试时再加 Playwright。使用 Tailwind CSS 4、shadcn/ui 和 CSS 变量，用 Zustand 管理主题、全屏和已应用的组件设置。

命令表见 README。

- 统一使用继承 Hutch SDK 的 tsconfig.json。
- Windows CI 冻结安装依赖并准备 SDK，依次运行 Prettier、ESLint、TypeScript 检查和 hutch run build。
- README 记录前置依赖、常用命令、浏览器预览与原生运行差异、如何退出无边框窗口。仅生成脚本不算检查通过。

## A2a 在已有工程接入组件库

1. 通过 @tailwindcss/vite 加载 Tailwind CSS 4。入口与语义颜色映射位于 src/mainview/index.css。
2. Vite 与 TypeScript 的 @ 别名指向 src/mainview。维护 shadcn 组件时检查 Tailwind 4 兼容性。
3. 检查主题、键盘导航与生产构建。

## A2b 主题先于业务 UI

按 [主题及组件规范](frontend.md) 实现 ThemeId、偏好读写、首帧初始化以及 ThemePicker。用同一张卡片、按钮和单选组同时验证两套配色。此阶段不依赖 桌面通信 或角色素材。A2b 通过后，B1 只消费已定义的语义颜色。

**验收** 测试无配置、保存 Arona 后重载、配置非法、存储不可用四种情况。确认没有先展示错误主题再切换的闪烁。首次引入弹层和图表时补双主题截图。

参考 [shadcn/ui 的 Vite 接入](https://ui.shadcn.com/docs/installation/vite) · [主题变量](https://ui.shadcn.com/docs/theming)

## A3 主进程和 WebView

1. 根据[通信契约](contracts.md)检查正常请求、错误参数和追踪。
2. 在设置中切换全屏，刷新页面后核对状态，按 Esc 退出全屏。
3. 验证发布版脱离 Vite 运行。另在未安装 Bun 的机器测试安装和卸载、中文路径及退出清理。

## A4 多屏验证

- 只保存 displayId 和 fullscreen。通过 Electrobun 的 display.id 匹配屏幕，ID 变化时可重新拖动窗口，全屏和窗口模式都按 display.bounds 定位。
- 使用 Screen 返回的 bounds 定位窗口后调用 setFullScreen，避免再次乘缩放系数。开发阶段保留 Escape 退出全屏、Alt+F4 关闭。找不到目标屏时回到可见窗口。
- 用临时测试页显示四角触摸坐标与中心点。实测主屏 150%、副屏 100%，切换主屏、热拔插及重启。确认没有越界或重复输入后再做正式 UI。
