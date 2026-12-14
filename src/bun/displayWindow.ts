import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BrowserView, BrowserWindow, Screen, Utils } from "electrobun/main";
import {
  windowConfig,
  type DesktopRPC,
  type WindowConfig,
} from "../shared/displays";
import { fullscreenHandler } from "./fullscreenHandler";
import { resolveWindow, windowFrame, displayAtCenter } from "./utils/display";

function readConfig(path: string): WindowConfig {
  try {
    if (existsSync(path))
      return windowConfig.parse(JSON.parse(readFileSync(path, "utf8")));
  } catch (error) {
    console.warn("无法读取窗口偏好", error);
  }
  return { displayId: null, fullscreen: false };
}

export function createDisplayWindow(url: string) {
  const path = join(Utils.paths.userData, "window.json");
  const initial = resolveWindow(Screen.getAllDisplays(), readConfig(path));
  const display = initial.display ?? Screen.getPrimaryDisplay();
  let current: WindowConfig = {
    displayId: display.id,
    fullscreen: initial.fullscreen,
  };

  function remember(next: WindowConfig) {
    if (
      next.displayId === current.displayId &&
      next.fullscreen === current.fullscreen
    )
      return;
    try {
      mkdirSync(Utils.paths.userData, { recursive: true });
      writeFileSync(path, JSON.stringify(next));
      current = next;
    } catch (error) {
      console.warn("无法保存窗口偏好", error);
    }
  }

  function currentDisplay() {
    return (
      displayAtCenter(Screen.getAllDisplays(), win.getFrame()) ??
      current.displayId
    );
  }

  function isFullScreen(): boolean {
    return win.isFullScreen();
  }

  function setFullScreen(enabled: boolean): boolean {
    if (enabled === isFullScreen()) return enabled;
    // 拖动后立即全屏时，不能依赖尚未触发的防抖回调。
    clearTimeout(moveTimer);
    const displayId = currentDisplay();
    win.setFullScreen(enabled);
    const fullscreen = isFullScreen();
    remember({ displayId, fullscreen });
    return fullscreen;
  }

  const rpc = BrowserView.defineRPC<DesktopRPC>({
    handlers: { requests: fullscreenHandler(isFullScreen, setFullScreen) },
  });
  // 始终先创建普通窗口，让系统在退出全屏时恢复原来的窗口尺寸。
  const win = new BrowserWindow({
    title: "Waifu Screen",
    url,
    rpc,
    frame: windowFrame(display.bounds),
  });
  if (current.fullscreen) win.setFullScreen(true);

  let moveTimer: ReturnType<typeof setTimeout>;
  function flush() {
    clearTimeout(moveTimer);
    remember({ displayId: currentDisplay(), fullscreen: isFullScreen() });
  }

  win.on("move", () => {
    if (isFullScreen()) return;
    clearTimeout(moveTimer);
    moveTimer = setTimeout(flush, 300);
  });
  win.on("will-close", flush);
  win.on("close", () => clearTimeout(moveTimer));
  return win;
}
