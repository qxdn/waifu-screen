import { Fragment, useId } from "react";
import { Area, AreaChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { trendData, type Metric } from "./history";
import type { SystemSample } from "./source";
import { useTrendMotion } from "./useTrendMotion";

const config = {
  cpu: { color: "var(--chart-1)" },
  ram: { color: "var(--chart-2)" },
  download: { color: "var(--chart-1)" },
  upload: { color: "var(--chart-2)" },
} satisfies ChartConfig;

/** CPU 和内存固定用 0–100% 刻度，网速按同一张图内的最高速率缩放。 */
export function Trend({
  samples,
  series,
}: {
  samples: SystemSample[];
  series: readonly Metric[];
}) {
  const id = useId();
  const { data, bridges } = trendData(samples, series);
  const percent = series.some((key) => key === "cpu" || key === "ram");
  const max = percent
    ? 100
    : Math.max(
        1,
        ...samples.flatMap((sample) => series.map((key) => sample[key] ?? 0)),
      );
  const latest = samples.at(-1);
  const single = series.length === 1;
  const value = single ? (latest?.[series[0]] ?? null) : null;
  const { viewport, plot, tip, tipBottom } = useTrendMotion({
    start: data[0]?.time ?? 0,
    end: data.at(-1)?.time ?? 0,
    max,
    value,
  });
  if (data.length < 2) {
    return (
      <div
        className="monitor-trend monitor-waiting motion-safe:animate-pulse"
        aria-hidden
      />
    );
  }

  return (
    <div
      ref={viewport}
      className={single ? "monitor-trend pr-[3px]" : "monitor-trend"}
      aria-hidden
    >
      <ChartContainer
        config={config}
        className="pointer-events-none size-full aspect-auto overflow-hidden"
      >
        <AreaChart
          ref={plot}
          data={data}
          accessibilityLayer={false}
          margin={{ top: 3, right: 0, bottom: 3, left: 0 }}
        >
          <XAxis
            hide
            dataKey="time"
            type="number"
            domain={["dataMin", "dataMax"]}
          />
          <YAxis hide domain={[0, max]} />
          {series.map((key) => {
            const gradient = id + key;
            const color = `var(--color-${key})`;
            return (
              <Fragment key={key}>
                <defs>
                  <linearGradient id={gradient} x2="0" y2="1">
                    <stop stopColor={color} stopOpacity={0.3} />
                    <stop offset="1" stopColor={color} stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <Area
                  dataKey={key}
                  type="bumpX"
                  stroke={color}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  fill={`url(#${gradient})`}
                  fillOpacity={1}
                  isAnimationActive={false}
                />
              </Fragment>
            );
          })}
          {bridges.map(({ key, segment }) => (
            <ReferenceLine
              key={key + segment[0].x}
              segment={segment}
              stroke={`var(--color-${key})`}
              strokeWidth={1.7}
              strokeDasharray="1.4 3.1"
              strokeLinecap="round"
              strokeOpacity={0.66}
            />
          ))}
        </AreaChart>
      </ChartContainer>
      {value !== null && (
        <span className="monitor-tip" ref={tip} style={{ bottom: tipBottom }} />
      )}
    </div>
  );
}
