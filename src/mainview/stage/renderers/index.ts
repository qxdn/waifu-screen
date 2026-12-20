import { SpineRenderer } from "./spine";
import type { SpineCharacter, SpineScene } from "./spine/types";

/** 按模型类型注册实现。新增引擎时，只扩展它支持的图层类型。 */
export const renderers = {
  spine: SpineRenderer,
} as const;

/** 所有已注册的渲染器类型。 */
export type RendererType = keyof typeof renderers;

/** 可用的场景模型。 */
export type SceneModel = SpineScene;

/** 可用的角色模型，额外命中区域由角色声明。 */
export type CharacterModel<Extra extends string = string> =
  SpineCharacter<Extra>;
