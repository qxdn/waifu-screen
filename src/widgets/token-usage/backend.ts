import { execFile } from "node:child_process";
import { join } from "node:path";
import { z } from "zod";
import {
  usageReport,
  type Agent,
  type UsageQuery,
  type UsageReport,
  type UsageResult,
} from "./source.ts";

const daily = z.object({
  daily: z.array(
    z.object({
      date: z.string(),
      totalTokens: z.number(),
      cacheReadTokens: z.number().default(0),
      outputTokens: z.number(),
      totalCost: z.number().optional(),
      costUSD: z.number().optional(),
      modelBreakdowns: z
        .array(z.object({ missingPricing: z.boolean().optional() }))
        .optional(),
    }),
  ),
});

/** Codex 的金额字段为 costUSD，Claude Code 等来源使用 totalCost。 */
export function parseReport(agent: Agent, data: unknown): UsageReport {
  return usageReport.parse(
    daily.parse(data).daily.map((row) => ({
      date: row.date,
      agent,
      total: row.totalTokens,
      cached: row.cacheReadTokens,
      output: row.outputTokens,
      cost: row.modelBreakdowns?.some((model) => model.missingPricing)
        ? null
        : (row.costUSD ?? row.totalCost ?? null),
    })),
  );
}

/** 使用各自的子命令，只读取选中的来源。单个来源失败不影响其余日报。 */
export async function collectUsage(
  agents: Agent[],
  read: (agent: Agent) => Promise<UsageReport>,
): Promise<UsageResult> {
  const results = await Promise.allSettled(agents.map(read));
  const rows: UsageReport = [],
    failed: Agent[] = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") rows.push(...result.value);
    else failed.push(agents[i]);
  });
  return { rows, failed };
}

export function startTokenUsage(
  resources: string,
  { agents, zone }: UsageQuery,
  publish: (report: UsageResult) => void,
) {
  const binary = join(
    resources,
    "app",
    "tools",
    "ccusage",
    "bin",
    process.platform === "win32" ? "ccusage.exe" : "ccusage",
  );
  const controller = new AbortController();
  const { signal } = controller;
  let timer = setTimeout(refresh, 0);

  async function read(agent: Agent) {
    // 按日期预筛文件会漏掉修改时间没更新的跨天会话。
    const stdout = await new Promise<string>((resolve, reject) => {
      execFile(
        binary,
        [agent, "daily", "--json", "--offline", `--timezone=${zone}`],
        {
          signal,
          windowsHide: true,
          timeout: 30_000,
          maxBuffer: 16 * 1024 * 1024,
          env: { ...process.env, DO_NOT_TRACK: "1" },
        },
        (error, output) => (error ? reject(error) : resolve(output)),
      );
    });
    return parseReport(agent, JSON.parse(stdout));
  }
  async function refresh() {
    const report = await collectUsage(agents, read);
    if (signal.aborted) return;
    timer = setTimeout(refresh, 60_000);
    publish(report);
  }
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}
