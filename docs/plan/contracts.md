# 03 · 布局存储与后端契约

[总计划](implementation.md) · [前端交互](frontend.md) · [内部组件方案](widgets.md)

## 已有通信

当前 [displays.ts](../../src/shared/displays.ts) 声明窗口 RPC 和跨屏通知。[displayWindow.ts](../../src/bun/displayWindow.ts) 按 WebView 发来的偏好恢复窗口，在中心点跨屏时发送 `displayChanged` 消息。没有窗口偏好或目标屏幕不可用时，在主屏打开普通窗口。[platform/client.ts](../../src/mainview/platform/client.ts) 创建一次 Electroview 连接，请求超时为 5 秒。以下布局、数据源接口为拟议设计。

| 请求 | 输入 | 成功时的 data |
| --- | --- | --- |
| `restoreWindow` | `{ displayId, fullscreen }` 或 `null` | 首次定位窗口，刷新和重试时返回实际 `{ displayId, fullscreen }` |
| `setFullScreen` | `{ enabled }` | 切换后的实际 `{ displayId, fullscreen }` |
| `loadLayout` | 无 | `{ layout, settings, revision, status }` |
| `saveLayout` | `{ layout, settings, expectedRevision }` | `{ layout, settings, revision }` |
| `recoverLayout` | `{ layout, settings }` | 仅无有效文件且确认恢复时，返回重建的 `{ layout, settings, revision }` |
| `openSourceSession` | 无 | 当前窗口新生成的 `{ sessionId }` |
| `subscribeSource` | `{ sessionId, subscriptionId, sourceId, query }` | `{ subscriptionId }` |
| `unsubscribeSource` | `{ sessionId, subscriptionId }` | `{ subscriptionId }` |
| `searchWeatherCities` | `{ keyword }` | 一次性返回少量候选地点的 ID 和地区名称 |

- 首次扩展时将 `DesktopRPC` 汇总到 `src/shared/rpc.ts`，全屏类型留在原文件。主进程校验请求，前端校验返回和消息。只复用一条连接，布局、数据源和窗口分别提供处理器。
- D2 才引入地点搜索。用户在表单中主动搜索时发一次请求，只保留最后一次结果，选中地点并保存后才改天气订阅。这类一次性操作增加明确的 RPC 类型和处理器，组件发现仍然自动完成。
- 请求沿用 [五字段响应](../../src/shared/types/response.ts) 和 [错误码](../../src/shared/constants/error-code.ts)。成功时 `success=true`，错误字段为 null。失败时 data 为 null，非法参数用 `10001`。另加布局冲突、未来版本、存储异常和数据源不可用等可识别错误。超时与传输异常由调用方捕获。
- 现有 [traceRequest](../../src/bun/utils/traceRequest.ts) 同步结束 span，新增异步文件操作前要支持等待 Promise、捕获拒绝并在结束后关闭 span。保留 `traceId` 供定位。只记录操作、数据源、耗时和错误类别，不记录密钥、原始日志和音频。
- `WAIFU_TRACE=1` 开启本地追踪输出，`OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` 指定导出地址。连续采样只记录汇总和故障，避免每帧输出日志。

## 布局文件

三个 store 使用 Zustand 原生 `persist` 写入 WebView 的 `localStorage`。每条记录使用默认的 `{ state, version }` 格式，当前 `version` 为 `0`。`partialize` 选择要保存的字段，`merge` 恢复时校验数据并保留当前操作函数。

| 键 | `state` 内容 | 保存时机 |
| --- | --- | --- |
| `waifu-screen.theme` | `{ theme }` | 切换主题 |
| `waifu-screen.widgets` | `{ settings }`，按组件 ID 索引 | 点击「完成」 |
| `waifu-screen.window` | `{ displayId, fullscreen }`，初次确认前为 `null` | 窗口恢复、跨屏或切换全屏 |

以下文件方案仅供 C3 评估，当前布局仍使用 `defaultLayout`。位置放在 `layout`，组件配置按 ID 放在同级的 `settings`。不保存采样结果、服务密钥或可执行内容。

```ts
type Slots = readonly [string | null, string | null, string | null];
type WidgetLayout = { readonly left: Slots; readonly right: Slots };

type LayoutFile = {
  version: 1;
  revision: number;
  layout: WidgetLayout;
  settings: Readonly<Record<string, unknown>>;
};
```

例子中时钟显示在左上。天气未占用任何位置，重新启用时仍可读取原设置。

```json
{
  "version": 1,
  "revision": 7,
  "layout": {
    "left": ["clock", null, null],
    "right": [null, null, null]
  },
  "settings": {
    "clock": { "format": "24h" },
    "weather": { "locationId": null, "unit": "celsius" }
  }
}
```

