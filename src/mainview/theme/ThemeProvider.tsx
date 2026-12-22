import { useLayoutEffect, type ReactNode } from "react";
import { useTheme } from "@/stores/useTheme";

/** 在浏览器绘制前同步根节点主题，让页面和弹窗共用同一套 CSS 变量。 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return children;
}
