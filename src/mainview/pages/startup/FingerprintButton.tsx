import { useRef, type PointerEvent } from "react";

// 用按钮实际绘制的圆做命中测试，裁切、窗口缩放和 DPI 都由浏览器处理。
function inside({
  currentTarget,
  clientX,
  clientY,
}: PointerEvent<HTMLButtonElement>) {
  const { left, top, width } = currentTarget.getBoundingClientRect();
  const radius = width / 2;
  return Math.hypot(clientX - left - radius, clientY - top - radius) <= radius;
}

export function FingerprintButton({ onConfirm }: { onConfirm: () => void }) {
  const active = useRef<number>();
  function cancel() {
    active.current = undefined;
  }

  return (
    <div
      className="absolute inset-0"
      onPointerDownCapture={(event) => {
        if (!event.isPrimary) cancel();
      }}
    >
      <button
        autoFocus
        aria-label="触碰指尖进入桌面"
        className="fingerprint-button absolute aspect-square w-[10%] min-w-12 -translate-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || !inside(event))
            return cancel();
          active.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (active.current === event.pointerId && !inside(event)) cancel();
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onPointerUp={(event) => {
          if (active.current === event.pointerId && inside(event)) onConfirm();
          cancel();
        }}
        onClick={(event) => {
          if (event.detail === 0) onConfirm();
        }}
      />
    </div>
  );
}
