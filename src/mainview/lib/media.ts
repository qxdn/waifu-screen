export type MediaType = "image" | "video";
export interface MediaItem { src: string; type: MediaType }
export interface MediaConfig { wallpaper: MediaItem[]; intervalMs?: number;[key: string]: unknown }

/** 读取本地维护的媒体配置；未配置间隔时使用手动切换。 */
export async function getMediaConfig(): Promise<MediaConfig> {
	try {
		console.log("[media] loading media.json");
		const response = await fetch("./media.json", {
			cache: "no-store",
		});
		console.log("[media] response:", {
			url: response.url,
			status: response.status,
			statusText: response.statusText,
			ok: response.ok,
			type: response.type,
		});
		// Electrobun 的 views:// 响应可能没有 HTTP 状态码，继续解析响应体。
		const isViewResponse = response.url.startsWith("views:") && response.status === 0;
		if (!response.ok && !isViewResponse) {
			throw new Error(`media.json request failed: ${response.status} ${response.statusText}`);
		}
		const config: MediaConfig = await response.json();
		console.log("[media] media.json parsed successfully");
		return config;
	} catch (error) {
		console.error("[media] Failed to load media.json:", {
			message: error instanceof Error ? error.message : String(error),
			error,
		});
		return { wallpaper: [] };
	}
}
