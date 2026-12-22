import type { Skeleton, Slot } from "@esotericsoftware/spine-webgl";
import type { HitArea } from "../../types";

/** 角色和场景共用的 Spine 资源入口。 */
export interface SpineModel {
  type: "spine";
  /** 骨骼和图集共用的资源路径，省略 `.skel` 和 `.atlas` 扩展名。 */
  base: string;
}

/** Spine 背景的取景范围和动画映射。 */
export interface SpineScene extends SpineModel {
  /** 相机中心和可见范围，均以模型单位计。画布比例不同时等比裁切。 */
  camera: { x: number; y: number; width: number; height: number };
  /** 将通用动作名映射到骨骼中的动画名。 */
  motions: Record<string, string>;
}

/** 一次动作在单条 Spine 轨道上播放的动画。 */
export interface SpineMotion {
  /** 骨骼文件中的原始动画名。 */
  name: string;
  /** 轨道编号，同一轨道上的新动画会替换旧动画。 */
  track: number;
  loop?: boolean;
}

/** 单个表情的 Spine 播放配置。 */
export interface SpineExpression {
  /** 骨骼中的原始动画名，保留资源中的前导零。 */
  clip: string;
  /** 供调用方选择表情时参考的画面描述。 */
  description: string;
  /** 默认允许自动眨眼。闭眼或特殊眼型可设为 false。 */
  autoBlink?: boolean;
}

/** 角色模型及其在舞台上的取景和动画映射。 */
export interface SpineCharacter<
  Extra extends string = never,
> extends SpineModel {
  /** 水平锚点按画布宽度取比例，垂直偏移使用舞台单位，向上为正。 */
  transform: { anchorX: number; scale: number; offsetY: number };
  /** 可选的动作映射。配置 idle 后自动待机，配置 blink 后自动眨眼。 */
  motions?: Record<string, SpineMotion[]>;
  /** 按语义名称注册表情。配置 default 后在加载时应用。 */
  expressions?: Record<string, SpineExpression>;
  /** 表情使用的轨道，默认使用轨道 1。 */
  expressionTrack?: number;
  /** 跟随目标的骨骼及在模型坐标中的最大偏移量。 */
  eyes?: { bones: readonly string[]; maxX: number; maxY: number };
  /** 按声明顺序将插槽映射到通用或专属部位，优先于自定义判定。 */
  hitAreas?: Record<string, HitArea<Extra>>;
  /** 每套骨骼初始化一次。返回的函数接收模型坐标，可用 contains 判断是否落在插槽内。 */
  createHitTest?(
    skeleton: Skeleton,
    contains: (slot: Slot, x: number, y: number) => boolean,
  ): (x: number, y: number) => HitArea<Extra> | null;
}
