import type { HarnessUsageRPC } from "./harness-rpc";
import type { UsageRPC } from "./rpc";
import type { JuyaDailyRPC } from "./juya-daily-rpc";

/** 应用内所有可插拔 panel RPC 契约的组合，仅用于共享传输层。 */
export type AppRPC = UsageRPC & HarnessUsageRPC & JuyaDailyRPC;
