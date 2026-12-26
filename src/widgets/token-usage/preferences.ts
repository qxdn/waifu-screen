import { z } from "zod";
import { agentList } from "./source.ts";

// 默认来源只在首次使用时传入。已保存的来源缺失或损坏时停止统计。
const fields = z.object({
  agents: agentList.catch([]),
  layout: z.enum(["trend", "breakdown"]).catch("trend"),
  cost: z.boolean().catch(false),
});

// 整条配置损坏时也保留停用状态，避免宿主删除配置后再次启用默认来源。
export const usageSettings = fields.catch(() => fields.parse({}));
export type UsageSettings = z.output<typeof usageSettings>;
