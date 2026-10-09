import type { RPCResponse } from "./rpc-response";

/** 橘鸦 AI 早报面板与 Bun 主进程之间的 RPC 契约。 */
export interface JuyaDailyRPC {
	bun: {
		requests: {
			openExternalUrl: {
				params: { url: string };
				response: RPCResponse<{ opened: boolean }>;
			};
		};
		messages: Record<string, never>;
	};
	webview: {
		requests: Record<string, never>;
		messages: Record<string, never>;
	};
}
