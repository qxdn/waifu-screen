export interface ModelUsage {
	model: string;
	input: number;
	output: number;
	cacheRead: number;
	total: number;
}

export interface AgentUsage {
	agent: string;
	input: number;
	output: number;
	cacheRead: number;
	total: number;
	sessions: number;
	models: ModelUsage[];
}

export interface UsageData {
	updatedAt: string;
	source: "tokscale";
	today: { input: number; output: number; cacheRead: number; total: number; sessions: number };
	week: { date: string; total: number }[];
	byAgent: AgentUsage[];
	error?: { code: string; message: string };
}
