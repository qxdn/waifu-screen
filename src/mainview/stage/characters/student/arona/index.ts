import cover from "/images/startup/arona.png?url";
import type { CharacterConfig } from "../../../types";
import { studentModel } from "../shared";
import { events } from "./events";
import { expressions } from "./expressions";

/** 阿罗娜的模型资源、半身取景和交互事件。 */
export const arona: CharacterConfig<"halo"> = {
  id: "arona",
  name: "阿罗娜",
  cover,
  model: {
    ...studentModel,
    base: "/models/arona/arona_spr",
    transform: { anchorX: 0.5, scale: 1.3, offsetY: -1140 },
    expressions,
    hitAreas: {
      halo_normal_00: "halo",
      T_Ribborn_Original: "head",
      Weapon_01: "body",
    },
  },
  events,
};
