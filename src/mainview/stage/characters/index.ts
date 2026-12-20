import type { CharacterConfig } from "../types";
import { arona } from "./student/arona";
import { plana } from "./student/plana";

export { arona, plana };

/** 角色注册表，排列顺序与设置面板中的显示顺序一致。 */
export const characters: CharacterConfig<string>[] = [plana, arona];
