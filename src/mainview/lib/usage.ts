import { Electroview } from "electrobun/view";
import { USAGE_RPC_TIMEOUT_MS, type UsageRPC } from "../../shared/rpc";
import type { UsageData } from "../../shared/usage-types";

const usageRpc = Electroview.defineRPC<UsageRPC>({
	handlers: { requests: {} },
});

// 初始化当前 webview 的 RPC transport，后续请求复用同一个 usageRpc。
new Electroview({ rpc: usageRpc });

/** 从 Bun 主进程读取真实的 Tokscale 用量数据。 */
export async function getUsage(): Promise<UsageData> {
	const response = await usageRpc.request.getUsage(undefined, {
		maxRequestTime: USAGE_RPC_TIMEOUT_MS,
	});
	if (response.success && response.data) return response.data;

	const errorCode = response.errorCode ?? "unknown";
	const errorMessage = response.errorMessage ?? "Tokscale request failed";
	throw new Error(`[${errorCode}] ${errorMessage}`);
}
