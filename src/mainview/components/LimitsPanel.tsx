const limits = [
	{ name: "Codex", tier: "Plus", used: "0%", weekly: "47%" },
	{ name: "Claude", tier: "Pro", used: "4%", weekly: "3%" },
	{ name: "OpenCode", tier: "Go", used: "0%", weekly: "100%" },
];

/** 展示各客户端套餐限额和服务商费用信息。 */
export const LimitsPanel = () => (
	<aside className="panel right-panel">
		<div className="eyebrow">
			PLAN LIMITS <span className="status-pill">Active</span>
		</div>
		{limits.map((limit) => (
			<div className="limit-card" key={limit.name}>
				<div className="limit-title">
					<strong>{limit.name}</strong><span>{limit.tier}</span>
				</div>
				<div className="limit-row">
					<b>{limit.used}</b><span>5h</span>
					<em>Weekly<br /><strong>{limit.weekly}</strong></em>
				</div>
				<div className="progress"><i style={{ width: limit.used }} /></div>
			</div>
		))}
		<div className="costs">
			<div className="eyebrow">PROVIDER COSTS</div>
			<div className="cost-row"><span>OpenAI</span><b>$0.02</b><b>$0.11</b><b>$9.41</b></div>
			<div className="cost-row"><span>DeepSeek</span><b>¥31.57</b><b>¥192.50</b><b>¥381.04</b></div>
		</div>
	</aside>
);
