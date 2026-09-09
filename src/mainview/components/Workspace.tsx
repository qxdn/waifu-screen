import { useEffect, useState } from "react";
import { ChevronRight, Moon, Sun } from "lucide-react";
import { ImageView } from "@/components/ImageView";
import { Button } from "@/components/ui/button";

const WorkspaceClock = () => {
	const [now, setNow] = useState(new Date());

	useEffect(() => {
		const timer = window.setInterval(() => setNow(new Date()), 1_000);
		return () => window.clearInterval(timer);
	}, []);

	return <time>{now.toLocaleTimeString()}</time>;
};

const NextMediaButton = () => (
	<Button
		variant="outline"
		size="icon-lg"
		title="下一张"
		aria-label="下一张"
		onClick={() => window.dispatchEvent(new Event("waifu-next"))}
	>
		<ChevronRight />
	</Button>
);

const ThemeButton = () => {
	const [dark, setDark] = useState(
		() => localStorage.getItem("waifu-theme") === "dark",
	);

	useEffect(() => {
		document.documentElement.classList.toggle("dark", dark);
		localStorage.setItem("waifu-theme", dark ? "dark" : "light");
	}, [dark]);

	return (
		<Button
			variant="outline"
			size="icon-lg"
			title="切换主题"
			aria-label="切换主题"
			onClick={() => setDark((value) => !value)}
		>
			{dark ? <Sun /> : <Moon />}
		</Button>
	);
};

/** 展示媒体工作区，并提供时钟、媒体切换和主题控制。 */
export const Workspace = () => (
	<section className="workspace">
		<header className="workspace-header">
			<span className="eyebrow">
				WORKSPACE <i className="live-dot">● Running</i>
			</span>
			<WorkspaceClock />
		</header>
		<div className="media-stage">
			<ImageView />
		</div>
		<div className="workspace-controls">
			<NextMediaButton />
			<ThemeButton />
		</div>
	</section>
);
