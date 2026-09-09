/** 媒体轮播所需的文件列表、基础路径和切换间隔。 */
export interface MediaConfig {
	files: string[];
	basePath: string;
	intervalMs: number;
}

const DEFAULT_BASE_PATH = "images";
const DEFAULT_INTERVAL_MS = 30_000;
const MIN_INTERVAL_MS = 1_000;

/** 从 Vite 环境变量读取并规范化媒体轮播配置。 */
export function getMediaConfig(): MediaConfig {
	const files = (import.meta.env.VITE_MEDIA_FILES ?? "")
		.split(",")
		.map((file) => file.trim())
		.filter((file) => file.length > 0 && !file.startsWith("/") && !file.includes(".."));
	const basePath =
		(import.meta.env.VITE_MEDIA_BASE_PATH ?? DEFAULT_BASE_PATH).trim() || DEFAULT_BASE_PATH;
	const parsedInterval = Number(import.meta.env.VITE_MEDIA_INTERVAL_MS);
	const intervalMs =
		Number.isFinite(parsedInterval) && parsedInterval >= MIN_INTERVAL_MS
			? Math.round(parsedInterval)
			: DEFAULT_INTERVAL_MS;
	return { files, basePath: basePath.replace(/\/+$/g, ""), intervalMs };
}
