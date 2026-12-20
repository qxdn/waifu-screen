import {
  BoundingBoxAttachment,
  MeshAttachment,
  RegionAttachment,
  SkeletonBounds,
  type Skeleton,
  type Slot,
} from "@esotericsoftware/spine-webgl";
import type { SpineCharacter } from "./types";

/** 预先解析配置的插槽。检测时读取当前附件和世界坐标，跟随换装及动画。 */
export function createHitTest<Extra extends string>(
  skeleton: Skeleton,
  model: SpineCharacter<Extra>,
) {
  if (!model.hitAreas && !model.createHitTest) return;
  const areas = Object.entries(model.hitAreas ?? {}).flatMap(([name, area]) => {
    const slot = skeleton.findSlot(name);
    return slot ? [{ slot, area }] : [];
  });
  const bounds = new SkeletonBounds();
  const buffers: Float32Array[] = [];

  /** 碰撞框使用完整多边形，普通图片和网格使用可见附件的外轮廓。 */
  function contains(slot: Slot, x: number, y: number) {
    if (!slot.bone.active) return false;
    const attachment = slot.getAttachment();
    let vertices: Float32Array;
    if (attachment instanceof RegionAttachment) {
      if (!slot.color.a || !attachment.color.a) return false;
      vertices = buffers[8] ??= new Float32Array(8);
      attachment.computeWorldVertices(slot, vertices, 0, 2);
    } else if (
      attachment instanceof MeshAttachment ||
      attachment instanceof BoundingBoxAttachment
    ) {
      const mesh = attachment instanceof MeshAttachment;
      if (mesh && (!slot.color.a || !attachment.color.a)) return false;
      const size = mesh
        ? attachment.hullLength
        : attachment.worldVerticesLength;
      if (!size) return false;
      vertices = buffers[size] ??= new Float32Array(size);
      attachment.computeWorldVertices(slot, 0, size, vertices, 0, 2);
    } else return false;
    return bounds.containsPointPolygon(vertices, x, y);
  }

  const fallback = model.createHitTest?.(skeleton, contains);
  if (!areas.length) return fallback;
  return (x: number, y: number) => {
    for (const { slot, area } of areas) {
      if (contains(slot, x, y)) return area;
    }
    return fallback?.(x, y) ?? null;
  };
}
