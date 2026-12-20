# 02 · 前端组件与交互

[返回总计划](implementation.md) · [插件与 TS 后端契约](contracts.md)

## 组件树与文件位置

页面和页面私有组件放在 pages 下。自研共享组件在 components 下各用一个同名目录，入口为 index.tsx，样式和素材就近存放。shadcn/ui 保持原有文件结构。下列名称是建议的文件名，随对应提交创建。纯展示的小片段先放在所属组件内，出现独立逻辑、复用或测试需求再拆出。

```text
src/mainview/
  main.tsx                         注入平台实现、挂载 React
  App.tsx                          桌面入口与快捷键
  components/ShittimLogo/index.tsx       可复用的什亭之匣 SVG 动画
  pages/startup/Startup.tsx              开机、图片加载、等待与转场
  pages/startup/FingerprintButton.tsx         指针与键盘操作
  pages/startup/startup.css              开机背景与画面裁切
  pages/desktop/DesktopScreen.tsx
  character/CharacterStage.tsx
  character/VideoRenderer.tsx
  character/DialogueBubble.tsx
  character/interaction.ts
  widgets/WidgetRail.tsx
  widgets/WidgetHost.tsx
  widgets/WidgetManager.tsx
  widgets/registry.ts
  widgets/layout.ts
  widgets/builtin/{system,network,storage,clock}/
  platform/{desktop,client,preview}.ts
  components/ui/                   shadcn/ui 基础组件
  components/ThemePicker/index.tsx       主题选择器
  theme/ThemeProvider.tsx          主题状态、偏好读写与 useTheme()
  theme/theme.ts                   主题注册、类型与校验
  index.css               Tailwind 入口、语义映射和基础样式
  styles/themes/{plana,arona}.css  各主题的变量值
```

### A2a–A2b 主题及组件规范

首版只有两个主题 ID。默认值建议为 plana，沿用当前中央角色。主题是整台平板的外观偏好，不跟随系统深浅色切换。

| 颜色角色 | Plana · 普拉娜 | Arona · 阿罗娜 |
| --- | --- | --- |
| 桌面与三角纹理 | 淡紫到粉白 | 天蓝到浅青 |
| 卡片与正文 | 冷白卡片、深蓝灰字 | 白色卡片、深海军蓝字 |
| 主要动作与焦点 | 深玫红按钮、亮粉强调 | 深湖蓝按钮、亮青强调 |
| 开机标志与认证反馈 | 粉色系 | 蓝色系 |

保留相同的字体、间距、圆角、纹理比例和触摸热区。状态警告与错误颜色保持相同含义。界面使用角色与教室贴图取色，保留文字对比度。下列颜色来自图集中的不透明像素，未计入运行时叠加的光效。

- Plana 用 NP0035_spr 的 B_Coat 主色 #2D3451、B_Hair 主色 #F8E1ED 和 R_Halo 主色 #FF5C8B。常态光环 halo_normal 的亮粉区域也用于核对色相。按钮用加深的玫红，开机页参考什亭之匣启动截图，避开中央标志，从顶部到底部取近似色 #C6C3ED 和 #ECDEF3。
- Arona 用 arona_spr 的 halo_normal_00 青色 #48EDFA 和日间教室 arona_workpage_daytime 的 Black_class_room 暗部 #23598F。取色采用按 RGB 总和分为五组后的组内通道中位数。桌面沿用相同的大三角纹理，蓝青渐变 #A1DAFA 到 #E0F9FC 为设计配色。
- 按钮、卡片和边框是适配两套主题的设计值，未直接读取游戏 UI 控件配置。