- `version` 描述文件格式，`revision` 是每次成功保存后递增的修订号。左右各三个位置，非空值为组件 ID。同一 ID 在两栏合计最多出现一次。缺少某个 ID 的配置时，直接使用对应 schema 的默认值。
- 共享 Zod 规则校验布局结构、容量、ID 格式和唯一性。主进程只接受 JSON 数据，限制输入大小。前端按所属 schema 校验已知设置，后端在使用具体数据源前再独立校验查询参数。布局存储无需导入 React 或前端注册表。
- 未知组件保留原位置和原配置，可移除。已知组件的设置损坏时仅该卡片提示恢复默认，不自动改写原值。保存其他组件时保留未修改的未知或损坏设置。配置加字段优先填默认值，首次出现破坏性变更时由所属组件提供显式迁移和旧样本测试。

### 读取和恢复

| 情况 | 结果 | 用户操作 |
| --- | --- | --- |
| 有效文件 | `status=ok`，返回布局与修订号 | 直接使用，包含用户主动保存的全空桌面 |
| 主文件与备份均不存在 | `status=missing`，layout 为 null，settings 为空对象，修订号 0 | 前端使用默认布局，首次成功保存时落盘 |
| 主文件损坏或丢失，备份有效 | `status=recovered`，返回备份及其修订号 | 提示已使用备份，不立即写回，保留可用备份 |
| 存在损坏文件且没有有效副本 | 返回可识别的损坏错误 | 允许重试或明确确认保留损坏文件并重置，禁止直接覆盖 |
| 无权限、磁盘或连接异常 | 区分读取与写入错误 | 保持舞台可用。读取失败时禁用保存并可重试，写入失败保留草稿 |
| 未来版本 | 返回版本不兼容错误 | 禁止自动降级、回退旧备份和覆盖原文件 |

正常首次启动生成的布局在首次读取成功后保存一次。若写入失败，用当前预设运行并提示重试。后续版本只把新增组件放进管理列表，已有空位不自动补齐。用户主动恢复默认须经「完成」保存，组件配置也会重置，面板需明确说明。

### 保存时序

1. 打开设置时读取当前布局、组件配置和修订号。位置调整只改布局草稿，表单只改设置草稿。停用清空位置，删除同时移除对应设置。取消无请求。主题和全屏沿用原有即时生效逻辑。
2. 「完成」先校验布局和新增或编辑过的配置，再以 `expectedRevision` 调用一次 `saveLayout`。保存中禁用重复提交和关闭。主进程按队列串行校验修订号和写入，拒绝旧修订，调用方不能指定路径。
3. 只把已验证的旧文件作为备份。新内容写到同目录临时文件，关闭并回读校验后替换主文件。替换失败不删除旧文件，释放临时资源。Windows 安装版需覆盖写入中断和文件占用。
4. 成功后以响应中的布局、组件配置和修订号替换桌面状态。冲突时保留草稿，允许用户重新加载最新布局，放弃草稿前确认。超时先重读并比较已保存的内容，避免重复写入。
5. 文件损坏且无有效备份时，经确认才调用 `recoverLayout`。主进程在写入队列内重新检查损坏状态。遇到已修复、未来版本或读权限错误时拒绝恢复，否则先保留原件，再将新布局写为修订号 1。

## 数据源接入

时钟只读系统时间，完全不走数据 RPC。其余组件在需要时才声明数据源。查询参数只传影响数据的字段，例如城市 ID。温标、字号、图表颜色等本地显示选项不参与订阅。

### 统一接口

```ts
import type { z } from "zod";

/** source.ts 仅声明查询和快照的格式，可跨进程复用。 */
interface SourceDefinition<Q extends z.ZodType, D extends z.ZodType> {
  id: string;
  query: Q;
  snapshot: D;
}

/** backend.ts 由主进程调用，每个共享查询只启动一份。 */
interface SourceBackend<Q extends z.ZodType, D extends z.ZodType> {
  source: SourceDefinition<Q, D>;
  start(context: {
    query: z.output<Q>;
    signal: AbortSignal;
    publish: (snapshot: z.output<D>) => void;
    report: (error: { code: string; retryable: boolean }) => void;
  }): () => void;
}
```

