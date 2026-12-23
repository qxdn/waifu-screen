import { memo, useId } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ErrorBar,
  ReferenceDot,
  YAxis,
} from "recharts";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { Quote } from "./quotes";

const config = {
  price: { label: "分时价格", color: "currentColor" },
  up: { label: "上涨", color: "var(--color-rose-600)" },
  down: { label: "下跌", color: "var(--color-emerald-700)" },
} satisfies ChartConfig;

/** 分时和 K 线共用价格轴，按当前图表的最高价和最低价缩放。 */
export const Chart = memo(function Chart({ quote }: { quote: Quote }) {
  const gradient = useId();
  const { points = [], candles = [] } = quote;
  const line = quote.points !== undefined;
  if (line ? points.length < 2 : candles.length === 0) return null;

  const prices = line
    ? points.map(({ price }) => price)
    : candles.flatMap(({ high, low }) => [high, low]);
  const high = Math.max(...prices);
  const low = Math.min(...prices);
  const data = line
    ? points
    : candles.map(({ open, close, high, low }) => {
        const top = Math.max(open, close);
        const direction = close >= open ? "up" : "down";
        // ErrorBar 从实体上沿分别延伸到最低价和最高价，影线与实体同色。
        return {
          body: [Math.min(open, close), top],
          fill: `var(--color-${direction})`,
          [direction]: [top - low, high - top],
        };
      });

  return (
    <ChartContainer
      config={config}
      className="pointer-events-none size-full aspect-auto text-[length:min(2.9cqw,6.6cqh)]"
    >
      <ComposedChart<(typeof data)[number]>
        data={data}
        accessibilityLayer={false}
        margin={{ top: 7, right: 0, bottom: 7, left: 3 }}
        barCategoryGap="18%"
      >
        <CartesianGrid
          stroke="var(--muted-foreground)"
          strokeOpacity={0.15}
          vertical={data.length >= 4}
          horizontalValues={
            low === high ? [low] : [low, (low + high) / 2, high]
          }
          verticalValues={[0.25, 0.5, 0.75].map((n) =>
            Math.floor(n * data.length),
          )}
        />
        <YAxis
          orientation="right"
          width="auto"
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          interval={0}
          domain={[low, high]}
          allowDataOverflow={!line}
          ticks={low === high ? [low] : [low, high]}
          tickFormatter={(value: number) => value.toFixed(2)}
        />
        {line ? (
          <>
            <defs>
              <linearGradient id={gradient} x2="0" y2="1">
                <stop stopColor="var(--color-price)" stopOpacity={0.2} />
                <stop
                  offset="1"
                  stopColor="var(--color-price)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            <Area
              dataKey="price"
              type="linear"
              stroke="var(--color-price)"
              strokeWidth={2}
              strokeLinejoin="round"
              fill={`url(#${gradient})`}
              fillOpacity={1}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={points.length - 1}
              y={points[points.length - 1].price}
              r={3}
              stroke="none"
              fill="var(--color-price)"
              ifOverflow="visible"
            />
          </>
        ) : (
          <Bar
            dataKey="body"
            minPointSize={1}
            maxBarSize={8}
            isAnimationActive={false}
          >
            {["up", "down"].map((direction) => (
              <ErrorBar
                key={direction}
                dataKey={direction}
                width={0}
                stroke={`var(--color-${direction})`}
                strokeWidth={1}
                isAnimationActive={false}
              />
            ))}
          </Bar>
        )}
      </ComposedChart>
    </ChartContainer>
  );
});
