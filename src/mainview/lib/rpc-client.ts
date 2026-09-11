import { Electroview } from "electrobun/view";
import type { AppRPC } from "../../shared/app-rpc";

const rpc = Electroview.defineRPC<AppRPC>({
	handlers: { requests: {} },
});

/** 当前 webview 唯一的 Electrobun transport，供独立 RPC 数据模块复用。 */
export const rpcClient = rpc;

new Electroview({ rpc: rpcClient });
