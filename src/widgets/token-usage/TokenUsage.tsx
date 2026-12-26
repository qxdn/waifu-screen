import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { LoadStatus } from "@/components/LoadStatus";
import { onTokenUsage } from "@/platform/client";
import { WidgetCarousel } from "../core/WidgetCarousel";
import type { WidgetProps } from "../core/types";
import type { UsageSettings } from "./widget";
import { agentNames, type UsageResult } from "./source";
import { periods, summarize, type Period, type Summary } from "./usage";
import { Breakdown, Overview, Trend } from "./Charts";
import "./usage.css";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function estimateCost(summary: Summary | null) {
  if (!summary?.total || summary.cost === null) return null;
  return summary.cost < 0.01 ? "< $0.01" : "≈ " + dollars.format(summary.cost);
}

function Report({ settings }: WidgetProps<UsageSettings>) {
  // 父组件按来源列表重新挂载。只改布局或估算开关时沿用同一个订阅。
  const [agents] = useState(settings.agents);
  const [data, setData] = useState<UsageResult>();
  const [attempt, setAttempt] = useState(0);
  const [period, setPeriod] = useState<Period>("day");
  const [index, setIndex] = useState(0);
  const pages = agents.length > 1 ? [null, ...agents] : agents;

  useEffect(
    () =>
      onTokenUsage(agents, (result) => {
        const { rows, failed } = result ?? { rows: [], failed: agents };
        // 只保留失败来源上次的日报，其他来源用最新一轮替换。
        setData((previous) => ({
          rows: rows.concat(
            previous?.rows.filter((row) => failed.includes(row.agent)) ?? [],
          ),
          failed,
        }));
      }),
    [agents, attempt],
  );

  function retry() {
    if (!data?.rows.length) setData(undefined);
    setAttempt((n) => n + 1);
  }
  if (!data) return <LoadStatus state="loading" message="正在汇总本机用量…" />;
  const { rows, failed } = data;
  if (failed.length === agents.length && !rows.length)
    return <LoadStatus state="error" message="用量读取失败" onRetry={retry} />;
  const now = new Date();
  const reports = pages.map((id) => {
    const unavailable = id ? failed.includes(id) : failed.length > 0;
    const summary = rows.some((row) => !id || row.agent === id)
      ? summarize(rows, id ? [id] : [], period, now)
      : null;
    return {
      id,
      source: id ? agentNames[id] : "全部来源",
      unavailable,
      summary,
      estimate: settings.cost && !unavailable ? estimateCost(summary) : null,
    };
  });
  const current = reports[index];
  const trend = settings.layout === "trend";
  return (
    <div className="usage" data-layout={settings.layout}>
      <div className="usage-head">
        <div className="usage-caption">
          <div className="usage-title">{current.source}</div>
          {trend && current.estimate && (
            <sup
              className="usage-cost"
              aria-label={"API 等价估算 " + current.estimate}
            >
              {current.estimate}
            </sup>
          )}
          {current.unavailable && (
            <button
              className="usage-stale"
              type="button"
              onClick={retry}
              aria-label="更新失败，重试"
              title="更新失败，重试"
            >
              <RefreshCw aria-hidden />
            </button>
          )}
        </div>
        {trend && <Overview summary={current.summary} />}
        <div className="usage-period" role="group" aria-label="统计周期">
          {(Object.keys(periods) as Period[]).map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={id === period}
              onClick={() => setPeriod(id)}
            >
              {periods[id]}
            </button>
          ))}
        </div>
      </div>
      <WidgetCarousel loop label="Harness 用量" onSelect={setIndex}>
        {reports.map(({ id, source, summary, unavailable, estimate }) => (
          <div
            key={id ?? "all"}
            className="usage-page"
            data-paged={pages.length > 1}
            aria-label={source}
          >
            {!summary ? (
              <div className="usage-empty">
                {unavailable ? "用量读取失败" : "未发现本机用量记录"}
              </div>
            ) : trend ? (
              <Trend summary={summary} period={period} />
            ) : (
              <Breakdown summary={summary} estimate={estimate} />
            )}
          </div>
        ))}
      </WidgetCarousel>
    </div>
  );
}

export default function TokenUsage({ settings }: WidgetProps<UsageSettings>) {
  if (!settings.agents.length)
    return (
      <div className="usage">
        <div className="usage-empty" role="status">
          在桌面设置中勾选 Harness 后自动统计
        </div>
      </div>
    );
  return <Report key={settings.agents.join(",")} settings={settings} />;
}
