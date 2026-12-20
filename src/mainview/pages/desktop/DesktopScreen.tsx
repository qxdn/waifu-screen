import { useEffect, useRef, type ReactNode } from "react";
import { CharacterStage } from "@/character/CharacterStage";
import { SystemOverview, NetworkSpeed, DiskUsage } from "./Metrics";
import { preview } from "./preview";
import "./desktop.css";

function Rail({
  children,
  openSettings,
}: {
  children: ReactNode;
  openSettings: () => void;
}) {
  const press = useRef<{ x: number; y: number; timer: number }>();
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

export function DesktopScreen({ openSettings }: { openSettings: () => void }) {
  return (
    <main className="desktop">
      <Rail openSettings={openSettings}>
        <SystemOverview {...preview.system} />
      </Rail>
      <CharacterStage />
      <Rail openSettings={openSettings}>
        <NetworkSpeed {...preview.network} />
        <DiskUsage drives={preview.drives} />
      </Rail>
    </main>
  );
}
