# 02 · 前端组件与交互

[返回总计划](implementation.md) · [内部组件方案](widgets.md) · [布局与后端契约](contracts.md)

## 组件树与文件位置

页面和页面私有组件放在 pages 下。自研共享组件在 components 下各用一个同名目录，入口为 index.tsx，样式和素材就近存放。开发 UI 时先检查 components/ui 中已有的 shadcn/ui 组件，再查看官方组件库。优先复用，缺少时按 components.json 的配置引入，保持原有文件结构。下列名称是建议的文件名，随对应提交创建。纯展示的小片段先放在所属组件内，出现独立逻辑、复用或测试需求再拆出。

```text
src/mainview/
  main.tsx                         恢复窗口、挂载 React
  App.tsx                          桌面入口与快捷键
  components/ShittimLogo/index.tsx       可复用的什亭之匣 SVG 动画
  components/LoadStatus/index.tsx        通用加载、失败提示和可选重试操作
  components/WidgetBoundary/index.tsx    隔离单张卡片或表单的渲染异常
  pages/startup/Startup.tsx              开机、图片加载、等待与转场
  pages/startup/FingerprintButton.tsx         指针与键盘操作
  pages/startup/startup.css              开机背景与画面裁切
  pages/desktop/DesktopScreen.tsx
  character/CharacterStage.tsx
  character/VideoRenderer.tsx
  character/DialogueBubble.tsx
  character/interaction.ts
  pages/desktop/WidgetRail.tsx
  pages/desktop/WidgetSlot.tsx
  pages/desktop/{layout,useWidgetLayout}.ts
  components/WidgetCard/index.tsx
  components/Settings/{index,WidgetSettings}.tsx
  platform/client.ts                复用现有桌面连接
  components/ui/                   shadcn/ui 基础组件
  components/ThemePicker/index.tsx       主题选择器
  stores/useTheme.ts               主题偏好读写
  stores/useFullscreen.ts          恢复屏幕、切换全屏和异常状态
  stores/useWidgetSettings.ts      已应用的组件配置
  theme/ThemeProvider.tsx          同步根节点主题
  theme/theme.ts                   主题注册、类型与校验
  index.css               Tailwind 入口、语义映射和基础样式
  styles/themes/{plana,arona}.css  各主题的变量值
```

