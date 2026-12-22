import { Clock3 } from "lucide-react";
import Clock from "./Clock";
import { defineWidget } from "../core/defineWidget";
import type { FieldValues, SettingsFields } from "../core/types";

const settings = {
  format: {
    type: "radio",
    label: "时间格式",
    default: "24h",
    options: [
      { value: "24h", label: "24 小时制" },
      { value: "12h", label: "12 小时制" },
    ],
  },
} as const satisfies SettingsFields;

export type ClockSettings = FieldValues<typeof settings>;

defineWidget({
  id: "clock",
  name: "时钟",
  description: "显示本机时间、日期和星期",
  icon: Clock3,
  Component: Clock,
  settings,
});
