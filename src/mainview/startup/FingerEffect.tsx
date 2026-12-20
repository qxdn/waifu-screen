import { useLayoutEffect, useRef } from "react";

const duration = 820;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3;

// 相对指尖的横纵偏移、大小、朝向和粉色标记。
const particles = [
  [190, -138, 21, 1],
  [536, -112, 22, -1],
  [355, 158, 22, 1],
  [-300, 142, 17, -1, 1],
  [-680, 494, 21, 1],
  [497, 554, 22, -1],
  [-100, 444, 10, 1, 1],
  [610, -275, 12, -1],
  [-345, -255, 16, 1],
  [-235, -116, 16, -1, 1],
  [270, 340, 9, 1, 1],
  [-520, 220, 11, -1],
] as const;

export function FingerEffect({
  active,
  onFinish,
}: {
  active: boolean;
  onFinish: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (
      !ctx ||
      (active && matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      if (active) onFinish();
      return;
    }
    let frame = 0;
    const start = performance.now();
    const render = (now: number) => {
      const elapsed = active ? now - start : 0;
      if (elapsed >= duration) return onFinish();
      draw(ctx, elapsed);
      if (active) frame = requestAnimationFrame(render);
    };
    render(start);
    // 待机仅在尺寸变化时重绘。
    const observer = new ResizeObserver(() => {
      if (!active) draw(ctx, 0);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active, onFinish]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="finger-effect pointer-events-none absolute size-full -translate-1/2"
    />
  );
}

// 以预览稿 1755 像素宽为基准。Canvas 中心和触摸按钮共用 CSS 热点。
function draw(c: CanvasRenderingContext2D, elapsed: number) {
  const canvas = c.canvas;
  const width = Math.round(canvas.clientWidth * devicePixelRatio);
  const height = Math.round(canvas.clientHeight * devicePixelRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const scale = width / 1755;
  c.resetTransform();
  c.clearRect(0, 0, width, height);
  c.setTransform(scale, 0, 0, scale, width / 2, height / 2);
  c.save();
  function glow(color: string, n: number) {
    c.shadowColor = color;
    c.shadowBlur = n * scale;
  }
  function ring(r: number, w: number, col: string) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();
  }
  function corners(r: number, w: number, col: string) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = "round";
    for (let k = 0; k < 4; k++) {
      c.rotate(Math.PI / 2);
      c.beginPath();
      c.moveTo(-r / 2, -r);
      c.lineTo(-r * 0.86, -r);
      c.quadraticCurveTo(-r, -r, -r, -r * 0.86);
      c.lineTo(-r, -r / 2);
      c.stroke();
    }
  }
  const alpha = clamp(elapsed / 135) * clamp((duration - elapsed) / 375);
  if (alpha > 0) {
    c.globalAlpha = alpha;
    const wash = c.createRadialGradient(0, 0, 0, 0, 0, 710);
    wash.addColorStop(0, "#379cff58");
    wash.addColorStop(0.73, "#3b81ff38");
    wash.addColorStop(1, "#509aff00");
    c.fillStyle = wash;
    c.fillRect(-720, -720, 1440, 1440);
    c.strokeStyle = "#bcffff48";
    c.lineWidth = 1;
    c.beginPath();
    for (let i = -5; i <= 5; i++) {
      const pos = (i + 0.5) * 118;
      c.moveTo(pos, -540);
      c.lineTo(pos, 540);
      c.moveTo(-625, pos);
      c.lineTo(625, pos);
    }
    c.stroke();
  }
  for (let i = -6; i < 6; i++)
    for (let j = -5; j < 5; j++) {
      const u = (i + 0.5) * 118,
        v = (j + 0.5) * 118,
        r = Math.hypot(u, v);
      if (r < 100 && !alpha) continue;
      c.globalAlpha = Math.max(
        0.88 * clamp((425 - r) / 135),
        alpha * clamp((700 - r) / 290),
      );
      c.fillStyle = alpha > 0.2 ? "#bcffff" : "#fff";
      c.fillRect(u - 10, v - 1.7, 20, 3.4);
      c.fillRect(u - 1.7, v - 10, 3.4, 20);
    }
  c.globalAlpha = 0.88;
  glow("#a6edff", 5);
  corners(61, 6, "white");
  ring(24, 5, "white");
  if (alpha > 0) {
    c.globalAlpha = alpha;
    const travel =
      0.32 + 0.68 * ease(elapsed / 280) + 0.24 * clamp((elapsed - 280) / 540);
    for (const [px, py, size, flip, pink] of particles) {
      c.save();
      c.translate(px * travel, py * travel);
      c.scale(size, flip * size);
      glow(pink ? "#ff85ed" : "#6fffff", 16);
      c.fillStyle = pink ? "#ffe8ff" : "#fff";
      c.beginPath();
      c.moveTo(0, -1);
      c.lineTo(1, 0.78);
      c.lineTo(-1, 0.78);
      c.closePath();
      c.fill();
      c.fill();
      c.restore();
    }
    const outer = 200 * ease(elapsed / 315) + 78 * clamp((elapsed - 280) / 320);
    c.globalAlpha = alpha * clamp((585 - elapsed) / 240);
    glow("#ffc1fb", 23);
    ring(outer, 28, "#ffe2f9");
    ring(outer, 21, "#ffecfc");
    c.globalAlpha = alpha;
    glow("#75ffff", 11);
    corners(
      61 + 81 * ease(elapsed / 255) * clamp((660 - elapsed) / 315),
      10,
      "#caffff",
    );
    ring(
      24 + 36 * ease(elapsed / 245) + 40 * clamp((elapsed - 315) / 360),
      32 * clamp((580 - elapsed) / 280) + 1,
      "#d5ffff",
    );
  }

  c.restore();
}