各组件的定义、界面和可选数据源放在同级的 `src/widgets`。详见 [组件目录](widgets.md#3-代码放在哪里)。

### A2a–A2b 主题及组件规范

首版提供两套配色，默认使用 `plana`。界面主题独立于角色和场景，不跟随系统深浅色切换。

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

- `useTheme` 初始化时读取主题偏好。`ThemeProvider` 包裹 `App`，通过 `useTheme()` 读取当前主题，在 `useLayoutEffect` 中同步 `<html>` 的 `data-theme`，让启动页、桌面和弹窗共享 CSS 变量。主题选择器调用 `setTheme` 切换并保存配色。
- 启动页通过 `useStage().current.character` 读取所选角色，用 `cover` 显示指尖画面，用 `id` 匹配 `startup.css` 中的画面裁切和触摸位置。
- 添加主题时，在 theme/theme.ts 的 themes 中登记 ID 和名称，在 styles/themes 下添加同名 CSS 并在 index.css 导入。ThemeId、偏好校验和选择列表从 themes 自动派生。组件定义和设置无需增加主题字段。
- 在 html 元素设置 data-theme，取值 plana 或 arona。Plana 作为 :root 的兜底。两份主题 CSS 定义同名变量，index.css 通过 `@theme inline` 映射给 Tailwind。保留 shadcn 的 background、foreground、card、primary、border、ring 等语义，补充 chart-1、chart-2、boot-mark。图表 SVG 使用 CSS 变量或 currentColor。
- 组件使用 `bg-card text-card-foreground` 等静态类名。禁止业务组件根据角色名拼颜色类或写两套 JSX。特殊动画可单独写 CSS。
- 主题偏好独立保存在 `waifu-screen.theme`，缺失、非法或存储不可读时回退 Plana。Canvas 绘制从当前元素读取变量并在换肤时重绘，保持已有数据和动画进度。
- 长按侧栏 → 管理面板 → 外观 → 选择带名字和色样的单选项。立即应用并独立保存。选中状态有对勾及文字，避免只凭颜色判断。面板保留插件编辑入口，不增加固定按钮。

| 场景 | 复用组件 | 本项目负责 |
| --- | --- | --- |
| 外观设置 | RadioGroup、Label | ThemePicker 的色样与选择反馈 |
| 组件管理 | Dialog、Button、RadioGroup | 复用设置弹窗，编辑位置、顺序和草稿 |
| 侧栏卡片 | Card、CardContent | WidgetCard 统一外观与可访问名称，不占用可见标题行 |
| 专用视觉 | 自绘 SVG、媒体元素 | 开机、指尖命中、角色舞台和趋势线 |

只在多处复用同一业务样式或行为时增加包装。基础组件禁止依赖插件、平台与角色。弹层通过根节点继承主题。触摸目标建议至少 44 CSS px。普通文本对比度目标 4.5:1，切换后检查焦点、选中、禁用与错误状态。

### B1 三栏桌面

当前 DesktopScreen 组合两侧栏和 CharacterStage，左上角放置时钟。下图为 C 阶段目标。App 同时持有现有 Dialog 和桌面，二者读取相同的默认布局。打开弹窗时，SettingsPanel 从 `useWidgetSettings` 读取已应用的组件设置并创建草稿，C2 再增加位置管理。

```text
App（进入桌面后）
├─ DesktopScreen
│  ├─ WidgetRail(left)  → WidgetSlot × 3 → WidgetCard → 组件内容
│  ├─ CharacterStage
│  └─ WidgetRail(right) → WidgetSlot × 3 → WidgetCard → 组件内容
└─ Dialog → Settings → SettingsPanel
   ├─ StagePicker → 角色和场景预览
   ├─ ThemePicker 和 WidgetSettings → 主题和已启用组件的设置表单
   └─ 底栏 → 全屏控制、取消和完成
```

- DesktopScreen 只编排三栏。使用三个 minmax(0, …) 列，比例 1fr 2fr 1fr，保持中间列中心线在 x=960。沿用当前桌面间距，1920 × 720 时侧边距和列间距为 19.2 px，上下边距为 14.4 px。
- 侧栏采用三个等高的 minmax(0, 1fr) 行，默认每张卡约 461 × 218 CSS px。替换旧样本卡的 14em、28em 最小高度，卡内图表随可用空间缩放。小窗口优先精简次要标签，目标分辨率下六卡无需滚动。
- 空位保持透明并保留位置，点空位直接打开对应栏位的管理页。增加或移除卡片不改变舞台宽度。只有设置弹窗的内容区允许纵向滚动。
- 使用 A2b 的主题语义和共享组件。页面没有固定标题、时间、插件按钮、待机、全屏或模拟数据字样。
- 先用确定的测试数据和固定时间，截图对照已确认预览。开发预览的模拟模式通过入口配置明确标注，生产数据错误绝不切换到假数值。

### B2 启动与触摸

| 组件 | 输入与输出 | 约束 |
| --- | --- | --- |
| App | 启动完成后挂载桌面 | 不解析协议、不采样、不管理动画帧 |
| ShittimLogo | className、loop、onFinish | 入场结束回调一次。加载时可开启呼吸循环，由父组件控制显示时长。启动页自行等待图片就绪。 |
| FingerEffect | active、onFinish | Canvas 与按钮共用热点。待机绘制白框和十字光点，确认时播放 820 ms 动画。减少动态效果模式直接进入桌面。 |
| FingerprintButton | onConfirm | 支持 pointer 与键盘。只触发一次，转场中屏蔽重复输入 |

正常启动流程为 boot → waiting → unlocking → desktop。启动图通过 `?url` 导入，缺少文件时构建失败。运行时若无法加载启动图，保留插画卡片，只显示「缺少必要文件，无法启动」，不提供重试或跳过。具体原因和图片路径仅写入开发日志。后端不可用时允许进入降级桌面。离开页面取消计时器、动画监听和异步回调。进入桌面前侧栏不可交互。

角色视频放在 public/videos/plana.mp4。public/images/startup/plana.png 和 public/images/startup/arona.png 是根据用户截图 AI 重绘的第三版预览底图。16:9 画布下普拉娜热点为 (0.6465, 0.426)，阿罗娜为 (0.378, 0.376)。宽屏下阿罗娜画布下移最多 4%。1920 × 720 时分别约为 (1241, 280) 和 (726, 269) CSS 像素。更换图片时需重新标定。将按钮和图片放在同一画布，用按钮实际边界判断命中，避免叠加系统缩放。命中半径从预览的 5% 绘制宽度开始实测。按下后滑出、取消或多指触碰不会误入桌面。

### C1–C3 侧栏组件与设置

| 组件 | 负责 | 不负责 |
| --- | --- | --- |
| WidgetRail | 按位置渲染，识别长按和空位点击 | 识别组件类型 |
| WidgetSlot | 查询定义，组件未注册时提示不可用 | 根据业务 ID 写 switch |
| WidgetBoundary | 用 Suspense 和错误边界隔离子组件，重试时重新挂载 | 捕获异步请求失败 |
| LoadStatus | 展示加载或失败状态，按容器尺寸切换插画和紧凑布局 | 发起请求、清除错误或决定重试策略 |
| WidgetCard | 共用边框、背景、内容区和 aria-label | 显示统一插件标题或发请求 |
| SettingsPanel | 管理组件草稿、提交和全屏操作 | 解析各组件的配置字段 |
| WidgetSettings | 按布局顺序渲染已启用组件的设置表单，向上提交修改 | 直接读写文件或启动采样 |
| layout.ts | 左右栏的组件 ID、空位和位置调整 | 组件配置、React 状态和平台调用 |
| useWidgetLayout | 加载、维护已提交状态和草稿、保存与重试 | 识别各组件业务字段 |

#### 复用加载提示

从 `@/components/LoadStatus` 导入 `LoadStatus`。请求由调用方管理，失败时传入 `onRetry` 才显示重试按钮。卡片和设置表单的渲染异常由外层 `WidgetBoundary` 自动处理。

```tsx
if (loading) return <LoadStatus state="loading" />;
if (error) return <LoadStatus state="error" message={error} onRetry={refetch} />;
```

默认显示单行提示。表单容器加上 `@container/status-row` 后，内容宽度达到 17rem 时显示小插画。卡片使用 `container-type: size`，宽度至少 190px 且高度至少 90px 时显示大插画。`WidgetCard` 已提供该容器。

#### 设置面板

当前宽屏采用双栏布局。左侧用预览图选择角色与场景，右侧选择主题和编辑组件表单。窄屏改为单列，标题和底部操作始终可见。主题、角色、场景和全屏立即生效，只有组件草稿需要点「完成」保存。

「组件」分组按左栏、右栏的桌面顺序列出有设置项的组件，默认展开第一项。切换展开项保留草稿，表单加载失败时只在对应项内提示并重试。没有可配置组件时隐藏整个分组。

后续布局管理计划如下。

1. 保留现有「桌面设置」里的外观和全屏功能，增加「组件」页。长按卡片定位到该组件，点空位定位到该位置，键盘入口可浏览整张布局。管理页按需加宽现有 Dialog，收窄窗口时改为先选位置再编辑详情。
2. 面板呈现左右两列三格。格内显示名称、图标和当前位置。空格可选择未添加的组件或重新启用已停用组件。已显示的组件提供「定位」而非重复添加。已满时仍可调换位置。
3. 选择「移动」后点目标格，空格直接移动，占用格交换两者。上下按钮与跨栏移动复用同一个操作，同位置无变化，越界按钮禁用。首版无需拖动。
4. 「设置」打开当前定义的可选表单。无表单时不显示入口。停用、删除和恢复默认均只改草稿，删除和重置前提示会丢弃哪些配置。具体落盘规则见 [保存时序](contracts.md#保存时序)。
5. 「取消」、Esc 或点击遮罩关闭时放弃组件草稿，保留即时生效的主题和全屏状态。保存中禁止关闭，失败允许修改并重试。关闭后焦点回到触发位置，若原卡片已移除则回到所在栏。设置打开时 Esc 不同时退出全屏。

#### 手势与卡片

- 延续现有 600 ms 长按阈值。移动超过 10 CSS px、释放、失去指针捕获、第二根手指按下或 pointercancel 都取消计时。长按成功要吞掉随后一次点击，并消除系统右键菜单导致的重复打开。
- 组件内的按钮、输入框、滑块、日周月选项和自定义交互区保留原有触摸事件，侧栏不得提前抢占这些区域的指针。整卡轻触与长按共用手势判断，长按后不再切换股票或统计周期。
- 统一容器由 WidgetSlot 渲染一次。加载保留卡片尺寸，数据过期展示最后更新时间。未知组件和损坏配置提供管理入口。页面不会因单张卡片抛错而退出。
- 卡片以组件 ID 为 key，空位用栏位和序号。各卡片交互、数据与降级行为见 [六个组件](widgets.md#6-六个组件的交付范围)。

### E1 角色交互

CharacterStage 位于两栏之外，不能以布局版本作为 React key。VideoRenderer 首版只负责静音循环、加载失败和释放媒体。动作、命中区域由未来模型适配器声明，确认真实模型格式后才增加新的渲染器。

角色点击 → interaction.ts 选择本地回复 → DialogueBubble 显示并自动隐藏。消息有来源、优先级、有效期。快速连点清理旧定时器。沿用博客的规则思路，使用纯文本渲染。未提供头部命中数据时只响应通用点击。后续 LLM 只提供回复内容与动作建议，播放前校验可用动作。

## 状态归属与验收

- App 持有启动阶段和弹窗。`initFullscreen()` 先监听跨屏通知，再恢复屏幕和全屏状态。热更新时 `init()` 注册的清理函数会取消跨屏监听。`WidgetSlot` 按 ID 订阅自己的设置。弹窗内的草稿只在点击「完成」时应用并保存到 `localStorage`。C2 增加位置编辑，C3 再接入布局存储。侧栏只持有手势临时状态。角色独立持有播放和消息状态。业务快照留在订阅组件内。
- 组件测试覆盖动画结束与图片就绪顺序、重复确认、长按取消、插件抛错和消息计时器。
- 浏览器用例固定画面和数据，依次截图开机、指尖、桌面、插件管理、启用时钟。两套主题分别运行。打开管理面板切换主题，检查弹层和图表同步更新，刷新后选择保留。监听视频节点，切换插件后节点保持同一个，播放时间持续前进。真实屏幕另测触碰与帧率。
