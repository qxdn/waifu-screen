import type { UsageData } from "./usage-types";
import type { RPCResponse } from "./rpc-response";

/** 重导出统一 RPC 响应类型，供 RPC 调用方直接使用。 */
export type { RPCResponse } from "./rpc-response";

/** Tokscale 扫描可能触发远程定价源超时，因此单独放宽用量请求时限。 */
export const USAGE_RPC_TIMEOUT_MS = 60_000;

/** webview 与 Bun 主进程之间的用量查询契约。 */
export interface UsageRPC {
	bun: {
		requests: { getUsage: { params: undefined; response: RPCResponse<UsageData> } };
		messages: Record<string, never>;
	};
	webview: {
		requests: Record<string, never>;
		messages: Record<string, never>;
	};
}
