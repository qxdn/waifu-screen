import type { SceneConfig } from "../types";

/** 日夜教室只允许普拉娜和阿罗娜的 Spine 模型。 */
const supportsCharacter: SceneConfig["supportsCharacter"] = ({ id, model }) =>
  model.type === "spine" && (id === "plana" || id === "arona");

/** 日夜教室共用相机取景和背景待机动作。 */
const classroom = {
  type: "spine",
  camera: { x: 0, y: 962, width: 3100, height: 1440 },
  motions: { idle: "Idle_background_00" },
} as const;

/** 日间教室，包含阿罗娜的场景专属待机动作。 */
export const classroomDay: SceneConfig = {
  supportsCharacter,
  id: "classroom-day",
  name: "日间教室",
  cover: "/scenes/classroom/day/cover.webp",
  model: {
    ...classroom,
    base: "/scenes/classroom/day/arona_workpage_daytime",
  },
  characterIdle: { arona: ["Idle_00", "Idle_01", "Idle_02"] },
};

/** 夜间教室，包含普拉娜的场景专属待机动作。 */
export const classroomNight: SceneConfig = {
  supportsCharacter,
  id: "classroom-night",
  name: "夜间教室",
  cover: "/scenes/classroom/night/cover.webp",
  model: {
    ...classroom,
    base: "/scenes/classroom/night/arona_workpage_nighttime",
  },
  characterIdle: { plana: ["Idle_00", "Idle_01", "Idle_02", "Idle_03"] },
};
