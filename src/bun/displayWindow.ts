import { BrowserView, BrowserWindow, PATHS, Screen } from "electrobun/main";
import type { DesktopRPC, WindowConfig } from "../shared/displays";
import { fullscreenHandler } from "./fullscreenHandler";
import { startSystemMonitor } from "../widgets/system/backend";
import { createSpectrum } from "../widgets/spectrum/backend";
import { startTokenUsage } from "../widgets/token-usage/backend";
import { usageQuery, type UsageQuery } from "../widgets/token-usage/source";
import { resolveWindow, windowFrame, displayAtCenter } from "./utils/display";

/** 等 WebView 送来屏幕和全屏偏好后，再在目标屏幕显示窗口。 */
export function createDisplayWindow(url: string) {
  const primary = Screen.getPrimaryDisplay();
  let displayId = primary.id;
  let ready = false;

  function currentDisplay() {
    return (
      displayAtCenter(Screen.getAllDisplays(), win.getFrame()) ?? displayId
    );
  }

  function setFullScreen(enabled: boolean): WindowConfig {
    // 全屏前即时确认窗口中心，避免拖动后立即切换时记错屏幕。
    const fullscreen = win.isFullScreen();
    if (!fullscreen) displayId = currentDisplay();
    if (enabled !== fullscreen) win.setFullScreen(enabled);
    return { displayId, fullscreen: win.isFullScreen() };
  }

  function restoreWindow(saved: WindowConfig | null): WindowConfig {
    // 页面刷新和失败重试只同步实际状态，避免重置用户刚拖动的窗口。
    if (ready) return { displayId, fullscreen: win.isFullScreen() };
    const { display, fullscreen } = resolveWindow(
      Screen.getAllDisplays(),
      saved,
    );
    if (display && display.id !== primary.id) {
      const { x, y, width, height } = windowFrame(display.bounds);
      // 先让 Windows 应用目标屏幕的 DPI，再设置尺寸，避免窗口被二次缩放。
      win.setPosition(x, y);
      win.setFrame(x, y, width, height);
      displayId = display.id;
    }
    // 先定位普通窗口，以便系统退出全屏后恢复窗口尺寸。
    const result = setFullScreen(fullscreen);
    showWindow();
    return result;
  }

  let stopMonitor: (() => void) | undefined;
  function watchSystem(enabled: boolean) {
    if (enabled === true) {
      stopMonitor ??= startSystemMonitor((sample) =>
        rpc.send.systemSample(sample),
      );
    } else {
      stopMonitor?.();
      stopMonitor = undefined;
    }
  }

  let stopUsage: (() => void) | undefined;
  function watchTokenUsage(request: UsageQuery | null) {
    stopUsage?.();
    stopUsage = undefined;
    const query = usageQuery.safeParse(request).data;
    if (!query?.agents.length) return;
    stopUsage = startTokenUsage(PATHS.RESOURCES_FOLDER, query, (report) =>
      rpc.send.tokenUsage(report),
    );
  }

  const spectrum = createSpectrum(PATHS.VIEWS_FOLDER, (frame) =>
    rpc.send.spectrumFrame(frame),
  );

  function stopWidgets() {
    spectrum.watch(false);
    watchSystem(false);
    watchTokenUsage(null);
  }

  const rpc = BrowserView.defineRPC<DesktopRPC>({
    handlers: {
      requests: fullscreenHandler(restoreWindow, setFullScreen),
      messages: { watchSystem, watchTokenUsage, watchSpectrum: spectrum.watch },
    },
  });
  const win = new BrowserWindow({
    title: "Waifu Screen",
    url,
    rpc,
    hidden: true,
    frame: windowFrame(primary.bounds),
  });

  // 即使页面加载或 RPC 失败，仍允许用户看到并关闭窗口。
  const fallback = setTimeout(showWindow, 5000);
  function showWindow() {
    clearTimeout(fallback);
    ready = true;
    win.show();
    setTimeout(spectrum.warmup, 0);
  }

  win.on("move", () => {
    if (!ready || win.isMinimized() || win.isFullScreen()) return;
    const next = currentDisplay();
    if (next === displayId) return;
    // 只在跨屏时通知一次，避免等到窗口关闭才异步写入 WebView。
    displayId = next;
    rpc.send.displayChanged(displayId);
  });
  win.webview.on("did-navigate", stopWidgets);
  win.on("close", () => {
    clearTimeout(fallback);
    spectrum.dispose();
    stopWidgets();
  });
  return win;
}
