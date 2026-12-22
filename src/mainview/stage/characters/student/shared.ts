import type { SpineCharacter } from "../../renderers/spine/types";
import type { CharacterController, CharacterEvents } from "../../types";

// 按插槽名中的部件匹配，兼容 B_R_Hair、R_B_Hair 等不同前缀。头饰和光环单独映射。
const bodyParts =
  /(?:^|_)(Head|Hair|Hairband|Ear|Neck|Arm|Coat|Torso|Skirt|Ribbon|Ribborn)(?:_|$)/;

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

/** 两名学生共用点触规则。轮播进度跟随当前角色实例，切换背景时保留。 */
export function createStudentEvents(lines: {
  welcome: string;
  head: string;
  face: string;
  halo: string;
  body: readonly [string, ...string[]];
}): CharacterEvents<"halo"> {
  const progress = new WeakMap<
    CharacterController<"halo">,
    { expression: number; body: number }
  >();

  return {
    onWelcome({ say }) {
      say(lines.welcome);
    },
    onPress(area, { character, say }) {
      if (area !== "head") return false;
      character.playMotion("pat", { duration: 1.5, fadeDuration: 0.12 });
      say(lines.head);
      return true;
    },
    onTap(area, { character, say }) {
      if (area === "head") return;
      const { expressions } = character;
      let next = progress.get(character);
      if (!next) {
        // 默认和中性表情很接近，首击从第一个明显的表情开始。
        const first = expressions.findIndex(
          ({ name }) => name !== "default" && name !== "neutral",
        );
        next = { expression: Math.max(0, first), body: 0 };
        progress.set(character, next);
      }
      const expression = expressions[next.expression];
      if (expression) {
        character.setExpression(expression.name, {
          duration: 4,
          fadeDuration: 0.12,
        });
        next.expression = (next.expression + 1) % expressions.length;
      }
      // 摸头占用表情轨道，结束时直接切到刚选中的表情。
      character.stopMotion?.("pat");
      if (area === "body") {
        say(lines.body[next.body]);
        next.body = (next.body + 1) % lines.body.length;
      } else say(lines[area]);
    },
  };
}
