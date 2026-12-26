# 04 · 内部组件方案

[总计划](implementation.md) · [桌面与设置](frontend.md) · [布局存储与后端契约](contracts.md)

**已接入 D1 系统监控、D2 天气与行情、D3 Token 用量。** 左栏从上到下是时钟、天气、行情，右栏上方是系统监控，中间是 Token 用量。设置面板点击「完成」后保存到 `localStorage`。桌面布局编辑与布局存储仍待实现。

## 1. 使用效果

以 1920 × 720 触屏为基准。左、中、右列宽比例为 1∶2∶1。每侧三个等高位置，中央角色独立播放。图中的组件名用于说明位置，桌面卡片直接显示内容。

| 左栏 | 中间 | 右栏 |
| --- | :---: | --- |
| 时钟 · 时间、日期、星期 | 普拉娜 | 系统监控 · CPU、内存、上下行 |
| 天气 · 城市、气温、天气、湿度、风力 | 同一块连续舞台 | Token 用量 · 日周月、输入、输出、估算 |
| 股票行情 · 标的、涨跌、分时走势 | 同上 | 动态频谱 · 系统输出的频段能量 |

- 用户长按侧栏、右键或按 `Ctrl+,` 打开现有「桌面设置」。进入「组件」后，点选位置即可添加、调整、交换或停用。点击「完成」后生效，期间旧布局照常运行。
- **停用**释放位置并保留组件设置。**重新启用**可以放在任意空位。**删除**同时清空位置和该组件的设置。清空两栏后仍可长按空白区域重新添加。
- **注册不等于启用。** 由 `defineWidget` 注册后，组件出现在可选列表中。仅首次使用或主动恢复默认时应用预设，更新软件不改已有布局。
- 首版每种组件最多占一个位置，支持零到六张卡。所有模块与应用一起编译发布。无第三方安装、SDK 包、iframe、独立 HTML、运行时读脚本或远程执行入口。

## 2. 从 HoloCubic 取哪些做法