- ThemeProvider 用 useState 惰性读取偏好，通过 useLayoutEffect 在 React 提交后、浏览器绘制前同步 data-theme。需要切换主题或读取角色 ID 时，从 `@/theme/ThemeProvider` 导入 `useTheme()`，通过 `{ theme, setTheme }` 读取和切换主题。切换时自动保存。纯样式组件直接使用语义颜色。
- 添加角色时，在 theme/theme.ts 的 themes 中登记 ID 和名称，在 styles/themes 下添加同名 CSS 并在 index.css 导入。ThemeId、偏好校验和选择列表从 themes 自动派生。
- 在 html 元素设置 data-theme，取值 plana 或 arona。Plana 作为 :root 的兜底。两份主题 CSS 定义同名变量，index.css 通过 `@theme inline` 映射给 Tailwind。保留 shadcn 的 background、foreground、card、primary、border、ring 等语义，补充 chart-1、chart-2、boot-mark。图表 SVG 使用 CSS 变量或 currentColor。
- 组件使用 `bg-card text-card-foreground` 等静态类名。禁止业务组件根据角色名拼颜色类或写两套 JSX。指尖等待画面随主题选择角色，桌面视频保持不变。特殊动画可单独写 CSS。
- ThemeProvider 初始化时读取偏好，通过 useLayoutEffect 在绘制前设置根节点的 data-theme。组件使用 CSS 变量响应切换。
- 长按侧栏 → 管理面板 → 外观 → 选择带名字和色样的单选项。立即应用并独立保存。选中状态有对勾及文字，避免只凭颜色判断。面板保留插件编辑入口，不增加固定按钮。

| 场景 | 复用组件 | 本项目负责 |
| --- | --- | --- |
| 外观设置 | RadioGroup、Label | ThemePicker 的色样与选择反馈 |
| 插件管理 | Sheet、Switch、Button | 侧栏位置、排序、长按和草稿 |
| 指标卡片 | Card、CardHeader、CardContent | WidgetFrame 统一标题与内容区 |
| 容量展示 | Progress | CapacityBar 负责单位、缺失状态与百分比 |
| 专用视觉 | 自绘 SVG、媒体元素 | 开机、指尖命中、角色舞台和趋势线 |

只在多处复用同一业务样式或行为时增加包装。基础组件禁止依赖插件、平台与角色。弹层通过根节点继承主题。触摸目标建议至少 44 CSS px。普通文本对比度目标 4.5:1，切换后检查焦点、选中、禁用与错误状态。

### B1 三栏桌面

当前 pages/desktop/DesktopScreen.tsx 组合侧栏和 CharacterStage。pages/desktop/Metrics.tsx 复用卡片、趋势线和容量条，数据来自 pages/desktop/preview.ts。长按侧栏打开 components/Settings/index.tsx。下面的插件容器和管理器留给 C1。

```text
DesktopScreen
├─ WidgetRail(left)  → WidgetHost → SystemOverview
├─ CharacterStage    → VideoRenderer + DialogueBubble
├─ WidgetRail(right) → WidgetHost → NetworkSpeed
│                    → WidgetHost → DiskUsage
└─ WidgetManager（打开时挂载）
```

- DesktopScreen 只编排网格与管理面板。使用三个 minmax(0, …) 列，比例 1fr 2fr 1fr，保持中间列中心线在 x=960。首版参考预览，左右边距和列间距约 19 px，上下约 14 px。宽度按扣除边距和间距后的剩余宽度计算。
- 侧栏插件数量变化时中间列尺寸不变。空栏保留可点击添加区。超高时仅侧栏内部滚动。屏幕外壳不出现滚动条。
- 使用 A2b 的主题语义和共享组件。页面没有固定标题、时间、插件按钮、待机、全屏或模拟数据字样。
- 先用确定的测试数据和固定时间，截图对照已确认预览。开发预览的模拟模式通过入口配置明确标注，生产数据错误绝不切换到假数值。

### B2 启动与触摸

| 组件 | 输入与输出 | 约束 |
| --- | --- | --- |
| App | 启动完成后挂载桌面 | 不解析协议、不采样、不管理动画帧 |
| ShittimLogo | className、loop、onFinish | 入场结束回调一次。加载时可开启呼吸循环，由父组件控制显示时长。启动页自行等待图片就绪。 |
| FingerEffect | active、onFinish | Canvas 与按钮共用热点。待机绘制白框和十字光点，确认时播放 820 ms 动画。减少动态效果模式直接进入桌面。 |
| FingerprintButton | onConfirm | 支持 pointer 与键盘。只触发一次，转场中屏蔽重复输入 |

