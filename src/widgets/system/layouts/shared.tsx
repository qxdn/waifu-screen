import { ArrowDown, ArrowUp, Cpu, MemoryStick } from "lucide-react";
import type { SystemSample } from "../source";
import { Trend } from "../Trend";
import { UsageRing } from "../UsageRing";
import { Value } from "../Value";

export type LayoutProps = { history: SystemSample[] };

export const metrics = {
  cpu: { label: "CPU", Icon: Cpu },
  ram: { label: "RAM", Icon: MemoryStick },
  download: { label: "下载", Icon: ArrowDown },
  upload: { label: "上传", Icon: ArrowUp },
};
export const loadKeys = ["cpu", "ram"] as const;
export const rateKeys = ["download", "upload"] as const;

export function Loads({
  current,
  indicator,
}: {
  current: SystemSample | undefined;
  indicator: "bar" | "ring";
}) {
  return (
    <div className="monitor-loads">
      {loadKeys.map((key) => {
        const { label, Icon } = metrics[key];
        const value = current?.[key] ?? null;
        return (
          <div key={key} className={`monitor-load ${key}`}>
            <span className="monitor-icon" aria-hidden>
              {indicator === "ring" && <UsageRing value={value} />}
              <Icon />
            </span>
            <span className="monitor-name">{label}</span>
            <Value name={key} value={value} />
            {indicator === "bar" && (
              <span className="monitor-bar">
                <span style={{ width: (value ?? 0) + "%" }} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Rates({
  current,
  trends,
}: {
  current: SystemSample | undefined;
  trends?: SystemSample[];
}) {
  return (
    <div className="monitor-rates">
      {rateKeys.map((key) => {
        const { label, Icon } = metrics[key];
        return (
          <div key={key} className={`monitor-rate ${key}`}>
            <Icon aria-label={label} strokeWidth={2.8} />
            <Value name={key} value={current?.[key] ?? null} />
            {trends && <Trend samples={trends} series={[key]} />}
          </div>
        );
      })}
    </div>
  );
}