| 参考实现 | 在 Waifu Screen 中的取舍 |
| --- | --- |
| [AIO 的 APP_OBJ](https://github.com/qxdn/HoloCubic_AIO/blob/25efc22e5f12e1910399909661938d892fb7d9c8/AIO_Firmware_PIO/src/sys/interface.h#L31-L58) | 每个组件导出一份定义。界面随 React 挂载和卸载，后端只为持续采集提供启动和停止接口。 |
| [Lua 应用的目录和 app.info](https://github.com/clocteck/holocubic-apps/blob/main/README.md#普通-app-开发参考) | 一个目录对应一个组件。`widget.ts` 同时声明标识、展示信息和界面入口，TS 直接校验引用。 |
| [时钟的全局与本地配置](https://github.com/clocteck/holocubic-apps/blob/main/NixieClock/package/main.lua#L279-L305) | 主题、窗口和系统时区归应用或系统管理。时钟组件只管理时间格式。 |
| [行情的模块组装](https://github.com/clocteck/holocubic-apps/blob/main/BTC/package/main.lua#L6-L37) 与 [退出清理](https://github.com/clocteck/holocubic-apps/blob/main/BTC/package/main.lua#L298-L315) | 业务按需拆出数据源与 UI。卸载时取消定时器、请求和监听，不引入一套通用消息总线。 |

## 3. 代码放在哪里

下图展示最终职责。每次开发只创建本次用到的文件，`clock` 和 `weather` 分别示范纯前端与带数据源的组件。

```text
src/
  widgets/
    index.tsx                       导入内置组件并导出注册表
    core/
      types.ts                      组件、设置表单与注册后的公共类型
      defineWidget.ts               绑定 schema 与组件，封装原始配置的校验
      registry.ts                   按 ID 保存已注册的组件
    clock/
      widget.ts                     注册时钟、声明配置和默认值
      Clock.tsx                     本地时间
    weather/
      widget.ts
      schema.ts
      Weather.tsx
      Settings.tsx
      source.ts                     可选的跨端查询参数和结果 schema
      backend.ts                    可选的主进程数据源
    market/  system/  token-usage/  spectrum/
  mainview/
    stores/useWidgetSettings.ts       按组件 ID 保存已应用的配置
    pages/desktop/
      DesktopScreen.tsx             两栏和中央舞台
      WidgetRail.tsx                位置、手势与空白区
      WidgetSlot.tsx                查找定义、加载、错误隔离
      layout.ts                     只管理左右栏位置和默认布局
      useWidgetLayout.ts            读取、草稿、提交和重试
    components/
      WidgetCard/index.tsx          共用卡片外观和无障碍名称
      Settings/WidgetSettings.tsx    现有设置弹窗内的组件编辑页
    platform/                       复用 client.ts，提供布局请求与数据订阅
  shared/
    layout.ts                       布局结构与约束
    rpc.ts                          汇总全屏、布局、数据契约
    source.ts                       订阅与事件的通用结构
  bun/
    layout/                         读写与保存队列
    sources/                        订阅管理、清理和构建生成的入口
```

**依赖方向**

- `widget.ts`、TSX 和前端 hooks 可使用 React、Lucide、shadcn/ui 及平台提供的接口。卡片不访问文件、桌面 RPC 原始连接或其他组件的实现。
- `schema.ts`、`source.ts` 和 `src/shared` 仅放纯类型、Zod 校验及纯函数，前后端均可导入。禁止经统一导出文件把 `backend.ts` 带入 WebView。
- `backend.ts` 只进主进程，按需使用网络、系统或文件接口。桌面窗口只组装处理器，不写业务分支。组件间共享数据依靠相同数据源订阅。
- 现有 `@/` 继续指向 `src/mainview`。C1a 补齐 Vite 客户端类型，在 [index.css](../../src/mainview/index.css) 增加 `@source "../widgets";`，把 React Hooks 检查扩到组件前端文件。生产构建检查 Tailwind 类是否存在，以及前端产物是否误含后端模块。

## 4. 统一组件定义

`WidgetDefinition` 是组件作者填写的唯一入口。无设置的组件用 `z.strictObject({})`，省略 `Settings`。名称和图标用于管理面板，改名不改变存储键。布局位置、主题、后端对象和当前数据都不写进定义。

```ts
import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";
import type { z } from "zod";

/** 桌面仅接收已提交并校验通过的配置。 */
export interface WidgetProps<T> {
  settings: Readonly<T>;
}

/** 设置表单只修改当前草稿。 */
export interface WidgetSettingsProps<T> {
  value: Readonly<T>;
  onChange: (next: T) => void;
}

/** schema 决定组件与设置表单的参数类型。 */
export interface WidgetDefinition<S extends z.ZodType> {
  id: string;
  name: string;
  description?: string;
  icon: LucideIcon;
  schema: S;
  Component: ComponentType<WidgetProps<z.output<S>>>;
  Settings?: ComponentType<WidgetSettingsProps<z.output<S>>>;
}
```

### 时钟示例

`clock/schema.ts` 统一定义默认值、约束和 TS 类型。

```ts
import { z } from "zod";

export const clockSchema = z.strictObject({
  format: z.enum(["12h", "24h"]).default("24h"),
});

export type ClockSettings = z.output<typeof clockSchema>;
```

在 `src/widgets/index.tsx` 中写入 `import "./clock/widget";`，由该入口统一导出 `widgets`。时钟模块加载时调用 `defineWidget` 注册自身。

```ts
import { Clock3 } from "lucide-react";
import Clock from "./Clock";
import { defineWidget } from "../core/defineWidget";
import type { FieldValues, SettingsFields } from "../core/types";

const settings = {
  format: {
    type: "radio",
    label: "时间格式",
    default: "24h",
    options: [
      { value: "24h", label: "24 小时制" },
      { value: "12h", label: "12 小时制" },
    ],
  },
} as const satisfies SettingsFields;

export type ClockSettings = FieldValues<typeof settings>;

defineWidget({
  id: "clock",
  name: "时钟",
  description: "显示本机时间、日期和星期",
  icon: Clock3,
  Component: Clock,
  settings,
});
```

### 注册与校验

1. `defineWidget` 将 schema、主组件和设置表单绑定在一起。注册结果对外提供元信息、创建默认配置、校验、渲染卡片及可选设置表单的统一入口。宿主按组件 ID 取出设置。封装内部用 `schema.parse` 校验后把正确的类型传给 JSX，禁止用 `any` 或强制断言把所有组件抹成同一种配置。
2. 入口显式导入已选组件，`defineWidget` 校验后将组件写入 `core/registry.ts` 的 `widgets`。模块顶层禁止采样、联网和创建定时器。没有保存过组件设置时，卡片和表单通过 `schema.parse(initialSettings ?? {})` 生成可独立修改、可 JSON 往返的默认值。恢复已有设置时不合并 `initialSettings`。
3. 内部组件的 ID 约定与目录名一致，名称用于界面展示。注册表检查重复 ID 和无效默认值。注册时报告冲突 ID，禁止后一个定义覆盖前一个。管理列表按稳定 ID 排序，默认位置由布局预设单独指定。
4. 读取布局、提交草稿和配置变化时做校验。卡片按原始设置引用复用解析结果。时间跳动、图表更新或主题切换不会重新生成配置并触发订阅。表单的未完成输入留在表单内，通过原生表单校验阻止无效提交并标出字段。确认表单时才把合法值交给草稿。
5. 每个 `WidgetSlot` 单独包裹错误边界和 Suspense。设置表单同样局部隔离。异步请求错误由数据层返回状态。组件渲染抛错可单卡重试，模块导入失败可提示重载。静态定义的语法、导入和初始化错误要在构建或测试时拦截，React 错误边界覆盖不到这些错误。

## 5. 布局与生命周期

**组件 ID 连接定义、配置和位置。** `registry.ts` 收集定义，`useWidgetSettings` 按 ID 共享已应用的设置，`layout.ts` 只记录两栏的组件 ID 或空位。`WidgetSlot` 按 ID 订阅自己的配置并传给对应组件，React 负责挂载与卸载。移动时只改位置，停用时保留设置。持久化样例和校验见 [布局契约](contracts.md#布局文件)。

| 操作 | 桌面行为 | 数据行为 |
| --- | --- | --- |
| 首次加载 | 先显示中央舞台，侧栏等待读取结果 | 成功恢复后才挂载已启用的组件，避免先拉取默认数据再撤销 |
| 打开设置、编辑、取消 | 面板操作独立草稿，桌面保持已提交状态 | 不启动草稿中的数据源，不中断已有订阅 |
| 添加、启用、保存设置 | 保存成功后更新对应位置 | 挂载时建立订阅，仅查询参数变化才切换数据源 |
| 同栏排序、跨栏交换 | 同栏以组件 ID 为 key。跨栏可能重新挂载，配置仍按原组件 ID 读取 | 允许重新订阅，过期响应不能写回。中央视频节点保持不变 |
| 停用、删除 | 卸载卡片。停用保留配置，删除清除配置 | 解除监听和定时器，最后一位订阅者离开即释放资源 |
| 切换主题 | 更新根节点 CSS 变量，Canvas 从新主题读取颜色 | 不清空序列，不重新请求或启动采样 |
| 页面重载、退出 | 恢复已保存布局或关闭窗口 | 按页面会话回收订阅，主进程兜底停止，详见 [订阅规则](contracts.md#订阅与清理) |

## 6. 六个组件的交付范围

表中的周期为初始建议，真实接入前分别核实可用性、数据权限和打包行为。预设顺序放在 `layout.ts`，首版只加入已交付的组件。

| ID | 默认位置 | 展示与交互 | 配置与数据处理 |
| --- | --- | --- | --- |
| `clock` | 左 1 | 大号时分，固定显示秒数、日期和星期 | 默认 24 小时制，可切换为 12 小时制。每秒读取本机时间。无后端 |
| `weather` | 左 2 | 城市当地时间、实况、降水、湿度、风力。左滑查看今天、明天和后天的预报 | 默认北京，可更换城市，统一显示摄氏度。按地点缓存，15 分钟刷新。 |
| `market` | 左 3 | 名称、代码、最新价、涨跌额和涨跌幅。左右滑动切换自选项 | 桌面设置中统一选择分时折线或 K 线，卡片底部只显示分页圆点 |
| `system` | 右 1 | CPU、RAM、下载和上传。可选数字与波形（默认）、双环仪表、四行趋势 | 跟随默认网卡。切换样式保留最近 60 秒的采样。缺测时显示「—」，恢复后用淡虚线连接 1～2 帧的短缺口，长缺口留白 |
| `token-usage` | 右 2 | 每日趋势或用量构成。左右滑动切换 Harness，轻触切换今日、本周、本月 | 首次使用默认统计 Codex、Claude Code 和 Kimi。取消全部勾选或已保存的来源列表缺失、无效时停止统计。布局和费用开关分别恢复，不改变来源。每次汇总完成 60 秒后再次读取。按桌面本地时区分日，周一开周。今日数字只计当天，柱图对照最近七天 |
| `spectrum` | 右 3 | 24 根极光渐变柱，支持经典与对称两种样式。静音时平滑回落 | 自动跟随 Windows 默认播放设备 |

### 已接入的网络数据源

天气和行情共用 `WidgetCarousel`，由 shadcn/ui Carousel 处理触摸滑动、鼠标拖动和方向键。底部显示分页，不显示两侧箭头。天气在两页间切换，行情按自选顺序循环，仅当前标的定时请求。

- 天气使用 Open-Meteo 的中文地名搜索，按城市时区一次请求实况与三天预报。首次启动自动查询北京天气。可在桌面设置的「天气」中搜索并选择其他城市，点击「完成」后生效。按地点缓存 15 分钟，无需设备定位。[免费接口使用条款](https://open-meteo.com/en/terms) 限非商业用途。
- 行情默认显示沪深 300、上证指数、创业板指。默认使用分时折线，也可在行情设置中选择 K 线。K 线按开盘、收盘、最高和最低价绘制最近 64 根，沪深用 5 分钟 K 线，其他市场用日 K。只保存自选代码和图表类型，行情数据仅在内存中保留。
- 启动或切换图表类型时预取全部自选的行情。之后仅当前页每 20 秒刷新一次，失败时继续显示上次的报价和图表。
- 两个组件均由前端直接请求公开接口，不需要密钥。卸载时取消请求和定时器。

### 动态频谱

- 窗口显示后异步预热一个常驻 Worker。频谱卡片挂载时，Audify 自动通过 WASAPI 采集默认播放设备的回环音频。采集期间每 3 秒检查默认设备，设备不可用时等待恢复，不切换到麦克风。
- Worker 将左右声道混合，用 Meyda 对最近 4096 个采样点做加窗 FFT，按对数频率分成 24 组。每秒约 20 次向页面发送归一化的柱高，原始声音不离开 Worker，也不写入磁盘。
- 切换样式只影响 Canvas 绘制。卡片卸载或页面重载时停止采集和设备检查，保留 Worker 供下次使用。窗口关闭时销毁 Worker。

### 接入前先验证的风险

- **时钟。** 用 `setInterval` 每秒读取一次系统时间，组件卸载时清理定时器。测试跨午夜、正午、时制切换和休眠恢复。
- **天气。** [HoloCubic 天气](https://github.com/clocteck/holocubic-apps/blob/main/weather/package/main.lua#L1988-L2078) 通过 `http.cubicserver.get` 查城市和实况。借用城市消歧与位置 ID 缓存流程。桌面端优先验证一个可直接访问的供应商，核实城市搜索、中文结果、单位和配额。切换城市后丢弃旧结果，不把旧城市标成新城市。无定位授权时使用手选地点。
- **行情。** 参考 HoloCubic 的[行情刷新](https://github.com/clocteck/holocubic-apps/blob/main/BTC/package/backend.lua#L1574-L1604)和[失败重试](https://github.com/clocteck/holocubic-apps/blob/main/BTC/package/backend.lua#L1765-L1774)。先验证沪深 300 的报价、涨跌额、涨跌幅和当日走势。供应商标识留在适配器内，缺少分时数据就省略曲线。
- **系统。** 主进程用 `systeminformation` 的 `cpuCurrentLoad()` 读取 CPU 占用率，用 `networkStats()` 读取默认网卡的收发速率。内存占用率由 `node:os` 计算。三种布局共用一个订阅，最后一个监听移除时停止采样。
- **Token。** 主进程只对勾选的来源并行运行随包分发的 `ccusage <agent> daily --json --offline`，用 `--timezone` 指定桌面时区。只传递按日、来源汇总的数字和失败来源。一个来源时隐藏分页，多个来源时增加合计页。输入包含缓存读取，输出包含推理，构成图将缓存读取从输入中拆出。可选 API 等价估算使用离线美元价格，缺价时隐藏，与订阅额度分开。
- **频谱。** 用已知频率验证峰值。实机验证切换播放设备、拔插、休眠恢复和安装版性能，区分静音、设备不可用与采集失败。

## 7. 从现有工程逐步交付

| 步骤 | 一次审查的改动 | 通过条件 |
| --- | --- | --- |
| C1a | 类型、`defineWidget`、显式导入、构建路径与测试样例 | 空注册表合法，导入样例后可查到，错误 schema 或重复 ID 能定位。原桌面仍可运行 |
| C1b | 接入两栏、单卡容器和时钟。从生产入口移除 Metrics 与 preview，仅在测试仍需要时保留样本 | 新桌面只有时钟和中央视频。断网可运行，反复挂载无多余计时器 |
| C2 | 布局纯函数、设置草稿、设置表单与内存版编辑 | 两栏六格可操作，交换、停用、取消和恢复默认可测，视频连续播放 |
| C3 | 接入主进程布局存储和故障恢复 | 首次启动、保存、重启、冲突、损坏、只读、未知组件均有测试 |
| D1 | 按需订阅 CPU、内存和双向网速，支持三种监控布局 | 按锁文件安装并打包后可运行，热重载或卸载后无残留采样，切换布局保留曲线历史 |
| D2 | 先天气，后行情。每个组件独立验证供应商和断网状态 | 可更换地点或标的，旧请求不会覆盖当前选项，缓存来源和时间清楚 |
| D3 | 用量解析、汇总、交互分次审查 | 脱敏样本总量可手算复核，日期边界和重复事件不多算 |
| D4 | 先验证输出采集，再接频谱和全量预设 | 1920 × 720 两套主题均无裁切，六卡可插拔，打包后无开发服务依赖 |

### 新增一个组件时要改几处

1. 在 `src/widgets/<id>/` 添加 `widget.ts`、配置 schema、主组件和测试。需要表单时再添加 `Settings.tsx`。新导出的函数写中文注释，说明输入约束、单位和清理责任。
2. 需要已有数据时复用平台订阅。需要新数据时，在同一目录增加 `source.ts` 和 `backend.ts`，按 [数据源约定](contracts.md#数据源接入) 生成主进程静态导入并验证安装版。
3. 检查管理列表、两套主题、错误状态和卸载。只有产品要求默认显示时才改预设。无需修改桌面页面、手写注册表或全屏处理器。

### 交付检查

- 用项目已有的 TypeScript、ESLint、Vite 检查类型、导入方向与生产样式。首个测试随 C1a 加入实际测试命令和 CI。类型反例要能拦截时钟表单误接天气配置。
- 按 [前端验收](frontend.md#状态归属与验收) 覆盖双主题、空栏、单卡异常、键盘与触控、反复开关和设置取消。预览只用明确注入的测试样本。
- 按 [工程验证](bootstrap.md) 在目标副屏用 Windows 安装版跑一轮冷启动、改布局、跨屏、重启、断网、休眠唤醒、关闭。记录采样数、CPU、内存、视频连续性及音频设备回收。未取得真实数据或未做实机验证的项目单独标明。
