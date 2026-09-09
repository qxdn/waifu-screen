import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getUsage } from "@/lib/usage";
import type { UsageData } from "../../shared/usage-types";

interface UsagePanelProps {
	showRefresh?: boolean;
}

const REFRESH_INTERVAL_MS = 60_000;

const UsageSkeleton = () => (
	<div className="usage-skeleton" aria-label="Loading usage data" aria-busy="true">
		<div className="token-hero">
			<Skeleton className="skeleton-ring" />
			<div className="skeleton-stack">
				<Skeleton className="skeleton-label" />
				<Skeleton className="skeleton-token" />
				<Skeleton className="skeleton-muted" />
			</div>
		</div>
		<div className="stat-grid">
			{[1, 2, 3].map((item) => <div key={item}><Skeleton className="skeleton-stat-label" /><Skeleton className="skeleton-stat-value" /></div>)}
		</div>
		<div className="section-label">7 DAY ACTIVITY</div>
		<div className="bars skeleton-bars">
			{[70, 38, 18, 24, 62, 50, 30].map((height, index) => <div className="bar-wrap" key={index}><Skeleton className="skeleton-bar" style={{ height: `${height}%` }} /><Skeleton className="skeleton-day" /></div>)}
		</div>
		<div className="section-label model-heading">MODELS</div>
		{[1, 2, 3, 4].map((item) => <div className="model-row" key={item}><Skeleton className="skeleton-model-name" /><Skeleton className="skeleton-model-bar" /><Skeleton className="skeleton-model-value" /></div>)}
	</div>
);

/** 获取并展示 Tokscale 用量，支持自动刷新和可选的手动刷新入口。 */
export const UsagePanel = ({ showRefresh = true }: UsagePanelProps) => {
	const [usage, setUsage] = useState<UsageData | null>(null);
	const [refreshing, setRefreshing] = useState(false);

	const refresh = useCallback(async () => {
		setRefreshing(true);
		try {
			setUsage(await getUsage());
		} catch (error) {
			// 请求失败时保留最近一次成功数据，避免面板退回空状态。
			console.error("[usage] Failed to refresh Tokscale data:", {
				error,
				message: error instanceof Error ? error.message : String(error),
			});
		} finally {
			setRefreshing(false);
		}
	}, []);

	useEffect(() => {
		void refresh();
		const timer = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
		return () => window.clearInterval(timer);
	}, [refresh]);

	const max = Math.max(...(usage?.week.map((item) => item.total) ?? []), 1);
	const models =
		usage?.byAgent
			.flatMap((agent) =>
				agent.models.map((model) => ({ ...model, agent: agent.agent })),
			)
			.sort(
				(a, b) =>
					b.total - a.total ||
					a.model.localeCompare(b.model) ||
					a.agent.localeCompare(b.agent),
			) ?? [];
	const cachePercentage = usage?.today.total
		? Math.round((usage.today.cacheRead / usage.today.total) * 100)
		: 0;

	return (
		<aside className="panel left-panel">
			<div className="eyebrow">
				LOCAL OPERATIONS
				<div className="usage-actions">
					<span className="status-pill">Active</span>
					{showRefresh && (
						<Button
							className="usage-refresh"
							variant="outline"
							size="icon"
							title="刷新用量"
							aria-label="刷新用量"
							onClick={() => void refresh()}
							disabled={refreshing}
						>
							<RefreshCw className={refreshing ? "spin" : ""} />
						</Button>
					)}
				</div>
			</div>
			{!usage && <UsageSkeleton />}
			{usage && (
				<div className="usage-detail">
					<div className="token-hero">
						<div className="ring"><strong>{cachePercentage}%</strong></div>
						<div>
							<p className="metric-label">TOKENS TODAY</p>
							<h1>{(usage.today.total / 1e6).toFixed(1)}<small>M</small></h1>
							<p className="muted">{cachePercentage}% served from cache</p>
						</div>
					</div>
					<div className="stat-grid">
						<div><span>Sessions</span><strong>{usage.today.sessions}</strong></div>
						<div><span>Input</span><strong>{(usage.today.input / 1000).toFixed(1)}K</strong></div>
						<div><span>Output</span><strong>{(usage.today.output / 1000).toFixed(1)}K</strong></div>
					</div>
					<div className="section-label">7 DAY ACTIVITY</div>
					<div className="bars">
						{usage.week.map((item) => (
							<div className="bar-wrap" key={item.date}>
								<i style={{ height: `${Math.max(8, (item.total / max) * 100)}%` }} />
								<small>{new Date(`${item.date}T00:00:00`).toLocaleDateString([], { month: "2-digit", day: "2-digit" })}</small>
							</div>
						))}
					</div>
					<div className="section-label model-heading">MODELS <span>7 Days</span></div>
					{models.map((model) => (
						<div className="model-row" key={`${model.agent}:${model.model}`}>
							<span>{model.model}</span>
							<i><b style={{ width: `${Math.min(100, model.total / 4000)}%` }} /></i>
							<small>{(model.total / 1_000_000).toFixed(1)}M</small>
						</div>
					))}
				</div>
			)}
		</aside>
	);
};
