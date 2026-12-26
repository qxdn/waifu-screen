# E1 · 舞台与角色系统开发计划

[总计划](implementation.md) · [前端设计](frontend.md) · [布局与通信契约](contracts.md)

**E1 已在独立工作树接入，真实触摸副屏及与 Widget 的联合验收待完成。** 中央舞台已改为实时渲染，保留三栏、启动画面、指尖认证和主题系统。模型加载失败时显示错误和重试入口，已移除视频及其回退逻辑。见[验收记录](#14-当前证据)。

首期仅接入 Spine，支持普拉娜、阿罗娜、日夜教室、动作、表情切换、视线、触摸与本地对白。图片背景、场景专属待机、Live2D、3D、AI 和语音分期接入。首期不安装后续引擎，也不创建空实现。

## 1. 默认效果与验证基线

| 项目 | 约定 |
| --- | --- |
| 目标屏幕 | 1920 × 720，沿用 1∶2∶1 布局，中央舞台约 922 × 691，按实际容器测量 |
| 首次启动 | 夜间教室 `classroom-night` · 普拉娜 `plana` |
| 构图 | 半身近景，角色水平锚点为舞台宽度的 50%，对白在舞台底部居中 |
| 比例与方向 | 使用游戏预制体约 1.3 倍缩放，保持原始朝向和宽高比，不镜像、不额外歪头 |
| 背景 | 原版清晰教室，保留水面、天空和场景细节，不加虚化滤镜 |
| 默认动作 | 角色 `Idle_01`，表情 `00`，场景 `Idle_background_00`，不强制叠加 `Set_Front` |

居中构图的预览为 `E1-centered-desktop.png`（夜间普拉娜）和 `E1-centered-day.png`（日间阿罗娜）。两张预览均为 1920 × 720，未纳入仓库。可按以下数据复现取景。

- 验证使用 `@esotericsoftware/spine-webgl@4.2.120`。参考视口高度为 1440 个模型单位，宽度按容器宽高比计算。日夜教室共用 `model.camera`，相机中心为 `(0, 962)`，取景范围为 `3100 × 1440` 个模型单位。
- 两个角色均使用 `anchorX: 0.5` 和 `scale: 1.3`。普拉娜的 `offsetY` 为 `-1178`，阿罗娜为 `-1140`。绘制、视线跟随和触摸命中共用角色的取景参数。
- 尺寸变化时保持纵向取景和相对锚点，横向调整背景可见范围。检查光环、发带和肩线。不要根据每帧骨骼包围盒重新居中，避免待机时画面抖动。

## 2. 架构与职责

```text
DesktopScreen
├── 左侧 Widget
├── Stage
│   ├── 从 StageProvider 读取已校验的角色和场景
│   ├── StageRenderer
│   │   ├── scene.model.type → loadScene → SceneController
│   │   └── character.model.type → loadCharacter → CharacterController
│   ├── Interaction
│   └── DialogueBubble
└── 右侧 Widget
```

| 模块 | 职责 |
| --- | --- |
| StageProvider | 读取偏好、解析并校验角色与场景，向舞台和设置面板提供同一组对象 |
| Stage | 容器、加载结果、重试和生命周期。独立于两侧 Widget 挂载 |
| 渲染器注册表 | 按模型类型注册实现 `ModelRenderer` 的类 |
| 角色注册表 | 角色 ID、模型、构图、动作与表情映射、事件回调 |
| 场景注册表 | 场景 ID、背景资源、角色准入规则、场景专属动作 |
| StageRenderer | 根据场景和角色的模型类型选择渲染器，管理图层切换、更新与绘制顺序 |
| ModelRenderer | 按引擎创建图层，管理画布、视口和共享的绘制资源 |
| RenderLayer | 持有场景或角色控制器，独立更新、绘制和释放模型 |
| SceneController | 控制背景与场景动作 |
| CharacterController | 控制角色动作、表情、视线及命中检测 |
| Interaction | 将指针事件映射为角色行为和本地消息 |
| DialogueBubble | 在舞台底部显示纯文本对白，处理气泡显隐和换句动效 |

Stage 不根据具体角色 ID 分支。骨骼名、轨道、表情参数和混合策略留在模型配置及引擎适配器中。未来的 AI 通过统一控制接口调用角色能力。

## 3. 目录与资源

```text
src/mainview/
├── stage/
│   ├── Stage.tsx
│   ├── StageNotice.tsx          # 加载、恢复和重试提示
│   ├── stage-notice.css
│   ├── paper-plane.svg
│   ├── StageProvider.tsx
│   ├── StagePicker.tsx
│   ├── config.ts
│   ├── stage.css
│   ├── types.ts
│   ├── renderer.ts              # 创建舞台渲染实例
│   ├── interaction.ts
│   ├── DialogueBubble.tsx
│   ├── characters/
│   │   ├── index.ts            # 角色注册表
│   │   └── student/
│   │       ├── shared.ts       # 两名角色共用的模型、命中、摸头和表情轮播
│   │       ├── plana/
│   │       │   ├── index.ts    # 普拉娜的模型资源、构图与光环映射
│   │       │   ├── expressions.ts  # 普拉娜的表情映射和描述
│   │       │   └── events.ts   # 普拉娜的交互和台词
│   │       └── arona/
│   │           ├── index.ts    # 阿罗娜的模型资源、构图与光环映射
│   │           ├── expressions.ts  # 阿罗娜的表情映射和描述
│   │           └── events.ts   # 阿罗娜的交互和台词
│   ├── scenes/
│   │   ├── index.ts
│   │   └── classroom.ts
│   └── renderers/
│       ├── index.ts            # 渲染器注册表
│       ├── spine/
│       │   ├── index.ts
│       │   ├── loader.ts
│       │   ├── character.ts
│       │   ├── hitTest.ts      # 插槽几何检测
│       │   ├── scene.ts
│       │   └── types.ts
│       ├── image/              # E2
│       ├── live2d/             # E3
│       └── three/              # E4
└── public/
    ├── models/
    │   ├── plana/              # NP0035_spr
    │   └── arona/              # arona_spr
    └── scenes/classroom/
        ├── day/                # arona_workpage_daytime、cover.webp
        └── night/              # arona_workpage_nighttime、cover.webp
```

每套 Spine 资源包含 `.skel`、`.atlas` 和图集引用的全部 PNG。按图集页名解析相对路径，保留大小写。两个教室都含多张贴图，加载器不得假设只有一页。

## 4. 渲染器注册与创建

[渲染器注册表](../../src/mainview/stage/renderers/index.ts)静态导入实现 `ModelRenderer` 的类。目前 `SceneModel` 和 `CharacterModel` 分别对应 `SpineScene` 和 `SpineCharacter`。新增引擎时注册实现类，并将模型加入它支持的图层类型。纯背景引擎只实现 `loadScene`，纯角色引擎只实现 `loadCharacter`。

舞台根据 `scene.model.type` 和 `character.model.type` 分别选择实现。进入舞台后才加载模型与贴图。

- 同类型共用一个渲染器实例和一张画布。每帧只清空一次，按背景、角色的顺序绘制。
- 不同类型分别使用独立画布。角色画布透明并接收指针事件，背景画布在下方。两层使用同一个帧循环和视口尺寸。
- 切换时复用类型和画布均未变化的渲染器。模型也未变化的图层保留动画进度。两层加载成功后再释放旧图层，失败或取消时只清理本次新建的资源。

下表列出各模型格式的接入计划。

| 模型格式 | 维度 | 引擎 | 目标用途 |
| --- | --- | --- | --- |
| image | 2D | 浏览器图片 | 静态背景 |
| spine | 2D | Spine WebGL | 场景、角色 |
| live2d | 2D | Cubism SDK for Web | 角色 |
| gltf | 3D | Three.js | GLB / glTF 场景、角色 |
| vrm | 3D | Three.js + 对应加载器 | 角色 |
| pmx | 3D | Three.js + 对应加载器 | MMD 角色，场景用途另行评估 |

- Spine 使用舞台锚点与比例。后续 3D 模型使用位置、旋转和缩放。
- 需要共享相机、灯光和深度缓冲的 3D 场景与角色，计划使用同一个 `three` 渲染类型，在引擎内部按 `format` 选择 glTF、VRM 或 PMX 加载器。
- 不支持跨维度组合。2D 场景只接受 2D 角色，3D 场景只接受 3D 角色。

## 5. 场景与兼容性

每个场景通过 `supportsCharacter` 声明可用的角色。场景可以检查 `character.model.type`、角色 ID 或模型能力。角色无需维护反向的场景列表。

后续接入新格式时，普通壁纸可以接受 Spine 和 Live2D 角色，3D 房间可以接受 glTF、VRM 和 PMX 角色。专属场景可以进一步限定格式，例如 VRM 场景可以要求 `character.model.type === "three" && character.model.format === "vrm"`。新增 3D 支持时应同时验证两个方向的跨维度组合都会被拒绝。

### 什亭之匣

[日间与夜间教室](../../src/mainview/stage/scenes/classroom.ts)分别使用 `classroom-day` 和 `classroom-night`。两者共用准入规则、取景范围和背景待机动作，各自指定资源和场景专属待机动作。

| 场景 | 普拉娜（2D） | 阿罗娜（2D） | 其他 2D 角色 | 3D 角色 |
| --- | --- | --- | --- | --- |
| 教室 · 日间 | 允许 | 允许 | 拒绝 | 拒绝 |
| 教室 · 夜间 | 允许 | 允许 | 拒绝 | 拒绝 |
| 普通 2D 背景 | 允许 | 允许 | 允许 | 拒绝 |
| 普通 3D 房间 | 拒绝 | 拒绝 | 拒绝 | 允许 |
| VRM 专属场景 | 拒绝 | 拒绝 | 拒绝 | 仅 VRM |

设置面板只列出当前场景支持的角色，同时保留至少有一名兼容角色的场景。切换场景时优先保留当前角色。若不兼容，选项会标出注册表中第一名兼容角色的名字，选中时一起切换。恢复偏好和切换时由 `StageProvider` 通过同一个 `supportsCharacter` 校验组合。

## 6. 角色注册与舞台偏好

[角色注册表](../../src/mainview/stage/characters/index.ts)和[场景注册表](../../src/mainview/stage/scenes/index.ts)定义设置项和显示顺序。普拉娜和阿罗娜共用 [student/shared.ts](../../src/mainview/stage/characters/student/shared.ts) 中的 `studentModel` 和 `createStudentEvents`。每个角色在自己的 `index.ts` 配置资源、构图和专属部位，在 `events.ts` 配置各部位的台词。加载成功后交互层调用一次 `events.onWelcome`。可参考[普拉娜的光环映射](../../src/mainview/stage/characters/student/plana/index.ts)和[点击反馈](../../src/mainview/stage/characters/student/plana/events.ts)。

[StageProvider](../../src/mainview/stage/StageProvider.tsx) 仅保存 `StageConfig` 中的 `sceneId` 和 `characterId`。启动和切换时由[配置模块](../../src/mainview/stage/config.ts)解析为 `StageSelection`。启动页、舞台和设置面板通过 `useStage()` 读取同一份 `current`。界面主题独立保存和切换。

- 日夜由场景 ID 区分。场景或角色缺失、组合失效时恢复默认组合。
- 重复选择当前组合或选择无效组合时保留当前舞台，不重启渲染。
- 有效配置的资源加载失败时保留用户选择并提供重试。不要自动替换成其他角色或视频。

### 接入其他 Spine 角色

把兼容当前运行库的 `.skel`、`.atlas` 和贴图放在 `src/mainview/public/models/` 下。先用初始姿势确认取景，再根据模型实际提供的能力增加配置。

```ts
import cover from "/images/startup/guest.png?url";

const guest: CharacterConfig = {
  id: "guest",
  name: "访客",
  cover,
  model: {
    type: "spine",
    base: "/models/guest/guest",
    transform: { anchorX: 0.5, scale: 1, offsetY: 0 },
  },
}
```

角色的 `cover` 用于启动页和设置预览。在 [startup.css](../../src/mainview/pages/startup/startup.css) 中按角色 ID 设置对应的指尖坐标和裁切。把角色加入 `characters`，并在 `scenes` 中注册允许它的场景。日夜教室仍只接纳普拉娜和阿罗娜。上面的访客仅作配置示例。

| 可选字段 | 用法 |
| --- | --- |
| `motions` | `idle` 启动待机，`blink` 启用自动眨眼。每条动画自行指定轨道。临时动作到期后只恢复占用的轨道。 |
| `expressions` | 在角色的 `expressions.ts` 中按语义名称声明。每项的 `clip` 是骨骼中的动画原名，`description` 描述画面。闭眼或特殊眼型可设置 `autoBlink: false`，切换到该表情时会中止自动眨眼。 |
| `expressionTrack` | 默认使用轨道 1。配置 `default` 后会在加载完成和临时表情到期时播放默认表情。 |
| `eyes` | `bones` 填写跟随目标移动的骨骼名，`maxX`、`maxY` 限制其在模型坐标中的位移。没有可用骨骼时不启用视线跟随。 |
| `hitAreas` | 用插槽名映射到部位，例如 `{ fringe: "head", jacket: "body" }`。按配置顺序检测碰撞框、图片或网格的轮廓。 |
| `createHitTest` | 复杂模型可在加载时缓存骨骼和插槽。显式映射未命中时才调用返回的判定函数，参数为模型坐标。参考[两名学生的共用配置](../../src/mainview/stage/characters/student/shared.ts)。 |

接入时先检查初始姿势，再逐项检查插槽命中、眼骨偏移和临时动作结束后各轨道的恢复行为。

## 7. 控制接口

[通用接口](../../src/mainview/stage/types.ts)定义场景、角色、图层及舞台的职责。各引擎自行管理模型数据和绘制资源。

### 动作和表情

| 参数 | 默认行为 | 约定 |
| --- | --- | --- |
| `loop` | 动作配置 | 只用于动作，决定是否循环 |
| `speed` | 1 | 只用于动作，表示播放速度倍率 |
| `duration` | 动作按自身时长或循环配置播放，表情保持到主动切换 | 秒。指定停止或恢复的期限，不拉伸原动作时间轴 |
| `weight` | 1 | 0～1，控制动画或表情的混合影响程度。离散附件切换不保证连续变化 |
| `fadeDuration` | 模型配置 | 秒。控制从当前状态过渡到新状态的时间 |

参数优先级为调用参数、模型配置、引擎默认值。接受请求返回 `true`，动作或表情不存在、模型无法执行时返回 `false`。返回值不表示播放已经结束。

```ts
character.playMotion("idle", { loop: true })
character.playMotion("pat", { duration: 1.5, fadeDuration: 0.12 })
character.setExpression("default")
character.lookAt?.(x, y) // 看向鼠标所在的画布坐标
character.lookAt?.() // 视线回正
const area = character.hitTest?.(x, y)
scene.playMotion?.("idle")
```

动作与表情分别保留 `playMotion` 和 `setExpression`。引擎负责将请求映射到 Spine 轨道、Cubism Motion / Expression 或 3D 动画与表情系统。首期不增加 `setMouthOpen`。实时口型在语音阶段单独设计，不能用反复重启动作代替连续参数控制。

### 按名称选择表情

加载完成后，从 `stage.character.expressions` 读取当前角色可用的 `{ name, description }` 列表。切换角色后重新读取。[普拉娜](../../src/mainview/stage/characters/student/plana/expressions.ts) 提供 22 个名称，包括 `shy`。[阿罗娜](../../src/mainview/stage/characters/student/arona/expressions.ts) 提供 34 个名称，包括 `crying`。两人都支持 `love`，画面和描述由各自的配置决定。

```ts
const character = stage.character
character.setExpression("love", { duration: 2 })
character.setExpression("default")
```

调用方只传语义名称。数字编号或当前角色不支持的名称会返回 `false`，保留原表情。Spine 在加载时核对动画，缺少可选动画时跳过该项，缺少已配置的默认动画时报告加载错误。没有可用表情的模型返回空列表。其他引擎可自行映射原生表情资源，沿用同一控制接口。

### 视线和命中

- `lookAt(x, y)` 接收鼠标在画布内的 CSS 像素坐标。`(0, 0)` 表示画布左上角。鼠标移出或窗口失焦时调用 `lookAt()` 回正。
- Spine 每帧以已配置且存在的眼骨中心为参考，平滑地向目标偏移。角色移动时，即使鼠标静止，视线方向也会随之更新。
- `hitTest` 输入舞台局部 CSS 像素。适配器处理视口、模型变换与像素比，返回命中部位或 `null`。方法缺失表示没有这项能力。
- Spine 依据骨骼和碰撞区域，Live2D 对接 HitAreas，3D 使用射线检测。没有命中数据时不伪造部位识别。

### 舞台生命周期

`resize` 更新画布、视口和相机。`update` 接收以秒为单位的帧间隔，推进动画、混合和物理状态。`render` 绘制当前帧。`destroy` 释放模型、纹理、事件监听和引擎资源。

## 8. Spine 首期实现

### 加载与绘制

1. 读取 `StageProvider` 提供的角色和场景。加载期间显示 `scene.cover` 和右下角的纸飞机。封面缺失时沿用启动页图案和标志。日夜教室封面分别用各自的初始相机渲染为 1550 × 720 的 WebP，按容器居中裁切。
2. 创建或复用 Spine 渲染器及 WebGL 上下文，异步读取场景与角色的骨骼、图集和纹理。切换配置或卸载时取消未完成的资源请求。
3. 初始化独立的 `Skeleton` 和 `AnimationState`，设定默认动作及相机参数。
4. 每帧推进两套动画，更新骨骼世界变换，先画场景再画角色。对白作为 React 覆盖层独立显示。
5. 首帧绘制后封面淡出，角色可以立即交互。加载失败时清理新建资源，保留封面和当前选择。界面只显示「加载失败」和「重新加载」，详细错误仅写入日志。

### 普拉娜轨道

已核对 `CharacterSpine_NP0035_npc.prefab` 的待机池和对应 `SpineClip`。待机池只有 `Idle_01`。下表用于首期实现，游戏运行时完整调度逻辑仍待验证。

| Track | 用途 | 动作 | 初始化 |
| --- | --- | --- | --- |
| 0 | 基础待机 | `Idle_01` | 循环 |
| 1 | 默认表情、交互主动作 | `00`、`Pat_01_M` 等 | `00` |
| 2 | 眨眼、辅助动作 | `Eye_Close_01`、`Pat_01_A` 等 | 按需播放 |
| 3 | 姿势调整 | `Set_Front`、`Set_Left`、`Set_Right` | 空 |

`Set_Front` 会改变头部和肩线位置。默认保留基础待机，不能把该姿势当成每帧必需的初始化步骤。

| 统一参数 | Spine 处理 |
| --- | --- |
| `loop` | 设置轨道循环 |
| `speed` | `TrackEntry.timeScale` |
| `weight` | `TrackEntry.alpha` |
| `fadeDuration` | `TrackEntry.mixDuration` |
| `duration` | 适配器管理播放期限与恢复 |

`layer.play()` 统一返回播放时长。指定 `duration` 时优先使用该值，单次动画按原时长与播放倍速换算，循环动画持续到被替换。场景和角色分别管理到期后的恢复行为。

摸头时，`onPress` 同时启动主、辅助轨道，保持姿势 1.5 秒。期间暂停眨眼，到期后恢复当前有效表情和正常眨眼。再次按下头部时重新计时。摸头期间轻点其他部位，先设置新表情，再用 `stopMotion?.("pat")` 提前结束摸头。只恢复仍由摸头占用的轨道。

## 9. 本地交互与对白

### 指针交互

沿用 Pointer Events。将事件转换到舞台局部坐标后调用 `hitTest`。参考游戏预制体的 `BoxCollider`、`SpineCharacterBodyTouch`、`SpineDragIK`、`EyeIK` 和 `HairPatIK` 校准区域，避免固定屏幕坐标。

交互层内部的 `onHit` 将手势分发给 `events` 中的回调。按下时调用 `onPress`，返回 `true` 后可在同一部位持续按压，正常松开时调用 `onRelease`。普通点击要求按下与松开命中同一部位，移动时和松开时都检查与起点的距离，上限为 12 个 CSS 像素。有效点击调用 `onTap`，手势中断仅调用 `onCancel` 收尾。

| 操作 | 响应 |
| --- | --- |
| 进入桌面 | 基础待机和欢迎语 |
| 无操作 | 自然呼吸、眨眼 |
| 鼠标移动 | 眼睛轻微跟随 |
| 按下头部或头顶蝴蝶结 | 触发 1.5 秒摸头动作和角色对白，长按不延长动作 |
| 松开头部 | 摸头动作按原定时间结束 |
| 点击脸部 | 切换到下一个表情，显示脸部台词 |
| 点击光环 | 两人都切换到下一个表情，显示各自的光环台词 |
| 点击身体和衣物 | 切换到下一个表情，按顺序循环身体台词 |
| 点击背景 | 半身模式下不触发角色反馈 |
| 连续点击 | 立即替换上次点触反馈，重新计时 |
| 指针取消、丢失捕获 | 清理按压状态，不打断已触发的摸头动作 |

脸、光环和身体共用当前角色实例的表情进度。首击从 `puzzled` 开始，按可用表情列表循环，包括回绕后的 `default` 和 `neutral`。4 秒后恢复默认表情，下一次点击接着上次的顺序。摸头不推进表情进度。

角色交互只监听中央区域。两侧长按、拖动、编辑和切换插件不触发角色反馈。

### 对白

参考[博客组件](https://github.com/qxdn/live2d-widget)的消息优先级和自动隐藏机制。首期仅使用本地文本。事件回调可以用 `say("老师，欢迎回来。")` 直接显示一句台词，也可以传入数组随机选一句。空字符串和空数组会被忽略。

| 来源 | 优先级 | 默认显示时间 |
| --- | --- | --- |
| 随机闲聊 | 10 | 4 秒 |
| 欢迎语 | 20 | 5 秒 |
| 点击与摸头反馈 | 30 | 4 秒 |
| AI 回复（后续） | 100 | 根据内容确定 |

高优先级消息可以覆盖低优先级消息，同级允许更新。替换消息时清理旧定时器，过期后自动隐藏，卸载时清理。

半透明圆角气泡在舞台底部居中，左上角带小尖角。按舞台高度等比缩放，宽度最多占舞台的 92%。一到两行对白居中显示，角色名仅供读屏使用。气泡不拦截模型触摸。

气泡用 160 毫秒上浮淡入，换句时仅新文字用 120 毫秒淡入，到期后文字和气泡一起用 180 毫秒淡出。系统开启减少动态效果时直接切换。

## 10. 场景专属待机（E2）

首期保持半身对话模式 `Stand`。后续启用场景待机 `SceneIdle` 时，读取当前场景的 `scene.characterIdle?.[character.id]`，仅从该角色可用的动作中选择。

| 场景 | 角色 | 半身模式 | 场景专属待机 |
| --- | --- | --- | --- |
| 日间 | 阿罗娜 | 允许 | 已确认相关资源 |
| 日间 | 普拉娜 | 允许 | 待核实，先保留半身待机 |
| 夜间 | 普拉娜 | 允许 | 已确认相关资源 |
| 夜间 | 阿罗娜 | 允许 | 待核实，先保留半身待机 |
| 任意教室 | 其他角色 | 禁止 | 禁止 |

夜间教室中已核对的普拉娜场景动作如下。动作名称属于教室骨骼，不能与角色骨骼中的同名动作混用。

| 游戏状态 | 场景动作 | 表现 |
| --- | --- | --- |
| `PlanaCabinet` | `Idle_00` | 储物柜旁 |
| `PlanaSit` | `Idle_01` | 坐在课桌前 |
| `PlanaUmbrella` | `Idle_02` | 拿伞 |
| `PlanaWatchSky` | `Idle_03` | 看天空 |

- 长时间无交互且存在可用专属动作时，进入场景待机。具体等待时间与轮换策略留到 E2 确定。
- 场景动作已包含人物。成功启动后隐藏独立半身角色，避免双人重叠。没有对应动作或播放失败时保留半身待机。
- 用户触摸后恢复纯背景动作与半身角色。待机时切换角色或场景先退出当前专属动作，再校验新组合，避免上一角色残留。

## 11. 项目集成与性能

### 桌面边界

- 在 `DesktopScreen` 中用独立的 `Stage` 替换中央 `CharacterStage`，保留当前三栏和两侧容器。禁止以 Widget 布局版本或主题作为舞台的 React key。
- E1 负责舞台、模型资源、交互、对白及必要的桌面入口和资源打包改动。C1 负责两侧 Widget、管理器、布局编辑和系统数据。
- Vite 将 `src/mainview/public` 下的模型和场景复制进 `dist`。[Electrobun 配置](../../electrobun.config.ts)将整个 `dist` 复制到 `views/mainview`。开发模式和安装包都要检查多页图集。
- 替换完成后移除中央视频、视频重试逻辑、`plana.mp4` 及无其他用途的视频复制配置。不创建 `VideoRenderer`。保留开机和指尖认证使用的图片。

### 状态归属和资源管理

| 状态 | 归属 |
| --- | --- |
| 当前角色和场景 | StageProvider 持有解析结果，本地存储仅保留两个 ID |
| 加载结果、重试次数、当前对白 | Stage 按当前组合与重试次数识别加载结果，忽略旧结果 |
| 骨骼、纹理、动画时间、相机 | 渲染器实例 |
| 按压、命中区域、定时器 | 交互模块 |

- 以 30 FPS 为首期目标，使用 `requestAnimationFrame` 调度，按实际硬件表现限制像素比。逐帧数据不写入 React State。
- 窗口变化只更新视口。主题和 Widget 变化不重建渲染器。切换角色或场景时尽量复用未变化的资源。
- 页面不可见时暂停，恢复时重设帧时间基准。WebGL 上下文丢失时显示「正在恢复画面」，收到恢复事件后自动重载。等待 10 秒仍未恢复时提供「重新加载」按钮。
- 处理加载中切换角色、卸载、旧请求晚于新请求完成及 React StrictMode 重复初始化。过期结果不挂载，已创建的资源及时释放。
- 卸载或 WebGL 上下文丢失时先中止加载、停止绘制，再解除交互并结束按压，最后释放图层和渲染器。

## 12. 里程碑

| 阶段 | 交付内容 | 优先级 |
| --- | --- | --- |
| E1.1 | 通用图层接口、渲染器注册、场景与角色分别选择渲染器 | P0 |
| E1.2 | 角色和场景注册，兼容性判断及偏好校验 | P0 |
| E1.3 | Spine 资源加载、WebGL 渲染循环和生命周期 | P0 |
| E1.4 | 夜间教室与普拉娜半身构图 | P0 |
| E1.5 | 待机、默认表情、轨道冲突处理和混合参数 | P0 |
| E1.6 | 阿罗娜、日间教室、角色与场景独立切换 | P0 |
| E1.7 | 部位命中、摸头、视线跟随 | P0 |
| E1.8 | 本地对白、优先级与自动隐藏 | P0 |
| E1.9 | 替换视频、桌面集成、性能与打包验证 | P0 |
| E2 | 专属场景待机、静态背景与自动昼夜切换 | P1 |
| E3 | Live2D Cubism SDK、模型、动作、表情、命中区域 | P1 |
| E4 | Three.js、GLB / glTF、VRM、PMX、灯光、阴影和物理模拟 | P2 |
| E5 | AI 对话、语音与口型同步。执行 AI 建议前核对角色实际能力 | 后续 |

## 13. 首期验收

### 架构与配置

- [x] 角色、场景、渲染器分别注册。静态导入 Spine 适配器，进入舞台后再加载模型和场景资源。
- [x] 设置筛选、偏好恢复与加载共用 `supportsCharacter`，结果一致。
- [x] 日间教室和夜间教室共用准入规则，仅接受普拉娜和阿罗娜的 Spine 模型。Stage 无角色 ID 特判。
- [x] 角色、场景与主题可独立选择。重启恢复有效组合，失效 ID 可恢复。

### 视觉与行为

- [x] 在 1920 × 720 桌面核对半身构图、50% 锚点、光环、发带、朝向及清晰背景。
- [x] 默认无额外歪头和强制 `Set_Front`。两个角色与日夜教室的四种半身组合均能正常显示。
- [x] 场景和角色分别播放。校验 `playMotion`、`setExpression` 及循环、速度、时限、权重、过渡行为。
- [ ] 眨眼、摸头与表情冲突可恢复。缩放后命中正确，视线离开后回正，背景点击不误触。
- [ ] 连点、取消、消息抢占和定时隐藏无残留，气泡不遮挡角色操作。

### 桌面与工程

- [x] 不依赖视频。模型失败时可重试，过期加载结果不覆盖新选择。
- [ ] 切换主题、长按两栏、增删或移动 Widget 时 Canvas 实例保持稳定，动画时间持续前进。
- [ ] 多次切换角色、背景和卸载后无明显资源泄漏，记录帧率、CPU、内存和 GPU 占用。
- [x] 分别记录构建、浏览器、Electrobun 窗口、安装包和真实副屏触摸结果，未测项单列。
- [ ] 核实模型素材与引擎运行库的分发许可。

## 14. 当前证据

以下结果来自 E1 独立工作树。打开桌面后按 `Ctrl+,`，在「角色」和「场景」中分别切换人物和日夜教室。舞台偏好以 `waifu-screen.stage.v1` 为键保存。

| 环境 | 验证结果 |
| --- | --- |
| 检查与单测 | TypeScript、ESLint 和舞台相关的 Prettier 检查通过。临时脚本覆盖 37 个入场和手势用例、两套真实骨骼的命中与表情、日夜教室的动画时长、图层加载失败、切换中取消和卸载。补测了松开前缺少移动事件及 12 像素边界。两名角色均通过轻点、长按、取消和连续按下的定时摸头测试，到期后恢复表情和眨眼。 |
| 独立选择渲染器 | 四种教室和角色组合共用一张画布。单独的 Chromium 测试构建注入纯背景和纯角色测试渲染器，验证了双画布叠加、角色触摸、单侧切换和合回同一画布。正式注册表只包含 Spine。 |
| 其他角色接入 | Chromium 临时测试注册一套单骨骼模型和专属场景，验证一起切换、无动画和表情时的图片部位点击、偏好持久化及返回教室。测试角色和场景没有加入正式注册表。 |
| 浏览器 | 1920 × 720 的 Chromium 测试页提供了 Electrobun 宿主占位对象。验证了四种组合、背景与角色点击、摸头、对白隐藏、主题独立切换、窗口缩放和刷新恢复。模拟第二张背景贴图加载失败后可重试，模拟 WebGL 上下文丢失后可恢复。快速切换后仍使用原画布，活跃贴图为 3 张。 |
| 打包 | `hutch run build` 在 Vite 步骤长时间未结束。改用 `node node_modules/vite/bin/vite.js build` 和 `hutch electrobun build --env=stable` 分步完成。核对了 Windows 包中 15 个资源和许可文件的哈希。未执行系统安装。 |
| 桌面窗口 | 在 Windows 包的独立测试副本中，WebView2 从 `views://` 加载舞台。通过设置依次切换普拉娜夜间、普拉娜日间、阿罗娜日间、阿罗娜夜间，再回到普拉娜夜间，均有绘制且复用同一画布。 |
| 性能抽样 | 普拉娜夜间，842 × 583 画布，连续 12 秒统计 WebGL 清屏次数，平均 30.0 帧/秒。另取约 3.6 秒样本，Cottontail 和 6 个 WebView2 进程合计约占整机 CPU 的 9.3%（20 个逻辑处理器），私有内存约 1,240 MiB，WebView2 的 GPU 3D 引擎瞬时利用率约 5%。数据包含宿主和测试开销。 |

待验证项包括真实副屏触摸与多点取消、插件布局变更、长时间运行和卸载后的资源回收，以及素材与运行库的对外分发许可。包中已附 Spine 运行库许可文本。
