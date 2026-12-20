import { useEffect, useRef, type ReactNode } from "react";
import { Stage } from "@/stage/Stage";
import { SystemOverview, NetworkSpeed, DiskUsage } from "./Metrics";
import { preview } from "./preview";
import "./desktop.css";

/** 在侧栏处理长按和右键手势，避免与舞台触摸冲突。 */
function Rail({
  children,
  openSettings,
}: {
  children: ReactNode;
  openSettings: () => void;
}) {
  const press = useRef<{ x: number; y: number; timer: number }>();

  /** 滑动、松开或卸载时取消尚未触发的长按。 */
  function cancel() {
    window.clearTimeout(press.current?.timer);
    press.current = undefined;
  }
  useEffect(() => cancel, []);
  return (
    <aside
      className="rail"
      onContextMenu={(event) => {
        event.preventDefault();
        openSettings();
      }}
      onPointerDown={(event) => {
        cancel();
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        press.current = {
          x: event.clientX,
          y: event.clientY,
          timer: window.setTimeout(openSettings, 600),
        };
      }}
      onPointerMove={(event) => {
        const start = press.current;
        if (
          start &&
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10
        )
          cancel();
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onPointerUp={cancel}
    >
      {children}
    </aside>
  );
}

/** 在两侧信息栏之间挂载角色舞台。长按或右键单击侧栏时调用 `openSettings`。 */
export function DesktopScreen({ openSettings }: { openSettings: () => void }) {
  return (
    <main className="desktop">
      <Rail openSettings={openSettings}>
        <SystemOverview {...preview.system} />
      </Rail>
      <Stage />
      <Rail openSettings={openSettings}>
        <NetworkSpeed {...preview.network} />
        <DiskUsage drives={preview.drives} />
      </Rail>
    </main>
  );
}
