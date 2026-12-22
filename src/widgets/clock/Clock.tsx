import { useEffect, useState } from "react";
import type { WidgetProps } from "../core/types";
import type { ClockSettings } from "./widget";

/** 取本地时间的各段文本，午夜和正午在 12 小时制下均显示 12 点。 */
function clockParts(now: Date, format: ClockSettings["format"]) {
  const hour = now.getHours();
  const twelveHour = format === "12h";
  return {
    hours: String(twelveHour ? hour % 12 || 12 : hour).padStart(2, "0"),
    minutes: String(now.getMinutes()).padStart(2, "0"),
    seconds: String(now.getSeconds()).padStart(2, "0"),
    period: twelveHour ? (hour < 12 ? "上午" : "下午") : "",
    date: `${now.getMonth() + 1} 月 ${now.getDate()} 日`,
    weekday: `星期${"日一二三四五六"[now.getDay()]}`,
  };
}

/** 每秒读取一次本机时间。 */
function useLocalTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return now;
}

/** 用等宽数字保持时间宽度稳定，字号随卡片的宽高一起缩放。 */
export default function Clock({ settings }: WidgetProps<ClockSettings>) {
  const now = useLocalTime();
  const { hours, minutes, seconds, period, date, weekday } = clockParts(
    now,
    settings.format,
  );

  return (
    <div className="flex size-full flex-col items-center justify-center gap-[8cqh] bg-linear-to-t from-accent/50 to-transparent leading-none tabular-nums">
      <time
        dateTime={now.toISOString()}
        aria-label={`${period}${hours}:${minutes}:${seconds}`}
        className="flex items-baseline text-[min(19.5cqw,43cqh)] font-bold tracking-tight"
      >
        {hours}
        <span className="mx-[0.04em] text-boot-mark">:</span>
        {minutes}
        <span className="relative ml-[2cqw] text-primary">
          {period && (
            <span className="absolute inset-x-0 top-[0.48em] text-center text-[0.23em] tracking-normal">
              {period}
            </span>
          )}
          <span className="text-[0.46em]">{seconds}</span>
        </span>
      </time>
      <div className="flex items-center gap-[4cqw] text-[min(4.8cqw,11cqh)] font-semibold">
        <span>{date}</span>
        <span className="rounded-[0.4em] bg-accent px-[0.75em] py-[0.45em] text-[0.8em] font-bold text-primary">
          {weekday}
        </span>
      </div>
    </div>
  );
}