- 每个带后端的目录默认导出一份 `SourceBackend`。工厂用同目录的 `source.ts` 推导类型。启动函数同步返回幂等清理函数。异步初始化必须捕获错误，检查 `signal`，若已取消则立即释放迟到的资源。
- 例子为 `weather` 查询 `{ locationId }`，返回观测时间、摄氏度、湿度和风况。系统监控可以在一次订阅内独立调度多个采样项，快照附各项的时间和可用性。首版无需为每张卡同时提供后台轮询和前端轮询两套实现。
- 前端通过平台层的 `useSource(source, query)` 读取最近快照、状态和重试操作。没有有效查询时传 null，保持未配置状态且不发请求。数据源标识与组件 ID 相互独立。

### 两端怎样自动发现

- 前端使用 [组件定义里的 Vite 扫描](widgets.md#注册与校验)。主进程从 `src/bun/index.ts` 由 Cottontail 单独构建，不能依赖 Vite 展开 `import.meta.glob`。
- D1 第一次引入数据源时再加一个构建脚本。扫描 `src/widgets/*/backend.ts`，校验同目录有 `source.ts` 和 `widget.ts`，稳定排序，生成 `src/bun/sources/generated.ts`，内容只含静态导入及列表。生成物忽略提交，内容无变化不重写。运行时检查 ID 唯一性，测试覆盖缺失入口和冲突。
- 在 Hutch 的启动、开发和打包流程以及 CI 类型检查前运行生成步骤，确保干净检出可构建。开发时新增或删除后端入口需重启开发任务以重新扫描。纯前端组件无需这一步。发布版的文件系统不扫描用户目录，禁止从布局或网络导入代码。

## 订阅与清理

```text
Weather.tsx → useSource → platform/client → subscribeSource
                                            ↓
                                  主进程按查询共享数据源
                                            ↓
Weather.tsx ← 本地订阅缓存 ← sourceUpdate ← 发布快照或状态
```

1. 每次加载 WebView 时，平台在 React 外调用一次 `openSourceSession` 取得本页会话，包含刷新后暂时停在启动页的情况。平台在发订阅请求前注册对应的消息监听，生成唯一的 `subscriptionId`。主进程将会话绑定到实际窗口来源，拒绝失效会话。先校验通用字段，再由相应数据源校验查询。
2. 共享键由 `sourceId` 和规范化查询组成，不能按对象引用或组件名称共享。首个订阅调用 `start`，后续订阅复用相同源并取得最近有效快照。不同城市或股票不得共用同一份数据。订阅请求只确认已建立订阅，不等第一次网络请求结束。
3. WebView 的 `sourceUpdate` 消息携带会话、订阅 ID、数据源 ID、递增序号、采集时间和结果。成功分支携带 snapshot，失败分支携带错误码和可重试标志。接收端校验消息及对应快照，丢弃过期会话、已取消订阅和乱序事件。断网仍有旧数据时显示过期及更新时间，无有效数据时显示不可用。
4. 卸载或更换查询时先移除本地监听，再取消旧订阅。重复取消安全，请求尚未返回时被取消，待确认或超时后补发取消。最后一位离开时 abort、清理计时器与设备、删除共享记录。清理后迟到的回调不得写入新一轮订阅。
5. 主进程在页面重新建立会话时替换旧会话并释放其资源。窗口关闭时统一释放全部订阅。开发热重载、StrictMode 重挂载与页面异常退出单独测试，若实测存在孤立订阅再补会话保活机制。
6. 同一查询的轮询不重叠，网络失败限次退避并可手动重试。高频频谱只保留最新帧，慢消费者丢弃旧帧。卡片持有有限历史，原始音频和原始用量日志不进入 WebView。

### 系统监控初始采样参数

| 项目 | 建议周期 | 单位与异常 |
| --- | --- | --- |
| CPU | 2 秒 | 总占用率 0–100%，首次差值不足时等待 |
| 内存 | 2 秒 | 总量和可用量以字节传输，显示层换算 |
| 网络 | 1 秒 | 收发字节增量分别除以实际经过秒数。换网卡、回绕或唤醒时重置基线 |
| GPU | 3 秒 | 先验证驱动和计数器，无法采集显示不可用 |

## 验收清单

- [ ] 布局正常往返、全空、停用再启用、未知组件、错误设置、重复 ID、跨栏重复引用和超出三格。
- [ ] 旧修订、连续点击保存、保存超时、磁盘写满、中途退出、有效备份与未来版本。
- [ ] 同源双订阅仅一次启动，不同查询分别启动。最后一个取消后计时器、请求、文件监听与音频句柄归零。
- [ ] 设置快速切换、请求先发后到、组件反复挂载、页面刷新和窗口关闭均不串数据。全屏请求行为不变。
- [ ] 模拟数据仅用于测试。干净检出构建和安装版均有数据源，前端产物不包含后端实现。单测、浏览器、安装版和真机结果分别记录。
