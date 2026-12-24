import type { SystemSample } from "./source";

export type Metric = Exclude<keyof SystemSample, "time">;
const duration = 60_000;

/** 保留最近一分钟的真实采样。过期、重复消息不改变曲线。 */
export function appendSample(samples: SystemSample[], next: SystemSample) {
  if ((samples.at(-1)?.time ?? -1) >= next.time) return samples;
  return [
    ...samples.filter((s) => next.time - s.time < duration).slice(-59),
    next,
  ];
}

const ratePrefixes = ["", "K", "M", "G", "T", "P", "E", "Z", "Y", "R", "Q"];

/** 以十进制换算字节速率，保留至多三位有效数字，单位和数字分开排版。 */
export function formatRate(bytes: number | null) {
  if (bytes === null) return ["—", ""];
  let value = bytes;
  for (const prefix of ratePrefixes) {
    const rounded = Math.round(value);
    if (rounded < 1000) {
      const display = prefix ? Number(value.toPrecision(3)) : rounded;
      return [String(display), `${prefix}B/s`];
    }
    value /= 1000;
  }
  // 用尽单位前缀后，直接用科学计数法显示原始字节速率。
  return [bytes.toExponential(2), "B/s"];
}

type Point = { x: number; y: number };

/** 时间戳直接交给图表。短缺口单独连虚线，保持缺测区间没有面积填充。 */
export function trendData(samples: SystemSample[], series: readonly Metric[]) {
  const data: (SystemSample | { time: number })[] = [];
  const bridges: { key: Metric; segment: [Point, Point] }[] = [];
  const last: Partial<Record<Metric, { index: number; point: Point }>> = {};

  for (const [index, sample] of samples.entries()) {
    // 只跳过启动时的空帧，保留曲线中间和末尾的缺测时间。
    if (!data.length && series.every((key) => sample[key] === null)) continue;
    const previous = data.at(-1);
    const gap = previous && sample.time - previous.time > 1800;
    // 整帧丢失时没有显式的 null，在两次采样之间插入一个空点让曲线断开。
    if (gap) data.push({ time: (previous.time + sample.time) / 2 });
    data.push(sample);

    for (const key of series) {
      const value = sample[key];
      if (value === null) continue;
      const point = { x: sample.time, y: value };
      const from = last[key];
      last[key] = { index, point };
      if (!from) continue;
      const missing = index - from.index - 1;
      if (
        (gap || missing > 0) &&
        missing <= 2 &&
        point.x - from.point.x < 3500
      ) {
        bridges.push({ key, segment: [from.point, point] });
      }
    }
  }
  return { data, bridges };
}
