import type { HarnessUsageData } from "./harness-usage-types";
import type { RPCResponse } from "./rpc-response";

/** Harness panel 与 Bun 主进程之间的独立查询契约。 */
export interface HarnessUsageRPC {
	bun: {
		requests: {
			getHarnessUsage: {
				params: undefined;
				response: RPCResponse<HarnessUsageData>;
			};
		};
		messages: Record<string, never>;
	};
	webview: {
		requests: Record<string, never>;
		messages: Record<string, never>;
	};
}
