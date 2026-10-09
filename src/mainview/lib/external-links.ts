import { rpcClient } from "@/lib/rpc-client";

/** 请求 Bun 主进程用系统默认浏览器打开外部链接。 */
export async function openExternalUrl(url: string): Promise<void> {
	const response = await rpcClient.request.openExternalUrl({ url });
	if (!response.success || !response.data?.opened) {
		throw new Error(response.errorMessage ?? "无法打开外部链接");
	}
}
