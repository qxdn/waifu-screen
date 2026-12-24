import { Activity } from "lucide-react";
import { z } from "zod";
import { defineWidget } from "../core/defineWidget";
import System from "./System";
import Settings from "./Settings";

const schema = z.strictObject({
  layout: z.enum(["wave", "dial", "list"]).default("dial"),
});

export type SystemSettings = z.infer<typeof schema>;

defineWidget({
  id: "system",
  name: "系统监控",
  description: "CPU、内存与实时网速",
  icon: Activity,
  schema,
  Component: System,
  settings: Settings,
});
