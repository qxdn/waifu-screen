import type { UsageData } from "@/lib/types";
export function UsageView({ usage }: { usage: UsageData }) {
  const max = Math.max(...usage.week.map((item) => item.total), 1);
  return (
    <div className="usage-detail">
      <div className="stat-grid">
        <div>
          <span>Requests</span>
          <strong>{usage.today.sessions * 221}</strong>
        </div>
        <div>
          <span>Input</span>
          <strong>{(usage.today.input / 1000).toFixed(1)}K</strong>
        </div>
        <div>
          <span>Output</span>
          <strong>{(usage.today.output / 1000).toFixed(1)}K</strong>
        </div>
      </div>
      <div className="section-label">7 DAY ACTIVITY</div>
      <div className="bars">
        {usage.week.map((item) => (
          <div className="bar-wrap" key={item.date}>
            <i style={{ height: `${Math.max(8, (item.total / max) * 100)}%` }} />
            <small>
              {new Date(item.date).toLocaleDateString([], { weekday: "short" }).slice(0, 2)}
            </small>
          </div>
        ))}
      </div>
      <div className="section-label model-heading">
        MODELS <span>7 Days</span>
      </div>
      {usage.byModel.map((model) => (
        <div className="model-row" key={model.model}>
          <span>{model.model}</span>
          <i>
            <b style={{ width: `${Math.min(100, model.total / 4000)}%` }} />
          </i>
          <small>{(model.total / 1_000_000).toFixed(1)}M</small>
        </div>
      ))}
    </div>
  );
}
