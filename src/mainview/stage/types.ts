import type { CharacterModel, SceneModel } from "./renderers";

/** 单次动作的播放参数，省略的选项沿用模型或引擎默认值。 */
export interface MotionOptions {
  /** 是否循环播放。省略时沿用动作配置。 */
  loop?: boolean;
  /** 播放速度倍率，1 表示原速。 */
  speed?: number;
  /** 动作或表情的持续时间，单位为秒。到期后恢复默认或仍然有效的状态。 */
  duration?: number;
  /** 混合权重，范围为 0 到 1。离散的贴图切换可能无法平滑过渡。 */
  weight?: number;
  /** 从当前状态过渡到新状态所用的秒数。 */
  fadeDuration?: number;
}

/** 当前角色可用的表情，调用方只需要语义名称和画面描述。 */
export interface ExpressionInfo {
  readonly name: string;
  readonly description: string;
}

/** 表情可控制持续时间、权重和过渡时间。 */
export type ExpressionOptions = Pick<
  MotionOptions,
  "duration" | "weight" | "fadeDuration"
>;

/** 通用部位与当前模型额外声明的命中区域。 */
export type HitArea<Extra extends string = never> =
  "head" | "face" | "body" | Extra;

/** 角色事件共用的动作控制和对白能力。 */
export interface CharacterEventContext<Extra extends string = never> {
  character: CharacterController<Extra>;
  /** 直接显示台词，传入数组时随机选一句。 */
  say(lines: string | readonly string[]): void;
}

/** 角色按需响应入场和指针事件。 */
export interface CharacterEvents<Extra extends string = never> {
  /** 角色与场景加载完成后触发，可播放入场动作或显示欢迎语。 */
  onWelcome?(ctx: CharacterEventContext<Extra>): void;
  /** 返回 true 开始持续按压，后续只收到松开或取消。 */
  onPress?(
    area: HitArea<Extra>,
    ctx: CharacterEventContext<Extra>,
  ): boolean | void;
  /** 在同一部位按下并松开，且没有开始持续按压时触发。 */
  onTap?(area: HitArea<Extra>, ctx: CharacterEventContext<Extra>): void;
  /** 持续按压正常结束。 */
  onRelease?(area: HitArea<Extra>, ctx: CharacterEventContext<Extra>): void;
  /** 手势因滑出、失焦或其他中断而取消。 */
  onCancel?(area: HitArea<Extra>, ctx: CharacterEventContext<Extra>): void;
}

/** 向交互层提供角色能力，具体的骨骼与轨道由渲染器管理。 */
export interface CharacterController<Extra extends string = never> {
  /** 加载后实际可播放的表情。模型没有表情时返回空列表。 */
  readonly expressions: readonly ExpressionInfo[];
  /** 按角色配置中的动作名启动对应轨道。返回值表示是否接受播放请求。 */
  playMotion(name: string, options?: MotionOptions): boolean;
  /** 仅结束指定动作仍在占用的轨道，恢复其原有状态。 */
  stopMotion?(name: string): void;
  /** 按语义名称切换表情，名称不在列表中时返回 false。动作占用表情轨道时暂缓显示。 */
  setExpression(name: string, options?: ExpressionOptions): boolean;
  /** 看向画布内的目标点，坐标单位为 CSS 像素。不传坐标时回正。 */
  lookAt?(...target: [x: number, y: number] | []): void;
  /** 以画布左上角为原点，按 CSS 像素坐标查找命中的角色部位。未命中时返回 `null`。 */
  hitTest?(x: number, y: number): HitArea<Extra> | null;
}

/** 控制场景自身的动画，独立于角色动作。 */
export interface SceneController {
  /** 按场景中的动作名播放背景动画，找不到对应动画时返回 false。 */
  playMotion?(name: string, options?: MotionOptions): boolean;
}

/** 已加载的独立图层。销毁图层只释放自身资源，画布由渲染器管理。 */
export interface RenderLayer<Controller> {
  readonly controller: Controller;
  /** 按秒推进当前图层的动画。 */
  update(deltaTime: number): void;
  /** 叠加绘制当前图层，保留已绘制的内容。 */
  render(): void;
  /** 释放此图层的资源。 */
  destroy(): void;
}

/** 每种引擎按支持的图层提供加载入口，同一个实例可同时绘制背景与角色。 */
export interface ModelRenderer<Scene = SceneModel, Character = CharacterModel> {
  /** 加载独立的背景图层，纯角色引擎可省略。 */
  loadScene?(
    model: Scene,
    signal: AbortSignal,
  ): Promise<RenderLayer<SceneController>>;
  /** 加载带交互控制器的角色图层，纯背景引擎可省略。 */
  loadCharacter?(
    model: Character,
    signal: AbortSignal,
  ): Promise<RenderLayer<CharacterController<string>>>;
  /** 宽高以 CSS 像素计，设备像素比由引擎处理。 */
  resize(width: number, height: number): void;
  /** 每帧绘制前清空画布，共用渲染器的多个图层只清空一次。 */
  beginFrame(): void;
  /** 在所有图层都释放后销毁引擎资源。 */
  destroy(): void;
}

/** 图层的资源和绘制目标。相同类型的场景与角色共用一张画布。 */
export interface LayerTarget<Model> {
  model: Model;
  canvas: HTMLCanvasElement;
}

/** 统一管理场景和角色的视口、动画与绘制。 */
export interface StageRenderer {
  /** 按各自的模型类型加载图层，全部就绪后再切换控制器。 */
  load(
    scene: LayerTarget<SceneModel>,
    character: LayerTarget<CharacterModel>,
    signal: AbortSignal,
  ): Promise<void>;
  readonly character: CharacterController<string>;
  readonly scene: SceneController;
  /** 根据画布的 CSS 像素宽高调整视口，设备像素比由渲染器处理。 */
  resize(width: number, height: number): void;
  /** 按距上一帧经过的秒数推进场景和角色的动画。 */
  update(deltaTime: number): void;
  /** 将当前姿势绘制到画布，重绘时可保持动画时间不变。 */
  render(): void;
  /** 释放角色、场景及渲染器持有的图形资源。调用前先停止帧循环。 */
  destroy(): void;
}

/** 本地保存的舞台选择，资源路径由注册表解析。 */
export interface StageConfig {
  /** 角色 ID，例如 `plana` 或 `arona`。 */
  characterId: string;
  /** 场景 ID，例如日间教室 `classroom-day` 或夜间教室 `classroom-night`。 */
  sceneId: string;
}

/** 角色的基本信息、模型和交互事件。 */
export interface CharacterConfig<Extra extends string = never> {
  id: string;
  name: string;
  /** 启动页指尖画面，同时用作设置面板的角色预览图。 */
  cover: string;
  /** 模型资源、构图、动作、表情和专属命中区域。 */
  model: CharacterModel<Extra>;
  /** 入场和触摸事件，未配置的事件不触发反馈。 */
  events?: CharacterEvents<Extra>;
}

/** 每个场景独立声明背景资源、待机动作和可用角色。 */
export interface SceneConfig {
  id: string;
  name: string;
  /** 画面就绪前显示的静态封面，缺省时沿用启动页背景。 */
  cover?: string;
  /** 场景模型及其引擎所需的配置。 */
  model: SceneModel;
  /** 按角色 ID 记录场景专属待机动画，半身模式下不播放。 */
  characterIdle?: Record<string, string[]>;
  /** 判断场景是否支持该角色，供设置筛选和舞台加载共用。 */
  supportsCharacter(character: CharacterConfig<string>): boolean;
}
