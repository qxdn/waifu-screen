import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { defaultTheme, isTheme, type ThemeId } from "../theme/theme.ts";

const themePreference = z.object({ theme: z.custom<ThemeId>(isTheme) });

interface ThemeState {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

/** 切换主题即时生效，非法或缺失的主题回退到默认值。 */
export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({ theme: defaultTheme, setTheme: (theme) => set({ theme }) }),
    {
      name: "waifu-screen.theme",
      partialize: ({ theme }) => ({ theme }),
      merge: (saved, current) => ({
        ...current,
        ...themePreference.safeParse(saved).data,
      }),
    },
  ),
);
