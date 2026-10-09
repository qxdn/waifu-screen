import { useEffect, useMemo, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import Fade from "embla-carousel-fade";
import { getMediaConfig, type MediaConfig } from "@/lib/media";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";

interface ImageViewProps {
	showNavigation?: boolean;
}

/** 展示配置中的图片或视频，并按指定间隔自动轮播。 */
export const ImageView = ({ showNavigation = true }: ImageViewProps) => {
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
	const intervalMs = config?.intervalMs;
	const mediaLength = media.length;
	const [api, setApi] = useState<CarouselApi>();
	const [index, setIndex] = useState(0);
	const plugins = useMemo(() => {
		const fade = Fade();
		if (intervalMs === undefined || mediaLength <= 1) return [fade];
		return [fade, Autoplay({ delay: intervalMs, stopOnInteraction: false })];
	}, [intervalMs, mediaLength]);

	useEffect(() => {
		// 按钮通过自定义事件切换媒体，触摸滑动由 Carousel 自身处理。
		const previous = () => api?.scrollPrev();
		const next = () => api?.scrollNext();
		window.addEventListener("waifu-prev", previous);
		window.addEventListener("waifu-next", next);
		return () => {
			window.removeEventListener("waifu-prev", previous);
			window.removeEventListener("waifu-next", next);
		};
	}, [api]);

	useEffect(() => {
		if (!api) return;
		const onSelect = () => setIndex(api.selectedScrollSnap());
		onSelect();
		api.on("select", onSelect);
		return () => {
			api.off("select", onSelect);
		};
	}, [api]);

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
	return (
		<Carousel
			className="media-carousel"
			setApi={setApi}
			showArrows={showNavigation && mediaLength > 1}
			plugins={plugins}
			opts={{ loop: mediaLength > 1, watchDrag: mediaLength > 1 }}
		>
			<CarouselContent className="media-carousel-content">
				{media.map((item, itemIndex) => {
					const source = `./wallpapers/${item.src}`;
					const onError = () => api?.scrollNext();
					return (
						<CarouselItem className="media-carousel-item" key={`${item.src}:${itemIndex}`}>
							<div className="media-content" aria-hidden={index !== itemIndex}>
								{item.type === "video" ? (
									<video src={source} autoPlay={index === itemIndex} muted loop playsInline onError={onError} />
								) : (
									<img src={source} alt="" onError={onError} />
								)}
							</div>
						</CarouselItem>
					);
				})}
			</CarouselContent>
		</Carousel>
	);
};
