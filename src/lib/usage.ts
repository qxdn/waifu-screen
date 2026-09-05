import type { UsageData } from "./types";

/**
 * 获取 token 用量数据。
 *
 * 当前为 mock 实现（数值随机扰动，便于调试 UI）。
 * 未来接后端时只需把函数体改为 fetch("/api/usage")，UI 零改动。
 */
export async function getUsage(): Promise<UsageData> {
  const jitter = (base: number) => Math.round(base * (0.8 + Math.random() * 0.4));

  const week: UsageData["week"] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    week.push({
      date: d.toISOString().slice(0, 10),
      total: jitter(120_000),
    });
  }

  const input = jitter(150_000);
  const output = jitter(45_000);

  return {
    updatedAt: new Date().toISOString(),
    mock: true,
    today: {
      input,
      output,
      total: input + output,
      sessions: 1 + Math.floor(Math.random() * 6),
    },
    week,
    byModel: [
      { model: "kimi-k2", total: jitter(320_000) },
      { model: "claude-sonnet-4", total: jitter(180_000) },
      { model: "gpt-5", total: jitter(90_000) },
    ],
  };
}
