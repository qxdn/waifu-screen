import {
  renderers,
  type CharacterModel,
  type RendererType,
  type SceneModel,
} from "./renderers";
import type {
  CharacterController,
  LayerTarget,
  ModelRenderer,
  RenderLayer,
  SceneController,
  StageRenderer,
} from "./types";

/** 同一类型在舞台上只持有一个画布和渲染器实例。 */
interface Surface {
  canvas: HTMLCanvasElement;
  renderer: ModelRenderer;
}

/** 模型和渲染器均未改变时，可直接复用已加载的图层。 */
interface LoadedLayer<Model, Controller> {
  model: Model;
  renderer: ModelRenderer;
  layer: RenderLayer<Controller>;
}

/** 一次切换涉及的全部资源，两层就绪后一起生效。 */
interface Layers {
  scene?: LoadedLayer<SceneModel, SceneController>;
  character?: LoadedLayer<CharacterModel, CharacterController<string>>;
  surfaces: Map<RendererType, Surface>;
}

/** 切换、回滚和卸载共用清理顺序，先释放图层，再释放未复用的渲染器。 */
function releaseUnused(from: Layers, keep: Layers) {
  if (from.scene !== keep.scene) from.scene?.layer.destroy();
  if (from.character !== keep.character) from.character?.layer.destroy();
  for (const [type, surface] of from.surfaces) {
    if (surface !== keep.surfaces.get(type)) surface.renderer.destroy();
  }
}

/** 组合两层渲染。切换时保留未变化的图层，失败或取消时只清理新建的资源。 */
export function createStageRenderer(): StageRenderer {
  let current: Layers = { surfaces: new Map() };

  return {
    get scene() {
      if (!current.scene) throw new Error("场景尚未加载");
      return current.scene.layer.controller;
    },
    get character() {
      if (!current.character) throw new Error("角色尚未加载");
      return current.character.layer.controller;
    },
    async load(background, actor, signal) {
      signal.throwIfAborted();
      // 记录本次加载开始前的实例，取消时只释放这次新建的渲染器。
      const previous = current;
      const next: Layers = { ...previous, surfaces: new Map() };

      /** 优先复用本次已选的渲染器，原有实例仅在画布不变时复用。 */
      function select({
        model,
        canvas,
      }: LayerTarget<SceneModel | CharacterModel>): ModelRenderer {
        const { type } = model;
        const shared = next.surfaces.get(type);
        if (shared) {
          if (shared.canvas !== canvas)
            throw new Error("相同渲染类型应共用画布");
          return shared.renderer;
        }
        const existing = previous.surfaces.get(type);
        const surface =
          existing?.canvas === canvas
            ? existing
            : { canvas, renderer: new renderers[type](canvas) };
        next.surfaces.set(type, surface);
        return surface.renderer;
      }

      try {
        const { scene, character } = previous;
        const bg = select(background);
        const fg = select(actor);
        if (!bg.loadScene) throw new Error("所选渲染器不支持场景");
        if (!fg.loadCharacter) throw new Error("所选渲染器不支持角色");

        if (scene?.model !== background.model || scene.renderer !== bg) {
          next.scene = {
            model: background.model,
            renderer: bg,
            layer: await bg.loadScene(background.model, signal),
          };
          signal.throwIfAborted();
        }
        if (character?.model !== actor.model || character.renderer !== fg) {
          next.character = {
            model: actor.model,
            renderer: fg,
            layer: await fg.loadCharacter(actor.model, signal),
          };
          signal.throwIfAborted();
        }
      } catch (error) {
        releaseUnused(next, previous);
        throw error;
      }

      releaseUnused(previous, next);
      current = next;
    },
    resize(width, height) {
      for (const { renderer } of current.surfaces.values())
        renderer.resize(width, height);
    },
    update(dt) {
      current.scene?.layer.update(dt);
      current.character?.layer.update(dt);
    },
    render() {
      for (const { renderer } of current.surfaces.values())
        renderer.beginFrame();
      current.scene?.layer.render();
      current.character?.layer.render();
    },
    destroy() {
      const empty: Layers = { surfaces: new Map() };
      releaseUnused(current, empty);
      current = empty;
    },
  };
}

/**
 * 按画布尺寸绘制首帧，随后以 30 FPS 为目标更新舞台，页面隐藏时暂停。
 * 返回的函数停止帧循环并移除监听，渲染器可继续复用。
 */
export function runStage(canvas: HTMLCanvasElement, stage: StageRenderer) {
  let frame = 0,
    previous = 0,
    lastTick = 0;
  const interval = 1000 / 30;

  /** 按目标帧率推进动画，单帧最多推进 0.1 秒，避免卡顿后动作跳变。 */
  function draw(time: number) {
    frame = requestAnimationFrame(draw);
    if (time - lastTick < interval - 0.5) return;
    const dt = previous ? Math.min(0.1, (time - previous) / 1000) : 0;
    previous = time;
    lastTick +=
      Math.max(1, Math.floor((time - lastTick + 0.5) / interval)) * interval;
    stage.update(dt);
    stage.render();
  }

  /** 按画布的实际显示尺寸调整视口，立即重绘当前姿势。 */
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    stage.resize(width, height);
    stage.render();
  }

  /** 页面可见性改变时重置计时，跳过后台停留的时间。 */
  function visibility() {
    cancelAnimationFrame(frame);
    previous = lastTick = 0;
    if (!document.hidden) frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(resize);
  // 先应用初始骨骼姿势，再绘制首帧。
  stage.update(0);
  resize();
  observer.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  visibility();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", visibility);
  };
}
