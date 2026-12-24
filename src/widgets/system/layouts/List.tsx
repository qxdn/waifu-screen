import { Trend } from "../Trend";
import { Value } from "../Value";
import { loadKeys, metrics, rateKeys, type LayoutProps } from "./shared";

const rows = [...loadKeys, ...rateKeys];

export function List({ history }: LayoutProps) {
  const current = history.at(-1);
  return (
    <div className="monitor monitor-list">
      {rows.map((key) => {
        const { Icon, label } = metrics[key];
        return (
          <div key={key} className={`monitor-row ${key}`}>
            <span className="monitor-name">
              <Icon aria-hidden />
              {label}
            </span>
            <Trend samples={history} series={[key]} />
            <Value name={key} value={current?.[key] ?? null} />
          </div>
        );
      })}
    </div>
  );
}
