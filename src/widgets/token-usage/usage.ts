import type { UsageReport } from "./source";

export const periods = {
  day: "今日",
  week: "本周",
  month: "本月",
};

export type Period = keyof typeof periods;

export const tokenFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumSignificantDigits: 3,
});

function key(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** 本地自然日，周一开周。用日期运算跨月和夏令时，不按 24 小时回推。 */
export function summarize(
  report: UsageReport,
  selected: string[],
  period: Period,
  now = new Date(),
) {
  const today = key(now);
  const year = now.getFullYear(),
    month = now.getMonth(),
    day = now.getDate();
  // ccusage 没有小时报表，今日视图用最近七天作对照，数字仅算当天。
  const start =
    period === "day"
      ? day - 6
      : period === "week"
        ? day - ((now.getDay() + 6) % 7)
        : 1;
  // 月累计只画到今天，未来日期不能当作零用量。
  const count = period === "month" ? day : 7;
  const days = Array.from({ length: count }, (_, i) => {
    const date = new Date(year, month, start + i);
    const label = `${date.getMonth() + 1}/${date.getDate()}`;
    return { date: key(date), label, input: 0, output: 0 };
  });
  const byDate = new Map(days.map((d) => [d.date, d]));
  let total = 0,
    cached = 0,
    output = 0;
  let cost: number | null = 0;
  for (const row of report) {
    const point = byDate.get(row.date);
    if (
      !point ||
      row.date > today ||
      (selected.length && !selected.includes(row.agent))
    )
      continue;
    point.input += row.total - row.output;
    point.output += row.output;
    if (period === "day" && row.date !== today) continue;
    total += row.total;
    cached += row.cached;
    output += row.output;
    if (row.cost === null && row.total) cost = null;
    else if (cost !== null) cost += row.cost ?? 0;
  }
  return { total, cached, output, input: total - output, cost, days };
}

export type Summary = ReturnType<typeof summarize>;
