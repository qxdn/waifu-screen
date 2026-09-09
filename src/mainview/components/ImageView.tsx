import { useEffect, useMemo, useState } from "react";
import { getMediaConfig } from "@/lib/media";

function isVideo(name: string) {
	return /\.(mp4|webm|ogg)$/i.test(name);
}

/** 展示配置中的图片或视频，并按指定间隔自动轮播。 */
export const ImageView = () => {
	const config = useMemo(() => getMediaConfig(), []);
	const media = config.files;
	const [index, setIndex] = useState(0);

	useEffect(() => {
		const next = () => setIndex((value) => (media.length ? (value + 1) % media.length : 0));
		window.addEventListener("waifu-next", next);
		const timer = window.setInterval(next, config.intervalMs);
		return () => {
			window.removeEventListener("waifu-next", next);
			window.clearInterval(timer);
		};
	}, [config.intervalMs, media.length]);

	if (!media.length) {
		return (
			<div className="media-empty">
				<div className="empty-icon">✦</div>
				<strong>Workspace ready</strong>
				<span>
					Add media to <code>public/images</code>
					<br />and list it in <code>.env</code>
				</span>
			</div>
		);
	}

	const source = `${config.basePath}/${media[index]}`;
	const onError = () => setIndex((value) => (value + 1) % media.length);
	return (
		<div className="media-content">
			{isVideo(source) ? (
				<video key={source} src={source} autoPlay muted loop playsInline onError={onError} />
			) : (
				<img key={source} src={source} alt="Workspace media" onError={onError} />
			)}
			<div className="media-caption">
				<span>{String(index + 1).padStart(2, "0")} / {String(media.length).padStart(2, "0")}</span>
				<span>MEDIA WORKSPACE</span>
			</div>
		</div>
	);
};
