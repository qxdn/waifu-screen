import {
  AnimationState,
  AnimationStateData,
  AtlasAttachmentLoader,
  GLTexture,
  Skeleton,
  SkeletonBinary,
  TextureAtlas,
  Physics,
  type ManagedWebGLRenderingContext,
} from "@esotericsoftware/spine-webgl";
import type { MotionOptions } from "../../types";
import type { SpineModel } from "./types";

/** 请求可取消的模型资源，HTTP 错误中保留文件名和状态码。 */
async function resource(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok)
    throw new Error(`加载失败：${url.split("/").pop()} (${response.status})`);
  return response;
}

/**
 * 加载骨骼并同步初始化控制器。资源上传或控制器创建失败时统一释放纹理。
 * 成功后由调用方在移除图层时调用 `layer.dispose()`。
 */
export async function loadSkeleton<Controller>(
  model: SpineModel,
  context: ManagedWebGLRenderingContext,
  signal: AbortSignal,
  createController: (layer: Layer) => Controller,
) {
  const [text, bytes] = await Promise.all([
    resource(model.base + ".atlas", signal).then((r) => r.text()),
    resource(model.base + ".skel", signal).then((r) => r.arrayBuffer()),
  ]);
  const atlas = new TextureAtlas(text);
  // 图集中的贴图路径相对于图集文件所在目录。
  const directory = model.base.slice(0, model.base.lastIndexOf("/") + 1);
  // 先解码全部图集页。任何一页失败或取消时，不能再异步写入已释放的纹理。
  const images = await Promise.all(
    atlas.pages.map(async (page) => {
      const response = await resource(directory + page.name, signal);
      const url = URL.createObjectURL(await response.blob());
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        return image;
      } finally {
        // 解码完成或失败后都释放临时地址。
        URL.revokeObjectURL(url);
      }
    }),
  );
  signal.throwIfAborted();
  try {
    atlas.pages.forEach((page, i) =>
      page.setTexture(new GLTexture(context, images[i])),
    );
    const layer = createLayer(atlas, new Uint8Array(bytes));
    return { layer, controller: createController(layer) };
  } catch (error) {
    // 加载中途失败时回收已创建的纹理。
    atlas.dispose();
    throw error;
  }
}

/** 从已加载的图集和二进制骨骼数据创建独立的动画状态。图层接管图集，销毁时一并释放。 */
export function createLayer(atlas: TextureAtlas, bytes: Uint8Array) {
  const binary = new SkeletonBinary(new AtlasAttachmentLoader(atlas));
  const data = binary.readSkeletonData(bytes);
  const skeleton = new Skeleton(data);
  const state = new AnimationState(new AnimationStateData(data));
  return {
    skeleton,
    state,
    /** 返回实际播放秒数。未指定时长的循环动画持续到被替换。 */
    play(track: number, name: string, options: MotionOptions = {}) {
      const entry = state.setAnimation(track, name, options.loop ?? false);
      entry.timeScale = options.speed ?? 1;
      entry.alpha = Math.max(0, Math.min(1, options.weight ?? 1));
      if (options.fadeDuration !== undefined)
        entry.mixDuration = options.fadeDuration;
      return (
        options.duration ??
        (entry.loop ? Infinity : entry.animationEnd / entry.timeScale)
      );
    },
    /** 按秒推进动画并计算本帧的骨骼世界坐标。 */
    update(dt: number) {
      state.update(dt);
      state.apply(skeleton);
      skeleton.update(dt);
      skeleton.updateWorldTransform(Physics.update);
    },
    /** 释放图集及其全部纹理。 */
    dispose: () => atlas.dispose(),
  };
}
/** 持有骨骼、动画状态和图集的独立图层。 */
export type Layer = ReturnType<typeof createLayer>;
