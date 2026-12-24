import { useLayoutEffect, useRef } from "react";

type Frame = { start: number; end: number; max: number; value: number | null };

// 图表上下各留 3px，圆点与曲线使用同一条纵轴。
function tipPosition(value: number, max: number) {
  return `calc(3px + (100% - 6px) * ${value / max})`;
}

/** 只在新样本到达时更新图表，帧间移动交给浏览器，不逐帧重绘 Recharts。 */
export function useTrendMotion({ start, end, max, value }: Frame) {
  const viewport = useRef<HTMLDivElement>(null);
  const plot = useRef<SVGSVGElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const previous = useRef<Frame | null>(null);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = { start, end, max, value };
    if (!from || !plot.current || !viewport.current) return;
    const elapsed = end - from.end;
    const oldSpan = from.end - from.start;
    const span = end - start;
    if (
      oldSpan <= 0 ||
      span <= 0 ||
      elapsed <= 0 ||
      elapsed > 1800 ||
      start >= from.end ||
      document.hidden ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // 对时间范围做插值。启动时横轴还在伸展，直接插值缩放倍数会让圆点偏离曲线。
    // 窗口长度稳定后只需首尾两帧，匀速左移一格。
    const steps = Math.abs(span - oldSpan) < oldSpan * 0.01 ? 1 : 10;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const width = oldSpan + (span - oldSpan) * t;
      const shift = (100 * (start - from.start) * (1 - t)) / width;
      return { transform: `translateX(${shift}%) scaleX(${span / width})` };
    });
    const duration = Math.min(elapsed, 1000);
    const slide = plot.current.animate(frames, duration);
    // 新峰值立即扩大量程。旧峰值移出窗口后，曲线从原来的高度平滑展开。
    const zoom =
      max < from.max
        ? viewport.current.animate(
            [
              { transform: `scaleY(${max / from.max})` },
              { transform: "scaleY(1)" },
            ],
            duration,
          )
        : undefined;
    // 按 Recharts bumpX 的控制点移动圆点。只变换位置，避免逐帧触发布局。
    let dot: Animation | undefined;
    if (
      tip.current &&
      from.value !== null &&
      value !== null &&
      value !== from.value
    ) {
      const dy =
        ((value - from.value) / max) * (viewport.current.clientHeight - 6);
      dot = tip.current.animate(
        [{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }],
        { duration, easing: "cubic-bezier(.5, 0, .5, 1)" },
      );
    }
    return () => {
      slide.cancel();
      zoom?.cancel();
      dot?.cancel();
    };
  }, [start, end, max, value]);

  return {
    viewport,
    plot,
    tip,
    tipBottom: value === null ? undefined : tipPosition(value, max),
  };
}
