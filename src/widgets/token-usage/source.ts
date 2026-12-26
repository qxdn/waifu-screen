import { z } from "zod";

export const agentNames = {
  codex: "Codex",
  claude: "Claude Code",
  kimi: "Kimi",
  opencode: "OpenCode",
  gemini: "Gemini CLI",
  copilot: "Copilot CLI",
  droid: "Droid",
  amp: "Amp",
  hermes: "Hermes",
  pi: "Pi",
  openclaw: "OpenClaw",
  qwen: "Qwen",
  codebuff: "Codebuff",
  cline: "Cline",
  antigravity: "Antigravity",
  goose: "Goose",
  kilo: "Kilo",
  grok: "Grok Build",
  zcode: "ZCode",
  dsh: "DeepSeek Harness",
};

export type Agent = keyof typeof agentNames;
export const agents = Object.keys(agentNames) as Agent[];
export const defaultAgents: Agent[] = ["codex", "claude", "kimi"];
const agentSchema = z.enum(agents);
/** 保留显式空列表。去重并按设置中的顺序排列。 */
export const agentList = z
  .array(agentSchema)
  .transform((ids) => agents.filter((id) => ids.includes(id)));
export const usageQuery = z.strictObject({
  agents: agentList,
  zone: z.string().min(1),
});
export type UsageQuery = z.output<typeof usageQuery>;

const count = z.int().nonnegative();

/** 跨进程只传每个来源每天的计数，不传模型、会话或文件信息。 */
export const usageReport = z.array(
  z
    .strictObject({
      date: z.iso.date(),
      agent: agentSchema,
      total: count,
      cached: count,
      output: count,
      cost: z.number().nonnegative().nullable(),
    })
    .refine(({ total, cached, output }) => cached + output <= total),
);

export type UsageReport = z.infer<typeof usageReport>;

export const usageResult = z.strictObject({
  rows: usageReport,
  failed: z.array(agentSchema),
});
export type UsageResult = z.output<typeof usageResult>;
