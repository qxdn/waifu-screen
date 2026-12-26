import { AudioLines } from "lucide-react";
import { defineWidget } from "../core/defineWidget";
import type { FieldValues, SettingsFields } from "../core/types";
import Spectrum from "./Spectrum";

const settings = {
  style: {
    type: "radio",
    label: "显示样式",
    default: "classic",
    options: [
      { value: "classic", label: "经典" },
      { value: "mirror", label: "对称" },
    ],
  },
} as const satisfies SettingsFields;

export type SpectrumSettings = FieldValues<typeof settings>;

defineWidget({
  id: "spectrum",
  name: "动态频谱",
  description: "跟随系统播放的声音变化",
  icon: AudioLines,
  settings,
  Component: Spectrum,
});
