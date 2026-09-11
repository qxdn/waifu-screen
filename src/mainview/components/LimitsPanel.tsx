import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getHarnessUsage } from "@/lib/harness-usage";
import type { HarnessUsageData } from "../../shared/harness-usage-types";

const REFRESH_INTERVAL_MS = 60_000;

const formatTokens = (value: number) => {
	if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
	if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
	return String(value);
};

/** 独立展示 Harness agent 用量，不依赖其他 panel 的状态。 */
export const LimitsPanel = () => {
	const [usage, setUsage] = useState<HarnessUsageData | null>(null);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const refresh = useCallback(async () => {
		setRefreshing(true);
		try {
			setUsage(await getHarnessUsage());
			setError(null);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Unable to load usage");
		} finally {
			setRefreshing(false);
		}
	}, []);

	useEffect(() => {
		void refresh();
		const timer = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
		return () => window.clearInterval(timer);
	}, [refresh]);

	const maxTokens = Math.max(...(usage?.agents.map((agent) => agent.tokens) ?? []), 1);

	return (
		<aside className="panel right-panel">
			<div className="eyebrow">
				HARNESS USAGE
				<div className="usage-actions">
					<span className="status-pill">Active</span>
					<Button
						className="usage-refresh"
						variant="outline"
						size="icon"
						title="刷新 Harness 用量"
						aria-label="刷新 Harness 用量"
						onClick={() => void refresh()}
						disabled={refreshing}
					>
						<RefreshCw className={refreshing ? "spin" : ""} />
					</Button>
				</div>
			</div>
			{!usage && !error && <div className="panel-loading">Loading usage...</div>}
			{error && !usage && <div className="panel-error">{error}</div>}
			{usage && (
				<div className="harness-usage-detail">
					<div className="harness-summary">
						<div><span>Total tokens</span><strong>{formatTokens(usage.totalTokens)}</strong></div>
						<div><span>Sessions</span><strong>{usage.totalSessions}</strong></div>
						<div><span>Cache</span><strong>{usage.cachePercentage}%</strong></div>
					</div>
					<div className="section-label">AGENTS <span>7 Days</span></div>
					{usage.agents.map((agent) => (
						<div className="harness-agent" key={agent.name}>
							<div className="harness-agent-title"><strong>{agent.name}</strong><span>{formatTokens(agent.tokens)}</span></div>
							<div className="progress"><i style={{ width: `${(agent.tokens / maxTokens) * 100}%` }} /></div>
							<div className="harness-agent-meta">
								<span>{agent.sessions} sessions</span>
								<span>in {formatTokens(agent.input)} / out {formatTokens(agent.output)}</span>
							</div>
						</div>
					))}
					{usage.agents.length === 0 && <p className="panel-empty">No usage in the last 7 days.</p>}
					{error && <p className="panel-stale">Refresh failed: showing last successful data.</p>}
				</div>
			)}
		</aside>
	);
};
