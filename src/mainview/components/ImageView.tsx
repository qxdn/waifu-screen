import { useEffect, useState } from "react";
import { getMediaConfig, type MediaConfig } from "@/lib/media";

/** 展示配置中的图片或视频，并按指定间隔自动轮播。 */
export const ImageView = () => {
	const [config, setConfig] = useState<MediaConfig | null>(null);

	// 首次渲染时读取本地媒体清单，完成后再显示媒体内容。
	useEffect(() => {
		const getConfig = async () => {
			const config = await getMediaConfig();
			setConfig(config);
		}
		getConfig();
	}, []);

	// 配置加载失败时 getMediaConfig 会返回空清单，统一按空态处理。
	const media = config?.wallpaper ?? [];
	const [index, setIndex] = useState(0);

	useEffect(() => {
		// 按钮通过 waifu-next 事件切换媒体；配置了间隔且至少有两项时自动轮播。
		const next = () => setIndex((value) => (media.length ? (value + 1) % media.length : 0));
		window.addEventListener("waifu-next", next);
		const timer = config?.intervalMs !== undefined && media.length > 1
			? window.setInterval(next, config.intervalMs)
			: undefined;
		return () => {
			// 组件卸载或媒体配置变化时清理事件和计时器，避免重复轮播。
			window.removeEventListener("waifu-next", next);
			if (timer !== undefined) window.clearInterval(timer);
		};
	}, [config?.intervalMs, media.length]);

	if (!config) return <div className="media-empty"><strong>Loading media</strong></div>;

	if (!media.length) {
		// 没有可展示的媒体时提示用户维护 public/media.json。
		return (
			<div className="media-empty">
				<div className="empty-icon">✦</div>
				<strong>Workspace ready</strong>
				<span>
					Add media to <code>public/images</code>
					<br />and list it in <code>public/media.json</code>
				</span>
			</div>
		);
	}

	// 媒体文件由构建产物中的 wallpapers 目录提供，加载失败则尝试下一项。
	const source = `./wallpapers/${media[index].src}`;
	const onError = () => setIndex((value) => (value + 1) % media.length);
	return (
		<div className="media-content">
			{media[index].type === "video" ? (
				<video key={source} src={source} autoPlay muted loop playsInline onError={onError} />
			) : (
				<img key={source} src={source} onError={onError} />
			)}
		</div>
	);
};
