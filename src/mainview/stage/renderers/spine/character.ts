import { MathUtils, type Bone } from "@esotericsoftware/spine-webgl";
import type { CharacterController, ExpressionOptions } from "../../types";
import { createHitTest } from "./hitTest";
import type { Layer } from "./loader";
import type { SpineCharacter, SpineExpression } from "./types";

/** 绘制与交互共用的视口，宽高以 CSS 像素计。 */
export interface Viewport {
  width: number;
  height: number;
  /** 角色缩放前，每个 CSS 像素对应的舞台单位数。 */
  unitsPerPixel: number;
}

/** 按模型配置启用交互和动画。没有动作映射时保留骨骼初始姿势。 */
export function createCharacter<Extra extends string>(
  layer: Layer,
  model: SpineCharacter<Extra>,
  view: Viewport,
) {
  const { skeleton, state } = layer;
  const { anchorX, scale, offsetY } = model.transform;
  const hit = createHitTest(skeleton, model);
  const eyes = (model.eyes?.bones ?? [])
    .map((name) => skeleton.findBone(name))
    .filter((bone) => bone !== null);
  let target: [number, number] | [] = [];
  let gazeX = 0;
  let gazeY = 0;

  /** 把画布坐标转换为角色坐标，骨骼的 Y 轴向上。 */
  function toModel(x: number, y: number) {
    const units = view.unitsPerPixel / scale;
    return {
      x: (x - view.width * anchorX) * units,
      y: (view.height / 2 - y) * units - offsetY / scale,
      units,
    };
  }

  /** 眼睛、瞳孔和高光整体平移，不修改局部动画。 */
  function moveEye(bone: Bone) {
    bone.worldX += gazeX;
    bone.worldY += gazeY;
    for (const child of bone.children) moveEye(child);
  }

  /** 以有效眼骨的中心为原点，在模型配置的范围内平滑跟随目标。 */
  function updateEyes(dt: number) {
    if (!eyes.length || !model.eyes) return;
    const { maxX, maxY } = model.eyes;
    let dx = 0;
    let dy = 0;
    if (target.length && view.width && view.height) {
      const { x, y, units } = toModel(...target);
      let eyeX = 0;
      let eyeY = 0;
      for (const eye of eyes) {
        eyeX += eye.worldX;
        eyeY += eye.worldY;
      }
      dx =
        maxX *
        MathUtils.clamp(
          ((x - eyeX / eyes.length) * 2) / (view.width * units),
          -1,
          1,
        );
      dy =
        maxY *
        MathUtils.clamp(
          ((y - eyeY / eyes.length) * 2) / (view.height * units),
          -1,
          1,
        );
    }
    const k = 1 - Math.exp(-12 * dt);
    gazeX += (dx - gazeX) * k;
    gazeY += (dy - gazeY) * k;
    for (const eye of eyes) moveEye(eye);
  }

  // 只注册当前骨骼可播放的表情，列表和播放请求共用这份映射。
  const expressions = new Map<string, SpineExpression>();
  for (const [name, definition] of Object.entries(model.expressions ?? {})) {
    if (/^\d+$/.test(name) || !skeleton.data.findAnimation(definition.clip))
      continue;
    expressions.set(name, definition);
  }

  // 按骨骼时间记录各轨道的结束时刻，同一轨道再次播放时更新期限。
  const deadlines = new Map<number, number>();
  const idle = model.motions?.idle ?? [];
  const blink = model.motions?.blink;
  const expressionTrack = model.expressionTrack ?? 1;
  const blinkDelay = () => 3 + Math.random() * 2;
  let blinkAt = blink?.length ? skeleton.time + blinkDelay() : Infinity;
  let expression:
    | { definition: SpineExpression; options: ExpressionOptions; until: number }
    | undefined;

  /** 仅恢复被占用的轨道，其他轨道的播放进度保持不变。 */
  function restoreTrack(track: number) {
    if (track === expressionTrack && expression) {
      layer.play(track, expression.definition.clip, {
        loop: true,
        ...expression.options,
      });
      return;
    }
    const clip = idle.find((motion) => motion.track === track);
    if (clip) layer.play(track, clip.name, { loop: clip.loop ?? true });
    else state.setEmptyAnimation(track, 0.06);
  }

  const controller: CharacterController<Extra> & {
    /** 按秒推进角色动画和交互。 */
    update(dt: number): void;
  } = {
    expressions: Array.from(expressions, ([name, { description }]) => ({
      name,
      description,
    })),
    /** 校验整组动画后再播放，避免只启动部分轨道。 */
    playMotion(name, options = {}) {
      const clips = model.motions?.[name];
      if (
        !Array.isArray(clips) ||
        !clips.length ||
        clips.some((c) => !skeleton.data.findAnimation(c.name))
      )
        return false;
      for (const { track, name: animation, loop } of clips) {
        const duration = layer.play(track, animation, {
          loop: loop ?? name === "idle",
          ...options,
        });
        if (name === "idle" && duration === Infinity) deadlines.delete(track);
        else deadlines.set(track, skeleton.time + duration);
      }
      return true;
    },
    /** 后续动作可能已接管部分轨道，只恢复仍在播放指定动作的轨道。 */
    stopMotion(name) {
      const clips = model.motions?.[name];
      if (!Array.isArray(clips)) return;
      for (const { track, name: animation } of clips) {
        if (state.getCurrent(track)?.animation?.name !== animation) continue;
        deadlines.delete(track);
        restoreTrack(track);
      }
    },
    /** 当前动作占用表情轨道时，暂存目标表情。 */
    setExpression(name, options = {}) {
      const definition = expressions.get(name);
      if (!definition) return false;
      const until = skeleton.time + (options.duration ?? Infinity);
      expression = { definition, options, until };
      // 眨眼的末帧会强制睁眼。切到闭眼表情时仅中止眨眼，保留同轨的摸头动作。
      if (blink && definition.autoBlink === false) {
        for (const { track, name } of blink) {
          if (state.getCurrent(track)?.animation?.name !== name) continue;
          deadlines.delete(track);
          state.setEmptyAnimation(track, 0);
        }
      }
      if (!deadlines.has(expressionTrack)) restoreTrack(expressionTrack);
      return true;
    },
    /** 先恢复到期轨道，等交互结束再眨眼。 */
    update(dt) {
      const now = skeleton.time + dt;
      if (expression && now >= expression.until) {
        expression = undefined;
        const restored = controller.setExpression("default", {
          fadeDuration: 0.12,
        });
        if (!restored && !deadlines.has(expressionTrack))
          restoreTrack(expressionTrack);
      }
      for (const [track, end] of deadlines) {
        if (now < end) continue;
        deadlines.delete(track);
        restoreTrack(track);
      }
      if (now >= blinkAt && !blink?.some(({ track }) => deadlines.has(track))) {
        if (expression?.definition.autoBlink !== false)
          controller.playMotion("blink");
        blinkAt = now + blinkDelay();
      }
      layer.update(dt);
      updateEyes(dt);
    },
  };
  if (eyes.length) {
    controller.lookAt = (...point) => {
      target = point;
    };
  }
  if (hit) {
    controller.hitTest = (x, y) => {
      if (!view.width || !view.height) return null;
      const point = toModel(x, y);
      return hit(point.x, point.y);
    };
  }
  if (model.motions?.idle && !controller.playMotion("idle"))
    throw new Error("找不到角色配置的待机动画");
  if (model.expressions?.default && !controller.setExpression("default"))
    throw new Error("找不到角色配置的默认表情");
  return controller;
}
