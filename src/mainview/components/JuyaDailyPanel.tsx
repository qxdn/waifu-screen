import { useCallback, useEffect, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getJuyaDaily } from "@/lib/juya-daily";
import { openExternalUrl } from "@/lib/external-links";
import type { JuyaDailyIssue } from "../../shared/juya-daily-types";

const REFRESH_INTERVAL_MS = 30 * 60_000;

/** 展示橘鸦 AI 早报的全部“要闻”，保持静态列表并定时更新。 */
export const JuyaDailyPanel = () => {
	const [issue, setIssue] = useState<JuyaDailyIssue | null>(null);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const refresh = useCallback(async () => {
		setRefreshing(true);
		try {
			setIssue(await getJuyaDaily());
			setError(null);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "无法加载日报");
		} finally {
			setRefreshing(false);
		}
	}, []);

	useEffect(() => {
		void refresh();
		const timer = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
		return () => window.clearInterval(timer);
	}, [refresh]);

	return (
		<aside className="panel daily-panel">
			<div className="eyebrow">
				DAILY
				<div className="usage-actions">
					<span className="status-pill">RSS</span>
					<Button
						className="usage-refresh"
						variant="outline"
						size="icon"
						onClick={() => void refresh()}
						disabled={refreshing}
					>
						<RefreshCw className={refreshing ? "spin" : ""} />
					</Button>
				</div>
			</div>
			{!issue && !error && <div className="panel-loading">Loading daily brief...</div>}
			{issue && (
				<div className="daily-content">
					<div className="daily-meta">
						<strong>{issue.date}</strong>
						<button
							className="daily-full-link"
							type="button"
							title="在系统浏览器打开日报全文"
							onClick={() => void openExternalUrl(issue.issueUrl).catch((cause) => console.error("[daily] Failed to open issue:", cause))}
						>
							全文
						</button>
					</div>
					<div className="daily-list">
						{issue.items.map((item) => (
							<div className="daily-item" key={`${item.index}:${item.title}`}>
								{item.url ? (
									<button
										className="daily-item-button"
										type="button"
										title="在系统浏览器打开原文"
										onClick={() => {
											const sourceUrl = item.url;
											if (sourceUrl) void openExternalUrl(sourceUrl).catch((cause) => console.error("[daily] Failed to open source:", cause));
										}}
									>
										<span className="daily-index">{item.index}</span>
										<span className="daily-copy"><strong>{item.title}</strong>{item.summary && <span>{item.summary}</span>}</span>
										<ExternalLink className="daily-link-icon" />
									</button>
								) : (
									<div className="daily-item-button daily-item-disabled">
										<span className="daily-index">{item.index}</span>
										<span className="daily-copy"><strong>{item.title}</strong>{item.summary && <span>{item.summary}</span>}</span>
									</div>
								)}
							</div>
						))}
					</div>
				</div>
			)}
		</aside>
	);
};
