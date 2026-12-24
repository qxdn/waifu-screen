import { freemem, totalmem } from "node:os";
import {
  cpuCurrentLoad,
  networkInterfaceDefault,
  networkStats,
  powerShellRelease,
} from "systeminformation";
import type { SystemSample } from "./source";

/** 每秒并行读取 CPU 和网速，同一轮数据就绪后一起推送。 */
export function startSystemMonitor(publish: (sample: SystemSample) => void) {
  let adapter = "";
  let checkRouteAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  async function readNetwork() {
    try {
      const previous = adapter;
      if (!adapter || Date.now() >= checkRouteAt) {
        adapter = await networkInterfaceDefault();
        checkRouteAt = Date.now() + 15_000;
      }
      if (!adapter || stopped) return;
      const [net] = await networkStats(adapter);
      if (!net || net.operstate === "down") {
        adapter = "";
      } else if (previous === adapter && net.ms > 0 && net.ms < 3000) {
        return net;
      }
    } catch {
      adapter = "";
    }
  }

  async function tick() {
    const time = Date.now();
    const [load, net] = await Promise.all([
      cpuCurrentLoad().catch(() => null),
      readNetwork(),
    ]);
    if (stopped) return;

    // 两轮开始时间尽量相隔一秒，查询超时则在完成后立即开始下一轮。
    timer = setTimeout(tick, Math.max(0, time + 1000 - Date.now()));
    const total = totalmem();
    publish({
      time,
      cpu:
        load && load.currentLoad >= 0 && load.currentLoad <= 100
          ? Math.round(load.currentLoad)
          : null,
      ram: total ? Math.round(100 * (1 - freemem() / total)) : null,
      download: net?.rx_sec ?? null,
      upload: net?.tx_sec ?? null,
    });
  }

  void tick();
  return () => {
    stopped = true;
    clearTimeout(timer);
    if (process.platform === "win32") void powerShellRelease().catch(() => {});
  };
}
