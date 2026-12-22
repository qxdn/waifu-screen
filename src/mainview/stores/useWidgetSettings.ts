import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { widgets } from "../../widgets";

type WidgetSettingsMap = Readonly<Record<string, unknown>>;

interface WidgetSettingsState {
  settings: WidgetSettingsMap;
  apply: (settings: WidgetSettingsMap) => void;
}

const widgetPreferences = z.object({
  settings: z.record(z.string(), z.unknown()),
});

/** 只保存已应用的配置。单个组件设置失效时，由它自己的 schema 补回默认值。 */
export const useWidgetSettings = create<WidgetSettingsState>()(
  persist((set) => ({ settings: {}, apply: (settings) => set({ settings }) }), {
    name: "waifu-screen.widgets",
    partialize: ({ settings }) => ({ settings }),
    merge(saved, current) {
      const data = widgetPreferences.safeParse(saved).data;
      if (!data) return current;
      const { settings } = data;
      for (const [id, widget] of widgets) {
        if (
          Object.hasOwn(settings, id) &&
          !widget.isValidSettings(settings[id])
        )
          delete settings[id];
      }
      return { ...current, settings };
    },
  }),
);
