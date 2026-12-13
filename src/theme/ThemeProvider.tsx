import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { defaultTheme, isTheme, type ThemeId } from "./theme";

const storageKey = "waifu-screen.theme.v1";

type ThemeContextValue = {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setCurrentTheme] = useState<ThemeId>(() => {
    try {
      const value = localStorage.getItem(storageKey);
      return isTheme(value) ? value : defaultTheme;
    } catch (error) {
      console.log("[ThemeProvider] 读取主题偏好失败", error);
      return defaultTheme;
    }
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function setTheme(next: ThemeId) {
    setCurrentTheme(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch (error) {
      console.log("[ThemeProvider] 保存主题偏好失败", error);
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