状态只允许 boot → waiting → unlocking → desktop。图片失败显示重试，后端不可用时允许进入降级桌面。离开页面取消计时器、动画监听和异步回调。进入桌面前侧栏不可交互。

角色视频放在 public/videos/plana.mp4。public/images/startup/plana.png 和 public/images/startup/arona.png 是根据用户截图 AI 重绘的第三版预览底图。16:9 画布下普拉娜热点为 (0.6465, 0.426)，阿罗娜为 (0.378, 0.376)。宽屏下阿罗娜画布下移最多 4%。1920 × 720 时分别约为 (1241, 280) 和 (726, 269) CSS 像素。更换图片时需重新标定。将按钮和图片放在同一画布，用按钮实际边界判断命中，避免叠加系统缩放。命中半径从预览的 5% 绘制宽度开始实测。按下后滑出、取消或多指触碰不会误入桌面。

### C1 侧栏组件

| 组件 | 负责 | 不负责 |
| --- | --- | --- |
| WidgetRail | 按顺序渲染实例，识别长按和空栏点击 | 识别具体插件类型 |
| WidgetHost | 按注册表查组件，隔离异常，显示未知插件占位 | 为不同插件写 switch |
| WidgetManager | 选择插件、换边、上下移动、关闭、恢复默认 | 直接写文件 |
| layout.ts | 添加、移除、移动、校验和恢复默认布局 | React 状态和平台调用 |
| registry.ts | 组装内置插件定义，拒绝重复类型 | 保存用户实例和数据 |

首版先做触摸友好的移动按钮，再增加拖动，二者复用同一个 move 操作。长按默认 600 ms，移动超过 12 CSS px、pointercancel 或释放立即取消。按钮、滑块和滚动手势不触发长按。管理面板关闭后焦点回到原栏。

### C2 内置组件

- SystemOverview 组合 CpuUsage、GpuUsage、MemoryUsage。前两项共用 Sparkline，内存和磁盘共用 CapacityBar。单个指标不可用时其余指标照常显示。
- NetworkSpeed 显示上下行和趋势，DiskUsage 按卷渲染容量。统一单位格式化，图表展示最近 60 个样本，缺失值断开。
- Clock 只依赖本地时间，默认关闭。按分钟边界刷新，系统唤醒立即校正，卸载取消定时器。日历、专注计时等旧预览示例不进入首版。

### E1 角色交互

CharacterStage 位于两栏之外，不能以布局版本作为 React key。VideoRenderer 首版只负责静音循环、加载失败和释放媒体。动作、命中区域由未来模型适配器声明，确认真实模型格式后才增加新的渲染器。

角色点击 → interaction.ts 选择本地回复 → DialogueBubble 显示并自动隐藏。消息有来源、优先级、有效期。快速连点清理旧定时器。沿用博客的规则思路，使用纯文本渲染。未提供头部命中数据时只响应通用点击。后续 LLM 只提供回复内容与动作建议，播放前校验可用动作。

## 状态归属与验收

- App 持有启动阶段。DesktopScreen 持有布局及编辑状态。侧栏只持有手势临时状态。角色独立持有播放和消息状态。指标通过订阅取得，不放进全局页面状态。
- 组件测试覆盖动画结束与图片就绪顺序、重复确认、长按取消、插件抛错和消息计时器。
- 浏览器用例固定画面和数据，依次截图开机、指尖、桌面、插件管理、启用时钟。两套主题分别运行。打开管理面板切换主题，检查弹层和图表同步更新，刷新后选择保留。监听视频节点，切换插件后节点保持同一个，播放时间持续前进。真实屏幕另测触碰与帧率。
