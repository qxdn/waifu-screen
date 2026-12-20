import { SceneRenderer } from "@esotericsoftware/spine-webgl";
import type { ModelRenderer } from "../../types";
import { createCharacter } from "./character";
import { createScene } from "./scene";
import { loadSkeleton, type Layer } from "./loader";
import type { SpineCharacter, SpineScene } from "./types";

/** Spine 场景与角色共用绘制环境，独立加载和释放骨骼。 */
export class SpineRenderer implements ModelRenderer<
  SpineScene,
  SpineCharacter<string>
> {
  private readonly renderer: SceneRenderer;
  private readonly view = { width: 0, height: 0, unitsPerPixel: 1 };

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl || gl.isContextLost()) throw new Error("无法初始化 WebGL");
    this.renderer = new SceneRenderer(canvas, gl);
  }

  /** 按场景配置的取景范围等比铺满画布。 */
  async loadScene(model: SpineScene, signal: AbortSignal) {
    const { renderer, view } = this;
    const { x, y, width, height } = model.camera;
    const { layer, controller } = await loadSkeleton(
      model,
      renderer.context,
      signal,
      (layer) => createScene(layer, model),
    );
    return {
      controller,
      update: controller.update,
      render: () => {
        const units = Math.min(width / view.width, height / view.height);
        this.draw(layer, x, y, units);
      },
      destroy: layer.dispose,
    };
  }

  /** 反向移动相机，让角色落在配置的锚点上。 */
  async loadCharacter(model: SpineCharacter<string>, signal: AbortSignal) {
    const { renderer, view } = this;
    const { anchorX, scale, offsetY } = model.transform;
    const { layer, controller } = await loadSkeleton(
      model,
      renderer.context,
      signal,
      (layer) => createCharacter(layer, model, view),
    );
    return {
      controller,
      update: controller.update,
      render: () => {
        const units = view.unitsPerPixel / scale;
        this.draw(
          layer,
          (0.5 - anchorX) * view.width * units,
          -offsetY / scale,
          units,
        );
      },
      destroy: layer.dispose,
    };
  }

  /** 保留角色的 1440 单位参考高度，绘图缓冲区最多使用两倍像素比。 */
  resize(width: number, height: number) {
    const { canvas, context } = this.renderer;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(width * ratio));
    const h = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    context.gl.viewport(0, 0, w, h);
    this.view.width = width;
    this.view.height = height;
    this.view.unitsPerPixel = 1440 / Math.max(1, height);
  }

  /** 同一画布每帧只清空一次。 */
  beginFrame() {
    const { gl } = this.renderer.context;
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  /** 在所有图层释放后销毁共享绘制资源。 */
  destroy() {
    this.renderer.dispose();
    this.renderer.context.dispose();
  }

  /** 依据相机中心和每个 CSS 像素对应的模型单位数绘制图层。 */
  private draw(layer: Layer, x: number, y: number, units: number) {
    const { renderer, view } = this;
    if (!view.width || !view.height) return;
    renderer.camera.position.set(x, y, 0);
    renderer.camera.setViewport(view.width * units, view.height * units);
    renderer.begin();
    renderer.drawSkeleton(layer.skeleton);
    renderer.end();
  }
}
