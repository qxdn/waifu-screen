# Waifu Screen

面向 Windows 触摸副屏的桌面应用。开机动画结束后，轻触所选角色的指尖或按 Enter / 空格进入三栏桌面。[角色舞台](docs/plan/stage.md)使用本地 Spine 模型，左上角时钟读取本机时间。[开发路线](docs/plan/implementation.md)

## 开发

工程基于 [Electrobun 2.0.1 React + Tailwind + Vite 模板](https://github.com/blackboardsh/electrobun/tree/v2.0.1/templates/react-tailwind-vite)。Windows 开发机准备 WebView2、[Hutch](https://docs.electrobun.dev/electrobun/guides/hutch/) 和 Node.js 24。项目锁定 Hutch 0.24.3，由它管理 SDK 和桌面任务，并调用 Electrobun 指定版本的 Bun 安装依赖。首次运行需要联网，无需单独安装 Bun。前端用 React 18、Vite 6 和 Tailwind CSS 4。

```powershell
hutch run install
hutch run dev
```

| 命令                   | 用途                                    |
| ---------------------- | --------------------------------------- |
| hutch run install      | 根据 bun.lock 冻结安装                  |
| hutch run start        | 构建前端并打开桌面窗口                  |
| hutch run dev          | 使用整应用监听模式                      |
| hutch run dev:hmr      | 同时启动 Vite 和桌面，支持 React 热更新 |
| hutch run hmr          | 单独启动 Vite，端口 5173                |
| hutch run build        | 打包 stable 版本到 artifacts            |
| hutch run build:canary | 打包 canary 版本                        |

使用 Ctrl+C 停止开发任务，安装依赖或打包前先退出监听以释放锁。手动修改 package.json 后运行 `hutch install` 更新 bun.lock。未生成 SDK 时可运行 `hutch electrobun prepare`。

使用 `node --test "src/widgets/**/*.test.ts"` 运行组件测试。

package.json 通过 `trustedDependencies` 允许 Bun 执行 Audify 的安装脚本，首次安装预编译文件需要访问 GitHub Releases。Windows 上进入桌面后，动态频谱自动跟随系统播放的声音变化，固定显示 24 柱。可在「桌面设置 → 动态频谱」中切换经典和对称样式。采集不使用麦克风，也不保存声音。

## 桌面操作

- 长按任一侧栏 600 毫秒、右键单击侧栏或按 `Ctrl+,` 打开设置。主题立即生效。主题、组件设置和窗口偏好分别保存在当前 WebView 的 `localStorage`。开发服务器和打包页面各自保存。
- 在桌面设置中，角色决定桌面人物和下次启动时的指尖画面，场景决定日夜教室，界面主题只控制配色。按下头部触发 1.5 秒摸头动作，轻点脸颊、身体或普拉娜的光环显示对白。
- 时钟默认使用 24 小时制，可切换为 12 小时制。秒数、日期和星期固定显示。点击「完成」后应用并保存，关闭弹窗或取消则放弃修改。
- 拖动窗口到目标显示器，在设置中切换全屏。按 Esc 关闭设置，再按 Esc 退出全屏。Alt+F4 关闭应用。
- 拖动窗口时按中心点记住所在屏幕。重启时恢复该屏幕和全屏状态。首次启动或目标屏幕不可用时，在主屏打开普通窗口。
- 启动页仅作触摸交互，不采集指纹。指尖底图由用户提供的截图经 AI 重绘。触碰后播放一次光环、网格和粒子效果，约 0.82 秒后进入桌面。

## 目录

- src/bun/index.ts 是 Cottontail 主进程入口，窗口管理、显示器匹配、RPC 处理分别位于 displayWindow.ts、utils/display.ts、fullscreenHandler.ts。
- src/mainview 是 Vite 根目录，包含 React 页面和主题。开发版检查本地 Vite 服务，发布版加载 views://mainview/index.html。
- src/shared 保存跨端契约和校验规则。
- src/widgets 包含内部组件定义与时钟，Vite 从每个组件目录的 widget.ts 自动发现入口。

窗口恢复、跨屏通知和全屏切换使用 Electrobun RPC。设置 WAIFU_TRACE=1 可输出请求追踪，详见[通信契约](docs/plan/contracts.md)。
