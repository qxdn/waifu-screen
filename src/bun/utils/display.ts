import type { Display as Monitor } from "electrobun/main";
import type { WindowConfig } from "../../shared/displays.ts";

type Bounds = Monitor["bounds"];

/** 首次启动或目标屏幕不可用时，保留主屏普通窗口。 */
export function resolveWindow(displays: Monitor[], saved: WindowConfig | null) {
  const display = displays.find((d) => d.id === saved?.displayId);
  return { display, fullscreen: Boolean(display && saved?.fullscreen) };
}

/**
 * 窗口跨屏时，以窗口中心点所在的显示器为准，返回其 ID。
 * 中心点不在任何显示器内时返回 undefined。
 */
export function displayAtCenter(displays: Monitor[], frame: Bounds) {
  const x = frame.x + frame.width / 2,
    y = frame.y + frame.height / 2;
  return displays.find(
    ({ bounds: b }) =>
      x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height,
  )?.id;
}

/**
 * 计算普通窗口在目标屏幕上的居中位置和尺寸。
 * 宽度取屏幕宽度的 84%，上限为 1200。高度按 8:3 宽高比计算，最多占屏幕高度的 84%。
 */
export function windowFrame(area: Bounds) {
  const width = Math.min(1200, Math.floor(area.width * 0.84));
  const height = Math.min(
    Math.round((width * 3) / 8),
    Math.floor(area.height * 0.84),
  );
  return {
    x: area.x + Math.floor((area.width - width) / 2),
    y: area.y + Math.floor((area.height - height) / 2),
    width,
    height,
  };
}
