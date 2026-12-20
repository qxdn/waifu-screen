import type { SpineCharacter } from "../../renderers/spine/types";
import type { CharacterEvents } from "../../types";

// 这两套模型没有单独的头、脸碰撞框，先限定可点击的衣物、头发和身体轮廓。
const bodyParts =
  /^(B_Head|Head_01|Head_Hair|F_Hair|[LR]_Hair|[LR]_Arm|[LR]_Coat|Torso|B_Torso|T_[LR]_Ribbon)/;

/** 普拉娜和阿罗娜共用的骨骼约定。其他 Spine 模型可独立配置。 */
export const studentModel = {
  type: "spine",
  motions: {
    idle: [{ name: "Idle_01", track: 0, loop: true }],
    blink: [{ name: "Eye_Close_01", track: 2 }],
    // 两条轨道共同保持摸头姿势，持续时间由按下事件指定。
    pat: [
      { name: "Pat_01_M", track: 1, loop: true },
      { name: "Pat_01_A", track: 2, loop: true },
    ],
  },
  expressions: { default: "00" },
  expressionTrack: 1,
  eyes: { bones: ["L_Eye_01", "R_Eye_01"], maxX: 5, maxY: 4 },
  /** 按头部骨骼的实时位置区分头、脸和身体。 */
  createHitTest(skeleton, contains) {
    const head = skeleton.findBone("Head_Rot");
    const targets = skeleton.slots.filter((slot) =>
      bodyParts.test(slot.data.name),
    );
    return (x, y) => {
      if (!head || !targets.some((slot) => contains(slot, x, y))) return null;
      const dy = y - head.worldY;
      if (dy > 70) return "head";
      if (dy > -125 && Math.abs(x - head.worldX) < 170) return "face";
      return "body";
    };
  },
} satisfies Partial<SpineCharacter>;

/** 按下头部即触发定时摸头，松开或取消不影响动作时长。 */
export function createPatEvents(line: string) {
  return {
    onPress(area, { character, say }) {
      switch (area) {
        case "head":
          character.playMotion("pat", { duration: 1.5, fadeDuration: 0.12 });
          say(line);
          return true;
        default:
          return false;
      }
    },
  } satisfies CharacterEvents<string>;
}
