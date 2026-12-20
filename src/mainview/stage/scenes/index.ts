import type { SceneConfig } from "../types";
import { classroomDay, classroomNight } from "./classroom";

/** 舞台和设置面板共用的场景注册表。 */
export const scenes: SceneConfig[] = [classroomDay, classroomNight];
