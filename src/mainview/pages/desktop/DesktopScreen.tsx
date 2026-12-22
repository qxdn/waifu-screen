import { useEffect, useRef } from "react";
import { Stage } from "@/stage/Stage";
import { WidgetSlot } from "./WidgetSlot";
import type { WidgetLayout } from "./layout";
import "./desktop.css";

interface DesktopProps {
  layout: WidgetLayout;
  openSettings: () => void;
}

/** 侧栏处理长按和右键，保留子组件按钮的独立点击行为。 */
function Rail({
  side,
  layout,
  openSettings,
}: DesktopProps & { side: "left" | "right" }) {
  const press = useRef<{ x: number; y: number; timer: number }>();
  function cancel() {
    window.clearTimeout(press.current?.timer);
    press.current = undefined;
  }
  useEffect(() => cancel, []);
  return (
    <aside
      className="grid min-h-0 min-w-0 touch-pan-y grid-rows-3 gap-(--gap) [-webkit-touch-callout:none]"
      onContextMenu={(event) => {
        event.preventDefault();
        openSettings();
      }}
      onPointerDownCapture={(event) => {
        cancel();
        if (!event.isPrimary || event.button !== 0) return;
        if (
          event.target instanceof Element &&
          event.target.closest("button, input, a, select, textarea")
        )
          return;
        // 先由侧栏捕获，支持滑动的卡片可在冒泡阶段接管指针。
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
      {layout[side].map((widgetId, index) =>
        widgetId === null ? (
          <div key={index} aria-hidden="true" />
        ) : (
          <WidgetSlot key={widgetId} widgetId={widgetId} />
        ),
      )}
    </aside>
  );
}

/** 布局变化只更新两栏，中央角色保持挂载。 */
export function DesktopScreen(props: DesktopProps) {
  return (
    <main className="desktop grid h-dvh grid-cols-[1fr_2fr_1fr] grid-rows-1 gap-(--gap) overflow-hidden px-(--gap) py-[2dvh] tabular-nums select-none">
      <Rail side="left" {...props} />
      <Stage />
      <Rail side="right" {...props} />
    </main>
  );
}
