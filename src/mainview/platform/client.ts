import { Electroview } from "electrobun/view";
import { systemSample, type SystemSample } from "../../widgets/system/source";
import type { SpectrumFrame } from "../../widgets/spectrum/source";
import {
  usageResult,
  type UsageResult,
  type Agent,
} from "../../widgets/token-usage/source";
import {
  windowResponse,
  type DesktopRPC,
  type WindowConfig,
} from "../../shared/displays";

const rpc = Electroview.defineRPC<DesktopRPC>({
  maxRequestTime: 5000,
  handlers: { requests: {} },
});
new Electroview({ rpc });

/** 启动时交给桌面端定位窗口，页面重载时同步已有窗口。 */
export async function restoreWindow(saved: WindowConfig | null) {
  return unwrap(await rpc.request.restoreWindow(saved));
}

/** 全屏切换结果包含当前屏幕 ID。 */
export async function setFullScreen(enabled: boolean) {
  return unwrap(await rpc.request.setFullScreen({ enabled }));
}

/** 在窗口中心越过屏幕边界时更新偏好。 */
export function onDisplayChanged(listener: (id: number) => void) {
  function receive(id: number) {
    if (Number.isSafeInteger(id)) listener(id);
  }
  rpc.addMessageListener("displayChanged", receive);
  return () => rpc.removeMessageListener("displayChanged", receive);
}

const systemListeners = new Set<(sample: SystemSample) => void>();
rpc.addMessageListener("systemSample", (payload) => {
  const sample = systemSample.safeParse(payload);
  if (sample.success) systemListeners.forEach((listen) => listen(sample.data));
});

/** 首个监听启动桌面采样，最后一个监听卸载后停止。 */
export function onSystemSample(listen: (sample: SystemSample) => void) {
  systemListeners.add(listen);
  if (systemListeners.size === 1) rpc.send.watchSystem(true);
  return () => {
    if (systemListeners.delete(listen) && !systemListeners.size)
      rpc.send.watchSystem(false);
  };
}

/** 桌面上只有一张用量卡片。布局、来源和周期切换共用这份日报。 */
export function onTokenUsage(
  agents: Agent[],
  listen: (report: UsageResult | null) => void,
) {
  // 命令本身最多执行 30 秒。主进程未回消息时也让卡片提供重试入口。
  const timeout = window.setTimeout(() => listen(null), 35_000);
  function receive(payload: unknown) {
    window.clearTimeout(timeout);
    listen(usageResult.safeParse(payload).data ?? null);
  }
  rpc.addMessageListener("tokenUsage", receive);
  // 桌面按本地自然日显示，主进程的默认时区可能为 UTC。
  rpc.send.watchTokenUsage({
    agents,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  return () => {
    window.clearTimeout(timeout);
    rpc.removeMessageListener("tokenUsage", receive);
    rpc.send.watchTokenUsage(null);
  };
}

/** 频谱卡片挂载时开始采集，卸载时停止。 */
export function onSpectrumFrame(listen: (frame: SpectrumFrame) => void) {
  rpc.addMessageListener("spectrumFrame", listen);
  rpc.send.watchSpectrum(true);
  return () => {
    rpc.removeMessageListener("spectrumFrame", listen);
    rpc.send.watchSpectrum(false);
  };
}

function unwrap(response: unknown) {
  const result = windowResponse.parse(response);
  if (!result.success)
    throw new Error(result.errorMessage + " · " + result.traceId);
  return result.data;
}
