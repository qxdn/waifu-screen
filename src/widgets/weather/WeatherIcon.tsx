import { useId } from "react";

/** Open-Meteo 的 WMO 代码不连续，只映射接口定义的值。 */
const conditions: Partial<Record<number, string>> = {
  0: "晴",
  1: "多云",
  2: "多云",
  3: "阴",
  45: "雾",
  48: "雾",
  51: "毛毛雨",
  53: "毛毛雨",
  55: "毛毛雨",
  56: "冻雨",
  57: "冻雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  66: "冻雨",
  67: "冻雨",
  71: "雪",
  73: "雪",
  75: "雪",
  77: "雪",
  80: "阵雨",
  81: "阵雨",
  82: "阵雨",
  85: "阵雪",
  86: "阵雪",
  95: "雷暴",
  96: "雷暴",
  99: "雷暴",
};

/** 实况和预报共用天气文案，缺失或未知代码显示「暂无」。 */
export function condition(code: number | null) {
  return code === null ? "暂无" : (conditions[code] ?? "暂无");
}

/** 预报使用日间图标，实况根据当地昼夜在太阳和月亮之间切换。 */
export function WeatherIcon({
  kind,
  night = false,
}: {
  kind: ReturnType<typeof condition>;
  night?: boolean;
}) {
  // 实况和预报会同时渲染多个 SVG，每个图标使用独立的渐变 ID。
  const id = useId();
  const light = kind === "晴" || kind === "多云";
  const warm = `url(#${id}-warm)`;
  const cold = `url(#${id}-cold)`;
  if (kind === "暂无") return <span aria-hidden>—</span>;
  return (
    <svg viewBox="0 0 108 96" aria-hidden>
      <defs>
        <linearGradient id={id + "-warm"} x2=".35" y2="1">
          <stop stopColor="#fffbb8" />
          <stop offset="1" stopColor="#ffac30" />
        </linearGradient>
        <linearGradient id={id + "-cold"} x2=".2" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".55" stopColor="#e3f3ff" />
          <stop offset="1" stopColor="#9bbdfb" />
        </linearGradient>
      </defs>
      {light &&
        (night ? (
          <g
            transform={
              kind === "晴" ? "translate(-24 0) scale(1.15)" : undefined
            }
          >
            <path d="M72 7a33 33 0 1 0 27 43A36 36 0 0 1 72 7" fill={warm} />
            <path
              fill="#fff6c1"
              d="M91 17q0 7 6 8-6 0-6 8 0-8-6-8 6-1 6-8M31 13l2 5 4 1-4 2-2 5-1-5-5-2 5-1Z"
            />
          </g>
        ) : (
          <g
            transform={
              kind === "晴"
                ? "translate(-1 4) scale(1.1)"
                : "translate(27 0) scale(.85)"
            }
          >
            <path
              d="M50 4v8m0 56v8M14 40h8m56 0h8M24 14l6 6m40 40 6 6M24 66l6-6m40-40 6-6"
              stroke="#ffcf68"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="50" cy="40" r="23" fill={warm} />
          </g>
        ))}
      {kind !== "晴" && (
        <g
          transform={
            light
              ? "translate(0 14)"
              : kind === "阴"
                ? "translate(5 0)"
                : "translate(5 -11)"
          }
        >
          <path
            d="M21 72a15 15 0 1 1 1-30A24 24 0 0 1 68 39a17 17 0 1 1 6 33Z"
            fill={cold}
            stroke="#ffffffaf"
            strokeWidth="1.3"
          />
          <path
            d="M9 55q2-11 16-11q8-27 32-17"
            fill="none"
            stroke="white"
            opacity=".65"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
      {!light && kind !== "阴" && (
        <g fill="none" strokeWidth="5" strokeLinecap="round">
          {kind === "雷暴" ? (
            <path d="M57 52 39 75h11l-3 18 21-26H56l10-15Z" fill={warm} />
          ) : kind === "雾" ? (
            <path d="M21 71h55M34 82h55" stroke="#d5ebff" />
          ) : kind.includes("雪") ? (
            <path
              d="M26 72h.1M49 79h.1M72 72h.1"
              strokeWidth="10"
              stroke="white"
            />
          ) : (
            <path d="M34 71l-4 10m24-10-5 14m25-14-4 10" stroke="#78dfff" />
          )}
        </g>
      )}
    </svg>
  );
}
