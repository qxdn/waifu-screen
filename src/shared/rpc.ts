import type { UsageData } from "./usage-types";

export interface AppRPC {
	bun: {
		requests: { getUsage: { params: undefined; response: UsageData } };
		messages: Record<string, never>;
	};
	webview: {
		requests: Record<string, never>;
		messages: Record<string, never>;
	};
}
