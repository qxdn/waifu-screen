import { ChartNoAxesCombined } from "lucide-react";
import { z } from "zod";
import { defineWidget } from "../core/defineWidget";
import Market from "./Market";
import { symbolSchema } from "./quotes";
import MarketSettingsForm from "./Settings";

const schema = z.strictObject({
  mode: z.enum(["line", "candle"]).default("line"),
  symbols: z
    .array(symbolSchema)
    .min(1)
    .transform((symbols) => [...new Set(symbols)])
    .default(["SH000300", "SH000001", "SZ399006"]),
});

export type MarketSettings = z.output<typeof schema>;

defineWidget({
  id: "market",
  name: "行情",
  description: "自选行情 · 左右滑动切换",
  icon: ChartNoAxesCombined,
  schema,
  Component: Market,
  settings: MarketSettingsForm,
});
