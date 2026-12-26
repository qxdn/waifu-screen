import cover from "/images/startup/plana.png?url";
import type { CharacterConfig } from "../../../types";
import { studentModel } from "../shared";
import { events } from "./events";
import { expressions } from "./expressions";

/** 普拉娜的模型资源、半身取景和交互事件。 */
export const plana: CharacterConfig<"halo"> = {
  id: "plana",
  name: "普拉娜",
  cover,
  model: {
    ...studentModel,
    base: "/models/plana/NP0035_spr",
    transform: { anchorX: 0.5, scale: 1.3, offsetY: -1178 },
    expressions,
    hitAreas: {
      halo_normal: "halo",
      halo_depressed_00: "halo",
      halo_angry: "halo",
      halo_suprise: "halo",
      halo_happy: "halo",
      halo_love: "halo",
      T_R_Ribbon_Original: "head",
      T_L_Ribbon_Original: "head",
      T_F_Ribbon: "head",
    },
  },
  events,
};
