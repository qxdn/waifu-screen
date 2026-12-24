import { Trend } from "../Trend";
import { Loads, Rates, rateKeys, type LayoutProps } from "./shared";

export function Wave({ history }: LayoutProps) {
  const current = history.at(-1);
  return (
    <div className="monitor monitor-wave">
      <Loads current={current} indicator="bar" />
      <Rates current={current} />
      <Trend samples={history} series={rateKeys} />
    </div>
  );
}
