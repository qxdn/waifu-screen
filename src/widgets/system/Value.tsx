import { formatRate, type Metric } from "./history";

export function Value({ name, value }: { name: Metric; value: number | null }) {
  const [number, unit] =
    name === "cpu" || name === "ram"
      ? [value ?? "—", value === null ? "" : "%"]
      : formatRate(value);
  return (
    <span className="monitor-value">
      {number}
      <small>{unit}</small>
    </span>
  );
}
