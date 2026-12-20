import type { SceneController } from "../../types";
import type { SpineScene } from "./types";
import type { Layer } from "./loader";

/** 为背景图层创建控制器并启动待机。临时动作结束后恢复待机，缺少待机动画时抛出错误。 */
export function createScene(layer: Layer, scene: SpineScene) {
  let remaining = Infinity;
  const controller: SceneController & {
    /** 按秒推进背景动画和待机计时。 */
    update(dt: number): void;
  } = {
    /** 按场景映射播放背景动画，默认只循环待机动作。 */
    playMotion(name, options = {}) {
      const clip = scene.motions[name];
      if (!clip || !layer.skeleton.data.findAnimation(clip)) return false;
      remaining = layer.play(0, clip, { loop: name === "idle", ...options });
      return true;
    },
    /** 按秒更新剩余时长，临时动作到期时切回待机。 */
    update(dt) {
      remaining -= dt;
      if (remaining <= 0) controller.playMotion?.("idle");
      layer.update(dt);
    },
  };
  if (!controller.playMotion?.("idle")) throw new Error("场景缺少待机动作");
  return controller;
}
