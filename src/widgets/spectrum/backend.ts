import { join } from "node:path";
import { bandCount, type SpectrumFrame, type SpectrumMessage } from "./source";

/** 窗口显示后预热一次，等页面明确订阅后才打开回环。 */
export function createSpectrum(
  views: string,
  publish: (frame: SpectrumFrame) => void,
) {
  let worker: Worker | undefined;
  let ready = false;
  let watching = false;
  let disposed = false;
  let failed = process.platform !== "win32";
  let timeout: ReturnType<typeof setTimeout> | undefined;

  function terminate() {
    clearTimeout(timeout);
    worker?.terminate();
    worker = undefined;
    ready = false;
    failed = true;
    if (watching) publish("unavailable");
  }

  function warmup() {
    if (worker || disposed || failed) return;
    try {
      worker = new Worker(join(views, "spectrum", "index.js"), {
        type: "module",
      });
      worker.onerror = terminate;
      worker.onmessage = ({ data }: MessageEvent<SpectrumMessage>) => {
        if (data === "closed") return terminate();
        if (data === "ready") {
          ready = true;
          if (disposed) worker?.postMessage("dispose");
          else if (watching) worker?.postMessage("start");
        } else if (
          watching &&
          (typeof data === "string" || data.length === bandCount)
        ) {
          publish(data);
        }
      };
    } catch {
      terminate();
    }
  }

  function watch(active: boolean) {
    if (disposed) return;
    watching = active === true;
    if (ready) worker?.postMessage(watching ? "start" : "stop");
    else if (watching && failed) publish("unavailable");
  }

  function dispose() {
    disposed = true;
    watching = false;
    if (!worker) return;
    if (ready) worker.postMessage("dispose");
    // 正常等原生流关闭后退出，加载失败时也不能让 Worker 拖住进程。
    timeout = setTimeout(terminate, 5000);
  }

  return { warmup, watch, dispose };
}
