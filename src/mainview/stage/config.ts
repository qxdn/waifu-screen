import { z } from "zod";
import { characters, plana } from "./characters";
import { scenes } from "./scenes";
import { classroomNight } from "./scenes/classroom";
import type { CharacterConfig, SceneConfig, StageConfig } from "./types";

/** 已解析的舞台组合，供设置面板和舞台共用。 */
export interface StageSelection {
  scene: SceneConfig;
  character: CharacterConfig<string>;
}

/** 首次启动或无法恢复偏好时使用的舞台。 */
export const defaultStage: StageSelection = {
  scene: classroomNight,
  character: plana,
};

// 先校验存储格式，再由注册表检查这些 ID 是否仍然可用。
const schema = z.object({
  sceneId: z.string(),
  characterId: z.string(),
});

/** 按 ID 查找场景和角色。任一 ID 无效或组合不兼容时返回 `undefined`。 */
export function resolveStage(config: StageConfig) {
  const scene = scenes.find((s) => s.id === config.sceneId);
  const character = characters.find((c) => c.id === config.characterId);
  if (!scene || !character || !scene.supportsCharacter(character)) return;
  return { scene, character };
}

/** 恢复兼容的舞台选择，无法解析时使用默认组合。 */
export function restoreStage(value: unknown): StageSelection {
  const parsed = schema.safeParse(value);
  if (!parsed.success) return defaultStage;
  return resolveStage(parsed.data) ?? defaultStage;
}
