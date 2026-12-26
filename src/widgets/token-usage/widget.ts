import { Coins } from "lucide-react";
import { defineWidget } from "../core/defineWidget";
import TokenUsage from "./TokenUsage";
import UsageSettingsForm from "./Settings";
import { usageSettings } from "./preferences";
import { defaultAgents } from "./source";

export type { UsageSettings } from "./preferences";

defineWidget({
  id: "token-usage",
  name: "Token 用量",
  icon: Coins,
  description: "本机 AI 工具 · 每分钟更新",
  schema: usageSettings,
  initialSettings: { agents: defaultAgents },
  settings: UsageSettingsForm,
  Component: TokenUsage,
});
