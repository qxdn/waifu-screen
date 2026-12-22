import type { CharacterConfig } from "../../../types";
import { studentModel } from "../shared";
import { events } from "./events";

/** 普拉娜的模型资源、半身取景和交互事件。 */
export const plana: CharacterConfig<"halo"> = {
  id: "plana",
  name: "普拉娜",
  cover: "/images/startup/plana.png",
  model: {
    ...studentModel,
    base: "/models/plana/NP0035_spr",
    transform: { anchorX: 0.5, scale: 1.3, offsetY: -1178 },
    hitAreas: { halo_normal: "halo" },
  },
  events,
};
