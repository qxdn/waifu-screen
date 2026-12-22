import { create } from "zustand";
import { persist } from "zustand/middleware";
import * as client from "@/platform/client";
import { windowConfig, type WindowConfig } from "../../shared/displays";

interface FullscreenState {
  displayId: number | null;
  isFullScreen: boolean | undefined;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  setFullScreen: (enabled: boolean) => Promise<void>;
}

function savedWindow({
  displayId,
  isFullScreen,
}: FullscreenState): WindowConfig | null {
  return isFullScreen === undefined
    ? null
    : { displayId, fullscreen: isFullScreen };
}

/** 只持久化屏幕和全屏偏好，查询和切换结果以桌面窗口为准。 */
export const useFullscreen = create<FullscreenState>()(
  persist(
    (set, get) => {
      async function sync(request: () => Promise<WindowConfig>) {
        if (get().loading) return;
        set({ loading: true, error: "" });
        try {
          const { displayId, fullscreen } = await request();
          set({ displayId, isFullScreen: fullscreen, loading: false });
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "无法连接桌面",
          });
        }
      }

      return {
        displayId: null,
        isFullScreen: undefined,
        loading: false,
        error: "",
        refresh: () => sync(() => client.restoreWindow(savedWindow(get()))),
        setFullScreen: (enabled) => sync(() => client.setFullScreen(enabled)),
      };
    },
    {
      name: "waifu-screen.window",
      partialize: savedWindow,
      merge(saved, current) {
        const config = windowConfig.safeParse(saved).data;
        if (!config) return current;
        return {
          ...current,
          displayId: config.displayId,
          isFullScreen: config.fullscreen,
        };
      },
    },
  ),
);

/** 先监听跨屏通知，再恢复窗口，返回取消监听的函数。 */
export function initFullscreen() {
  const stopListening = client.onDisplayChanged((displayId) =>
    useFullscreen.setState({ displayId }),
  );
  void useFullscreen.getState().refresh();
  return stopListening;
}
