import { USAGE_RPC_TIMEOUT_MS } from "../../shared/rpc";
import type { UsageData } from "../../shared/usage-types";
import { rpcClient } from "@/lib/rpc-client";

/** 从 Bun 主进程读取真实的 Tokscale 用量数据。 */
export async function getUsage(): Promise<UsageData> {
	const response = await rpcClient.request.getUsage(undefined, {
		maxRequestTime: USAGE_RPC_TIMEOUT_MS,
	});
	if (response.success && response.data) return response.data;

	const errorCode = response.errorCode ?? "unknown";
	const errorMessage = response.errorMessage ?? "Tokscale request failed";
	throw new Error(`[${errorCode}] ${errorMessage}`);
}
