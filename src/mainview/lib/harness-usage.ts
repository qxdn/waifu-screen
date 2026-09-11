import { USAGE_RPC_TIMEOUT_MS } from "../../shared/rpc";
import type { HarnessUsageData } from "../../shared/harness-usage-types";
import { rpcClient } from "@/lib/rpc-client";

/** 独立读取 Harness panel 的 Tokscale 聚合数据。 */
export async function getHarnessUsage(): Promise<HarnessUsageData> {
	const response = await rpcClient.request.getHarnessUsage(undefined, {
		maxRequestTime: USAGE_RPC_TIMEOUT_MS,
	});
	if (response.success && response.data) return response.data;

	const errorCode = response.errorCode ?? "unknown";
	const errorMessage = response.errorMessage ?? "Harness usage request failed";
	throw new Error(`[${errorCode}] ${errorMessage}`);
}
