import { Loads, Rates, type LayoutProps } from "./shared";

export function Dial({ history }: LayoutProps) {
  const current = history.at(-1);
  return (
    <div className="monitor monitor-dial">
      <Loads current={current} indicator="ring" />
      <Rates current={current} trends={history} />
    </div>
  );
}
