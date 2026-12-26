import { useId } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { tokenFormat, type Period, type Summary } from "./usage";

const config = {
  input: { label: "输入", color: "var(--chart-2)" },
  output: { label: "输出", color: "var(--chart-1)" },
};

interface ChartProps {
  summary: Summary;
  estimate: string | null;
}

function Item({
  name,
  value,
  tone,
}: {
  name: string;
  value: number | undefined;
  tone: string;
}) {
  return (
    <div className="usage-item" title={value?.toLocaleString()}>
      <i style={{ background: tone }} aria-hidden />
      {name}
      <b>{value === undefined ? "—" : tokenFormat.format(value)}</b>
    </div>
  );
}

export function Overview({ summary }: { summary: Summary | null }) {
  return (
    <div className="usage-overview" aria-live="polite">
      <Item name="输入" value={summary?.input} tone={config.input.color} />
      <Item name="输出" value={summary?.output} tone={config.output.color} />
    </div>
  );
}

const dateAxis = {
  dataKey: "label",
  axisLine: false,
  tickLine: false,
  tickSize: 0,
  height: 21,
  tickMargin: 5,
  interval: "preserveStartEnd",
  minTickGap: 6,
} as const;

/** 月初从零起算，1 号也能画出一段线。没有用量的日子沿用前一天的累计值。 */
function MonthTrend({ days, total }: Summary) {
  const gradient = useId().replaceAll(":", "");
  const data = [{ label: "月初", total: 0 }];
  let sum = 0;
  for (const day of days) {
    sum += day.input + day.output;
    data.push({ label: day.label, total: sum });
  }
  const step = days.length <= 7 ? 1 : Math.ceil(days.length / 6);
  const ticks = data
    .filter((_, i) => i === days.length || i % step === 0)
    .map((point) => point.label);

  return (
    <AreaChart data={data} margin={{ top: 8, left: 20, right: 20, bottom: 0 }}>
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-input)" stopOpacity={0.26} />
          <stop offset="1" stopColor="var(--color-input)" stopOpacity={0.025} />
        </linearGradient>
      </defs>
      <CartesianGrid
        vertical={false}
        stroke="var(--border)"
        strokeDasharray="3 4"
        horizontalValues={[0, total / 2]}
      />
      <YAxis hide domain={[0, total || 1]} />
      <XAxis {...dateAxis} ticks={ticks} />
      <Area
        dataKey="total"
        type="monotone"
        stroke="var(--color-input)"
        strokeWidth={2.5}
        fill={`url(#${gradient})`}
        fillOpacity={1}
        isAnimationActive={false}
        dot={({ index, cx, cy }) =>
          index === days.length || (days.length <= 7 && index > 0) ? (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={index === days.length ? 4 : 3}
              fill="var(--color-input)"
              stroke="var(--card)"
              strokeWidth={1.5}
            />
          ) : (
            <g key={index} />
          )
        }
      />
    </AreaChart>
  );
}

/** 今日和本周按天堆叠输入、输出，本月显示两者合计的累计趋势。 */
export function Trend({
  summary,
  period,
}: {
  summary: Summary;
  period: Period;
}) {
  const monthly = period === "month";
  return (
    <div className="usage-plot">
      <ChartContainer
        config={config}
        className="size-full aspect-auto text-[length:clamp(10px,2.65cqw,13px)] font-medium"
        aria-label={
          monthly
            ? "本月累计用量"
            : period === "day"
              ? "最近七天用量"
              : "本周每日用量"
        }
      >
        {monthly ? (
          <MonthTrend {...summary} />
        ) : (
          <BarChart
            data={summary.days}
            barCategoryGap="21%"
            margin={{ top: 1, left: 0, right: 0, bottom: 0 }}
          >
            <XAxis {...dateAxis} />
            <Bar
              dataKey="input"
              fill="var(--color-input)"
              background={{ fill: "var(--muted)", radius: 3 }}
              radius={[3, 3, 0, 0]}
              stackId="tokens"
              isAnimationActive={false}
            />
            <Bar
              dataKey="output"
              fill="var(--color-output)"
              stackId="tokens"
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        )}
      </ChartContainer>
    </div>
  );
}

/** 三段互斥。新输入包含写入缓存的部分。 */
export function Breakdown({ summary, estimate }: ChartProps) {
  const { total, cached, input, output } = summary;
  const cacheColor = "color-mix(in srgb, var(--chart-2) 54%, var(--card))";
  const cachedEnd = (100 * cached) / (total || 1) + "%";
  const inputEnd = (100 * input) / (total || 1) + "%";
  const background = total
    ? `conic-gradient(${cacheColor} 0 ${cachedEnd}, var(--chart-2) ${cachedEnd} ${inputEnd}, var(--chart-1) ${inputEnd})`
    : "var(--muted)";
  return (
    <div className="usage-parts">
      <div className="usage-ring" style={{ background }}>
        <div
          className="usage-total"
          aria-live="polite"
          title={total.toLocaleString() + " tokens"}
        >
          <b>{tokenFormat.format(total)}</b>
          <span>合计</span>
        </div>
      </div>
      <div className="usage-list">
        <Item name="缓存读取" value={cached} tone={cacheColor} />
        <Item name="新输入" value={input - cached} tone={config.input.color} />
        <Item name="输出" value={output} tone={config.output.color} />
        {estimate && <small>{estimate}</small>}
      </div>
    </div>
  );
}
