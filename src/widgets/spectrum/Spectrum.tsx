import { useEffect, useRef, useState } from "react";
import { onSpectrumFrame } from "@/platform/client";
import type { WidgetProps } from "../core/types";
import { bandCount } from "./source";
import type { SpectrumSettings } from "./widget";

// 每个色标依次是柱顶、柱底的 RGB。
const palette = [
  [67, 237, 207, 0, 168, 196],
  [67, 214, 255, 25, 131, 249],
  [113, 152, 255, 100, 85, 246],
  [195, 138, 255, 169, 71, 227],
  [255, 142, 200, 246, 71, 145],
];

function colors(position: number) {
  const x = position * (palette.length - 1);
  const i = Math.min(Math.floor(x), palette.length - 2);
  const rgb = palette[i].map((a, j) =>
    Math.round(a + (palette[i + 1][j] - a) * (x - i)),
  );
  return ["rgb(" + rgb.slice(0, 3) + ")", "rgb(" + rgb.slice(3) + ")"];
}

const gradient = Array.from({ length: bandCount }, (_, i) =>
  colors(i / (bandCount - 1)),
);

export default function Spectrum({ settings }: WidgetProps<SpectrumSettings>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<number[]>([]);
  const redraw = useRef<() => void>();
  const [message, setMessage] = useState("");

  // 切换样式只影响绘制，沿用同一条采集流。
  useEffect(() => {
    let unavailable = false;
    return onSpectrumFrame((data) => {
      if (typeof data === "string") {
        unavailable = true;
        setMessage(
          data === "no-device" ? "没有可用的播放设备" : "暂时无法获取系统声音",
        );
        frame.current = [];
      } else {
        if (unavailable) setMessage("");
        unavailable = false;
        frame.current = data;
      }
      redraw.current?.();
    });
  }, []);

  useEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d")!;
    const values = new Float32Array(bandCount);
    const mirror = settings.style === "mirror";
    let last = 0;
    let animation = 0;
    let received = 0;
    let previous: number[] = [];
    let width = 0;
    let height = 0;
    function requestDraw() {
      if (!animation) animation = requestAnimationFrame(draw);
    }
    redraw.current = requestDraw;
    const observer = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const scale = window.devicePixelRatio;
      element.width = Math.round(width * scale);
      element.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      requestDraw();
    });
    observer.observe(element);

    function draw(now: number) {
      animation = 0;
      const dt = Math.min(80, now - last);
      last = now;
      if (previous !== frame.current) {
        previous = frame.current;
        received = now;
      }
      // 部分播放设备在静音时会停止回调，让最后一帧自然落下。
      const active = now - received < 200 && previous.length === bandCount;
      ctx.clearRect(0, 0, width, height);
      const step = width / bandCount;
      for (let i = 0; i < bandCount; i++) {
        const target = active ? previous[i] : 0;
        const duration = target > values[i] ? 42 : 200;
        values[i] += (target - values[i]) * (1 - Math.exp(-dt / duration));
        const h = Math.max(3, values[i] * height);
        const y = mirror ? (height - h) / 2 : height - h;
        const [light, dark] = gradient[i];
        const fill = ctx.createLinearGradient(0, y, 0, y + h);
        fill.addColorStop(0, light);
        if (mirror) fill.addColorStop(0.5, dark);
        fill.addColorStop(1, mirror ? light : dark);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(step * (i + 1 / 6), y, (step * 2) / 3, h, step / 3);
        ctx.fill();
      }
      if (values.some((v) => v > 0.001)) requestDraw();
    }
    return () => {
      redraw.current = undefined;
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, [settings.style]);

  return (
    <div className="relative min-h-0 min-w-0 px-[5cqw] py-[10cqh]">
      <canvas ref={canvas} className="block size-full" aria-hidden="true" />
      {message && (
        <div className="absolute inset-0 grid place-items-center bg-card text-[length:8cqh] text-muted-foreground">
          {message}
        </div>
      )}
    </div>
  );
}
